"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Button,
  ColorInput,
  CopyButton,
  DownloadButton,
  EmptyResult,
  Field,
  FileDrop,
  Note,
  Range,
  Select,
  TextArea,
  TextInput,
  Workspace,
  canvasToBlob,
  downloadBlob,
  downloadText,
  drawImageFit,
  loadImage,
  makeCanvas,
  useCanvasPreview,
  useT,
  wrapLines,
} from "../ui";
import { roundRect } from "./image-tools";

// ───────────────────────────── YouTube Thumbnail Maker

const thumbLayouts = [
  { value: "left", label: "Text left" },
  { value: "center", label: "Text center" },
  { value: "bottom", label: "Text bottom bar" },
  { value: "split", label: "Split color panel" },
];

export function YouTubeThumbnailMaker() {
  const t = useT();
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [headline, setHeadline] = useState("I TRIED 50 FREE TOOLS");
  const [highlight, setHighlight] = useState("FREE");
  const [layout, setLayout] = useState("left");
  const [textColor, setTextColor] = useState("#ffffff");
  const [accent, setAccent] = useState("#facc15");
  const [panel, setPanel] = useState("#111111");
  const [darken, setDarken] = useState(35);
  const [size, setSize] = useState(100);

  const draw = (canvas: HTMLCanvasElement) => {
    const W = 1280;
    const H = 720;
    canvas.width = W;
    canvas.height = H;
    const c = canvas.getContext("2d")!;
    c.fillStyle = panel;
    c.fillRect(0, 0, W, H);
    const imageBox = layout === "split" ? { x: W * 0.45, w: W * 0.55 } : { x: 0, w: W };
    if (image) drawImageFit(c, image, imageBox.x, 0, imageBox.w, H, "cover");
    if (darken && layout !== "split") {
      const g = c.createLinearGradient(0, 0, layout === "left" ? W : 0, layout === "left" ? 0 : H);
      g.addColorStop(0, `rgba(0,0,0,${darken / 100})`);
      g.addColorStop(1, `rgba(0,0,0,${darken / 300})`);
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
    const area =
      layout === "center"
        ? { x: W * 0.08, y: H * 0.15, w: W * 0.84, h: H * 0.7, align: "center" as const }
        : layout === "bottom"
          ? { x: W * 0.05, y: H * 0.62, w: W * 0.9, h: H * 0.33, align: "center" as const }
          : { x: W * 0.05, y: H * 0.1, w: layout === "split" ? W * 0.38 : W * 0.55, h: H * 0.8, align: "left" as const };
    if (layout === "bottom") {
      c.fillStyle = panel;
      c.globalAlpha = 0.85;
      c.fillRect(0, H * 0.58, W, H * 0.42);
      c.globalAlpha = 1;
    }
    let fontSize = (layout === "bottom" ? 100 : 140) * (size / 100);
    let lines: string[] = [];
    for (; fontSize > 30; fontSize -= 4) {
      c.font = `900 ${fontSize}px Inter, 'Arial Black', system-ui, sans-serif`;
      lines = wrapLines(c, headline.toUpperCase(), area.w);
      if (lines.length * fontSize * 1.05 <= area.h) break;
    }
    const lh = fontSize * 1.05;
    let y = area.y + (area.h - lines.length * lh) / 2;
    c.textBaseline = "top";
    c.lineJoin = "round";
    c.lineWidth = fontSize / 6;
    c.strokeStyle = "#000";
    const marked = highlight.trim().toUpperCase();
    for (const line of lines) {
      const words = line.split(" ");
      const lineWidth = c.measureText(line).width;
      let x = area.align === "center" ? area.x + (area.w - lineWidth) / 2 : area.x;
      for (const word of words) {
        const w = c.measureText(`${word} `).width;
        c.fillStyle = marked && word.replace(/[^A-Z0-9]/g, "") === marked.replace(/[^A-Z0-9]/g, "") ? accent : textColor;
        c.strokeText(word, x, y);
        c.fillText(word, x, y);
        x += w;
      }
      y += lh;
    }
  };

  const ref = useCanvasPreview(draw, [image, headline, highlight, layout, textColor, accent, panel, darken, size]);

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept='image/*' onFiles={async ([f]) => setImage(await loadImage(f))} compact title={image ? t("Change background image") : t("Add a background image")} />
          <Field label={t("Headline")} hint={t("3–5 big words read best on phones.")}>
            <TextArea value={headline} onChange={(e) => setHeadline(e.target.value)} rows={2} />
          </Field>
          <Field label={t("Highlight word")}>
            <TextInput value={highlight} onChange={(e) => setHighlight(e.target.value)} />
          </Field>
          <Field label={t("Layout")}>
            <Select value={layout} onChange={setLayout} options={thumbLayouts} />
          </Field>
          <Field label={t("Text size")}>
            <Range value={size} min={50} max={140} onChange={setSize} format={(v) => `${v}%`} />
          </Field>
          {layout !== "split" && (
            <Field label={t("Darken background")}>
              <Range value={darken} min={0} max={80} onChange={setDarken} format={(v) => `${v}%`} />
            </Field>
          )}
          <div className='flex flex-wrap gap-4'>
            <ColorInput value={textColor} onChange={setTextColor} label={t("Text")} />
            <ColorInput value={accent} onChange={setAccent} label={t("Highlight")} />
            <ColorInput value={panel} onChange={setPanel} label={t("Panel")} />
          </div>
          <DownloadButton
            onClick={async () => {
              let quality = 0.92;
              let blob = await canvasToBlob(ref.current!, "image/jpeg", quality);
              while (blob.size > 2 * 1024 * 1024 && quality > 0.5) {
                quality -= 0.1;
                blob = await canvasToBlob(ref.current!, "image/jpeg", quality);
              }
              downloadBlob(blob, "youtube-thumbnail-1280x720.jpg");
            }}
          >
            {t("Download JPG")}
          </DownloadButton>
        </>
      }
      result={
        <div className='space-y-3'>
          <canvas ref={ref} className='w-full rounded-lg shadow-sm' />
          <div className='flex items-center gap-3'>
            <canvas
              ref={(small) => {
                if (small && ref.current) {
                  small.width = 320;
                  small.height = 180;
                  small.getContext("2d")!.drawImage(ref.current, 0, 0, 320, 180);
                }
              }}
              className='w-40 rounded-md'
            />
            <p className='text-xs text-neutral-500'>{t("How it looks at phone size in search results.")}</p>
          </div>
        </div>
      }
    />
  );
}

