"use client";

import { useEffect, useRef, useState } from "react";
import { openPdfForRender, renderPdfPage } from "../runtimes";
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
  TextInput,
  Toggle,
  Workspace,
  baseName,
  canvasToBlob,
  downloadBlob,
  downloadZip,
  formatBytes,
  loadImage,
  makeCanvas,
  useT,
} from "../ui";

const PDF_ACCEPT = "application/pdf,.pdf";
const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: "application/pdf" });

async function loadPdfLib() {
  return import("pdf-lib");
}

async function openPdf(file: File | Blob) {
  const { PDFDocument } = await loadPdfLib();
  try {
    return await PDFDocument.load(await file.arrayBuffer());
  } catch (error) {
    if (/encrypt/i.test(String(error))) {
      throw new Error("This PDF is password-protected. Remove the password and try again.");
    }
    throw new Error("This file couldn't be read as a PDF.");
  }
}

/** Parses "1-3, 5, 8-" into 0-based page indexes, in order, without duplicates. */
export function parseRanges(input: string, pageCount: number): number[] {
  const out: number[] = [];
  for (const part of input.split(/[,;\s]+/).filter(Boolean)) {
    const match = part.match(/^(\d*)\s*-\s*(\d*)$/);
    let from: number;
    let to: number;
    if (match) {
      from = match[1] ? Number(match[1]) : 1;
      to = match[2] ? Number(match[2]) : pageCount;
    } else if (/^\d+$/.test(part)) {
      from = to = Number(part);
    } else continue;
    if (from > to) [from, to] = [to, from];
    for (let p = Math.max(1, from); p <= Math.min(pageCount, to); p++) {
      if (!out.includes(p - 1)) out.push(p - 1);
    }
  }
  return out;
}

function usePdf() {
  const t = useT();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [error, setError] = useState("");
  return {
    file,
    pageCount,
    error,
    setError,
    take: async ([next]: File[]) => {
      setError("");
      try {
        const doc = await openPdf(next);
        setFile(next);
        setPageCount(doc.getPageCount());
      } catch (e) {
        setFile(null);
        setPageCount(0);
        setError(t((e as Error).message));
      }
    },
  };
}

function PdfInfo({ file, pages }: { file: File; pages: number }) {
  const t = useT();
  return (
    <p className='truncate text-xs text-neutral-500'>
      {file.name} · {pages} {t("pages")} · {formatBytes(file.size)}
    </p>
  );
}

// ───────────────────────────── Merge

type MergeItem = { id: string; file: File; pages: number };

