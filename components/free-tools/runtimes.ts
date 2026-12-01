"use client";

/**
 * Heavy browser runtimes for the free tools, loaded on first use only.
 * They are imported at runtime (not bundled) so Next's bundler never has to
 * process WebAssembly packages, and they run entirely on the visitor's device.
 */

const FFMPEG_CORE = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm";
const TRANSFORMERS =
  "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js";
const BG_MODEL = "onnx-community/ormbg-ONNX";

/** import() that bundlers leave alone. */
// eslint-disable-next-line @typescript-eslint/no-implied-eval
const runtimeImport = new Function("url", "return import(url)") as (
  url: string
) => Promise<any>;

async function blobUrl(url: string, type: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Couldn't load ${url}`);
  return URL.createObjectURL(new Blob([await response.arrayBuffer()], { type }));
}

// ───────────────────────────── ffmpeg.wasm

export type FFmpegLike = {
  writeFile: (name: string, data: Uint8Array) => Promise<boolean>;
  readFile: (name: string) => Promise<Uint8Array | string>;
  deleteFile: (name: string) => Promise<boolean>;
  exec: (args: string[]) => Promise<number>;
  on: (event: "progress" | "log", callback: (payload: any) => void) => void;
  off: (event: "progress" | "log", callback: (payload: any) => void) => void;
};

let ffmpegPromise: Promise<FFmpegLike> | null = null;

export function getFFmpeg(): Promise<FFmpegLike> {
  ffmpegPromise ??= (async () => {
    const { FFmpeg } = await runtimeImport(
      `${window.location.origin}/vendor/ffmpeg/index.js`
    );
    const ffmpeg = new FFmpeg();
    await ffmpeg.load({
      classWorkerURL: `${window.location.origin}/vendor/ffmpeg/worker.js`,
      coreURL: await blobUrl(`${FFMPEG_CORE}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await blobUrl(`${FFMPEG_CORE}/ffmpeg-core.wasm`, "application/wasm"),
    });
    return ffmpeg as FFmpegLike;
  })().catch((error) => {
    ffmpegPromise = null;
    throw error;
  });
  return ffmpegPromise;
}

/**
 * Runs one ffmpeg command on `input` and returns the output file.
 * `onProgress` receives 0–1.
 */
export async function runFFmpeg({
  input,
  inputName,
  extraInputs = [],
  args,
  outputName,
  onProgress,
}: {
  input: File | Blob;
  inputName: string;
  extraInputs?: { name: string; data: Blob }[];
  args: string[];
  outputName: string;
  onProgress?: (value: number) => void;
}): Promise<Uint8Array> {
  const ffmpeg = await getFFmpeg();
  const progress = ({ progress }: { progress: number }) =>
    onProgress?.(Math.max(0, Math.min(1, progress)));
  let lastLog = "";
  const log = ({ message }: { message: string }) => {
    lastLog = message;
  };
  ffmpeg.on("progress", progress);
  ffmpeg.on("log", log);
  try {
    await ffmpeg.writeFile(inputName, new Uint8Array(await input.arrayBuffer()));
    for (const extra of extraInputs) {
      await ffmpeg.writeFile(extra.name, new Uint8Array(await extra.data.arrayBuffer()));
    }
    const code = await ffmpeg.exec(args);
    if (code !== 0) throw new Error(lastLog || "Processing failed.");
    const data = await ffmpeg.readFile(outputName);
    if (typeof data === "string" || !data.length) throw new Error("Processing failed.");
    return data;
  } finally {
    ffmpeg.off("progress", progress);
    ffmpeg.off("log", log);
    for (const name of [inputName, outputName, ...extraInputs.map((e) => e.name)]) {
      await ffmpeg.deleteFile(name).catch(() => {});
    }
  }
}

// ───────────────────────────── pdf.js

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

export function getPdfjs() {
  pdfjsPromise ??= import("pdfjs-dist").then((pdfjs) => {
    pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs";
    return pdfjs;
  });
  return pdfjsPromise;
}

export async function openPdfForRender(file: File | Blob) {
  const pdfjs = await getPdfjs();
  return pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
}

/** Renders one page (1-based) to a canvas at `scale` (1 = 72 DPI). */
export async function renderPdfPage(
  pdf: Awaited<ReturnType<typeof openPdfForRender>>,
  pageNumber: number,
  scale: number,
  background = "#ffffff"
) {
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const context = canvas.getContext("2d")!;
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvas, canvasContext: context, viewport } as any).promise;
  return canvas;
}

// ───────────────────────────── Background removal

let segmenterPromise: Promise<any> | null = null;

export function getBackgroundRemover(
  onProgress?: (loaded: number) => void
): Promise<(image: string) => Promise<any>> {
  segmenterPromise ??= (async () => {
    const transformers = await runtimeImport(TRANSFORMERS);
    transformers.env.allowLocalModels = false;
    const files = new Map<string, { loaded: number; total: number }>();
    return transformers.pipeline("background-removal", BG_MODEL, {
      dtype: "q8",
      progress_callback: (event: any) => {
        if (event.status !== "progress" || !event.file) return;
        files.set(event.file, { loaded: event.loaded, total: event.total });
        let loaded = 0;
        let total = 0;
        files.forEach((file) => {
          loaded += file.loaded;
          total += file.total;
        });
        if (total) onProgress?.(loaded / total);
      },
    });
  })().catch((error) => {
    segmenterPromise = null;
    throw error;
  });
  return segmenterPromise;
}
