// Copies the browser-only runtimes the free tools load at /vendor:
// the pdf.js worker and the ffmpeg.wasm wrapper (its worker must be same-origin).
import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, "public", "vendor");
await fs.mkdir(path.join(out, "ffmpeg"), { recursive: true });
await fs.copyFile(
  path.join(root, "node_modules/pdfjs-dist/build/pdf.worker.min.mjs"),
  path.join(out, "pdf.worker.min.mjs")
);
const ffmpegDir = path.join(root, "node_modules/@ffmpeg/ffmpeg/dist/esm");
for (const name of await fs.readdir(ffmpegDir)) {
  if (name.endsWith(".js")) {
    await fs.copyFile(path.join(ffmpegDir, name), path.join(out, "ffmpeg", name));
  }
}
console.log("Copied free-tool vendor files to public/vendor");
