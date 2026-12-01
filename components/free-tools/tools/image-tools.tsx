"use client";

import { useEffect, useRef, useState } from "react";
import { getBackgroundRemover } from "../runtimes";
import {
  Button,
  ColorInput,
  DownloadButton,
  EmptyResult,
  Field,
  FileDrop,
  Note,
  ProgressBar,
  Range,
  Segmented,
  Select,
  TextArea,
  TextInput,
  Toggle,
  Workspace,
  baseName,
  canvasToBlob,
  checkerboard,
  downloadBlob,
  downloadZip,
  drawImageFit,
  formatBytes,
  imageExtension,
  loadImage,
  makeCanvas,
  useCanvasPreview,
  useObjectUrl,
  useT,
  wrapLines,
} from "../ui";

/** One uploaded image, decoded. */
function useSingleImage() {
  const [file, setFile] = useState<File | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState("");
  const take = async (files: File[]) => {
    const next = files[0];
    if (!next) return;
    setError("");
    try {
      const decoded = await decodeImageFile(next);
      setFile(next);
      setImage(decoded);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  return { file, image, error, take, reset: () => { setFile(null); setImage(null); } };
}

/** Decodes any browser image, plus iPhone HEIC/HEIF. */
async function decodeImageFile(file: File): Promise<HTMLImageElement> {
  if (/\.(heic|heif)$/i.test(file.name) || /heic|heif/i.test(file.type)) {
    const { default: heic2any } = await import("heic2any");
    const converted = await heic2any({ blob: file, toType: "image/png" });
    return loadImage(Array.isArray(converted) ? converted[0] : converted);
  }
  return loadImage(file);
}

const IMAGE_ACCEPT = "image/*,.heic,.heif";

// ───────────────────────────── Social Image Resizer

const socialSizes = [
  { id: "ig-portrait", label: "Instagram post (portrait)", w: 1080, h: 1350 },
  { id: "ig-square", label: "Instagram post (square)", w: 1080, h: 1080 },
  { id: "ig-story", label: "Instagram Story / Reel", w: 1080, h: 1920 },
  { id: "tiktok", label: "TikTok video cover", w: 1080, h: 1920 },
  { id: "fb-post", label: "Facebook post", w: 1200, h: 630 },
  { id: "fb-cover", label: "Facebook cover", w: 851, h: 315 },
  { id: "fb-story", label: "Facebook Story", w: 1080, h: 1920 },
  { id: "li-post", label: "LinkedIn post", w: 1200, h: 627 },
  { id: "li-square", label: "LinkedIn square post", w: 1080, h: 1080 },
  { id: "li-banner", label: "LinkedIn profile banner", w: 1584, h: 396 },
  { id: "li-company", label: "LinkedIn company cover", w: 1128, h: 191 },
  { id: "x-post", label: "X post image", w: 1600, h: 900 },
  { id: "x-header", label: "X header", w: 1500, h: 500 },
  { id: "yt-thumb", label: "YouTube thumbnail", w: 1280, h: 720 },
  { id: "yt-banner", label: "YouTube channel banner", w: 2560, h: 1440 },
  { id: "pin", label: "Pinterest pin", w: 1000, h: 1500 },
  { id: "threads", label: "Threads post", w: 1080, h: 1350 },
  { id: "profile", label: "Profile picture", w: 800, h: 800 },
  { id: "og", label: "Website link preview (OG)", w: 1200, h: 630 },
  { id: "wa-status", label: "WhatsApp Status", w: 1080, h: 1920 },
  { id: "snap", label: "Snapchat", w: 1080, h: 1920 },
  { id: "tw-card", label: "Twitch banner", w: 1200, h: 480 },
  { id: "email", label: "Email header", w: 600, h: 200 },
  { id: "hd", label: "Full HD (16:9)", w: 1920, h: 1080 },
  { id: "a4", label: "A4 at 150 DPI", w: 1240, h: 1754 },
];

type FitMode = "cover" | "color" | "blur";

async function renderResized(
  image: HTMLImageElement,
  w: number,
  h: number,
  mode: FitMode,
  color: string
) {
  const { canvas, context } = makeCanvas(w, h);
  if (mode === "cover") {
    drawImageFit(context, image, 0, 0, w, h, "cover");
  } else {
    if (mode === "blur") {
      context.filter = `blur(${Math.round(Math.max(w, h) / 40)}px) brightness(0.9)`;
      drawImageFit(context, image, -w * 0.05, -h * 0.05, w * 1.1, h * 1.1, "cover");
      context.filter = "none";
    } else {
      context.fillStyle = color;
      context.fillRect(0, 0, w, h);
    }
    drawImageFit(context, image, 0, 0, w, h, "contain");
  }
  return canvas;
}

export function SocialImageResizer() {
  const t = useT();
  const { file, image, error, take } = useSingleImage();
  const [selected, setSelected] = useState<string[]>(["ig-portrait", "ig-story", "li-post"]);
  const [mode, setMode] = useState<FitMode>("blur");
  const [color, setColor] = useState("#ffffff");
  const [format, setFormat] = useState<"image/jpeg" | "image/png">("image/jpeg");
  const [previewId, setPreviewId] = useState("ig-portrait");
  const [busy, setBusy] = useState(false);
  const preview = socialSizes.find((s) => s.id === previewId) ?? socialSizes[0];

  const previewRef = useCanvasPreview(
    async (target) => {
      if (!image) return;
      const out = await renderResized(image, preview.w, preview.h, mode, color);
      target.width = out.width;
      target.height = out.height;
      target.getContext("2d")!.drawImage(out, 0, 0);
    },
    [image, preview, mode, color]
  );

  const exportSizes = async (ids: string[]) => {
    if (!image || !file) return;
    setBusy(true);
    try {
      const files = [];
      for (const id of ids) {
        const size = socialSizes.find((s) => s.id === id)!;
        const canvas = await renderResized(image, size.w, size.h, mode, color);
        files.push({
          name: `${baseName(file.name)}-${size.id}-${size.w}x${size.h}.${imageExtension(format)}`,
          blob: await canvasToBlob(canvas, format, 0.92),
        });
      }
      if (files.length === 1) downloadBlob(files[0].blob, files[0].name);
      else await downloadZip(files, `${baseName(file.name)}-resized.zip`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={IMAGE_ACCEPT} onFiles={take} compact={!!image} hint={t("JPG, PNG, WebP or HEIC")} />
          {error && <Note tone='error'>{t(error)}</Note>}
          <Field label={t("How should the image fit?")}>
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: "cover", label: "Fill (crop)" },
                { value: "blur", label: "Fit + blur" },
                { value: "color", label: "Fit + color" },
              ]}
            />
          </Field>
          {mode === "color" && <ColorInput value={color} onChange={setColor} label={t("Background color")} />}
          <Field label={t("Format")}>
            <Segmented
              value={format}
              onChange={setFormat}
              options={[
                { value: "image/jpeg", label: "JPG" },
                { value: "image/png", label: "PNG" },
              ]}
            />
          </Field>
          <div>
            <div className='mb-2 flex items-center justify-between'>
              <span className='text-sm font-medium text-neutral-800 dark:text-neutral-200'>
                {t("Sizes")} ({selected.length})
              </span>
              <Button
                size='sm'
                variant='ghost'
                onClick={() =>
                  setSelected(selected.length === socialSizes.length ? [] : socialSizes.map((s) => s.id))
                }
              >
                {selected.length === socialSizes.length ? t("Clear") : t("Select all")}
              </Button>
            </div>
            <div className='max-h-72 space-y-1 overflow-y-auto pe-1'>
              {socialSizes.map((size) => (
                <div
                  key={size.id}
                  className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${previewId === size.id ? "bg-neutral-100 dark:bg-neutral-900" : ""}`}
                >
                  <input
                    type='checkbox'
                    aria-label={t(size.label)}
                    checked={selected.includes(size.id)}
                    onChange={(event) =>
                      setSelected(
                        event.target.checked
                          ? [...selected, size.id]
                          : selected.filter((id) => id !== size.id)
                      )
                    }
                    className='size-4 accent-neutral-950 dark:accent-white'
                  />
                  <button type='button' className='flex-1 text-start' onClick={() => setPreviewId(size.id)}>
                    <span className='text-neutral-800 dark:text-neutral-200'>{t(size.label)}</span>
                    <span className='ms-2 text-xs text-neutral-500 tabular-nums'>
                      {size.w}×{size.h}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
          <DownloadButton onClick={() => exportSizes(selected)} disabled={!image || !selected.length || busy}>
            {busy ? t("Preparing…") : selected.length > 1 ? t("Download all as ZIP") : t("Download")}
          </DownloadButton>
        </>
      }
      result={
        image ? (
          <div className='space-y-3'>
            <p className='text-sm text-neutral-600 dark:text-neutral-400'>
              {t("Preview")}: {t(preview.label)} · {preview.w}×{preview.h}
            </p>
            <div className={`flex items-center justify-center rounded-xl p-3 ${checkerboard}`}>
              <canvas ref={previewRef} className='max-h-[520px] max-w-full shadow-sm' />
            </div>
            <Button variant='secondary' size='sm' onClick={() => exportSizes([preview.id])} disabled={busy}>
              {t("Download this size")}
            </Button>
          </div>
        ) : (
          <EmptyResult>{t("Upload an image to preview every size.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Background Remover

export function BackgroundRemover() {
  const t = useT();
  const { file, image, error: loadError, take } = useSingleImage();
  const [cutout, setCutout] = useState<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "working" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [background, setBackground] = useState<"transparent" | "color">("transparent");
  const [color, setColor] = useState("#ffffff");

  useEffect(() => {
    if (!image) return;
    let cancelled = false;
    (async () => {
      setCutout(null);
      setError("");
      setStatus("loading");
      try {
        const remove = await getBackgroundRemover((value) => !cancelled && setProgress(value));
        if (cancelled) return;
        setStatus("working");
        const source = makeCanvas(image.width, image.height);
        source.context.drawImage(image, 0, 0);
        const result = await remove(source.canvas.toDataURL("image/png"));
        const raw = Array.isArray(result) ? result[0] : result;
        const mask: HTMLCanvasElement = raw.toCanvas();
        if (cancelled) return;
        setCutout(mask);
        setStatus("done");
      } catch (e) {
        if (cancelled) return;
        setStatus("idle");
        setError(e instanceof Error ? e.message : "Background removal failed.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [image]);

  const ref = useCanvasPreview(
    (target) => {
      if (!cutout) return;
      target.width = cutout.width;
      target.height = cutout.height;
      const context = target.getContext("2d")!;
      context.clearRect(0, 0, target.width, target.height);
      if (background === "color") {
        context.fillStyle = color;
        context.fillRect(0, 0, target.width, target.height);
      }
      context.drawImage(cutout, 0, 0);
    },
    [cutout, background, color]
  );

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={IMAGE_ACCEPT} onFiles={take} compact={!!image} hint={t("JPG, PNG, WebP or HEIC")} />
          {(loadError || error) && <Note tone='error'>{t(loadError || error)}</Note>}
          <Field label={t("Background")}>
            <Segmented
              value={background}
              onChange={setBackground}
              options={[
                { value: "transparent", label: "Transparent" },
                { value: "color", label: "Color" },
              ]}
            />
          </Field>
          {background === "color" && <ColorInput value={color} onChange={setColor} label={t("Background color")} />}
          <DownloadButton
            disabled={status !== "done"}
            onClick={async () => {
              if (!ref.current || !file) return;
              downloadBlob(await canvasToBlob(ref.current, "image/png"), `${baseName(file.name)}-no-background.png`);
            }}
          >
            {t("Download PNG")}
          </DownloadButton>
          <Note>{t("The model runs on your device. The first run downloads it once (about 45 MB).")}</Note>
        </>
      }
      result={
        !image ? (
          <EmptyResult>{t("Upload a photo to remove its background.")}</EmptyResult>
        ) : status === "loading" ? (
          <ProgressBar value={progress} label={t("Loading the background removal model…")} />
        ) : status === "working" ? (
          <ProgressBar value={0.7} label={t("Removing the background…")} />
        ) : cutout ? (
          <div className={`flex items-center justify-center rounded-xl p-3 ${checkerboard}`}>
            <canvas ref={ref} data-testid='result-canvas' className='max-h-[520px] max-w-full' />
          </div>
        ) : (
          <EmptyResult>{t("Something went wrong. Try another image.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Image Compressor and Converter

type Converted = { name: string; before: number; blob: Blob };

async function convertImage(
  file: File,
  type: string,
  quality: number,
  maxWidth: number
): Promise<Converted> {
  const image = await decodeImageFile(file);
  const scale = maxWidth && image.width > maxWidth ? maxWidth / image.width : 1;
  const { canvas, context } = makeCanvas(image.width * scale, image.height * scale);
  if (type === "image/jpeg") {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await canvasToBlob(canvas, type, quality);
  return { name: `${baseName(file.name)}.${imageExtension(type)}`, before: file.size, blob };
}

function BatchImageTool({ mode }: { mode: "compress" | "convert" }) {
  const t = useT();
  const [files, setFiles] = useState<File[]>([]);
  const [type, setType] = useState(mode === "compress" ? "image/webp" : "image/jpeg");
  const [quality, setQuality] = useState(mode === "compress" ? 0.75 : 0.92);
  const [maxWidth, setMaxWidth] = useState(mode === "compress" ? 2048 : 0);
  const [results, setResults] = useState<Converted[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    setBusy(true);
    setError("");
    const out: Converted[] = [];
    for (const file of files) {
      try {
        out.push(await convertImage(file, type, quality, maxWidth));
      } catch {
        setError(`${file.name}: ${t("This image couldn't be opened.")}`);
      }
    }
    setResults(out);
    setBusy(false);
  };

  useEffect(() => {
    if (files.length) void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, type, quality, maxWidth]);

  const totalBefore = results.reduce((sum, r) => sum + r.before, 0);
  const totalAfter = results.reduce((sum, r) => sum + r.blob.size, 0);

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={IMAGE_ACCEPT} multiple onFiles={(next) => setFiles((current) => [...current, ...next])} compact={!!files.length} hint={t("JPG, PNG, WebP, GIF, BMP or HEIC")} />
          <Field label={t("Output format")}>
            <Segmented
              value={type}
              onChange={setType}
              options={[
                { value: "image/jpeg", label: "JPG" },
                { value: "image/png", label: "PNG" },
                { value: "image/webp", label: "WebP" },
              ]}
            />
          </Field>
          {type !== "image/png" && (
            <Field label={t("Quality")}>
              <Range value={Math.round(quality * 100)} min={30} max={100} onChange={(v) => setQuality(v / 100)} format={(v) => `${v}%`} />
            </Field>
          )}
          <Field label={t("Maximum width")} hint={t("Larger images are scaled down. 0 keeps the original size.")}>
            <Select
              value={String(maxWidth)}
              onChange={(v) => setMaxWidth(Number(v))}
              options={[
                { value: "0", label: "Original size" },
                { value: "3840", label: "3840 px (4K)" },
                { value: "2048", label: "2048 px" },
                { value: "1920", label: "1920 px" },
                { value: "1280", label: "1280 px" },
                { value: "1080", label: "1080 px" },
                { value: "800", label: "800 px" },
              ]}
            />
          </Field>
          {files.length > 0 && (
            <Button variant='ghost' size='sm' onClick={() => { setFiles([]); setResults([]); }}>
              {t("Clear all")}
            </Button>
          )}
        </>
      }
      result={
        results.length ? (
          <div className='space-y-4'>
            {error && <Note tone='error'>{error}</Note>}
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <p className='text-sm text-neutral-700 dark:text-neutral-300' data-testid='summary'>
                {formatBytes(totalBefore)} → <strong>{formatBytes(totalAfter)}</strong>
                {totalBefore > 0 && (
                  <span className='ms-2 text-emerald-600 dark:text-emerald-400'>
                    {totalAfter <= totalBefore
                      ? `−${Math.floor((1 - totalAfter / totalBefore) * 100)}%`
                      : `+${Math.round((totalAfter / totalBefore - 1) * 100)}%`}
                  </span>
                )}
              </p>
              <DownloadButton
                disabled={busy}
                onClick={() =>
                  results.length === 1
                    ? downloadBlob(results[0].blob, results[0].name)
                    : downloadZip(results, mode === "compress" ? "compressed-images.zip" : "converted-images.zip")
                }
              >
                {results.length > 1 ? t("Download all as ZIP") : t("Download")}
              </DownloadButton>
            </div>
            <ul className='divide-y divide-neutral-200 dark:divide-neutral-800'>
              {results.map((result, index) => (
                <ResultRow key={index} result={result} />
              ))}
            </ul>
          </div>
        ) : busy ? (
          <ProgressBar value={0.5} label={t("Processing…")} />
        ) : (
          <EmptyResult>{t("Add images to start.")}</EmptyResult>
        )
      }
    />
  );
}

function ResultRow({ result }: { result: Converted }) {
  const t = useT();
  const url = useObjectUrl(result.blob);
  return (
    <li className='flex items-center gap-3 py-3'>
      {url && <img src={url} alt='' className='size-12 rounded-lg object-cover' />}
      <div className='min-w-0 flex-1'>
        <p className='truncate text-sm font-medium text-neutral-900 dark:text-white'>{result.name}</p>
        <p className='text-xs text-neutral-500'>
          {formatBytes(result.before)} → {formatBytes(result.blob.size)}
        </p>
      </div>
      <Button size='sm' variant='secondary' onClick={() => downloadBlob(result.blob, result.name)}>
        {t("Download")}
      </Button>
    </li>
  );
}

export const ImageCompressor = () => <BatchImageTool mode='compress' />;
export const ImageConverter = () => <BatchImageTool mode='convert' />;

// ───────────────────────────── Image Cropper

const cropShapes = [
  { value: "circle", label: "Circle", ratio: 1 },
  { value: "1:1", label: "1:1", ratio: 1 },
  { value: "4:5", label: "4:5", ratio: 4 / 5 },
  { value: "16:9", label: "16:9", ratio: 16 / 9 },
  { value: "9:16", label: "9:16", ratio: 9 / 16 },
  { value: "3:1", label: "3:1", ratio: 3 },
];

export function ImageCropper() {
  const t = useT();
  const { file, image, error, take } = useSingleImage();
  const [shape, setShape] = useState("circle");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const ratio = cropShapes.find((s) => s.value === shape)!.ratio;
  const viewW = 360;
  const viewH = viewW / ratio;

  useEffect(() => setOffset({ x: 0, y: 0 }), [image, shape]);

  const geometry = (outW: number) => {
    if (!image) return null;
    const k = outW / viewW;
    const s = Math.max(viewW / image.width, viewH / image.height) * zoom;
    const maxX = Math.max(0, (image.width * s - viewW) / 2);
    const maxY = Math.max(0, (image.height * s - viewH) / 2);
    const ox = Math.max(-maxX, Math.min(maxX, offset.x));
    const oy = Math.max(-maxY, Math.min(maxY, offset.y));
    return {
      k,
      x: (viewW / 2 - (image.width * s) / 2 + ox) * k,
      y: (viewH / 2 - (image.height * s) / 2 + oy) * k,
      w: image.width * s * k,
      h: image.height * s * k,
    };
  };

  const render = (outW: number, preview: boolean) => {
    const g = geometry(outW)!;
    const { canvas, context } = makeCanvas(outW, outW / ratio);
    context.save();
    if (shape === "circle" && !preview) {
      context.beginPath();
      context.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2, 0, Math.PI * 2);
      context.clip();
    }
    context.drawImage(image!, g.x, g.y, g.w, g.h);
    context.restore();
    return canvas;
  };

  const ref = useCanvasPreview(
    (target) => {
      if (!image) return;
      const out = render(viewW * 2, true);
      target.width = out.width;
      target.height = out.height;
      target.getContext("2d")!.drawImage(out, 0, 0);
    },
    [image, zoom, offset, shape]
  );

  const sourceWidth = image ? viewW / (Math.max(viewW / image.width, viewH / image.height) * zoom) : 0;
  const outputWidth = Math.round(Math.min(2048, Math.max(400, sourceWidth)));

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={IMAGE_ACCEPT} onFiles={take} compact={!!image} />
          {error && <Note tone='error'>{t(error)}</Note>}
          <Field label={t("Shape")}>
            <Segmented value={shape} onChange={setShape} options={cropShapes.map(({ value, label }) => ({ value, label }))} />
          </Field>
          <Field label={t("Zoom")}>
            <Range value={zoom} min={1} max={4} step={0.01} onChange={setZoom} format={(v) => `${v.toFixed(1)}×`} />
          </Field>
          <DownloadButton
            disabled={!image}
            onClick={async () => {
              const out = render(outputWidth, false);
              downloadBlob(await canvasToBlob(out, "image/png"), `${baseName(file!.name)}-${shape.replace(":", "x")}.png`);
            }}
          >
            {t("Download PNG")}
          </DownloadButton>
          {image && <p className='text-xs text-neutral-500'>{t("Output")}: {outputWidth}×{Math.round(outputWidth / ratio)} px</p>}
        </>
      }
      result={
        image ? (
          <div className='flex flex-col items-center gap-3'>
            <div
              className={`relative touch-none overflow-hidden ${shape === "circle" ? "rounded-full" : "rounded-lg"} cursor-grab active:cursor-grabbing ${checkerboard}`}
              style={{ width: "min(100%, 360px)", aspectRatio: String(ratio) }}
              onPointerDown={(event) => {
                (event.target as HTMLElement).setPointerCapture(event.pointerId);
                drag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
              }}
              onPointerMove={(event) => {
                if (!drag.current) return;
                const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
                const k = viewW / box.width;
                setOffset({
                  x: drag.current.ox + (event.clientX - drag.current.x) * k,
                  y: drag.current.oy + (event.clientY - drag.current.y) * k,
                });
              }}
              onPointerUp={() => (drag.current = null)}
            >
              <canvas ref={ref} className='size-full' />
            </div>
            <p className='text-xs text-neutral-500'>{t("Drag to reposition. Use the slider to zoom.")}</p>
          </div>
        ) : (
          <EmptyResult>{t("Upload an image to crop it.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Watermark

const positions = [
  "top-left", "top-center", "top-right",
  "middle-left", "center", "middle-right",
  "bottom-left", "bottom-center", "bottom-right",
] as const;
type Position = (typeof positions)[number];

function anchor(position: Position, W: number, H: number, w: number, h: number, margin: number) {
  const [v, hz] = position === "center" ? ["middle", "center"] : position.split("-");
  const x = hz === "left" ? margin : hz === "right" ? W - w - margin : (W - w) / 2;
  const y = v === "top" ? margin : v === "bottom" ? H - h - margin : (H - h) / 2;
  return { x, y };
}

export function PositionPicker({ value, onChange }: { value: Position; onChange: (p: Position) => void }) {
  const t = useT();
  return (
    <div className='grid w-28 grid-cols-3 gap-1' role='radiogroup' aria-label={t("Position")}>
      {positions.map((p) => (
        <button
          key={p}
          type='button'
          role='radio'
          aria-checked={value === p}
          aria-label={p}
          onClick={() => onChange(p)}
          className={`aspect-square rounded-md border ${value === p ? "border-neutral-950 bg-neutral-950 dark:border-white dark:bg-white" : "border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"}`}
        />
      ))}
    </div>
  );
}

export function WatermarkImage() {
  const t = useT();
  const { file, image, error, take } = useSingleImage();
  const [text, setText] = useState("© Your Brand");
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [position, setPosition] = useState<Position>("bottom-right");
  const [size, setSize] = useState(5);
  const [opacity, setOpacity] = useState(0.6);
  const [color, setColor] = useState("#ffffff");
  const [tile, setTile] = useState(false);

  const draw = (canvas: HTMLCanvasElement) => {
    if (!image) return;
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const W = image.width;
    const H = image.height;
    const fontSize = Math.max(12, (Math.min(W, H) * size) / 100);
    const margin = fontSize;
    context.globalAlpha = opacity;
    context.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
    context.textBaseline = "top";
    const textW = text ? context.measureText(text).width : 0;
    const logoH = logo ? fontSize * 2 : 0;
    const logoW = logo ? (logo.width / logo.height) * logoH : 0;
    const gap = logo && text ? fontSize / 2 : 0;
    const blockW = logoW + gap + textW;
    const blockH = Math.max(logoH, fontSize);
    const stamp = (x: number, y: number) => {
      if (logo) context.drawImage(logo, x, y + (blockH - logoH) / 2, logoW, logoH);
      if (text) {
        context.fillStyle = color;
        context.shadowColor = "rgba(0,0,0,0.35)";
        context.shadowBlur = fontSize / 6;
        context.fillText(text, x + logoW + gap, y + (blockH - fontSize) / 2);
        context.shadowBlur = 0;
      }
    };
    if (tile) {
      context.save();
      context.translate(W / 2, H / 2);
      context.rotate(-Math.PI / 6);
      const stepX = blockW + fontSize * 4;
      const stepY = blockH + fontSize * 4;
      const span = Math.hypot(W, H);
      for (let y = -span; y < span; y += stepY) {
        for (let x = -span; x < span; x += stepX) stamp(x + ((y / stepY) % 2 ? stepX / 2 : 0), y);
      }
      context.restore();
    } else {
      const { x, y } = anchor(position, W, H, blockW, blockH, margin);
      stamp(x, y);
    }
    context.globalAlpha = 1;
  };

  const ref = useCanvasPreview(draw, [image, text, logo, position, size, opacity, color, tile]);

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={IMAGE_ACCEPT} onFiles={take} compact={!!image} title={image ? t("Change photo") : undefined} />
          {error && <Note tone='error'>{t(error)}</Note>}
          <Field label={t("Watermark text")}>
            <TextInput value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <Field label={t("Logo (optional)")}>
            <div className='flex items-center gap-2'>
              <FileDrop accept='image/*' compact onFiles={async ([f]) => setLogo(await loadImage(f))} title={logo ? t("Change logo") : t("Add a logo")} />
              {logo && <Button size='sm' variant='ghost' onClick={() => setLogo(null)}>{t("Remove")}</Button>}
            </div>
          </Field>
          <Toggle checked={tile} onChange={setTile} label={t("Tile across the whole image")} />
          {!tile && (
            <Field label={t("Position")}>
              <PositionPicker value={position} onChange={setPosition} />
            </Field>
          )}
          <Field label={t("Size")}>
            <Range value={size} min={2} max={15} step={0.5} onChange={setSize} format={(v) => `${v}%`} />
          </Field>
          <Field label={t("Opacity")}>
            <Range value={Math.round(opacity * 100)} min={10} max={100} onChange={(v) => setOpacity(v / 100)} format={(v) => `${v}%`} />
          </Field>
          <ColorInput value={color} onChange={setColor} label={t("Text color")} />
          <DownloadButton
            disabled={!image}
            onClick={async () => {
              const type = file?.type === "image/png" ? "image/png" : "image/jpeg";
              downloadBlob(await canvasToBlob(ref.current!, type, 0.92), `${baseName(file!.name)}-watermarked.${imageExtension(type)}`);
            }}
          >
            {t("Download")}
          </DownloadButton>
        </>
      }
      result={
        image ? (
          <div className='flex justify-center'>
            <canvas ref={ref} className='max-h-[560px] max-w-full rounded-lg' />
          </div>
        ) : (
          <EmptyResult>{t("Upload a photo to add a watermark.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Quote Card Maker

const quoteStyles = [
  { value: "minimal", label: "Minimal" },
  { value: "bold", label: "Bold" },
  { value: "serif", label: "Editorial" },
  { value: "card", label: "Card" },
  { value: "split", label: "Accent bar" },
  { value: "gradient", label: "Gradient" },
];
const quoteSizes = [
  { value: "1080x1350", label: "Portrait 4:5" },
  { value: "1080x1080", label: "Square 1:1" },
  { value: "1080x1920", label: "Story 9:16" },
  { value: "1200x675", label: "Landscape 16:9" },
];

export function QuoteCardMaker() {
  const t = useT();
  const [quote, setQuote] = useState("The best marketing doesn't feel like marketing.");
  const [author, setAuthor] = useState("Tom Fishburne");
  const [handle, setHandle] = useState("@yourbrand");
  const [style, setStyle] = useState("minimal");
  const [size, setSize] = useState("1080x1350");
  const [bg, setBg] = useState("#0a0a0a");
  const [fg, setFg] = useState("#ffffff");
  const [accent, setAccent] = useState("#6366f1");

  const draw = (canvas: HTMLCanvasElement) => {
    const [W, H] = size.split("x").map(Number);
    canvas.width = W;
    canvas.height = H;
    const c = canvas.getContext("2d")!;
    const pad = W * 0.1;
    if (style === "gradient") {
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, bg);
      g.addColorStop(1, accent);
      c.fillStyle = g;
    } else c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    let left = pad;
    let maxW = W - pad * 2;
    if (style === "card") {
      c.fillStyle = fg;
      c.globalAlpha = 0.08;
      roundRect(c, pad * 0.6, pad * 0.6, W - pad * 1.2, H - pad * 1.2, W * 0.04);
      c.fill();
      c.globalAlpha = 1;
    }
    if (style === "split") {
      c.fillStyle = accent;
      c.fillRect(pad, pad, W * 0.015, H - pad * 2);
      left = pad + W * 0.06;
      maxW = W - left - pad;
    }
    const family = style === "serif" ? "Georgia, 'Instrument Serif', serif" : "Inter, system-ui, sans-serif";
    const weight = style === "bold" ? 800 : style === "serif" ? 400 : 600;
    let fontSize = W * (style === "bold" ? 0.085 : 0.07);
    let lines: string[] = [];
    for (; fontSize > W * 0.03; fontSize *= 0.92) {
      c.font = `${style === "serif" ? "italic " : ""}${weight} ${fontSize}px ${family}`;
      lines = wrapLines(c, `“${quote}”`, maxW);
      if (lines.length * fontSize * 1.25 < H - pad * 3.2) break;
    }
    const lineH = fontSize * 1.25;
    const blockH = lines.length * lineH + fontSize * 1.6;
    let y = (H - blockH) / 2;
    c.fillStyle = fg;
    c.textBaseline = "top";
    c.textAlign = style === "bold" || style === "split" ? "left" : "center";
    const x = c.textAlign === "center" ? W / 2 : left;
    for (const line of lines) {
      c.fillText(line, x, y);
      y += lineH;
    }
    if (author) {
      c.font = `500 ${fontSize * 0.5}px Inter, system-ui, sans-serif`;
      c.fillStyle = style === "gradient" ? fg : accent;
      c.fillText(`— ${author}`, x, y + fontSize * 0.6);
    }
    if (handle) {
      c.font = `500 ${W * 0.028}px Inter, system-ui, sans-serif`;
      c.globalAlpha = 0.7;
      c.fillStyle = fg;
      c.textAlign = "center";
      c.fillText(handle, W / 2, H - pad * 0.9);
      c.globalAlpha = 1;
    }
  };

  const ref = useCanvasPreview(draw, [quote, author, handle, style, size, bg, fg, accent]);

  return (
    <Workspace
      controls={
        <>
          <Field label={t("Quote")}>
            <TextArea value={quote} onChange={(e) => setQuote(e.target.value)} rows={4} />
          </Field>
          <Field label={t("Author")}>
            <TextInput value={author} onChange={(e) => setAuthor(e.target.value)} />
          </Field>
          <Field label={t("Handle or website")}>
            <TextInput value={handle} onChange={(e) => setHandle(e.target.value)} />
          </Field>
          <Field label={t("Style")}>
            <Select value={style} onChange={setStyle} options={quoteStyles} />
          </Field>
          <Field label={t("Size")}>
            <Select value={size} onChange={setSize} options={quoteSizes} />
          </Field>
          <div className='flex flex-wrap gap-4'>
            <ColorInput value={bg} onChange={setBg} label={t("Background")} />
            <ColorInput value={fg} onChange={setFg} label={t("Text")} />
            <ColorInput value={accent} onChange={setAccent} label={t("Accent")} />
          </div>
          <DownloadButton onClick={async () => downloadBlob(await canvasToBlob(ref.current!), `quote-${size}.png`)}>
            {t("Download PNG")}
          </DownloadButton>
        </>
      }
      result={
        <div className='flex justify-center'>
          <canvas ref={ref} className='max-h-[600px] max-w-full rounded-lg shadow-sm' />
        </div>
      }
    />
  );
}

export function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

// ───────────────────────────── Carousel Splitter and Grid Maker

async function sliceImage(
  image: HTMLImageElement,
  cols: number,
  rows: number,
  tileRatio: number,
  type: string
) {
  // Crop the source (centered) to the full grid's aspect ratio, then cut tiles.
  const gridRatio = (cols * tileRatio) / rows;
  let sw = image.width;
  let sh = image.width / gridRatio;
  if (sh > image.height) {
    sh = image.height;
    sw = image.height * gridRatio;
  }
  const sx = (image.width - sw) / 2;
  const sy = (image.height - sh) / 2;
  const tileSW = sw / cols;
  const tileSH = sh / rows;
  const outW = Math.min(1080, Math.round(tileSW)) || 1080;
  const outH = Math.round(outW / tileRatio);
  const tiles: { row: number; col: number; blob: Blob; url: string }[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const { canvas, context } = makeCanvas(outW, outH);
      context.imageSmoothingQuality = "high";
      context.drawImage(image, sx + col * tileSW, sy + row * tileSH, tileSW, tileSH, 0, 0, outW, outH);
      const blob = await canvasToBlob(canvas, type, 0.95);
      tiles.push({ row, col, blob, url: URL.createObjectURL(blob) });
    }
  }
  return tiles;
}

export function CarouselSplitter() {
  const t = useT();
  const { file, image, error, take } = useSingleImage();
  const [count, setCount] = useState(3);
  const [shape, setShape] = useState<"1" | "0.8">("1");
  const [tiles, setTiles] = useState<Awaited<ReturnType<typeof sliceImage>>>([]);

  useEffect(() => {
    if (!image) return;
    let alive = true;
    sliceImage(image, count, 1, Number(shape), "image/jpeg").then((next) => alive && setTiles(next));
    return () => {
      alive = false;
    };
  }, [image, count, shape]);
  useEffect(() => () => tiles.forEach((tile) => URL.revokeObjectURL(tile.url)), [tiles]);

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={IMAGE_ACCEPT} onFiles={take} compact={!!image} hint={t("Wide images and panoramas work best")} />
          {error && <Note tone='error'>{t(error)}</Note>}
          <Field label={t("Number of slides")}>
            <Range value={count} min={2} max={10} onChange={setCount} />
          </Field>
          <Field label={t("Slide shape")}>
            <Segmented value={shape} onChange={setShape} options={[{ value: "1", label: "Square 1:1" }, { value: "0.8", label: "Portrait 4:5" }]} />
          </Field>
          <DownloadButton
            disabled={!tiles.length}
            onClick={() => downloadZip(tiles.map((tile) => ({ name: `${baseName(file!.name)}-slide-${tile.col + 1}.jpg`, blob: tile.blob })), `${baseName(file!.name)}-carousel.zip`)}
          >
            {t("Download slides (ZIP)")}
          </DownloadButton>
        </>
      }
      result={
        tiles.length ? (
          <div className='space-y-3'>
            <div className='flex gap-1 overflow-x-auto pb-2' data-testid='tiles'>
              {tiles.map((tile) => (
                <div key={tile.url} className='relative shrink-0'>
                  <img src={tile.url} alt={`${t("Slide")} ${tile.col + 1}`} className='h-44 w-auto rounded-md sm:h-56' />
                  <span className='absolute start-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white'>{tile.col + 1}</span>
                </div>
              ))}
            </div>
            <p className='text-xs text-neutral-500'>{t("Upload the slides in order in one carousel post.")}</p>
          </div>
        ) : (
          <EmptyResult>{t("Upload a wide image to split it into slides.")}</EmptyResult>
        )
      }
    />
  );
}

export function InstagramGridMaker() {
  const t = useT();
  const { file, image, error, take } = useSingleImage();
  const [rows, setRows] = useState(3);
  const [shape, setShape] = useState<"1" | "0.8">("0.8");
  const [tiles, setTiles] = useState<Awaited<ReturnType<typeof sliceImage>>>([]);

  useEffect(() => {
    if (!image) return;
    let alive = true;
    sliceImage(image, 3, rows, Number(shape), "image/jpeg").then((next) => alive && setTiles(next));
    return () => {
      alive = false;
    };
  }, [image, rows, shape]);
  useEffect(() => () => tiles.forEach((tile) => URL.revokeObjectURL(tile.url)), [tiles]);

  // Instagram shows the newest post top-left, so the bottom-right tile is posted first.
  const postOrder = (row: number, col: number) => (rows - 1 - row) * 3 + (3 - col);

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={IMAGE_ACCEPT} onFiles={take} compact={!!image} />
          {error && <Note tone='error'>{t(error)}</Note>}
          <Field label={t("Grid")}>
            <Segmented value={String(rows)} onChange={(v) => setRows(Number(v))} options={[{ value: "1", label: "3×1" }, { value: "2", label: "3×2" }, { value: "3", label: "3×3" }]} />
          </Field>
          <Field label={t("Tile shape")}>
            <Segmented value={shape} onChange={setShape} options={[{ value: "0.8", label: "Portrait 4:5" }, { value: "1", label: "Square 1:1" }]} />
          </Field>
          <DownloadButton
            disabled={!tiles.length}
            onClick={() =>
              downloadZip(
                tiles.map((tile) => ({ name: `post-${String(postOrder(tile.row, tile.col)).padStart(2, "0")}.jpg`, blob: tile.blob })),
                `${baseName(file!.name)}-grid.zip`
              )
            }
          >
            {t("Download tiles (ZIP)")}
          </DownloadButton>
          <Note>{t("Post the tiles in number order, starting with 1.")}</Note>
        </>
      }
      result={
        tiles.length ? (
          <div className='mx-auto grid max-w-md grid-cols-3 gap-0.5' data-testid='tiles'>
            {tiles.map((tile) => (
              <div key={tile.url} className='relative'>
                <img src={tile.url} alt='' className='w-full' />
                <span className='absolute start-1.5 top-1.5 rounded-full bg-black/70 px-1.5 text-xs text-white'>{postOrder(tile.row, tile.col)}</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyResult>{t("Upload an image to split it into a grid.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Meme Generator

export function MemeGenerator() {
  const t = useT();
  const { image, error, take } = useSingleImage();
  const [top, setTop] = useState("WHEN THE TOOL IS FREE");
  const [bottom, setBottom] = useState("AND HAS NO WATERMARK");
  const [style, setStyle] = useState<"classic" | "caption">("classic");
  const [size, setSize] = useState(10);

  const draw = (canvas: HTMLCanvasElement) => {
    const W = image ? Math.min(1200, image.width) : 1080;
    const imgH = image ? (image.height * W) / image.width : 1080;
    const capH = style === "caption" ? Math.max(W * 0.2, 0) : 0;
    canvas.width = W;
    canvas.height = imgH + capH;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, W, canvas.height);
    if (image) c.drawImage(image, 0, capH, W, imgH);
    else {
      c.fillStyle = "#262626";
      c.fillRect(0, capH, W, imgH);
    }
    const fontSize = (W * size) / 100;
    c.textAlign = "center";
    if (style === "classic") {
      c.font = `900 ${fontSize}px Impact, 'Anton', 'Arial Black', sans-serif`;
      c.lineJoin = "round";
      c.lineWidth = fontSize / 7;
      c.strokeStyle = "#000";
      c.fillStyle = "#fff";
      const drawBlock = (text: string, fromTop: boolean) => {
        const lines = wrapLines(c, text.toUpperCase(), W * 0.92);
        lines.forEach((line, i) => {
          const y = fromTop
            ? fontSize * 0.15 + fontSize * (i + 1)
            : imgH - fontSize * 0.3 - fontSize * (lines.length - 1 - i);
          c.strokeText(line, W / 2, y);
          c.fillText(line, W / 2, y);
        });
      };
      if (top) drawBlock(top, true);
      if (bottom) drawBlock(bottom, false);
    } else {
      c.font = `600 ${fontSize * 0.6}px Inter, system-ui, sans-serif`;
      c.fillStyle = "#000";
      c.textBaseline = "middle";
      const lines = wrapLines(c, [top, bottom].filter(Boolean).join(" "), W * 0.9);
      const lh = fontSize * 0.75;
      lines.forEach((line, i) => c.fillText(line, W / 2, capH / 2 - ((lines.length - 1) * lh) / 2 + i * lh));
    }
  };

  const ref = useCanvasPreview(draw, [image, top, bottom, style, size]);

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={IMAGE_ACCEPT} onFiles={take} compact={!!image} title={image ? t("Change image") : undefined} />
          {error && <Note tone='error'>{t(error)}</Note>}
          <Field label={t("Style")}>
            <Segmented value={style} onChange={setStyle} options={[{ value: "classic", label: "Classic" }, { value: "caption", label: "Caption bar" }]} />
          </Field>
          <Field label={t("Top text")}>
            <TextInput value={top} onChange={(e) => setTop(e.target.value)} />
          </Field>
          <Field label={t("Bottom text")}>
            <TextInput value={bottom} onChange={(e) => setBottom(e.target.value)} />
          </Field>
          <Field label={t("Text size")}>
            <Range value={size} min={5} max={18} step={0.5} onChange={setSize} />
          </Field>
          <DownloadButton onClick={async () => downloadBlob(await canvasToBlob(ref.current!, "image/jpeg", 0.92), "meme.jpg")}>
            {t("Download meme")}
          </DownloadButton>
        </>
      }
      result={
        <div className='flex justify-center'>
          <canvas ref={ref} className='max-h-[560px] max-w-full rounded-lg' />
        </div>
      }
    />
  );
}

// ───────────────────────────── Mockup Generator

const devices = [
  { value: "phone", label: "Phone" },
  { value: "tablet", label: "Tablet" },
  { value: "laptop", label: "Laptop" },
  { value: "browser", label: "Browser window" },
];
const mockupBackgrounds = [
  { value: "gradient", label: "Gradient" },
  { value: "solid", label: "Solid color" },
  { value: "transparent", label: "Transparent" },
];

export function MockupGenerator() {
  const t = useT();
  const { file, image, error, take } = useSingleImage();
  const [device, setDevice] = useState("phone");
  const [frame, setFrame] = useState<"dark" | "light">("dark");
  const [background, setBackground] = useState("gradient");
  const [color1, setColor1] = useState("#6366f1");
  const [color2, setColor2] = useState("#ec4899");
  const [url, setUrl] = useState("yourbrand.com");

  const draw = (canvas: HTMLCanvasElement) => {
    const W = 2000;
    const H = device === "phone" ? 2000 : 1400;
    canvas.width = W;
    canvas.height = H;
    const c = canvas.getContext("2d")!;
    c.clearRect(0, 0, W, H);
    if (background !== "transparent") {
      if (background === "gradient") {
        const g = c.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, color1);
        g.addColorStop(1, color2);
        c.fillStyle = g;
      } else c.fillStyle = color1;
      c.fillRect(0, 0, W, H);
    }
    const bezel = frame === "dark" ? "#111111" : "#f5f5f5";
    const edge = frame === "dark" ? "#2a2a2a" : "#d4d4d4";
    const screen = (x: number, y: number, w: number, h: number, r: number) => {
      c.save();
      roundRect(c, x, y, w, h, r);
      c.clip();
      c.fillStyle = "#ffffff";
      c.fillRect(x, y, w, h);
      if (image) drawImageFit(c, image, x, y, w, h, "cover");
      c.restore();
    };
    c.shadowColor = "rgba(0,0,0,0.25)";
    c.shadowBlur = 60;
    c.shadowOffsetY = 30;
    if (device === "phone") {
      const h = H * 0.84;
      const w = h * 0.49;
      const x = (W - w) / 2;
      const y = (H - h) / 2;
      c.fillStyle = bezel;
      roundRect(c, x, y, w, h, w * 0.16);
      c.fill();
      c.shadowColor = "transparent";
      c.strokeStyle = edge;
      c.lineWidth = 6;
      c.stroke();
      const p = w * 0.04;
      screen(x + p, y + p, w - p * 2, h - p * 2, w * 0.13);
      c.fillStyle = "#000";
      roundRect(c, x + w / 2 - w * 0.15, y + p * 1.8, w * 0.3, w * 0.085, w * 0.045);
      c.fill();
    } else if (device === "tablet") {
      const w = W * 0.72;
      const h = w * 0.72;
      const x = (W - w) / 2;
      const y = (H - h) / 2;
      c.fillStyle = bezel;
      roundRect(c, x, y, w, h, w * 0.05);
      c.fill();
      c.shadowColor = "transparent";
      c.strokeStyle = edge;
      c.lineWidth = 6;
      c.stroke();
      const p = w * 0.035;
      screen(x + p, y + p, w - p * 2, h - p * 2, w * 0.02);
    } else if (device === "laptop") {
      const w = W * 0.66;
      const h = w * 0.64;
      const x = (W - w) / 2;
      const y = H * 0.1;
      c.fillStyle = bezel;
      roundRect(c, x, y, w, h, w * 0.03);
      c.fill();
      c.shadowColor = "transparent";
      const p = w * 0.03;
      screen(x + p, y + p, w - p * 2, h - p * 1.6, 6);
      const baseW = w * 1.18;
      c.fillStyle = frame === "dark" ? "#3a3a3a" : "#e5e5e5";
      roundRect(c, (W - baseW) / 2, y + h, baseW, w * 0.035, w * 0.015);
      c.fill();
      c.fillStyle = frame === "dark" ? "#555" : "#cfcfcf";
      roundRect(c, W / 2 - w * 0.08, y + h, w * 0.16, w * 0.012, 6);
      c.fill();
    } else {
      const w = W * 0.82;
      const h = w * 0.62;
      const x = (W - w) / 2;
      const y = (H - h) / 2;
      const bar = h * 0.07;
      c.fillStyle = frame === "dark" ? "#1f1f1f" : "#ffffff";
      roundRect(c, x, y, w, h, 22);
      c.fill();
      c.shadowColor = "transparent";
      ["#ff5f57", "#febc2e", "#28c840"].forEach((dot, i) => {
        c.fillStyle = dot;
        c.beginPath();
        c.arc(x + bar * 0.7 + i * bar * 0.45, y + bar / 2, bar * 0.13, 0, Math.PI * 2);
        c.fill();
      });
      c.fillStyle = frame === "dark" ? "#2d2d2d" : "#f1f1f1";
      roundRect(c, x + w * 0.25, y + bar * 0.2, w * 0.5, bar * 0.6, bar * 0.3);
      c.fill();
      c.fillStyle = frame === "dark" ? "#bbb" : "#555";
      c.font = `500 ${bar * 0.3}px Inter, system-ui, sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(url, x + w / 2, y + bar / 2);
      c.save();
      roundRect(c, x, y + bar, w, h - bar, 22);
      c.clip();
      c.fillStyle = "#fff";
      c.fillRect(x, y + bar, w, h - bar);
      if (image) drawImageFit(c, image, x, y + bar, w, h - bar, "cover");
      c.restore();
    }
  };

  const ref = useCanvasPreview(draw, [image, device, frame, background, color1, color2, url]);

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={IMAGE_ACCEPT} onFiles={take} compact={!!image} title={image ? t("Change screenshot") : t("Upload a screenshot")} />
          {error && <Note tone='error'>{t(error)}</Note>}
          <Field label={t("Device")}>
            <Select value={device} onChange={setDevice} options={devices} />
          </Field>
          {device === "browser" && (
            <Field label={t("Address bar text")}>
              <TextInput value={url} onChange={(e) => setUrl(e.target.value)} />
            </Field>
          )}
          <Field label={t("Frame")}>
            <Segmented value={frame} onChange={setFrame} options={[{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }]} />
          </Field>
          <Field label={t("Background")}>
            <Select value={background} onChange={setBackground} options={mockupBackgrounds} />
          </Field>
          {background !== "transparent" && (
            <div className='flex gap-4'>
              <ColorInput value={color1} onChange={setColor1} label={t("Color 1")} />
              {background === "gradient" && <ColorInput value={color2} onChange={setColor2} label={t("Color 2")} />}
            </div>
          )}
          <DownloadButton
            disabled={!image}
            onClick={async () => downloadBlob(await canvasToBlob(ref.current!), `${baseName(file!.name)}-${device}-mockup.png`)}
          >
            {t("Download PNG")}
          </DownloadButton>
        </>
      }
      result={
        <div className={`flex justify-center rounded-xl ${background === "transparent" ? checkerboard : ""}`}>
          <canvas ref={ref} className='max-h-[560px] max-w-full' />
        </div>
      }
    />
  );
}
