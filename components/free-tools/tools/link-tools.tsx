"use client";

import { useEffect, useMemo, useState } from "react";
import { BioPreview, bioHtml, bioThemes, encodeBio, safeUrl, type BioData } from "../bio-page";
import {
  Button,
  ColorInput,
  CopyButton,
  DownloadButton,
  EmptyResult,
  Field,
  FileDrop,
  Note,
  Panel,
  ProgressBar,
  Select,
  TextArea,
  TextInput,
  Workspace,
  canvasToBlob,
  copyText,
  downloadBlob,
  downloadText,
  drawImageFit,
  loadImage,
  makeCanvas,
  useT,
} from "../ui";
import { renderQr } from "./design-tools";

function QrFor({ value, filename }: { value: string; filename: string }) {
  const t = useT();
  const [src, setSrc] = useState("");
  useEffect(() => {
    if (!value) return setSrc("");
    let alive = true;
    renderQr(value, { size: 480 }).then((c) => alive && setSrc(c.toDataURL()));
    return () => {
      alive = false;
    };
  }, [value]);
  if (!src) return null;
  return (
    <div className='flex items-center gap-4'>
      <img src={src} alt={t("QR code")} className='size-28 rounded-lg border border-neutral-200 dark:border-neutral-800' />
      <Button size='sm' variant='secondary' onClick={async () => downloadBlob(await canvasToBlob(await renderQr(value, { size: 1600 })), filename)}>
        {t("Download QR code")}
      </Button>
    </div>
  );
}

// ───────────────────────────── UTM builder

const utmPresets = [
  { value: "", label: "Choose a preset…", source: "", medium: "" },
  { value: "instagram-organic", label: "Instagram post / bio", source: "instagram", medium: "social" },
  { value: "facebook-organic", label: "Facebook post", source: "facebook", medium: "social" },
  { value: "linkedin-organic", label: "LinkedIn post", source: "linkedin", medium: "social" },
  { value: "x-organic", label: "X post", source: "x", medium: "social" },
  { value: "tiktok-organic", label: "TikTok bio", source: "tiktok", medium: "social" },
  { value: "youtube", label: "YouTube description", source: "youtube", medium: "video" },
  { value: "newsletter", label: "Email newsletter", source: "newsletter", medium: "email" },
  { value: "meta-ads", label: "Meta ads", source: "facebook", medium: "paid_social" },
  { value: "google-ads", label: "Google Ads", source: "google", medium: "cpc" },
  { value: "tiktok-ads", label: "TikTok ads", source: "tiktok", medium: "paid_social" },
  { value: "qr", label: "QR code / print", source: "qr", medium: "offline" },
  { value: "partner", label: "Partner or affiliate", source: "partner", medium: "referral" },
];

const clean = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "_");

export function buildUtm(base: string, fields: Record<string, string>) {
  const url = safeUrl(base);
  if (!url) return "";
  const parsed = new URL(url);
  for (const key of ["source", "medium", "campaign", "term", "content", "id"]) {
    const value = clean(fields[key] || "");
    if (value) parsed.searchParams.set(`utm_${key}`, value);
    else parsed.searchParams.delete(`utm_${key}`);
  }
  return parsed.toString();
}