export function MergePdf() {
  const t = useT();
  const [items, setItems] = useState<MergeItem[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const add = async (files: File[]) => {
    setError("");
    const next: MergeItem[] = [];
    for (const file of files) {
      try {
        const doc = await openPdf(file);
        next.push({ id: `${file.name}-${Math.random()}`, file, pages: doc.getPageCount() });
      } catch (e) {
        setError(`${file.name}: ${t((e as Error).message)}`);
      }
    }
    setItems((current) => [...current, ...next]);
  };

  const move = (index: number, delta: number) =>
    setItems((current) => {
      const copy = [...current];
      const target = index + delta;
      if (target < 0 || target >= copy.length) return current;
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });

  const merge = async () => {
    setBusy(true);
    try {
      const { PDFDocument } = await loadPdfLib();
      const out = await PDFDocument.create();
      for (const item of items) {
        const doc = await openPdf(item.file);
        const pages = await out.copyPages(doc, doc.getPageIndices());
        pages.forEach((page) => out.addPage(page));
      }
      downloadBlob(pdfBlob(await out.save()), "merged.pdf");
    } catch (e) {
      setError(t((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  const total = items.reduce((sum, item) => sum + item.pages, 0);

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={PDF_ACCEPT} multiple onFiles={add} compact={!!items.length} title={items.length ? t("Add more PDFs") : undefined} />
          {error && <Note tone='error'>{error}</Note>}
          <DownloadButton onClick={merge} disabled={items.length < 2 || busy}>
            {busy ? t("Merging…") : t("Merge and download")}
          </DownloadButton>
          {items.length === 1 && <p className='text-xs text-neutral-500'>{t("Add at least one more PDF.")}</p>}
        </>
      }
      result={
        items.length ? (
          <div className='space-y-3'>
            <p className='text-sm text-neutral-600 dark:text-neutral-400'>
              {items.length} {t("files")} · {total} {t("pages")}
            </p>
            <ol className='space-y-2' data-testid='merge-list'>
              {items.map((item, index) => (
                <li key={item.id} className='flex items-center gap-3 rounded-xl border border-neutral-200 px-3 py-2.5 dark:border-neutral-800'>
                  <span className='w-6 text-center text-sm font-semibold text-neutral-500'>{index + 1}</span>
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-medium text-neutral-900 dark:text-white'>{item.file.name}</p>
                    <p className='text-xs text-neutral-500'>
                      {item.pages} {t("pages")} · {formatBytes(item.file.size)}
                    </p>
                  </div>
                  <Button size='sm' variant='ghost' aria-label={t("Move up")} disabled={index === 0} onClick={() => move(index, -1)}>↑</Button>
                  <Button size='sm' variant='ghost' aria-label={t("Move down")} disabled={index === items.length - 1} onClick={() => move(index, 1)}>↓</Button>
                  <Button size='sm' variant='ghost' aria-label={t("Remove")} onClick={() => setItems((c) => c.filter((x) => x.id !== item.id))}>✕</Button>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <EmptyResult>{t("Add the PDFs you want to combine.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Split

export function SplitPdf() {
  const t = useT();
  const pdf = usePdf();
  const [mode, setMode] = useState<"ranges" | "every">("ranges");
  const [ranges, setRanges] = useState("1");
  const [busy, setBusy] = useState(false);
  const selected = pdf.pageCount ? parseRanges(ranges, pdf.pageCount) : [];

  const run = async () => {
    if (!pdf.file) return;
    setBusy(true);
    try {
      const { PDFDocument } = await loadPdfLib();
      const source = await openPdf(pdf.file);
      const name = baseName(pdf.file.name);
      if (mode === "ranges") {
        const out = await PDFDocument.create();
        (await out.copyPages(source, selected)).forEach((p) => out.addPage(p));
        downloadBlob(pdfBlob(await out.save()), `${name}-pages.pdf`);
      } else {
        const files = [];
        for (const index of source.getPageIndices()) {
          const out = await PDFDocument.create();
          const [page] = await out.copyPages(source, [index]);
          out.addPage(page);
          files.push({ name: `${name}-page-${String(index + 1).padStart(3, "0")}.pdf`, blob: pdfBlob(await out.save()) });
        }
        await downloadZip(files, `${name}-pages.zip`);
      }
    } catch (e) {
      pdf.setError(t((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={PDF_ACCEPT} onFiles={pdf.take} compact={!!pdf.file} />
          {pdf.error && <Note tone='error'>{pdf.error}</Note>}
          {pdf.file && <PdfInfo file={pdf.file} pages={pdf.pageCount} />}
          <Field label={t("Mode")}>
            <Segmented value={mode} onChange={setMode} options={[{ value: "ranges", label: "Extract pages" }, { value: "every", label: "Split every page" }]} />
          </Field>
          {mode === "ranges" && (
            <Field label={t("Pages to extract")} hint={t("For example: 1-3, 5, 8-10")}>
              <TextInput value={ranges} onChange={(e) => setRanges(e.target.value)} />
            </Field>
          )}
          <DownloadButton onClick={run} disabled={!pdf.file || busy || (mode === "ranges" && !selected.length)}>
            {busy ? t("Working…") : mode === "ranges" ? t("Download PDF") : t("Download ZIP")}
          </DownloadButton>
        </>
      }
      result={
        pdf.file ? (
          <div className='space-y-2'>
            <p className='text-sm text-neutral-700 dark:text-neutral-300' data-testid='summary'>
              {mode === "ranges"
                ? `${selected.length} ${t("of")} ${pdf.pageCount} ${t("pages selected")}`
                : `${pdf.pageCount} ${t("separate PDF files")}`}
            </p>
            {mode === "ranges" && selected.length > 0 && (
              <p className='text-xs text-neutral-500'>
                {t("Pages")}: {selected.map((i) => i + 1).join(", ")}
              </p>
            )}
          </div>
        ) : (
          <EmptyResult>{t("Upload a PDF to split it.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Organize (rotate, delete, reorder)

type PageCard = { index: number; rotation: number; deleted: boolean; thumb: string };

export function OrganizePdf() {
  const t = useT();
  const pdf = usePdf();
  const [pages, setPages] = useState<PageCard[]>([]);
  const [loading, setLoading] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!pdf.file) return;
    let alive = true;
    (async () => {
      setPages([]);
      const doc = await openPdfForRender(pdf.file!);
      const cards: PageCard[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        if (!alive) return;
        const canvas = await renderPdfPage(doc, i, 0.35);
        cards.push({ index: i - 1, rotation: 0, deleted: false, thumb: canvas.toDataURL("image/jpeg", 0.7) });
        setLoading(i / doc.numPages);
        if (i % 4 === 0 || i === doc.numPages) setPages([...cards]);
      }
    })().catch((e) => pdf.setError(String(e?.message || e)));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdf.file]);

  const update = (position: number, change: Partial<PageCard>) =>
    setPages((list) => list.map((p, i) => (i === position ? { ...p, ...change } : p)));
  const move = (position: number, delta: number) =>
    setPages((list) => {
      const target = position + delta;
      if (target < 0 || target >= list.length) return list;
      const copy = [...list];
      [copy[position], copy[target]] = [copy[target], copy[position]];
      return copy;
    });

  const save = async () => {
    setBusy(true);
    try {
      const { PDFDocument, degrees } = await loadPdfLib();
      const source = await openPdf(pdf.file!);
      const kept = pages.filter((p) => !p.deleted);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(source, kept.map((p) => p.index));
      copied.forEach((page, i) => {
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + kept[i].rotation) % 360));
        out.addPage(page);
      });
      downloadBlob(pdfBlob(await out.save()), `${baseName(pdf.file!.name)}-organized.pdf`);
    } finally {
      setBusy(false);
    }
  };

  const keptCount = pages.filter((p) => !p.deleted).length;

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={PDF_ACCEPT} onFiles={pdf.take} compact={!!pdf.file} />
          {pdf.error && <Note tone='error'>{pdf.error}</Note>}
          {pdf.file && <PdfInfo file={pdf.file} pages={pdf.pageCount} />}
          <div className='flex flex-wrap gap-2'>
            <Button size='sm' variant='secondary' disabled={!pages.length} onClick={() => setPages((l) => l.map((p) => ({ ...p, rotation: (p.rotation + 90) % 360 })))}>
              {t("Rotate all")}
            </Button>
            <Button size='sm' variant='secondary' disabled={!pages.length} onClick={() => setPages((l) => [...l].reverse())}>
              {t("Reverse order")}
            </Button>
          </div>
          <DownloadButton onClick={save} disabled={!keptCount || busy}>
            {busy ? t("Saving…") : `${t("Download PDF")} (${keptCount} ${t("pages")})`}
          </DownloadButton>
        </>
      }
      result={
        pdf.file ? (
          pages.length ? (
            <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4' data-testid='pages'>
              {pages.map((page, position) => (
                <li key={page.index} className={`space-y-2 rounded-xl border p-2 ${page.deleted ? "border-red-300 opacity-40 dark:border-red-900" : "border-neutral-200 dark:border-neutral-800"}`}>
                  <div className='flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-900'>
                    <img src={page.thumb} alt={`${t("Page")} ${page.index + 1}`} style={{ transform: `rotate(${page.rotation}deg)` }} className='max-h-full max-w-full transition-transform' />
                  </div>
                  <p className='text-center text-xs text-neutral-500'>
                    {t("Page")} {page.index + 1}
                  </p>
                  <div className='flex justify-center gap-0.5'>
                    <Button size='sm' variant='ghost' aria-label={t("Move left")} onClick={() => move(position, -1)}>←</Button>
                    <Button size='sm' variant='ghost' aria-label={t("Rotate")} onClick={() => update(position, { rotation: (page.rotation + 90) % 360 })}>⟳</Button>
                    <Button size='sm' variant='ghost' aria-label={page.deleted ? t("Restore") : t("Delete")} onClick={() => update(position, { deleted: !page.deleted })}>{page.deleted ? "↺" : "✕"}</Button>
                    <Button size='sm' variant='ghost' aria-label={t("Move right")} onClick={() => move(position, 1)}>→</Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <ProgressBar value={loading} label={t("Loading pages…")} />
          )
        ) : (
          <EmptyResult>{t("Upload a PDF to see its pages.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Images to PDF

const pageSizes = { a4: [595.28, 841.89], letter: [612, 792] } as const;

export function JpgToPdf() {
  const t = useT();
  const [files, setFiles] = useState<{ id: string; file: File; url: string }[]>([]);
  const [size, setSize] = useState<"a4" | "letter" | "fit">("a4");
  const [orientation, setOrientation] = useState<"auto" | "portrait" | "landscape">("auto");
  const [margin, setMargin] = useState(20);
  const [busy, setBusy] = useState(false);

  const build = async () => {
    setBusy(true);
    try {
      const { PDFDocument } = await loadPdfLib();
      const doc = await PDFDocument.create();
      for (const { file } of files) {
        const image = await loadImage(file);
        const { canvas, context } = makeCanvas(image.width, image.height);
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0);
        const jpg = await doc.embedJpg(await (await canvasToBlob(canvas, "image/jpeg", 0.92)).arrayBuffer());
        let W: number;
        let H: number;
        if (size === "fit") {
          W = image.width * 0.75 + margin * 2;
          H = image.height * 0.75 + margin * 2;
        } else {
          const [a, b] = pageSizes[size];
          const landscape = orientation === "landscape" || (orientation === "auto" && image.width > image.height);
          [W, H] = landscape ? [b, a] : [a, b];
        }
        const page = doc.addPage([W, H]);
        const scale = Math.min((W - margin * 2) / jpg.width, (H - margin * 2) / jpg.height);
        const w = jpg.width * scale;
        const h = jpg.height * scale;
        page.drawImage(jpg, { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h });
      }
      downloadBlob(pdfBlob(await doc.save()), "images.pdf");
    } finally {
      setBusy(false);
    }
  };

  const move = (index: number, delta: number) =>
    setFiles((list) => {
      const target = index + delta;
      if (target < 0 || target >= list.length) return list;
      const copy = [...list];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });

  return (
    <Workspace
      controls={
        <>
          <FileDrop
            accept='image/jpeg,image/png,image/webp,image/gif,image/bmp'
            multiple
            compact={!!files.length}
            onFiles={(next) => setFiles((list) => [...list, ...next.map((file) => ({ id: `${file.name}-${Math.random()}`, file, url: URL.createObjectURL(file) }))])}
          />
          <Field label={t("Page size")}>
            <Segmented value={size} onChange={setSize} options={[{ value: "a4", label: "A4" }, { value: "letter", label: "Letter" }, { value: "fit", label: "Fit image" }]} />
          </Field>
          {size !== "fit" && (
            <Field label={t("Orientation")}>
              <Segmented value={orientation} onChange={setOrientation} options={[{ value: "auto", label: "Auto" }, { value: "portrait", label: "Portrait" }, { value: "landscape", label: "Landscape" }]} />
            </Field>
          )}
          <Field label={t("Margin")}>
            <Range value={margin} min={0} max={72} onChange={setMargin} format={(v) => `${v} pt`} />
          </Field>
          <DownloadButton onClick={build} disabled={!files.length || busy}>
            {busy ? t("Creating…") : t("Create PDF")}
          </DownloadButton>
        </>
      }
      result={
        files.length ? (
          <ol className='grid grid-cols-2 gap-3 sm:grid-cols-3' data-testid='images'>
            {files.map((item, index) => (
              <li key={item.id} className='space-y-1 rounded-xl border border-neutral-200 p-2 dark:border-neutral-800'>
                <img src={item.url} alt='' className='aspect-[3/4] w-full rounded-lg bg-neutral-100 object-contain dark:bg-neutral-900' />
                <div className='flex items-center justify-between'>
                  <span className='text-xs text-neutral-500'>{index + 1}</span>
                  <div className='flex'>
                    <Button size='sm' variant='ghost' aria-label={t("Move left")} onClick={() => move(index, -1)}>←</Button>
                    <Button size='sm' variant='ghost' aria-label={t("Remove")} onClick={() => setFiles((l) => l.filter((x) => x.id !== item.id))}>✕</Button>
                    <Button size='sm' variant='ghost' aria-label={t("Move right")} onClick={() => move(index, 1)}>→</Button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyResult>{t("Add images to turn them into a PDF.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── PDF to images

export function PdfToJpg() {
  const t = useT();
  const pdf = usePdf();
  const [format, setFormat] = useState<"image/jpeg" | "image/png">("image/jpeg");
  const [dpi, setDpi] = useState("150");
  const [images, setImages] = useState<{ name: string; blob: Blob; url: string }[]>([]);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    setImages([]);
    try {
      const doc = await openPdfForRender(pdf.file!);
      const out = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const canvas = await renderPdfPage(doc, i, Number(dpi) / 72);
        const blob = await canvasToBlob(canvas, format, 0.9);
        out.push({ name: `${baseName(pdf.file!.name)}-page-${i}.${format === "image/png" ? "png" : "jpg"}`, blob, url: URL.createObjectURL(blob) });
        setProgress(i / doc.numPages);
      }
      setImages(out);
    } catch (e) {
      pdf.setError(String((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={PDF_ACCEPT} onFiles={(f) => { setImages([]); void pdf.take(f); }} compact={!!pdf.file} />
          {pdf.error && <Note tone='error'>{pdf.error}</Note>}
          {pdf.file && <PdfInfo file={pdf.file} pages={pdf.pageCount} />}
          <Field label={t("Format")}>
            <Segmented value={format} onChange={setFormat} options={[{ value: "image/jpeg", label: "JPG" }, { value: "image/png", label: "PNG" }]} />
          </Field>
          <Field label={t("Resolution")}>
            <Segmented value={dpi} onChange={setDpi} options={[{ value: "72", label: "72 DPI" }, { value: "150", label: "150 DPI" }, { value: "300", label: "300 DPI" }]} />
          </Field>
          <Button onClick={run} disabled={!pdf.file || busy}>
            {busy ? t("Converting…") : t("Convert")}
          </Button>
          {images.length > 1 && (
            <DownloadButton onClick={() => downloadZip(images, `${baseName(pdf.file!.name)}-images.zip`)}>{t("Download all as ZIP")}</DownloadButton>
          )}
        </>
      }
      result={
        busy ? (
          <ProgressBar value={progress} label={t("Rendering pages…")} />
        ) : images.length ? (
          <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3' data-testid='images'>
            {images.map((image) => (
              <li key={image.url} className='space-y-2'>
                <img src={image.url} alt='' className='w-full rounded-lg border border-neutral-200 dark:border-neutral-800' />
                <Button size='sm' variant='secondary' onClick={() => downloadBlob(image.blob, image.name)}>
                  {t("Download")}
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyResult>{t("Upload a PDF to convert its pages to images.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Sign PDF

type Placement = { id: number; page: number; x: number; y: number; w: number };

function SignaturePad({ onChange }: { onChange: (dataUrl: string) => void }) {
  const t = useT();
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const dirty = useRef(false);

  useEffect(() => {
    const canvas = ref.current!;
    canvas.width = 600;
    canvas.height = 200;
  }, []);

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: ((event.clientX - box.left) / box.width) * 600, y: ((event.clientY - box.top) / box.height) * 200 };
  };

  return (
    <div className='space-y-2'>
      <canvas
        ref={ref}
        data-testid='signature-pad'
        className='h-32 w-full touch-none rounded-xl border border-neutral-300 bg-white dark:border-neutral-700'
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drawing.current = true;
          const c = event.currentTarget.getContext("2d")!;
          const p = point(event);
          c.beginPath();
          c.moveTo(p.x, p.y);
        }}
        onPointerMove={(event) => {
          if (!drawing.current) return;
          const c = event.currentTarget.getContext("2d")!;
          const p = point(event);
          c.lineWidth = 4;
          c.lineCap = "round";
          c.lineJoin = "round";
          c.strokeStyle = "#0b1f66";
          c.lineTo(p.x, p.y);
          c.stroke();
          dirty.current = true;
        }}
        onPointerUp={() => {
          drawing.current = false;
          if (dirty.current) onChange(trimCanvas(ref.current!));
        }}
      />
      <Button
        size='sm'
        variant='ghost'
        onClick={() => {
          ref.current!.getContext("2d")!.clearRect(0, 0, 600, 200);
          dirty.current = false;
          onChange("");
        }}
      >
        {t("Clear")}
      </Button>
    </div>
  );
}

/** Crops a signature canvas to its ink. */
function trimCanvas(source: HTMLCanvasElement) {
  const c = source.getContext("2d")!;
  const { data, width, height } = c.getImageData(0, 0, source.width, source.height);
  let minX = width, minY = height, maxX = 0, maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 0) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }
  if (maxX <= minX) return "";
  const { canvas, context } = makeCanvas(maxX - minX + 8, maxY - minY + 8);
  context.drawImage(source, minX - 4, minY - 4, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

function typedSignature(text: string, font: string) {
  const size = 96;
  const probe = makeCanvas(10, 10).context;
  probe.font = `${size}px ${font}`;
  const width = probe.measureText(text).width + 24;
  const { canvas, context } = makeCanvas(width, size * 1.5);
  context.font = `${size}px ${font}`;
  context.fillStyle = "#0b1f66";
  context.textBaseline = "middle";
  context.fillText(text, 12, canvas.height / 2);
  return canvas.toDataURL("image/png");
}

const signatureFonts = [
  { value: "'Brush Script MT', 'Segoe Script', cursive", label: "Script" },
  { value: "'Snell Roundhand', 'Lucida Handwriting', cursive", label: "Elegant" },
  { value: "'Bradley Hand', 'Comic Sans MS', cursive", label: "Handwritten" },
];

export function SignPdf() {
  const t = useT();
  const pdf = usePdf();
  const [mode, setMode] = useState<"draw" | "type">("draw");
  const [drawn, setDrawn] = useState("");
  const [typed, setTyped] = useState("");
  const [font, setFont] = useState(signatureFonts[0].value);
  const [addDate, setAddDate] = useState(false);
  const [page, setPage] = useState(1);
  const [preview, setPreview] = useState<{ url: string; ratio: number } | null>(null);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [busy, setBusy] = useState(false);
  const docRef = useRef<Awaited<ReturnType<typeof openPdfForRender>> | null>(null);
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);

  const signature = mode === "draw" ? drawn : typed.trim() ? typedSignature(typed.trim(), font) : "";

  useEffect(() => {
    if (!pdf.file) return;
    setPlacements([]);
    setPage(1);
    openPdfForRender(pdf.file).then((doc) => {
      docRef.current = doc;
      void renderPreview(1);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdf.file]);

  const renderPreview = async (n: number) => {
    if (!docRef.current) return;
    const canvas = await renderPdfPage(docRef.current, n, 1.3);
    setPreview({ url: canvas.toDataURL("image/jpeg", 0.85), ratio: canvas.width / canvas.height });
  };
  useEffect(() => {
    void renderPreview(page);
  }, [page]);

  const save = async () => {
    setBusy(true);
    try {
      const { StandardFonts, rgb } = await loadPdfLib();
      const doc = await openPdf(pdf.file!);
      const png = await doc.embedPng(signature);
      const helvetica = await doc.embedFont(StandardFonts.Helvetica);
      const date = new Date().toLocaleDateString();
      for (const p of placements) {
        const target = doc.getPage(p.page - 1);
        const { width: W, height: H } = target.getSize();
        const w = p.w * W;
        const h = (png.height / png.width) * w;
        const x = p.x * W;
        const y = H - p.y * H - h;
        target.drawImage(png, { x, y, width: w, height: h });
        if (addDate) target.drawText(date, { x, y: y - 12, size: 9, font: helvetica, color: rgb(0.2, 0.2, 0.2) });
      }
      downloadBlob(pdfBlob(await doc.save()), `${baseName(pdf.file!.name)}-signed.pdf`);
    } catch (e) {
      pdf.setError(String((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={PDF_ACCEPT} onFiles={pdf.take} compact={!!pdf.file} />
          {pdf.error && <Note tone='error'>{pdf.error}</Note>}
          <Field label={t("Your signature")}>
            <Segmented value={mode} onChange={setMode} options={[{ value: "draw", label: "Draw" }, { value: "type", label: "Type" }]} />
          </Field>
          {mode === "draw" ? (
            <SignaturePad onChange={setDrawn} />
          ) : (
            <>
              <TextInput value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t("Type your name")} />
              <Select value={font} onChange={setFont} options={signatureFonts} />
            </>
          )}
          {signature && <img src={signature} alt={t("Signature preview")} className='max-h-16 rounded-lg bg-white p-1' />}
          <Toggle checked={addDate} onChange={setAddDate} label={t("Add today's date under the signature")} />
          <DownloadButton onClick={save} disabled={!pdf.file || !signature || !placements.length || busy}>
            {busy ? t("Saving…") : t("Download signed PDF")}
          </DownloadButton>
        </>
      }
      result={
        pdf.file && preview ? (
          <div className='space-y-3'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <div className='flex items-center gap-2'>
                <Button size='sm' variant='secondary' disabled={page <= 1} onClick={() => setPage(page - 1)}>←</Button>
                <span className='text-sm text-neutral-600 dark:text-neutral-400'>
                  {t("Page")} {page} / {pdf.pageCount}
                </span>
                <Button size='sm' variant='secondary' disabled={page >= pdf.pageCount} onClick={() => setPage(page + 1)}>→</Button>
              </div>
              <p className='text-xs text-neutral-500'>{signature ? t("Click the page to place your signature. Drag to move it.") : t("Create your signature first.")}</p>
            </div>
            <div
              className='relative mx-auto w-full max-w-xl touch-none overflow-hidden rounded-lg border border-neutral-200 select-none dark:border-neutral-800'
              style={{ aspectRatio: String(preview.ratio) }}
              data-testid='sign-page'
              onClick={(event) => {
                if (!signature || drag.current) return;
                if ((event.target as HTMLElement).dataset.placement) return;
                const box = event.currentTarget.getBoundingClientRect();
                const w = 0.3;
                setPlacements((list) => [...list, { id: Date.now(), page, w, x: Math.max(0, Math.min(1 - w, (event.clientX - box.left) / box.width - w / 2)), y: (event.clientY - box.top) / box.height - 0.03 }]);
              }}
              onPointerMove={(event) => {
                if (!drag.current) return;
                const box = event.currentTarget.getBoundingClientRect();
                const { id, dx, dy } = drag.current;
                setPlacements((list) => list.map((p) => (p.id === id ? { ...p, x: (event.clientX - box.left) / box.width - dx, y: (event.clientY - box.top) / box.height - dy } : p)));
              }}
              onPointerUp={() => setTimeout(() => (drag.current = null), 0)}
            >
              <img src={preview.url} alt='' className='absolute inset-0 size-full' draggable={false} />
              {signature &&
                placements
                  .filter((p) => p.page === page)
                  .map((p) => (
                    <div key={p.id} className='group absolute' style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.w * 100}%` }}>
                      <img
                        src={signature}
                        alt=''
                        data-placement='1'
                        draggable={false}
                        className='w-full cursor-move outline-1 outline-indigo-500 outline-dashed'
                        onPointerDown={(event) => {
                          event.stopPropagation();
                          const box = (event.currentTarget.parentElement!.parentElement as HTMLElement).getBoundingClientRect();
                          drag.current = { id: p.id, dx: (event.clientX - box.left) / box.width - p.x, dy: (event.clientY - box.top) / box.height - p.y };
                        }}
                      />
                      <div className='absolute -top-8 end-0 flex gap-1'>
                        <button type='button' className='rounded bg-black/70 px-1.5 text-xs text-white' aria-label={t("Smaller")} onClick={(e) => { e.stopPropagation(); setPlacements((l) => l.map((x) => (x.id === p.id ? { ...x, w: Math.max(0.08, x.w - 0.05) } : x))); }}>−</button>
                        <button type='button' className='rounded bg-black/70 px-1.5 text-xs text-white' aria-label={t("Larger")} onClick={(e) => { e.stopPropagation(); setPlacements((l) => l.map((x) => (x.id === p.id ? { ...x, w: Math.min(0.9, x.w + 0.05) } : x))); }}>+</button>
                        <button type='button' className='rounded bg-black/70 px-1.5 text-xs text-white' aria-label={t("Remove")} onClick={(e) => { e.stopPropagation(); setPlacements((l) => l.filter((x) => x.id !== p.id)); }}>✕</button>
                      </div>
                    </div>
                  ))}
            </div>
            <p className='text-xs text-neutral-500'>
              {placements.length} {t("signatures placed")}
            </p>
          </div>
        ) : (
          <EmptyResult>{t("Upload a PDF to sign it.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Watermark and page numbers

const numberPositions = [
  { value: "bottom-center", label: "Bottom center" },
  { value: "bottom-right", label: "Bottom right" },
  { value: "bottom-left", label: "Bottom left" },
  { value: "top-center", label: "Top center" },
  { value: "top-right", label: "Top right" },
  { value: "top-left", label: "Top left" },
];

export function WatermarkPdf() {
  const t = useT();
  const pdf = usePdf();
  const [text, setText] = useState("CONFIDENTIAL");
  const [size, setSize] = useState(60);
  const [opacity, setOpacity] = useState(20);
  const [diagonal, setDiagonal] = useState(true);
  const [color, setColor] = useState("#dc2626");
  const [numbers, setNumbers] = useState(true);
  const [numberPosition, setNumberPosition] = useState("bottom-center");
  const [numberFormat, setNumberFormat] = useState<"n" | "n-of" | "page-n">("page-n");
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    pdf.setError("");
    try {
      const { StandardFonts, rgb, degrees } = await loadPdfLib();
      const doc = await openPdf(pdf.file!);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const regular = await doc.embedFont(StandardFonts.Helvetica);
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
      const pages = doc.getPages();
      pages.forEach((page, i) => {
        const { width: W, height: H } = page.getSize();
        if (text.trim()) {
          const angle = diagonal ? Math.atan2(H, W) : 0;
          const fontSize = Math.min(size, (Math.hypot(W, H) * 0.8) / Math.max(1, bold.widthOfTextAtSize(text, 1)));
          const tw = bold.widthOfTextAtSize(text, fontSize);
          const th = fontSize * 0.7;
          const x = W / 2 - (tw / 2) * Math.cos(angle) + (th / 2) * Math.sin(angle);
          const y = H / 2 - (tw / 2) * Math.sin(angle) - (th / 2) * Math.cos(angle);
          page.drawText(text, { x, y, size: fontSize, font: bold, color: rgb(r, g, b), opacity: opacity / 100, rotate: degrees((angle * 180) / Math.PI) });
        }
        if (numbers) {
          const label = numberFormat === "n" ? `${i + 1}` : numberFormat === "n-of" ? `${i + 1} / ${pages.length}` : `Page ${i + 1} of ${pages.length}`;
          const fs = 10;
          const lw = regular.widthOfTextAtSize(label, fs);
          const [v, h] = numberPosition.split("-");
          const x = h === "left" ? 36 : h === "right" ? W - 36 - lw : (W - lw) / 2;
          const y = v === "top" ? H - 30 : 22;
          page.drawText(label, { x, y, size: fs, font: regular, color: rgb(0.3, 0.3, 0.3) });
        }
      });
      downloadBlob(pdfBlob(await doc.save()), `${baseName(pdf.file!.name)}-stamped.pdf`);
    } catch (e) {
      const message = String((e as Error).message);
      pdf.setError(/WinAnsi|cannot encode/i.test(message) ? t("The watermark can only use Latin letters, numbers and common symbols.") : message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={PDF_ACCEPT} onFiles={pdf.take} compact={!!pdf.file} />
          {pdf.error && <Note tone='error'>{pdf.error}</Note>}
          {pdf.file && <PdfInfo file={pdf.file} pages={pdf.pageCount} />}
          <Field label={t("Watermark text")} hint={t("Leave empty to add page numbers only.")}>
            <TextInput value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <Field label={t("Size")}>
            <Range value={size} min={12} max={140} onChange={setSize} format={(v) => `${v} pt`} />
          </Field>
          <Field label={t("Opacity")}>
            <Range value={opacity} min={5} max={100} onChange={setOpacity} format={(v) => `${v}%`} />
          </Field>
          <div className='flex flex-wrap items-center gap-4'>
            <Toggle checked={diagonal} onChange={setDiagonal} label={t("Diagonal")} />
            <ColorInput value={color} onChange={setColor} label={t("Color")} />
          </div>
          <Toggle checked={numbers} onChange={setNumbers} label={t("Add page numbers")} />
          {numbers && (
            <>
              <Select value={numberPosition} onChange={setNumberPosition} options={numberPositions} />
              <Segmented value={numberFormat} onChange={setNumberFormat} options={[{ value: "n", label: "1" }, { value: "n-of", label: "1 / 9" }, { value: "page-n", label: "Page 1 of 9" }]} />
            </>
          )}
          <DownloadButton onClick={run} disabled={!pdf.file || busy || (!text.trim() && !numbers)}>
            {busy ? t("Working…") : t("Download PDF")}
          </DownloadButton>
        </>
      }
      result={
        pdf.file ? (
          <div className='mx-auto flex aspect-[1/1.414] max-w-xs items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm dark:border-neutral-800'>
            <span
              className='font-bold whitespace-nowrap'
              style={{ color, opacity: opacity / 100, transform: diagonal ? "rotate(-54deg)" : "none", fontSize: Math.min(40, (size * 320) / 842) }}
            >
              {text}
            </span>
          </div>
        ) : (
          <EmptyResult>{t("Upload a PDF to stamp it.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── Compress

const levels = {
  low: { scale: 1.6, quality: 0.8 },
  medium: { scale: 1.25, quality: 0.65 },
  strong: { scale: 1, quality: 0.5 },
};

export function CompressPdf() {
  const t = useT();
  const pdf = usePdf();
  const [level, setLevel] = useState<keyof typeof levels>("medium");
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; kept: boolean } | null>(null);

  const run = async () => {
    setBusy(true);
    setResult(null);
    try {
      const { PDFDocument } = await loadPdfLib();
      const source = await openPdfForRender(pdf.file!);
      const out = await PDFDocument.create();
      for (let i = 1; i <= source.numPages; i++) {
        const page = await source.getPage(i);
        const base = page.getViewport({ scale: 1 });
        const canvas = await renderPdfPage(source, i, levels[level].scale);
        const jpg = await out.embedJpg(await (await canvasToBlob(canvas, "image/jpeg", levels[level].quality)).arrayBuffer());
        const target = out.addPage([base.width, base.height]);
        target.drawImage(jpg, { x: 0, y: 0, width: base.width, height: base.height });
        setProgress(i / source.numPages);
      }
      const blob = pdfBlob(await out.save());
      setResult(blob.size < pdf.file!.size ? { blob, kept: false } : { blob: pdf.file!, kept: true });
    } catch (e) {
      pdf.setError(String((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={PDF_ACCEPT} onFiles={(f) => { setResult(null); void pdf.take(f); }} compact={!!pdf.file} />
          {pdf.error && <Note tone='error'>{pdf.error}</Note>}
          {pdf.file && <PdfInfo file={pdf.file} pages={pdf.pageCount} />}
          <Field label={t("Compression")}>
            <Segmented value={level} onChange={setLevel} options={[{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "strong", label: "Strong" }]} />
          </Field>
          <Button onClick={run} disabled={!pdf.file || busy}>
            {busy ? t("Compressing…") : t("Compress PDF")}
          </Button>
          <Note>{t("Pages are turned into optimized images, so text in the result can't be selected.")}</Note>
        </>
      }
      result={
        busy ? (
          <ProgressBar value={progress} label={t("Compressing pages…")} />
        ) : result && pdf.file ? (
          <div className='space-y-4' data-testid='result'>
            <p className='text-2xl font-semibold text-neutral-950 dark:text-white'>
              {formatBytes(pdf.file.size)} → {formatBytes(result.blob.size)}
            </p>
            {result.kept ? (
              <Note>{t("This PDF is already well optimized, so the original is kept.")}</Note>
            ) : (
              <Note tone='success'>
                {t("Saved")} {Math.floor((1 - result.blob.size / pdf.file.size) * 100)}%
              </Note>
            )}
            <DownloadButton onClick={() => downloadBlob(result.blob, `${baseName(pdf.file!.name)}-compressed.pdf`)}>{t("Download PDF")}</DownloadButton>
          </div>
        ) : (
          <EmptyResult>{t("Upload a PDF to compress it.")}</EmptyResult>
        )
      }
    />
  );
}

// ───────────────────────────── PDF to Word

type Line = { text: string; size: number; y: number };

export function PdfToWord() {
  const t = useT();
  const pdf = usePdf();
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; preview: string[]; empty: boolean } | null>(null);

  const run = async () => {
    setBusy(true);
    setResult(null);
    try {
      const doc = await openPdfForRender(pdf.file!);
      const pages: Line[][] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        const lines: Line[] = [];
        const items = (content.items as any[])
          .filter((item) => "str" in item && item.str.trim() !== "" || item.hasEOL)
          .map((item) => ({ str: item.str as string, x: item.transform[4] as number, y: item.transform[5] as number, size: Math.abs(item.transform[3] || item.height || 10) }))
          .sort((a, b) => b.y - a.y || a.x - b.x);
        for (const item of items) {
          if (!item.str) continue;
          const line = lines.find((l) => Math.abs(l.y - item.y) < item.size * 0.4);
          if (line) {
            line.text += (/\s$/.test(line.text) || /^\s/.test(item.str) ? "" : " ") + item.str;
            line.size = Math.max(line.size, item.size);
          } else lines.push({ text: item.str, size: item.size, y: item.y });
        }
        pages.push(lines.map((l) => ({ ...l, text: l.text.replace(/\s+/g, " ").trim() })).filter((l) => l.text));
        setProgress(i / doc.numPages);
      }
      const sizes = pages.flat().map((l) => l.size).sort((a, b) => a - b);
      const body = sizes[Math.floor(sizes.length / 2)] || 11;
      const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import("docx");
      const paragraphs: InstanceType<typeof Paragraph>[] = [];
      const preview: string[] = [];
      pages.forEach((lines, pageIndex) => {
        let buffer = "";
        let first = true;
        const flush = () => {
          if (!buffer) return;
          paragraphs.push(new Paragraph({ children: [new TextRun(buffer)], pageBreakBefore: first && pageIndex > 0, spacing: { after: 160 } }));
          if (preview.length < 40) preview.push(buffer);
          buffer = "";
          first = false;
        };
        lines.forEach((line, index) => {
          const isHeading = line.size > body * 1.25 && line.text.length < 120;
          if (isHeading) {
            flush();
            paragraphs.push(new Paragraph({ text: line.text, heading: line.size > body * 1.7 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2, pageBreakBefore: first && pageIndex > 0 }));
            if (preview.length < 40) preview.push(`# ${line.text}`);
            first = false;
            return;
          }
          const previous = lines[index - 1];
          const gap = previous ? previous.y - line.y : 0;
          if (previous && gap > line.size * 1.8) flush();
          buffer = buffer ? (buffer.endsWith("-") ? buffer.slice(0, -1) + line.text : `${buffer} ${line.text}`) : line.text;
        });
        flush();
      });
      const empty = paragraphs.length === 0;
      const document = new Document({ sections: [{ children: empty ? [new Paragraph("")] : paragraphs }] });
      setResult({ blob: await Packer.toBlob(document), preview, empty });
    } catch (e) {
      pdf.setError(String((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={PDF_ACCEPT} onFiles={(f) => { setResult(null); void pdf.take(f); }} compact={!!pdf.file} />
          {pdf.error && <Note tone='error'>{pdf.error}</Note>}
          {pdf.file && <PdfInfo file={pdf.file} pages={pdf.pageCount} />}
          <Button onClick={run} disabled={!pdf.file || busy}>
            {busy ? t("Converting…") : t("Convert to Word")}
          </Button>
          <Note>{t("Works with PDFs that have selectable text. Scanned PDFs need OCR first.")}</Note>
        </>
      }
      result={
        busy ? (
          <ProgressBar value={progress} label={t("Reading text…")} />
        ) : result ? (
          <div className='space-y-4' data-testid='result'>
            {result.empty ? (
              <Note tone='error'>{t("No text was found. This PDF is probably a scan, which needs OCR.")}</Note>
            ) : (
              <>
                <DownloadButton onClick={() => downloadBlob(result.blob, `${baseName(pdf.file!.name)}.docx`)}>{t("Download DOCX")}</DownloadButton>
                <div className='max-h-96 space-y-2 overflow-y-auto rounded-xl border border-neutral-200 p-4 text-sm leading-6 dark:border-neutral-800'>
                  {result.preview.map((line, i) =>
                    line.startsWith("# ") ? (
                      <p key={i} className='font-semibold text-neutral-950 dark:text-white'>{line.slice(2)}</p>
                    ) : (
                      <p key={i} className='text-neutral-700 dark:text-neutral-300'>{line}</p>
                    )
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <EmptyResult>{t("Upload a PDF to convert it to Word.")}</EmptyResult>
        )
      }
    />
  );
}
