import fs from "node:fs/promises";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const sourceRoots = ["app", "components"];
const targets = ["es", "fr"];
const maxBatchCharacters = 1_500;
const concurrency = 6;

async function sourceFiles(directory) {
  const entries = await fs.readdir(path.join(root, directory), {
    withFileTypes: true,
  });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const relative = path.join(directory, entry.name);
      if (entry.isDirectory()) return sourceFiles(relative);
      if (!entry.name.endsWith(".tsx")) return [];
      if (/\bcopy\b|page \d+\.tsx$/i.test(entry.name)) return [];
      if (/(^|\/)(test|api)(\/|$)/.test(relative)) return [];
      return [relative];
    })
  );
  return files.flat();
}

const translatorNames = new Set(["t", "tUI", "translateUI", "formatUI"]);
const dataCopyProperties = new Set([
  "title", "label", "description", "subtitle", "text", "heading", "cta",
  "desc", "tagline", "badge", "category", "caption", "placeholder",
  "buttonText", "ctaText", "subheading", "summary", "question", "answer",
  "eyebrow", "tag", "reviewCount",
]);
const looksLikeCopy = (text) =>
  text.length > 1 &&
  text.length < 400 &&
  /[A-Za-z]{2,}/.test(text) &&
  !/^https?:|^\/|^#|^[a-z0-9_.:-]+$|^[a-z]+[A-Z][A-Za-z0-9]*$|\$\{|\.(png|jpe?g|svg|mp4|webp)$/.test(text);

function literalText(node) {
  if (ts.isStringLiteralLike(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text.trim();
  }
  return "";
}

function collectTranslationKeys(source, filename) {
  const file = ts.createSourceFile(
    filename,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );
  const keys = new Set();

  function visit(node) {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      translatorNames.has(node.expression.text) &&
      node.arguments.length
    ) {
      // t("a") and t(condition ? "a" : "b")
      const collect = (argument) => {
        if (ts.isParenthesizedExpression(argument)) return collect(argument.expression);
        if (ts.isConditionalExpression(argument)) {
          collect(argument.whenTrue);
          collect(argument.whenFalse);
          return;
        }
        const text = literalText(argument);
        if (text) keys.add(text);
      };
      collect(node.arguments[0]);
    }

    // tc("Plan", "noun") reads the key "Plan (noun)".
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "tc" &&
      node.arguments.length > 1
    ) {
      const [text, context] = node.arguments.map(literalText);
      if (text && context) keys.add(`${text} (${context})`);
    }

    if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(file) === "LocalizedText") {
      const contextAttribute = node.attributes.properties.find(
        (property) => ts.isJsxAttribute(property) && property.name.getText(file) === "context"
      );
      const contextValue =
        contextAttribute && ts.isJsxAttribute(contextAttribute) && contextAttribute.initializer && ts.isStringLiteral(contextAttribute.initializer)
          ? contextAttribute.initializer.text
          : "";
      const textAttribute = node.attributes.properties.find(
        (property) => ts.isJsxAttribute(property) && property.name.getText(file) === "text"
      );
      if (contextValue && textAttribute && ts.isJsxAttribute(textAttribute) && textAttribute.initializer) {
        const raw = ts.isStringLiteral(textAttribute.initializer)
          ? textAttribute.initializer.text
          : ts.isJsxExpression(textAttribute.initializer) && textAttribute.initializer.expression
            ? literalText(textAttribute.initializer.expression)
            : "";
        if (raw) keys.add(`${raw.trim()} (${contextValue})`);
      }
    }

    if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(file) === "LocalizedText") {
      const attribute = node.attributes.properties.find(
        (property) =>
          ts.isJsxAttribute(property) && property.name.getText(file) === "text"
      );
      if (attribute && ts.isJsxAttribute(attribute) && attribute.initializer) {
        if (ts.isStringLiteral(attribute.initializer)) {
          const text = attribute.initializer.text.trim();
          if (text) keys.add(text);
        } else if (
          ts.isJsxExpression(attribute.initializer) &&
          attribute.initializer.expression
        ) {
          const text = literalText(attribute.initializer.expression);
          if (text) keys.add(text);
        }
      }
    }

    // Lists of copy rendered item by item (pricing features, bullet points).
    if (ts.isArrayLiteralExpression(node)) {
      for (const element of node.elements) {
        const text = literalText(element);
        if (looksLikeCopy(text) && /^[A-Z0-9].* /.test(text)) keys.add(text);
      }
    }

    // Static UI copy kept in data objects ({ label: "Inbox" }) and rendered
    // through <LocalizedText text={item.label} />.
    if (
      ts.isPropertyAssignment(node) &&
      dataCopyProperties.has(node.name.getText(file).replace(/["']/g, ""))
    ) {
      const text = literalText(node.initializer);
      if (looksLikeCopy(text)) keys.add(text);
    }

    ts.forEachChild(node, visit);
  }

  visit(file);
  return keys;
}

function collectManualTranslations(source) {
  const file = ts.createSourceFile(
    "lib/i18n.ts",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );
  const dictionaries = { es: new Set(), fr: new Set() };

  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      const name = ts.isIdentifier(declaration.name) ? declaration.name.text : "";
      if (!(name in dictionaries) || !declaration.initializer) continue;
      if (!ts.isObjectLiteralExpression(declaration.initializer)) continue;
      for (const property of declaration.initializer.properties) {
        if (!ts.isPropertyAssignment(property)) continue;
        const key = literalText(property.name);
        if (key) dictionaries[name].add(key);
        else if (ts.isIdentifier(property.name)) dictionaries[name].add(property.name.text);
      }
    }
  }
  return dictionaries;
}

