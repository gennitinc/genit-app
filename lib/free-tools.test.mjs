import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const tools = read("lib/free-tools/tools.ts");
const content = read("lib/free-tools/content.ts");
const runner = read("components/free-tools/tool-runner.tsx");

const slugs = [...tools.matchAll(/^    slug: "([^"]+)",$/gm)].map((m) => m[1]);
assert.equal(slugs.length, 50, "there must be exactly 50 free tools");
assert.equal(new Set(slugs).size, 50, "tool slugs must be unique");

const exists = (path) => existsSync(new URL(`../${path}`, import.meta.url));
for (const dynamic of ["app/tools/[slug]", "app/tools/use-cases/[slug]", "app/tools/compare/[slug]"]) {
  assert(!exists(dynamic), `${dynamic} must not exist: every page has its own folder`);
}
for (const slug of slugs) {
  const page = `app/tools/${slug}/page.tsx`;
  assert(exists(page), `${page} is missing`);
  assert(read(page).includes(`freeToolMetadata("${slug}")`) && read(page).includes(`slug="${slug}"`), `${page} must render its own tool`);
}
for (const [folder, list] of [["use-cases", "freeToolUseCases"], ["compare", "freeToolComparisons"]]) {
  const block = content.split(`export const ${list}`)[1].split("export const get")[0];
  for (const [, slug] of block.matchAll(/^    slug: "([^"]+)",$/gm)) {
    assert(exists(`app/tools/${folder}/${slug}/page.tsx`), `app/tools/${folder}/${slug}/page.tsx is missing`);
  }
}
for (const slug of slugs) {
  assert(runner.includes(`"${slug}": load(`), `tool ${slug} needs a component in tool-runner`);
}
const mapped = [...runner.matchAll(/^  "([^"]+)": load\(/gm)].map((m) => m[1]);
for (const slug of mapped) assert(slugs.includes(slug), `tool-runner maps unknown slug ${slug}`);

for (const [, list] of tools.matchAll(/related: \[([^\]]*)\]/g)) {
  for (const [, slug] of list.matchAll(/"([^"]+)"/g)) assert(slugs.includes(slug), `related tool ${slug} does not exist`);
}
for (const [, list] of content.matchAll(/tools: \[([^\]]*)\]/g)) {
  for (const [, slug] of list.matchAll(/"([^"]+)"/g)) assert(slugs.includes(slug), `use case or comparison references missing tool ${slug}`);
}
for (const [, description] of tools.matchAll(/^    description: "([^"]+)",$/gm)) {
  assert(description.length <= 165, `meta description too long: ${description}`);
}

assert(read("lib/domains.ts").includes('"/tools"'), "/tools must be served on the marketing site");
assert(read("app/sitemap.ts").includes("freeTools.map"), "tool pages must be in the sitemap");
assert(read("public/llms.txt").includes("https://trygenit.com/tools/merge-pdf"), "llms.txt must list the free tools");
assert(read("scripts/translate-i18n.mjs").includes("lib/free-tools/tools.ts"), "tool copy must be translated");
assert(!/openai|anthropic|@ai-sdk|generateText|streamText/i.test(
  ["image-tools", "design-tools", "video-tools", "pdf-tools", "text-tools", "link-tools", "calculator-tools", "planner-tools"]
    .map((f) => read(`components/free-tools/tools/${f}.tsx`))
    .join("\n") + read("lib/free-tools/server.ts")
), "free tools must never call an AI model");

console.log("Free tools checks passed");

// The footer's light tool list must stay in step with the registry.
const nav = read("lib/free-tools/nav.ts");
const navSlugs = [...nav.matchAll(/\{ slug: "([^"]+)", name: /g)].map((m) => m[1]);
assert.deepEqual([...navSlugs].sort(), [...slugs].sort(), "lib/free-tools/nav.ts must list every tool exactly once");
for (const [, slug, name] of nav.matchAll(/\{ slug: "([^"]+)", name: "([^"]+)" \}/g)) {
  assert(tools.includes(`slug: "${slug}",\n    name: "${name}",`), `footer name for ${slug} must match the tool page`);
}
assert(read("components/landing/landing-footer.tsx").includes("freeToolNav.map"), "the footer must list the free tools");
console.log("Footer tool list checks passed");

// Search titles must fit (Google cuts off around 60 characters).
for (const [, title] of tools.matchAll(/^    title: "([^"]+)",$/gm)) {
  assert(`${title} | Genit`.length <= 60, `tool title too long for search results: ${title}`);
}
for (const [, title] of content.matchAll(/^    title: "([^"]+)",$/gm)) {
  assert(`${title} | Genit`.length <= 60, `page title too long for search results: ${title}`);
}
// Every public tools page has its own link-preview image (Open Graph and X).
for (const folder of ["app/tools", "app/tools/use-cases", "app/tools/compare", "app/tools/changelog", ...slugs.map((s) => `app/tools/${s}`)]) {
  assert(exists(`${folder}/opengraph-image.tsx`) && exists(`${folder}/twitter-image.tsx`), `${folder} needs preview images`);
}
assert(read("app/sitemap.ts").includes("lastModified: lastModifiedFor(route)"), "tools pages need sitemap dates");
console.log("Title, preview image and sitemap checks passed");
