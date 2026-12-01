import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * Server helpers for the two free tools that must fetch a public URL
 * (Open Graph checker, SEO checker) and the YouTube thumbnail proxy.
 * No AI is involved; each request is one plain HTTP fetch.
 */

// ───────────────────────────── Rate limiting (per instance, best effort)

const hits = new Map<string, number[]>();

export function rateLimited(request: Request, limit = 20, windowMs = 60_000) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (now - times[times.length - 1] > windowMs) hits.delete(key);
  }
  return recent.length > limit;
}

// ───────────────────────────── SSRF-safe fetch

function isPrivateAddress(address: string) {
  if (isIP(address) === 4) {
    const [a, b] = address.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19))
    );
  }
  const v6 = address.toLowerCase();
  if (v6.startsWith("::ffff:")) return isPrivateAddress(v6.slice(7));
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80") || v6.startsWith("ff");
}

export class PublicFetchError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

async function assertPublic(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new PublicFetchError("Only http and https links can be checked.");
  if (url.username || url.password) throw new PublicFetchError("Links with credentials can't be checked.");
  if (url.port && !["80", "443", "8080", "8443"].includes(url.port)) throw new PublicFetchError("That port isn't allowed.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (/^(localhost|.*\.local|.*\.internal|.*\.localhost)$/i.test(host)) throw new PublicFetchError("Only public websites can be checked.");
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (!addresses.length) throw new PublicFetchError("That website couldn't be found.");
  if (addresses.some(({ address }) => isPrivateAddress(address))) throw new PublicFetchError("Only public websites can be checked.");
}

export function normalizeUrl(input: string | null) {
  const value = (input || "").trim();
  if (!value || value.length > 2048) throw new PublicFetchError("Enter a valid URL.");
  try {
    return new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    throw new PublicFetchError("Enter a valid URL.");
  }
}

const USER_AGENT = "Mozilla/5.0 (compatible; GenitFreeTools/1.0; +https://trygenit.com/tools)";

/** Fetches a public page, following up to 5 redirects and re-checking each hop. */
export async function fetchPublic(start: URL, { maxBytes = 3_000_000, timeoutMs = 10_000, accept = "text/html,application/xhtml+xml" } = {}) {
  let url = start;
  const began = Date.now();
  for (let hop = 0; hop <= 5; hop++) {
    await assertPublic(url);
    let response: Response;
    try {
      response = await fetch(url, {
        redirect: "manual",
        headers: { "user-agent": USER_AGENT, accept, "accept-language": "en" },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      throw new PublicFetchError("The website didn't respond in time.", 502);
    }
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      url = new URL(location, url);
      continue;
    }
    const reader = response.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > maxBytes) {
          await reader.cancel();
          break;
        }
        chunks.push(value);
      }
    }
    const body = Buffer.concat(chunks);
    return { response, finalUrl: url.toString(), body, bytes: size, timeMs: Date.now() - began };
  }
  throw new PublicFetchError("Too many redirects.", 502);
}

// ───────────────────────────── HTML parsing (regex-based, no dependencies)

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

const stripTags = (s: string) => decode(s.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();

function attributes(tag: string) {
  const out: Record<string, string> = {};
  for (const match of tag.matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
    out[match[1].toLowerCase()] = decode(match[3] ?? match[4] ?? match[5] ?? "");
  }
  for (const match of tag.matchAll(/\s([\w-]+)(?=\s|\/?>)/g)) {
    if (!(match[1].toLowerCase() in out)) out[match[1].toLowerCase()] = "";
  }
  return out;
}

export function parseHtml(html: string, pageUrl: string) {
  const head = html.slice(0, 400_000);
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map((m) => attributes(m[0]));
  const linkTags = [...head.matchAll(/<link\b[^>]*>/gi)].map((m) => attributes(m[0]));
  const og: Record<string, string> = {};
  const twitter: Record<string, string> = {};
  let description = "";
  let robots = "";
  let viewport = "";
  let charset = "";
  for (const meta of metas) {
    const key = (meta.property || meta.name || "").toLowerCase();
    const content = (meta.content || "").trim();
    if (meta.charset) charset = meta.charset;
    if (meta["http-equiv"]?.toLowerCase() === "content-type" && /charset=/i.test(content)) charset = content.split(/charset=/i)[1];
    if (key.startsWith("og:") && !og[key]) og[key] = content;
    else if (key.startsWith("twitter:") && !twitter[key]) twitter[key] = content;
    else if (key === "description" && !description) description = content;
    else if (key === "robots" || key === "googlebot") robots = `${robots} ${content}`.trim();
    else if (key === "viewport") viewport = content;
  }
  const rel = (name: string) => linkTags.find((l) => (l.rel || "").toLowerCase().split(/\s+/).includes(name));
  const body = html.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<noscript\b[\s\S]*?<\/noscript>/gi, " ");
  const headings = [...body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)]
    .map((m) => ({ level: Number(m[1]), text: stripTags(m[2]).slice(0, 200) }))
    .filter((h) => h.text);
  const images = [...body.matchAll(/<img\b[^>]*>/gi)].map((m) => attributes(m[0]));
  const host = new URL(pageUrl).hostname.replace(/^www\./, "");
  const anchors = [...body.matchAll(/<a\b[^>]*>/gi)].map((m) => attributes(m[0])).filter((a) => a.href && !/^(#|javascript:|mailto:|tel:)/i.test(a.href));
  let internal = 0;
  let external = 0;
  let nofollow = 0;
  for (const a of anchors) {
    try {
      const target = new URL(a.href, pageUrl).hostname.replace(/^www\./, "");
      if (target === host) internal++;
      else external++;
      if (/nofollow/i.test(a.rel || "")) nofollow++;
    } catch {
      /* ignore malformed href */
    }
  }
  const jsonLdTypes = new Set<string>();
  for (const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (node: unknown) => {
        if (Array.isArray(node)) node.forEach(walk);
        else if (node && typeof node === "object") {
          const type = (node as Record<string, unknown>)["@type"];
          if (typeof type === "string") jsonLdTypes.add(type);
          else if (Array.isArray(type)) type.forEach((t) => typeof t === "string" && jsonLdTypes.add(t));
          Object.values(node as Record<string, unknown>).forEach(walk);
        }
      };
      walk(JSON.parse(m[1].trim()));
    } catch {
      /* invalid JSON-LD is reported as none */
    }
  }
  const title = stripTags(head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
  const lang = head.match(/<html\b[^>]*\blang=["']?([\w-]+)/i)?.[1] || "";
  const text = stripTags(body.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1] || body);
  return {
    title,
    description,
    canonical: rel("canonical")?.href || "",
    robots,
    lang,
    viewport,
    charset,
    favicon: (rel("icon") || rel("shortcut") || rel("apple-touch-icon"))?.href || "",
    headings: headings.slice(0, 100),
    images: { total: images.length, missingAlt: images.filter((i) => !("alt" in i)).length },
    links: { internal, external, nofollow },
    og,
    twitter,
    jsonLdTypes: [...jsonLdTypes].slice(0, 20),
    wordCount: text ? text.split(/\s+/).length : 0,
  };
}