// ───────────────────────────── Color Palette Extractor

type Swatch = { r: number; g: number; b: number; share: number };

function extractPalette(image: HTMLImageElement, count: number): Swatch[] {
  const scale = Math.min(1, 160 / Math.max(image.width, image.height));
  const { canvas, context } = makeCanvas(image.width * scale, image.height * scale);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const pixels: number[][] = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    pixels.push([data[i], data[i + 1], data[i + 2]]);
  }
  if (!pixels.length) return [];
  // k-means++ style seeding: spread initial centers across the pixels.
  let centers = [pixels[Math.floor(pixels.length / 2)]];
  while (centers.length < count) {
    let best = pixels[0];
    let bestDistance = -1;
    for (let i = 0; i < pixels.length; i += 7) {
      const d = Math.min(...centers.map((c) => dist(c, pixels[i])));
      if (d > bestDistance) {
        bestDistance = d;
        best = pixels[i];
      }
    }
    centers.push(best);
  }
  let assignments = new Array(pixels.length).fill(0);
  for (let iteration = 0; iteration < 12; iteration++) {
    assignments = pixels.map((p) => {
      let index = 0;
      let min = Infinity;
      centers.forEach((c, i) => {
        const d = dist(c, p);
        if (d < min) {
          min = d;
          index = i;
        }
      });
      return index;
    });
    centers = centers.map((center, i) => {
      const members = pixels.filter((_, j) => assignments[j] === i);
      if (!members.length) return center;
      return [0, 1, 2].map((k) => members.reduce((s, m) => s + m[k], 0) / members.length);
    });
  }
  const counts = centers.map((_, i) => assignments.filter((a) => a === i).length);
  return centers
    .map((c, i) => ({ r: Math.round(c[0]), g: Math.round(c[1]), b: Math.round(c[2]), share: counts[i] / pixels.length }))
    .filter((s) => s.share > 0)
    .sort((a, b) => b.share - a.share);
}