function batches(keys) {
  const result = [];
  let batch = [];
  let length = 2;
  for (const key of keys) {
    const addition = JSON.stringify(key).length + 1;
    if (batch.length && length + addition > maxBatchCharacters) {
      result.push(batch);
      batch = [];
      length = 2;
    }
    batch.push(key);
    length += addition;
  }
  if (batch.length) result.push(batch);
  return result;
}

async function requestTranslation(language, text) {
  const body = new URLSearchParams({
    client: "gtx",
    sl: "en",
    tl: language,
    dt: "t",
    q: text,
  });
  const response = await fetch(
    "https://translate.googleapis.com/translate_a/single",
    { method: "POST", body, signal: AbortSignal.timeout(30_000) }
  );
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const payload = await response.json();
  return payload[0].map((part) => part[0]).join("");
}

async function withRetry(task, attempt = 1) {
  try {
    return await task();
  } catch (error) {
    if (attempt >= 4) throw error;
    await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
    return withRetry(task, attempt + 1);
  }
}

// Batches go out as one JSON array; when the translator mangles the JSON
// (quotes inside strings), the batch is split until single strings remain,
// which are translated as plain text. A string that still fails stays English.
async function translateBatch(language, texts) {
  if (texts.length === 1) {
    try {
      return [await withRetry(() => requestTranslation(language, texts[0]))];
    } catch {
      return [undefined];
    }
  }
  try {
    const translated = JSON.parse(
      await withRetry(() => requestTranslation(language, JSON.stringify(texts)))
    );
    if (
      Array.isArray(translated) &&
      translated.length === texts.length &&
      translated.every((item) => typeof item === "string")
    ) {
      return translated;
    }
  } catch {
    // fall through to splitting
  }
  const middle = Math.ceil(texts.length / 2);
  return [
    ...(await translateBatch(language, texts.slice(0, middle))),
    ...(await translateBatch(language, texts.slice(middle))),
  ];
}

async function mapConcurrent(items, mapper) {
  const output = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next++;
      output[index] = await mapper(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return output;
}

const files = (await Promise.all(sourceRoots.map(sourceFiles))).flat();
const keys = new Set();
for (const filename of files) {
  const source = await fs.readFile(path.join(root, filename), "utf8");
  for (const key of collectTranslationKeys(source, filename)) keys.add(key);
}

// Content modules whose every prose string is page copy.
const contentModules = [
  "lib/use-cases.ts",
  "lib/marketing-capabilities.ts",
  "lib/free-tools/tools.ts",
  "lib/free-tools/content.ts",
];
for (const filename of contentModules) {
  const source = await fs.readFile(path.join(root, filename), "utf8");
  const file = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const visit = (node) => {
    if (ts.isPropertyAssignment(node) && ["slug", "appHref", "related", "href", "tools", "keywords", "category", "runsOn", "type", "date", "version"].includes(node.name.getText(file))) return;
    const text = literalText(node);
    if (looksLikeCopy(text) && /^[A-Z0-9"“]/.test(text)) keys.add(text);
    ts.forEachChild(node, visit);
  };
  visit(file);
}

const manual = collectManualTranslations(
  await fs.readFile(path.join(root, "lib/i18n.ts"), "utf8")
);

for (const language of targets) {
  const outputPath = path.join(root, "locales", `${language}.generated.json`);
  const existing = JSON.parse(await fs.readFile(outputPath, "utf8"));
  const missing = [...keys]
    .filter((key) => /[A-Za-z]{2,}/.test(key))
    .filter((key) => !manual[language].has(key) && !existing[key])
    .sort((a, b) => a.localeCompare(b));
  const chunks = batches(missing);
  console.log(`${language}: ${missing.length} missing keys in ${chunks.length} batches`);
  const save = () =>
    fs.writeFile(
      outputPath,
      `${JSON.stringify(
        Object.fromEntries(
          Object.entries(existing).sort(([a], [b]) => a.localeCompare(b))
        ),
        null,
        2
      )}\n`
    );
  let done = 0;
  // Save as batches land so an interrupted run keeps its progress.
  await mapConcurrent(chunks, async (chunk) => {
    const translated = await translateBatch(language, chunk);
    chunk.forEach((key, keyIndex) => {
      if (translated[keyIndex]) existing[key] = translated[keyIndex];
    });
    done += 1;
    console.log(`${language}: ${done}/${chunks.length}`);
    if (done % 5 === 0) await save();
  });
  const ordered = Object.fromEntries(
    Object.entries(existing).sort(([a], [b]) => a.localeCompare(b))
  );
  await fs.writeFile(outputPath, `${JSON.stringify(ordered, null, 2)}\n`);
  console.log(`${language}: wrote ${Object.keys(ordered).length} generated translations`);
}

console.log(`Done: ${keys.size} application translation keys scanned.`);
