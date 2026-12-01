"use client";

/**
 * Link-in-bio pages live entirely in their URL (/tools/bio#v1.<data>), so
 * they need no account, database or server.
 */

export type BioLink = { label: string; url: string };
export type BioData = {
  name: string;
  bio: string;
  avatar: string;
  theme: string;
  links: BioLink[];
};

export const bioThemes: Record<string, { label: string; bg: string; text: string; button: string; buttonText: string; muted: string }> = {
  light: { label: "Light", bg: "#f5f5f5", text: "#0a0a0a", button: "#ffffff", buttonText: "#0a0a0a", muted: "#525252" },
  dark: { label: "Dark", bg: "#0a0a0a", text: "#fafafa", button: "#1f1f1f", buttonText: "#fafafa", muted: "#a3a3a3" },
  indigo: { label: "Indigo", bg: "linear-gradient(160deg,#312e81,#6366f1)", text: "#ffffff", button: "rgba(255,255,255,0.16)", buttonText: "#ffffff", muted: "#e0e7ff" },
  sunset: { label: "Sunset", bg: "linear-gradient(160deg,#f97316,#ec4899)", text: "#ffffff", button: "rgba(255,255,255,0.2)", buttonText: "#ffffff", muted: "#ffe4e6" },
  mint: { label: "Mint", bg: "#ecfdf5", text: "#064e3b", button: "#10b981", buttonText: "#ffffff", muted: "#047857" },
  paper: { label: "Paper", bg: "#faf7f0", text: "#292524", button: "#292524", buttonText: "#faf7f0", muted: "#78716c" },
};

export function safeUrl(url: string) {
  const value = url.trim();
  if (!value) return "";
  if (/^(mailto:|tel:)/i.test(value)) return value;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(withScheme);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromBase64Url = (text: string) =>
  Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export function encodeBio(data: BioData) {
  return `v1.${toBase64Url(new TextEncoder().encode(JSON.stringify(data)))}`;
}

export function decodeBio(hash: string): BioData | null {
  try {
    const raw = hash.replace(/^#/, "");
    if (!raw.startsWith("v1.")) return null;
    const data = JSON.parse(new TextDecoder().decode(fromBase64Url(raw.slice(3))));
    if (typeof data?.name !== "string" || !Array.isArray(data.links)) return null;
    return {
      name: String(data.name).slice(0, 80),
      bio: String(data.bio || "").slice(0, 300),
      avatar: /^data:image\/(png|jpeg|webp);base64,/.test(data.avatar) ? data.avatar : "",
      theme: bioThemes[data.theme] ? data.theme : "light",
      links: data.links
        .slice(0, 30)
        .map((l: BioLink) => ({ label: String(l.label || "").slice(0, 80), url: safeUrl(String(l.url || "")) }))
        .filter((l: BioLink) => l.url),
    };
  } catch {
    return null;
  }
}

export function BioPreview({ data, fullScreen }: { data: BioData; fullScreen?: boolean }) {
  const theme = bioThemes[data.theme] ?? bioThemes.light;
  return (
    <div className={`flex w-full justify-center px-5 py-12 ${fullScreen ? "min-h-screen" : "min-h-full"}`} style={{ background: theme.bg, color: theme.text }}>
      <div className='flex w-full max-w-md flex-col items-center text-center'>
        {data.avatar ? (
          <img src={data.avatar} alt='' className='size-24 rounded-full object-cover shadow' />
        ) : (
          <div className='flex size-24 items-center justify-center rounded-full text-3xl font-semibold' style={{ background: theme.button, color: theme.buttonText }}>
            {data.name.trim().charAt(0).toUpperCase() || "?"}
          </div>
        )}
        {fullScreen ? (
          <h1 className='mt-4 text-xl font-bold'>{data.name}</h1>
        ) : (
          <p className='mt-4 text-xl font-bold'>{data.name}</p>
        )}
        {data.bio && <p className='mt-2 text-sm leading-6 whitespace-pre-line' style={{ color: theme.muted }}>{data.bio}</p>}
        <ul className='mt-8 w-full space-y-3'>
          {data.links.filter((l) => safeUrl(l.url)).map((link, i) => (
            <li key={i}>
              <a
                href={safeUrl(link.url)}
                target='_blank'
                rel='noopener noreferrer nofollow'
                className='block w-full rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-sm transition-transform hover:scale-[1.02]'
                style={{ background: theme.button, color: theme.buttonText }}
              >
                {link.label || link.url}
              </a>
            </li>
          ))}
        </ul>
        <a href='https://trygenit.com/tools/link-in-bio' className='mt-10 text-xs opacity-60 hover:opacity-100'>
          Made with Genit Free Tools
        </a>
      </div>
    </div>
  );
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** A standalone HTML file of the page, to host anywhere. */
export function bioHtml(data: BioData) {
  const theme = bioThemes[data.theme] ?? bioThemes.light;
  const links = data.links
    .map((l) => ({ ...l, url: safeUrl(l.url) }))
    .filter((l) => l.url)
    .map((l) => `<a class="link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label || l.url)}</a>`)
    .join("\n      ");
  const avatar = data.avatar
    ? `<img class="avatar" src="${data.avatar}" alt="">`
    : `<div class="avatar initial">${escapeHtml(data.name.trim().charAt(0).toUpperCase() || "?")}</div>`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(data.name)}</title>
  <meta name="description" content="${escapeHtml(data.bio.slice(0, 160))}">
  <style>
    *{box-sizing:border-box}body{margin:0;min-height:100vh;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:${theme.bg};color:${theme.text};display:flex;justify-content:center;padding:48px 20px}
    main{width:100%;max-width:440px;text-align:center}.avatar{width:96px;height:96px;border-radius:50%;object-fit:cover;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:600;background:${theme.button};color:${theme.buttonText}}
    h1{font-size:20px;margin:16px 0 8px}p{color:${theme.muted};font-size:14px;line-height:1.6;white-space:pre-line}.links{margin-top:32px;display:grid;gap:12px}
    .link{display:block;padding:14px 20px;border-radius:16px;background:${theme.button};color:${theme.buttonText};text-decoration:none;font-weight:600;font-size:14px;box-shadow:0 1px 2px rgba(0,0,0,.08)}.link:hover{transform:scale(1.02)}
    footer{margin-top:40px;font-size:12px;opacity:.6}footer a{color:inherit}
  </style>
</head>
<body>
  <main>
    ${avatar}
    <h1>${escapeHtml(data.name)}</h1>
    ${data.bio ? `<p>${escapeHtml(data.bio)}</p>` : ""}
    <nav class="links">
      ${links}
    </nav>
    <footer><a href="https://trygenit.com/tools/link-in-bio">Made with Genit Free Tools</a></footer>
  </main>
</body>
</html>
`;
}