const dist = (a: number[], b: number[]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
const hex = ({ r, g, b }: { r: number; g: number; b: number }) =>
  `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
function hsl({ r, g, b }: Swatch) {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === R ? (G - B) / d + (G < B ? 6 : 0) : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

export function ColorPaletteExtractor() {
  const t = useT();
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [preview, setPreview] = useState("");
  const [count, setCount] = useState(6);
  const palette = useMemo(() => (image ? extractPalette(image, count) : []), [image, count]);
  const css = `:root {\n${palette.map((s, i) => `  --color-${i + 1}: ${hex(s)};`).join("\n")}\n}`;

  return (
    <Workspace
      controls={
        <>
          <FileDrop
            accept='image/*'
            compact={!!image}
            onFiles={async ([f]) => {
              setPreview(URL.createObjectURL(f));
              setImage(await loadImage(f));
            }}
          />
          {preview && <img src={preview} alt='' className='max-h-48 w-full rounded-xl object-cover' />}
          <Field label={t("Number of colors")}>
            <Range value={count} min={3} max={12} onChange={setCount} />
          </Field>
          {palette.length > 0 && (
            <div className='flex flex-wrap gap-2'>
              <CopyButton text={css} label={t("Copy CSS variables")} />
              <CopyButton text={palette.map(hex).join(", ")} label={t("Copy HEX list")} />
              <Button size='sm' variant='secondary' onClick={() => downloadText(css, "palette.css", "text/css")}>
                {t("Download CSS")}
              </Button>
            </div>
          )}
        </>
      }
      result={
        palette.length ? (
          <div className='space-y-4'>
            <div className='flex h-20 overflow-hidden rounded-xl'>
              {palette.map((s) => (
                <div key={hex(s)} style={{ background: hex(s), flex: Math.max(s.share, 0.03) }} />
              ))}
            </div>
            <ul className='grid grid-cols-1 gap-3 sm:grid-cols-2' data-testid='palette'>
              {palette.map((s) => (
                <li key={hex(s)} className='flex items-center gap-3 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800'>
                  <span className='size-12 shrink-0 rounded-lg border border-black/5' style={{ background: hex(s) }} />
                  <div className='min-w-0 flex-1 text-xs text-neutral-600 dark:text-neutral-400'>
                    <p className='font-mono text-sm font-semibold text-neutral-950 dark:text-white'>{hex(s)}</p>
                    <p className='font-mono'>rgb({s.r}, {s.g}, {s.b})</p>
                    <p className='font-mono'>{hsl(s)}</p>
                    <p>{Math.round(s.share * 100)}%</p>
                  </div>
                  <CopyButton text={hex(s)} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <EmptyResult>{t("Upload an image to extract its colors.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── QR Code Generator

type QrKind = "url" | "text" | "wifi" | "email" | "phone" | "sms";

export function qrPayload(kind: QrKind, v: Record<string, string>) {
  const esc = (s = "") => s.replace(/([\\;,:"])/g, "\\$1");
  switch (kind) {
    case "url":
      return v.url?.trim() ? (/^[a-z]+:/i.test(v.url.trim()) ? v.url.trim() : `https://${v.url.trim()}`) : "";
    case "text":
      return v.text || "";
    case "wifi":
      return v.ssid ? `WIFI:T:${v.security || "WPA"};S:${esc(v.ssid)};P:${esc(v.password)};${v.hidden === "true" ? "H:true;" : ""};` : "";
    case "email":
      return v.email ? `mailto:${v.email}?subject=${encodeURIComponent(v.subject || "")}&body=${encodeURIComponent(v.body || "")}` : "";
    case "phone":
      return v.phone ? `tel:${v.phone.replace(/[^\d+]/g, "")}` : "";
    case "sms":
      return v.phone ? `SMSTO:${v.phone.replace(/[^\d+]/g, "")}:${v.body || ""}` : "";
  }
}

export async function renderQr(
  text: string,
  { size = 1024, dark = "#000000", light = "#ffffff", logo }: { size?: number; dark?: string; light?: string; logo?: HTMLImageElement | null }
) {
  const QRCode = (await import("qrcode")).default;
  const { canvas, context } = makeCanvas(size, size);
  await QRCode.toCanvas(canvas, text, { width: size, margin: 2, errorCorrectionLevel: logo ? "H" : "M", color: { dark, light } });
  if (logo) {
    const box = size * 0.22;
    const x = (size - box) / 2;
    context.fillStyle = light;
    roundRect(context, x - box * 0.08, x - box * 0.08, box * 1.16, box * 1.16, box * 0.15);
    context.fill();
    drawImageFit(context, logo, x, x, box, box, "contain");
  }
  return canvas;
}