export function UtmBuilder() {
  const t = useT();
  const [base, setBase] = useState("https://trygenit.com/tools");
  const [fields, setFields] = useState<Record<string, string>>({ source: "instagram", medium: "social", campaign: "spring_launch" });
  const [preset, setPreset] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const url = buildUtm(base, fields);
  const set = (key: string) => (e: { target: { value: string } }) => setFields((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem("genit-utm-history") || "[]"));
    } catch {
      /* storage blocked */
    }
  }, []);
  const remember = () => {
    const next = [url, ...history.filter((h) => h !== url)].slice(0, 10);
    setHistory(next);
    try {
      localStorage.setItem("genit-utm-history", JSON.stringify(next));
    } catch {
      /* storage blocked */
    }
  };

  return (
    <Workspace
      controls={
        <>
          <Field label={t("Page URL")}>
            <TextInput value={base} onChange={(e) => setBase(e.target.value)} placeholder='https://' />
          </Field>
          <Field label={t("Preset")}>
            <Select
              value={preset}
              onChange={(v) => {
                setPreset(v);
                const p = utmPresets.find((x) => x.value === v);
                if (p?.value) setFields((f) => ({ ...f, source: p.source, medium: p.medium }));
              }}
              options={utmPresets.map(({ value, label }) => ({ value, label }))}
            />
          </Field>
          <Field label={t("Source (required)")} hint={t("Where the traffic comes from, e.g. instagram")}>
            <TextInput value={fields.source || ""} onChange={set("source")} />
          </Field>
          <Field label={t("Medium (required)")} hint={t("The type of channel, e.g. social, email, cpc")}>
            <TextInput value={fields.medium || ""} onChange={set("medium")} />
          </Field>
          <Field label={t("Campaign (required)")}>
            <TextInput value={fields.campaign || ""} onChange={set("campaign")} />
          </Field>
          <Field label={t("Content (optional)")} hint={t("To tell apart links in the same campaign")}>
            <TextInput value={fields.content || ""} onChange={set("content")} />
          </Field>
          <Field label={t("Term (optional)")}>
            <TextInput value={fields.term || ""} onChange={set("term")} />
          </Field>
        </>
      }
      result={
        url ? (
          <div className='space-y-5'>
            <div>
              <p className='mb-2 text-xs font-semibold tracking-wide text-neutral-500 uppercase'>{t("Your tracked link")}</p>
              <p className='rounded-xl bg-neutral-100 p-4 font-mono text-sm break-all text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100' data-testid='utm-url'>
                {url}
              </p>
            </div>
            {(!fields.source?.trim() || !fields.medium?.trim() || !fields.campaign?.trim()) && <Note tone='error'>{t("Fill in source, medium and campaign.")}</Note>}
            <div className='flex flex-wrap gap-2'>
              <Button onClick={async () => { await copyText(url); remember(); }}>{t("Copy link")}</Button>
            </div>
            <QrFor value={url} filename='utm-qr-code.png' />
            {history.length > 0 && (
              <div>
                <p className='mb-2 text-xs font-semibold tracking-wide text-neutral-500 uppercase'>{t("Recent links")}</p>
                <ul className='space-y-1'>
                  {history.map((h) => (
                    <li key={h} className='flex items-center gap-2'>
                      <span className='min-w-0 flex-1 truncate font-mono text-xs text-neutral-600 dark:text-neutral-400'>{h}</span>
                      <CopyButton text={h} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <EmptyResult>{t("Enter a valid page URL.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Link in bio

async function shrinkAvatar(file: File) {
  const image = await loadImage(file);
  const { canvas, context } = makeCanvas(160, 160);
  drawImageFit(context, image, 0, 0, 160, 160, "cover");
  return canvas.toDataURL("image/jpeg", 0.8);
}

export function LinkInBioBuilder() {
  const t = useT();
  const [data, setData] = useState<BioData>({
    name: "Your Name",
    bio: "Creator · Marketer · Coffee lover",
    avatar: "",
    theme: "indigo",
    links: [
      { label: "My website", url: "https://trygenit.com" },
      { label: "Latest video", url: "https://youtube.com" },
      { label: "Email me", url: "mailto:you@example.com" },
    ],
  });
  const update = (patch: Partial<BioData>) => setData((d) => ({ ...d, ...patch }));
  const setLink = (i: number, patch: Partial<BioData["links"][number]>) =>
    update({ links: data.links.map((l, j) => (j === i ? { ...l, ...patch } : l)) });
  const shareUrl = typeof window === "undefined" ? "" : `${window.location.origin}/tools/bio#${encodeBio(data)}`;

  return (
    <Workspace
      controls={
        <>
          <Field label={t("Photo")}>
            <div className='flex items-center gap-2'>
              <FileDrop accept='image/*' compact onFiles={async ([f]) => update({ avatar: await shrinkAvatar(f) })} title={data.avatar ? t("Change photo") : t("Add a photo")} />
              {data.avatar && <Button size='sm' variant='ghost' onClick={() => update({ avatar: "" })}>{t("Remove")}</Button>}
            </div>
          </Field>
          <Field label={t("Name")}>
            <TextInput value={data.name} maxLength={80} onChange={(e) => update({ name: e.target.value })} />
          </Field>
          <Field label={t("Bio")}>
            <TextArea value={data.bio} maxLength={300} rows={3} onChange={(e) => update({ bio: e.target.value })} />
          </Field>
          <Field label={t("Theme")}>
            <Select value={data.theme} onChange={(theme) => update({ theme })} options={Object.entries(bioThemes).map(([value, th]) => ({ value, label: th.label }))} />
          </Field>
          <div className='space-y-3'>
            <p className='text-sm font-medium text-neutral-800 dark:text-neutral-200'>{t("Links")}</p>
            {data.links.map((link, i) => (
              <div key={i} className='space-y-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800'>
                <TextInput value={link.label} placeholder={t("Button text")} onChange={(e) => setLink(i, { label: e.target.value })} />
                <TextInput value={link.url} placeholder='https://' onChange={(e) => setLink(i, { url: e.target.value })} />
                {link.url && !safeUrl(link.url) && <p className='text-xs text-red-600'>{t("Enter a valid link.")}</p>}
                <div className='flex gap-1'>
                  <Button size='sm' variant='ghost' disabled={i === 0} onClick={() => { const l = [...data.links]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; update({ links: l }); }}>↑</Button>
                  <Button size='sm' variant='ghost' disabled={i === data.links.length - 1} onClick={() => { const l = [...data.links]; [l[i + 1], l[i]] = [l[i], l[i + 1]]; update({ links: l }); }}>↓</Button>
                  <Button size='sm' variant='ghost' onClick={() => update({ links: data.links.filter((_, j) => j !== i) })}>{t("Remove")}</Button>
                </div>
              </div>
            ))}
            <Button size='sm' variant='secondary' disabled={data.links.length >= 30} onClick={() => update({ links: [...data.links, { label: "", url: "" }] })}>
              + {t("Add link")}
            </Button>
          </div>
        </>
      }
      result={
        <div className='space-y-4'>
          <div className='flex flex-wrap gap-2'>
            <CopyButton text={shareUrl} label={t("Copy page link")} size='md' variant='primary' />
            <Button variant='secondary' onClick={() => window.open(shareUrl, "_blank", "noopener")}>{t("Open page")}</Button>
            <DownloadButton variant='secondary' onClick={() => downloadText(bioHtml(data), "link-in-bio.html", "text/html")}>{t("Download HTML")}</DownloadButton>
          </div>
          <div className='mx-auto h-[600px] max-w-sm overflow-y-auto rounded-[2rem] border-8 border-neutral-900 dark:border-neutral-700' data-testid='bio-preview'>
            <BioPreview data={data} />
          </div>
          <p className='text-xs text-neutral-500'>{t("Your page is saved inside its link. Editing creates a new link.")}</p>
        </div>
      }
    />
  );
}

// ───────────────────────────── WhatsApp link

export function whatsappLink(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  if (digits.length < 7) return "";
  return `https://wa.me/${digits}${message.trim() ? `?text=${encodeURIComponent(message.trim())}` : ""}`;
}

export function WhatsAppLinkGenerator() {
  const t = useT();
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("Hi! I'd like to know more about your services.");
  const link = whatsappLink(phone, message);
  const leadingZero = /^\s*0[1-9]/.test(phone);

  return (
    <Workspace
      controls={
        <>
          <Field label={t("Phone number with country code")} hint={t("For example +44 7700 900123 or +234 801 234 5678")}>
            <TextInput type='tel' value={phone} onChange={(e) => setPhone(e.target.value)} placeholder='+1 555 123 4567' />
          </Field>
          {leadingZero && <Note tone='error'>{t("Start with your country code instead of 0.")}</Note>}
          <Field label={t("Pre-filled message (optional)")}>
            <TextArea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} />
          </Field>
        </>
      }
      result={
        link ? (
          <div className='space-y-5'>
            <p className='rounded-xl bg-neutral-100 p-4 font-mono text-sm break-all dark:bg-neutral-900' data-testid='wa-link'>
              {link}
            </p>
            <div className='flex flex-wrap gap-2'>
              <CopyButton text={link} label={t("Copy link")} size='md' variant='primary' />
              <Button variant='secondary' onClick={() => window.open(link, "_blank", "noopener")}>{t("Test link")}</Button>
            </div>
            <QrFor value={link} filename='whatsapp-qr-code.png' />
          </div>
        ) : (
          <EmptyResult>{t("Enter your WhatsApp number to create a link.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Email signature

type Sig = Record<"name" | "title" | "company" | "phone" | "email" | "website" | "photo" | "linkedin" | "x" | "instagram" | "facebook" | "youtube" | "tiktok", string>;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function signatureHtml(sig: Sig, template: string, color: string) {
  const socials = (["linkedin", "x", "instagram", "facebook", "youtube", "tiktok"] as const)
    .filter((k) => safeUrl(sig[k]))
    .map((k) => `<a href="${esc(safeUrl(sig[k]))}" style="color:${color};text-decoration:none;font-weight:600;">${{ linkedin: "LinkedIn", x: "X", instagram: "Instagram", facebook: "Facebook", youtube: "YouTube", tiktok: "TikTok" }[k]}</a>`)
    .join(' <span style="color:#bbbbbb;">&nbsp;|&nbsp;</span> ');
  const contact = [
    sig.phone && `<a href="tel:${esc(sig.phone.replace(/[^\d+]/g, ""))}" style="color:#555555;text-decoration:none;">${esc(sig.phone)}</a>`,
    sig.email && `<a href="mailto:${esc(sig.email)}" style="color:#555555;text-decoration:none;">${esc(sig.email)}</a>`,
    safeUrl(sig.website) && `<a href="${esc(safeUrl(sig.website))}" style="color:#555555;text-decoration:none;">${esc(sig.website.replace(/^https?:\/\//, ""))}</a>`,
  ].filter(Boolean);
  const photo = safeUrl(sig.photo)
    ? `<img src="${esc(safeUrl(sig.photo))}" width="80" height="80" alt="" style="display:block;width:80px;height:80px;border-radius:${template === "square" ? "8px" : "40px"};object-fit:cover;">`
    : "";
  const nameBlock = `<div style="font-size:16px;font-weight:700;color:#111111;">${esc(sig.name)}</div>
<div style="font-size:13px;color:${color};font-weight:600;">${esc([sig.title, sig.company].filter(Boolean).join(" · "))}</div>`;
  const font = "font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#555555;";

  if (template === "stacked") {
    return `<table cellpadding="0" cellspacing="0" border="0" style="${font}"><tr><td>
${photo ? `${photo}<div style="height:10px"></div>` : ""}${nameBlock}
<div style="margin-top:6px;">${contact.join("<br>")}</div>
${socials ? `<div style="margin-top:8px;">${socials}</div>` : ""}
</td></tr></table>`;
  }
  if (template === "minimal") {
    return `<table cellpadding="0" cellspacing="0" border="0" style="${font}"><tr><td style="border-left:3px solid ${color};padding-left:12px;">
${nameBlock}
<div style="margin-top:4px;">${contact.join(' <span style="color:#bbbbbb;">&nbsp;|&nbsp;</span> ')}</div>
${socials ? `<div style="margin-top:6px;">${socials}</div>` : ""}
</td></tr></table>`;
  }
  return `<table cellpadding="0" cellspacing="0" border="0" style="${font}"><tr>
${photo ? `<td style="padding-right:16px;vertical-align:top;">${photo}</td>` : ""}
<td style="vertical-align:top;${photo ? `border-left:2px solid ${color};padding-left:16px;` : ""}">
${nameBlock}
<div style="margin-top:6px;">${contact.join("<br>")}</div>
${socials ? `<div style="margin-top:8px;">${socials}</div>` : ""}
</td></tr></table>`;
}

export function EmailSignatureGenerator() {
  const t = useT();
  const [sig, setSig] = useState<Sig>({
    name: "Alex Morgan",
    title: "Marketing Lead",
    company: "Your Company",
    phone: "+1 555 123 4567",
    email: "alex@yourcompany.com",
    website: "yourcompany.com",
    photo: "",
    linkedin: "linkedin.com/in/yourname",
    x: "",
    instagram: "",
    facebook: "",
    youtube: "",
    tiktok: "",
  });
  const [template, setTemplate] = useState("classic");
  const [color, setColor] = useState("#4f46e5");
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => signatureHtml(sig, template, color), [sig, template, color]);
  const set = (key: keyof Sig) => (e: { target: { value: string } }) => setSig((s) => ({ ...s, [key]: e.target.value }));

  const copyRich = async () => {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([[sig.name, [sig.title, sig.company].filter(Boolean).join(", "), sig.phone, sig.email, sig.website].filter(Boolean).join("\n")], { type: "text/plain" }),
        }),
      ]);
    } catch {
      const holder = document.createElement("div");
      holder.innerHTML = html;
      holder.style.position = "fixed";
      holder.style.left = "-9999px";
      document.body.appendChild(holder);
      const range = document.createRange();
      range.selectNodeContents(holder);
      const selection = window.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(range);
      document.execCommand("copy");
      selection.removeAllRanges();
      holder.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Workspace
      controls={
        <>
          {(["name", "title", "company", "phone", "email", "website"] as const).map((key) => (
            <Field key={key} label={t({ name: "Full name", title: "Job title", company: "Company", phone: "Phone", email: "Email", website: "Website" }[key])}>
              <TextInput value={sig[key]} onChange={set(key)} />
            </Field>
          ))}
          <Field label={t("Photo or logo URL")} hint={t("Email apps need a public image link, such as your LinkedIn or website photo.")}>
            <TextInput value={sig.photo} onChange={set("photo")} placeholder='https://' />
          </Field>
          <p className='text-sm font-medium text-neutral-800 dark:text-neutral-200'>{t("Social profiles")}</p>
          {(["linkedin", "x", "instagram", "facebook", "youtube", "tiktok"] as const).map((key) => (
            <TextInput key={key} value={sig[key]} onChange={set(key)} placeholder={`${{ linkedin: "LinkedIn", x: "X", instagram: "Instagram", facebook: "Facebook", youtube: "YouTube", tiktok: "TikTok" }[key]} URL`} aria-label={key} />
          ))}
        </>
      }
      result={
        <div className='space-y-5'>
          <div className='flex flex-wrap items-center gap-4'>
            <Select value={template} onChange={setTemplate} options={[{ value: "classic", label: "Classic" }, { value: "square", label: "Classic, square photo" }, { value: "stacked", label: "Stacked" }, { value: "minimal", label: "Minimal" }]} />
            <ColorInput value={color} onChange={setColor} label={t("Brand color")} />
          </div>
          <div className='rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800' data-testid='signature-preview'>
            <p className='mb-4 text-sm text-neutral-400'>{t("Best regards,")}</p>
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </div>
          <div className='flex flex-wrap gap-2'>
            <Button onClick={copyRich}>{copied ? t("Copied") : t("Copy signature")}</Button>
            <CopyButton text={html} label={t("Copy HTML")} size='md' />
          </div>
          <Panel className='space-y-2 text-sm text-neutral-600 dark:text-neutral-400'>
            <p><strong className='text-neutral-900 dark:text-white'>Gmail:</strong> {t("Settings → See all settings → Signature → paste.")}</p>
            <p><strong className='text-neutral-900 dark:text-white'>Outlook:</strong> {t("Settings → Mail → Compose and reply → Email signature → paste.")}</p>
            <p><strong className='text-neutral-900 dark:text-white'>Apple Mail:</strong> {t("Settings → Signatures → + → paste.")}</p>
          </Panel>
        </div>
      }
    />
  );
}

// ───────────────────────────── Page checkers (server fetch, no AI)

export type PageMeta = {
  url: string;
  finalUrl: string;
  status: number;
  timeMs: number;
  bytes: number;
  https: boolean;
  title: string;
  description: string;
  canonical: string;
  robots: string;
  xRobotsTag: string;
  lang: string;
  viewport: string;
  charset: string;
  favicon: string;
  headings: { level: number; text: string }[];
  images: { total: number; missingAlt: number };
  links: { internal: number; external: number; nofollow: number };
  og: Record<string, string>;
  twitter: Record<string, string>;
  jsonLdTypes: string[];
  wordCount: number;
};

function usePageMeta() {
  const t = useT();
  const [url, setUrl] = useState("");
  const [data, setData] = useState<PageMeta | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const check = async () => {
    setBusy(true);
    setError("");
    setData(null);
    try {
      const response = await fetch(`/api/free-tools/page-meta?url=${encodeURIComponent(url.trim())}`);
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "The page couldn't be checked.");
      setData(body);
    } catch (e) {
      setError(t((e as Error).message));
    } finally {
      setBusy(false);
    }
  };
  return { url, setUrl, data, error, busy, check };
}

function UrlForm({ state }: { state: ReturnType<typeof usePageMeta> }) {
  const t = useT();
  return (
    <form
      className='flex flex-col gap-2 sm:flex-row'
      onSubmit={(e) => {
        e.preventDefault();
        if (state.url.trim()) void state.check();
      }}
    >
      <TextInput value={state.url} onChange={(e) => state.setUrl(e.target.value)} placeholder='https://example.com' aria-label={t("Page URL")} className='flex-1' />
      <Button type='submit' disabled={!state.url.trim() || state.busy}>
        {state.busy ? t("Checking…") : t("Check")}
      </Button>
    </form>
  );
}

const absolute = (value: string, base: string) => {
  try {
    return new URL(value, base).toString();
  } catch {
    return "";
  }
};
const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

export function OpenGraphChecker() {
  const t = useT();
  const state = usePageMeta();
  const d = state.data;
  const card = d && {
    title: d.og["og:title"] || d.twitter["twitter:title"] || d.title,
    description: d.og["og:description"] || d.twitter["twitter:description"] || d.description,
    image: absolute(d.og["og:image"] || d.twitter["twitter:image"] || "", d.finalUrl),
    site: d.og["og:site_name"] || hostOf(d.finalUrl),
  };
  const checks = d
    ? [
        { tag: "og:title", ok: !!d.og["og:title"], note: d.og["og:title"] ? `${d.og["og:title"].length} ${t("characters")}${d.og["og:title"].length > 60 ? ` · ${t("may be cut off")}` : ""}` : t("Missing") },
        { tag: "og:description", ok: !!d.og["og:description"], note: d.og["og:description"] ? `${d.og["og:description"].length} ${t("characters")}` : t("Missing") },
        { tag: "og:image", ok: !!d.og["og:image"], note: d.og["og:image"] ? (d.og["og:image:width"] ? `${d.og["og:image:width"]}×${d.og["og:image:height"] || "?"}` : t("Size not declared; 1200×630 recommended")) : t("Missing, so most platforms show no image") },
        { tag: "og:url", ok: !!d.og["og:url"], note: d.og["og:url"] || t("Missing") },
        { tag: "og:type", ok: !!d.og["og:type"], note: d.og["og:type"] || t("Missing") },
        { tag: "twitter:card", ok: !!d.twitter["twitter:card"], note: d.twitter["twitter:card"] || t("Missing, so X shows a small card") },
      ]
    : [];

  return (
    <div className='space-y-5'>
      <Panel>
        <UrlForm state={state} />
      </Panel>
      {state.busy && <ProgressBar value={0.5} label={t("Fetching the page…")} />}
      {state.error && <Note tone='error'>{state.error}</Note>}
      {d && card && (
        <div className='grid grid-cols-1 gap-5 lg:grid-cols-2'>
          <Panel className='space-y-5'>
            <p className='text-xs font-semibold tracking-wide text-neutral-500 uppercase'>{t("Previews")}</p>
            {[
              { label: "Facebook / LinkedIn", wide: true },
              { label: "X (large card)", wide: true },
              { label: "WhatsApp / iMessage / Slack", wide: false },
            ].map((p) => (
              <div key={p.label}>
                <p className='mb-1.5 text-xs text-neutral-500'>{p.label}</p>
                <div className={`overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800 ${p.wide ? "" : "flex"}`}>
                  {card.image ? (
                    <img src={card.image} alt='' className={p.wide ? "aspect-[1.91/1] w-full bg-neutral-100 object-cover" : "size-24 shrink-0 bg-neutral-100 object-cover"} />
                  ) : (
                    <div className={`flex items-center justify-center bg-neutral-100 text-xs text-neutral-400 dark:bg-neutral-900 ${p.wide ? "aspect-[1.91/1] w-full" : "size-24 shrink-0"}`}>{t("No image")}</div>
                  )}
                  <div className='min-w-0 space-y-0.5 p-3'>
                    <p className='text-xs text-neutral-500 uppercase'>{card.site}</p>
                    <p className='line-clamp-2 text-sm font-semibold text-neutral-900 dark:text-white'>{card.title || t("No title")}</p>
                    <p className='line-clamp-2 text-xs text-neutral-500'>{card.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </Panel>
          <Panel>
            <p className='mb-3 text-xs font-semibold tracking-wide text-neutral-500 uppercase'>{t("Tags")}</p>
            <ul className='divide-y divide-neutral-200 dark:divide-neutral-800' data-testid='og-checks'>
              {checks.map((c) => (
                <li key={c.tag} className='flex items-start gap-3 py-2.5'>
                  <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-xs text-white ${c.ok ? "bg-emerald-500" : "bg-red-500"}`}>{c.ok ? "✓" : "✕"}</span>
                  <div className='min-w-0'>
                    <p className='font-mono text-sm text-neutral-900 dark:text-white'>{c.tag}</p>
                    <p className='text-xs break-words text-neutral-500'>{c.note}</p>
                  </div>
                </li>
              ))}
            </ul>
            <details className='mt-4'>
              <summary className='cursor-pointer text-sm text-neutral-600 dark:text-neutral-400'>{t("All social tags")}</summary>
              <ul className='mt-2 space-y-1 font-mono text-xs break-all text-neutral-600 dark:text-neutral-400'>
                {Object.entries({ ...d.og, ...d.twitter }).map(([k, v]) => (
                  <li key={k}>
                    <span className='text-neutral-900 dark:text-white'>{k}</span>: {v}
                  </li>
                ))}
              </ul>
            </details>
          </Panel>
        </div>
      )}
      {!d && !state.busy && !state.error && (
        <Panel>
          <EmptyResult>{t("Enter a URL to see its link previews.")}</EmptyResult>
        </Panel>
      )}
    </div>
  );
}

export function seoChecks(d: PageMeta) {
  const titleLen = d.title.length;
  const descLen = d.description.length;
  const h1s = d.headings.filter((h) => h.level === 1);
  const noindex = /noindex/i.test(`${d.robots} ${d.xRobotsTag}`);
  type Level = "pass" | "warn" | "fail";
  const c = (label: string, level: Level, detail: string, fix?: string) => ({ label, level, detail, fix });
  return [
    c("Page responds", d.status >= 200 && d.status < 300 ? "pass" : "fail", `HTTP ${d.status}`, "Make sure the page returns status 200."),
    c("HTTPS", d.https ? "pass" : "fail", d.https ? "Secure" : "Not secure", "Serve the page over HTTPS."),
    c("Title tag", !titleLen ? "fail" : titleLen < 30 || titleLen > 65 ? "warn" : "pass", titleLen ? `${titleLen} characters: “${d.title}”` : "Missing", "Write a unique title of 30–60 characters with your main keyword."),
    c("Meta description", !descLen ? "fail" : descLen < 70 || descLen > 165 ? "warn" : "pass", descLen ? `${descLen} characters` : "Missing", "Add a 120–160 character description that makes people click."),
    c("One H1 heading", h1s.length === 1 ? "pass" : h1s.length === 0 ? "fail" : "warn", h1s.length ? `${h1s.length} found: ${h1s.map((h) => h.text).join(" | ").slice(0, 140)}` : "None found", "Use exactly one H1 that describes the page."),
    c("Subheadings", d.headings.some((h) => h.level === 2) ? "pass" : "warn", `${d.headings.filter((h) => h.level === 2).length} H2`, "Break content into sections with H2 headings."),
    c("Image alt text", d.images.total === 0 || d.images.missingAlt === 0 ? "pass" : d.images.missingAlt / d.images.total > 0.3 ? "fail" : "warn", `${d.images.missingAlt} of ${d.images.total} images missing alt text`, "Describe every meaningful image with alt text."),
    c("Canonical tag", d.canonical ? "pass" : "warn", d.canonical || "Missing", "Add a canonical link to avoid duplicate content."),
    c("Indexable", noindex ? "fail" : "pass", noindex ? "noindex found" : "Search engines may index this page", "Remove noindex if you want this page in search results."),
    c("Mobile viewport", d.viewport ? "pass" : "fail", d.viewport || "Missing", 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.'),
    c("Language declared", d.lang ? "pass" : "warn", d.lang || "Missing", 'Add a lang attribute, such as <html lang="en">.'),
    c("Structured data", d.jsonLdTypes.length ? "pass" : "warn", d.jsonLdTypes.join(", ") || "None found", "Add JSON-LD schema such as Organization, Product, Article or FAQPage."),
    c("Open Graph tags", d.og["og:title"] && d.og["og:image"] ? "pass" : "warn", d.og["og:title"] ? "Present" : "Missing", "Add og:title, og:description and og:image for social sharing."),
    c("Content length", d.wordCount >= 300 ? "pass" : "warn", `${d.wordCount} words`, "Pages with more helpful content tend to rank better; aim for 300+ words."),
    c("Response time", d.timeMs < 800 ? "pass" : d.timeMs < 2000 ? "warn" : "fail", `${d.timeMs} ms`, "Speed up the server response with caching or a CDN."),
    c("HTML size", d.bytes < 500_000 ? "pass" : "warn", `${Math.round(d.bytes / 1024)} KB`, "Reduce inline scripts and styles."),
    c("Favicon", d.favicon ? "pass" : "warn", d.favicon ? "Found" : "Missing", "Add a favicon so your brand shows in tabs and search results."),
    c("Links", d.links.internal > 0 ? "pass" : "warn", `${d.links.internal} internal · ${d.links.external} external`, "Link to related pages on your site."),
    c("Character set", d.charset ? "pass" : "warn", d.charset || "Not declared", 'Add <meta charset="utf-8">.'),
    c("Twitter card", d.twitter["twitter:card"] ? "pass" : "warn", d.twitter["twitter:card"] || "Missing", 'Add <meta name="twitter:card" content="summary_large_image">.'),
  ];
}

export function SeoChecker() {
  const t = useT();
  const state = usePageMeta();
  const checks = state.data ? seoChecks(state.data) : [];
  const score = checks.length ? Math.round((checks.reduce((s, c) => s + (c.level === "pass" ? 1 : c.level === "warn" ? 0.5 : 0), 0) / checks.length) * 100) : 0;
  const order = { fail: 0, warn: 1, pass: 2 };

  return (
    <div className='space-y-5'>
      <Panel>
        <UrlForm state={state} />
      </Panel>
      {state.busy && <ProgressBar value={0.5} label={t("Checking the page…")} />}
      {state.error && <Note tone='error'>{state.error}</Note>}
      {state.data && (
        <div className='grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]'>
          <Panel className='space-y-4'>
            <p className='text-sm text-neutral-500'>{t("SEO score")}</p>
            <p className={`text-6xl font-bold tabular-nums ${score >= 80 ? "text-emerald-600" : score >= 55 ? "text-amber-500" : "text-red-600"}`} data-testid='score'>
              {score}
            </p>
            <p className='text-sm break-all text-neutral-600 dark:text-neutral-400'>{state.data.finalUrl}</p>
            <div className='flex gap-3 text-sm'>
              <span className='text-red-600'>{checks.filter((c) => c.level === "fail").length} {t("failed")}</span>
              <span className='text-amber-600'>{checks.filter((c) => c.level === "warn").length} {t("warnings")}</span>
              <span className='text-emerald-600'>{checks.filter((c) => c.level === "pass").length} {t("passed")}</span>
            </div>
            {state.data.headings.length > 0 && (
              <details>
                <summary className='cursor-pointer text-sm text-neutral-700 dark:text-neutral-300'>{t("Heading outline")}</summary>
                <ul className='mt-2 space-y-1 text-xs'>
                  {state.data.headings.slice(0, 40).map((h, i) => (
                    <li key={i} style={{ paddingInlineStart: (h.level - 1) * 12 }} className='text-neutral-600 dark:text-neutral-400'>
                      <span className='font-mono text-neutral-400'>H{h.level}</span> {h.text}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </Panel>
          <Panel>
            <ul className='divide-y divide-neutral-200 dark:divide-neutral-800' data-testid='seo-checks'>
              {[...checks].sort((a, b) => order[a.level] - order[b.level]).map((c) => (
                <li key={c.label} className='flex items-start gap-3 py-3'>
                  <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-xs text-white ${c.level === "pass" ? "bg-emerald-500" : c.level === "warn" ? "bg-amber-500" : "bg-red-500"}`}>{c.level === "pass" ? "✓" : c.level === "warn" ? "!" : "✕"}</span>
                  <div className='min-w-0'>
                    <p className='text-sm font-medium text-neutral-900 dark:text-white'>{t(c.label)}</p>
                    <p className='text-xs break-words text-neutral-500'>{c.detail}</p>
                    {c.level !== "pass" && c.fix && <p className='mt-1 text-xs text-neutral-700 dark:text-neutral-300'>{t(c.fix)}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}
      {!state.data && !state.busy && !state.error && (
        <Panel>
          <EmptyResult>{t("Enter a URL to check its on-page SEO.")}</EmptyResult>
        </Panel>
      )}
    </div>
  );
}