export function QrCodeGenerator() {
  const t = useT();
  const [kind, setKind] = useState<QrKind>("url");
  const [values, setValues] = useState<Record<string, string>>({ url: "https://trygenit.com", security: "WPA" });
  const [dark, setDark] = useState("#000000");
  const [light, setLight] = useState("#ffffff");
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [preview, setPreview] = useState("");
  const payload = qrPayload(kind, values) || "";
  const set = (key: string) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: e.target.value }));

  useEffect(() => {
    if (!payload) {
      setPreview("");
      return;
    }
    let alive = true;
    renderQr(payload, { size: 640, dark, light, logo }).then((canvas) => alive && setPreview(canvas.toDataURL()));
    return () => {
      alive = false;
    };
  }, [payload, dark, light, logo]);

  const lowContrast = contrast(dark, light) < 3;

  return (
    <Workspace
      controls={
        <>
          <Field label={t("QR code type")}>
            <Select
              value={kind}
              onChange={setKind}
              options={[
                { value: "url", label: "Website link" },
                { value: "text", label: "Plain text" },
                { value: "wifi", label: "WiFi network" },
                { value: "email", label: "Email" },
                { value: "phone", label: "Phone call" },
                { value: "sms", label: "Text message" },
              ]}
            />
          </Field>
          {kind === "url" && (
            <Field label={t("Website URL")}>
              <TextInput value={values.url || ""} onChange={set("url")} placeholder='https://' />
            </Field>
          )}
          {kind === "text" && (
            <Field label={t("Text")}>
              <TextArea value={values.text || ""} onChange={set("text")} rows={3} />
            </Field>
          )}
          {kind === "wifi" && (
            <>
              <Field label={t("Network name (SSID)")}>
                <TextInput value={values.ssid || ""} onChange={set("ssid")} />
              </Field>
              <Field label={t("Password")}>
                <TextInput value={values.password || ""} onChange={set("password")} />
              </Field>
              <Field label={t("Security")}>
                <Select value={(values.security as "WPA") || "WPA"} onChange={(v) => setValues((s) => ({ ...s, security: v }))} options={[{ value: "WPA", label: "WPA/WPA2/WPA3" }, { value: "WEP", label: "WEP" }, { value: "nopass", label: "No password" }]} />
              </Field>
            </>
          )}
          {kind === "email" && (
            <>
              <Field label={t("Email address")}>
                <TextInput type='email' value={values.email || ""} onChange={set("email")} />
              </Field>
              <Field label={t("Subject")}>
                <TextInput value={values.subject || ""} onChange={set("subject")} />
              </Field>
              <Field label={t("Message")}>
                <TextArea value={values.body || ""} onChange={set("body")} rows={3} />
              </Field>
            </>
          )}
          {(kind === "phone" || kind === "sms") && (
            <Field label={t("Phone number with country code")}>
              <TextInput type='tel' value={values.phone || ""} onChange={set("phone")} placeholder='+1 555 123 4567' />
            </Field>
          )}
          {kind === "sms" && (
            <Field label={t("Message")}>
              <TextArea value={values.body || ""} onChange={set("body")} rows={3} />
            </Field>
          )}
          <div className='flex gap-4'>
            <ColorInput value={dark} onChange={setDark} label={t("Code")} />
            <ColorInput value={light} onChange={setLight} label={t("Background")} />
          </div>
          <div className='flex items-center gap-2'>
            <FileDrop accept='image/*' compact onFiles={async ([f]) => setLogo(await loadImage(f))} title={logo ? t("Change logo") : t("Add a center logo")} />
            {logo && <Button size='sm' variant='ghost' onClick={() => setLogo(null)}>{t("Remove")}</Button>}
          </div>
        </>
      }
      result={
        preview ? (
          <div className='flex flex-col items-center gap-4'>
            <img src={preview} alt={t("QR code preview")} data-testid='qr-preview' className='w-full max-w-xs rounded-xl border border-neutral-200 dark:border-neutral-800' />
            {lowContrast && <Note tone='error'>{t("The colors are too similar to scan reliably. Use a darker code color.")}</Note>}
            <div className='flex flex-wrap justify-center gap-2'>
              <DownloadButton onClick={async () => downloadBlob(await canvasToBlob(await renderQr(payload, { size: 2048, dark, light, logo })), "qr-code.png")}>PNG</DownloadButton>
              <DownloadButton
                variant='secondary'
                onClick={async () => {
                  const QRCode = (await import("qrcode")).default;
                  const svg = await QRCode.toString(payload, { type: "svg", margin: 2, errorCorrectionLevel: "M", color: { dark, light } });
                  downloadText(svg, "qr-code.svg", "image/svg+xml");
                }}
              >
                SVG
              </DownloadButton>
            </div>
            {logo && <p className='text-xs text-neutral-500'>{t("SVG downloads don't include the logo.")}</p>}
            <p className='max-w-sm text-center text-xs break-all text-neutral-500'>{payload}</p>
          </div>
        ) : (
          <EmptyResult>{t("Fill in the details to create your QR code.")}</EmptyResult>
        )
      }
    />
  );
}

function luminance(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(color.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

// ───────────────────────────── YouTube Thumbnail Downloader

export function youtubeId(input: string) {
  const text = input.trim();
  if (/^[\w-]{11}$/.test(text)) return text;
  try {
    const url = new URL(/^https?:/i.test(text) ? text : `https://${text}`);
    const host = url.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return url.pathname.slice(1, 12);
    if (host.endsWith("youtube.com") || host === "youtube-nocookie.com") {
      const v = url.searchParams.get("v");
      if (v) return v.slice(0, 11);
      const match = url.pathname.match(/\/(shorts|embed|live|v)\/([\w-]{11})/);
      if (match) return match[2];
    }
  } catch {
    return null;
  }
  return null;
}

const thumbQualities = [
  { key: "maxresdefault", label: "HD (1280×720)" },
  { key: "sddefault", label: "SD (640×480)" },
  { key: "hqdefault", label: "HQ (480×360)" },
  { key: "mqdefault", label: "MQ (320×180)" },
];

export function YouTubeThumbnailDownloader() {
  const t = useT();
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [missing, setMissing] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const id = submitted ? youtubeId(submitted) : null;

  const download = async (quality: string) => {
    if (!id) return;
    setBusy(quality);
    setError("");
    try {
      const response = await fetch(`/api/free-tools/youtube-thumbnail?id=${id}&quality=${quality}`);
      if (!response.ok) throw new Error();
      downloadBlob(await response.blob(), `youtube-${id}-${quality}.jpg`);
    } catch {
      setError(t("That thumbnail couldn't be downloaded. Try another size."));
    } finally {
      setBusy("");
    }
  };

  return (
    <Workspace
      controls={
        <form
          className='space-y-4'
          onSubmit={(event) => {
            event.preventDefault();
            setMissing([]);
            setSubmitted(input);
          }}
        >
          <Field label={t("YouTube video or Shorts link")}>
            <TextInput value={input} onChange={(e) => setInput(e.target.value)} placeholder='https://www.youtube.com/watch?v=…' />
          </Field>
          <Button type='submit' disabled={!input.trim()}>
            {t("Get thumbnails")}
          </Button>
          {submitted && !id && <Note tone='error'>{t("That doesn't look like a YouTube link.")}</Note>}
          <Note>{t("Thumbnails belong to their channel. Use them for reference or for your own videos.")}</Note>
        </form>
      }
      result={
        id ? (
          <div className='space-y-4'>
            {error && <Note tone='error'>{error}</Note>}
            <ul className='grid grid-cols-1 gap-4 sm:grid-cols-2' data-testid='thumbnails'>
              {thumbQualities
                .filter((q) => !missing.includes(q.key))
                .map((q) => (
                  <li key={q.key} className='space-y-2'>
                    <img
                      src={`https://i.ytimg.com/vi/${id}/${q.key}.jpg`}
                      alt={t(q.label)}
                      className='w-full rounded-lg border border-neutral-200 dark:border-neutral-800'
                      onLoad={(e) => {
                        // YouTube serves a 120×90 placeholder when a size doesn't exist.
                        if ((e.target as HTMLImageElement).naturalWidth <= 120) setMissing((m) => [...m, q.key]);
                      }}
                      onError={() => setMissing((m) => [...m, q.key])}
                    />
                    <div className='flex items-center justify-between'>
                      <span className='text-sm text-neutral-700 dark:text-neutral-300'>{t(q.label)}</span>
                      <Button size='sm' variant='secondary' disabled={!!busy} onClick={() => download(q.key)}>
                        {busy === q.key ? t("Downloading…") : t("Download")}
                      </Button>
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        ) : (
          <EmptyResult>{t("Paste a link to see the thumbnails.")}</EmptyResult>
        )
      }
    />
  );
}

