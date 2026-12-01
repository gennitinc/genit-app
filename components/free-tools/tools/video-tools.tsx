"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { runFFmpeg } from "../runtimes";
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
  downloadBlob,
  formatBytes,
  loadImage,
  makeCanvas,
  useObjectUrl,
  useT,
} from "../ui";
import { PositionPicker } from "./image-tools";

const VIDEO_ACCEPT = "video/*,.mov,.mkv,.avi,.m4v,.webm";

type Meta = { duration: number; width: number; height: number };

function useVideoFile() {
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const url = useObjectUrl(file);
  return {
    file,
    url,
    meta,
    setMeta,
    take: (files: File[]) => {
      setMeta(null);
      setFile(files[0] ?? null);
    },
  };
}

const inputName = (file: File) => `input.${file.name.split(".").pop()?.toLowerCase() || "mp4"}`;
const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
const clock = (s: number) => {
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(1).padStart(4, "0")}`;
};

/** Shared shell: pick a video, preview it, run a job, download the result. */
function VideoJob({
  video,
  controls,
  run,
  action,
  outputLabel,
  extraResult,
}: {
  video: ReturnType<typeof useVideoFile>;
  controls: ReactNode;
  run: (onProgress: (v: number) => void) => Promise<{ blob: Blob; name: string }>;
  action: string;
  outputLabel?: string;
  extraResult?: ReactNode;
}) {
  const t = useT();
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<"idle" | "loading" | "working" | "done">("idle");
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
  const [error, setError] = useState("");
  const resultUrl = useObjectUrl(result?.blob);

  useEffect(() => {
    setResult(null);
    setStage("idle");
    setError("");
  }, [video.file]);

  const start = async () => {
    setError("");
    setResult(null);
    setProgress(0);
    setStage("loading");
    try {
      const output = await run((value) => {
        setStage("working");
        setProgress(value);
      });
      setResult(output);
      setStage("done");
    } catch (e) {
      setStage("idle");
      setError(e instanceof Error && e.message ? e.message : t("Processing failed. Try a different file."));
    }
  };

  const busy = stage === "loading" || stage === "working";
  const isAudio = result?.name.endsWith(".mp3");
  const isGif = result?.name.endsWith(".gif");

  return (
    <Workspace
      controls={
        <>
          <FileDrop accept={VIDEO_ACCEPT} onFiles={video.take} compact={!!video.file} hint={t("MP4, MOV, WebM and more")} />
          {video.file && (
            <p className='truncate text-xs text-neutral-500'>
              {video.file.name} · {formatBytes(video.file.size)}
              {video.meta && ` · ${video.meta.width}×${video.meta.height} · ${clock(video.meta.duration)}`}
            </p>
          )}
          {controls}
          <Button onClick={start} disabled={!video.file || !video.meta || busy}>
            {busy ? t("Working…") : t(action)}
          </Button>
          <Note>{t("Video is processed on your device with WebAssembly. Long or 4K videos can take a few minutes.")}</Note>
        </>
      }
      result={
        <div className='space-y-4'>
          {video.url ? (
            <video
              src={video.url}
              controls
              playsInline
              className='max-h-80 w-full rounded-lg bg-black'
              onLoadedMetadata={(event) => {
                const el = event.currentTarget;
                if (Number.isFinite(el.duration)) {
                  video.setMeta({ duration: el.duration, width: el.videoWidth, height: el.videoHeight });
                  return;
                }
                // Some recordings report an unknown duration until the end is reached.
                el.ondurationchange = () => {
                  if (!Number.isFinite(el.duration)) return;
                  el.ondurationchange = null;
                  el.currentTime = 0;
                  video.setMeta({ duration: el.duration, width: el.videoWidth, height: el.videoHeight });
                };
                el.currentTime = 1e9;
              }}
              data-testid='source-video'
            />
          ) : (
            <EmptyResult>{t("Add a video to start.")}</EmptyResult>
          )}
          {extraResult}
          {stage === "loading" && <ProgressBar value={0.05} label={t("Loading the video engine (first time only)…")} />}
          {stage === "working" && <ProgressBar value={progress} label={`${t("Processing…")} ${Math.round(progress * 100)}%`} />}
          {error && <Note tone='error'>{error}</Note>}
          {result && resultUrl && (
            <div className='space-y-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800' data-testid='result'>
              <p className='text-sm text-neutral-700 dark:text-neutral-300'>
                {outputLabel || t("Result")}: <strong>{formatBytes(result.blob.size)}</strong>
                {video.file && (
                  <span className='ms-2 text-xs text-neutral-500'>
                    ({t("original")} {formatBytes(video.file.size)})
                  </span>
                )}
              </p>
              {isAudio ? (
                <audio src={resultUrl} controls className='w-full' />
              ) : isGif ? (
                <img src={resultUrl} alt='' className='max-h-80 rounded-lg' />
              ) : (
                <video src={resultUrl} controls playsInline className='max-h-80 w-full rounded-lg bg-black' />
              )}
              <DownloadButton onClick={() => downloadBlob(result.blob, result.name)}>{t("Download")}</DownloadButton>
            </div>
          )}
        </div>
      }
    />
  );
}

const mp4 = (data: Uint8Array) => new Blob([data as BlobPart], { type: "video/mp4" });

// ───────────────────────────── Compressor

export function VideoCompressor() {
  const t = useT();
  const video = useVideoFile();
  const [quality, setQuality] = useState<"high" | "balanced" | "small">("balanced");
  const [res, setRes] = useState("720");
  const crf = { high: 23, balanced: 28, small: 33 }[quality];

  return (
    <VideoJob
      video={video}
      action='Compress video'
      outputLabel={t("Compressed")}
      controls={
        <>
          <Field label={t("Quality")}>
            <Segmented value={quality} onChange={setQuality} options={[{ value: "high", label: "High" }, { value: "balanced", label: "Balanced" }, { value: "small", label: "Smallest" }]} />
          </Field>
          <Field label={t("Maximum resolution")}>
            <Select value={res} onChange={setRes} options={[{ value: "0", label: "Keep original" }, { value: "1080", label: "1080p" }, { value: "720", label: "720p" }, { value: "480", label: "480p" }]} />
          </Field>
        </>
      }
      run={async (onProgress) => {
        const file = video.file!;
        const r = Number(res);
        const filters = r
          ? ["-vf", `scale='if(lt(iw,ih),trunc(min(iw,${r})/2)*2,-2)':'if(lt(iw,ih),-2,trunc(min(ih,${r})/2)*2)'`]
          : ["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2"];
        const data = await runFFmpeg({
          input: file,
          inputName: inputName(file),
          outputName: "output.mp4",
          onProgress,
          args: ["-i", inputName(file), ...filters, "-c:v", "libx264", "-preset", "veryfast", "-crf", String(crf), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "output.mp4"],
        });
        return { blob: mp4(data), name: `${baseName(file.name)}-compressed.mp4` };
      }}
    />
  );
}

// ───────────────────────────── Resizer

const ratios = [
  { value: "9:16", label: "9:16 Reels · TikTok · Shorts", w: 1080, h: 1920 },
  { value: "1:1", label: "1:1 Square", w: 1080, h: 1080 },
  { value: "4:5", label: "4:5 Feed portrait", w: 1080, h: 1350 },
  { value: "16:9", label: "16:9 YouTube", w: 1920, h: 1080 },
];

export function VideoResizer() {
  const t = useT();
  const video = useVideoFile();
  const [ratio, setRatio] = useState("9:16");
  const [mode, setMode] = useState<"blur" | "crop" | "black">("blur");
  const [scale, setScale] = useState<"1" | "0.6667">("0.6667");

  return (
    <VideoJob
      video={video}
      action='Resize video'
      controls={
        <>
          <Field label={t("Aspect ratio")}>
            <Select value={ratio} onChange={setRatio} options={ratios.map(({ value, label }) => ({ value, label }))} />
          </Field>
          <Field label={t("Fill")}>
            <Segmented value={mode} onChange={setMode} options={[{ value: "blur", label: "Blurred background" }, { value: "crop", label: "Crop" }, { value: "black", label: "Black bars" }]} />
          </Field>
          <Field label={t("Output quality")} hint={t("720p is much faster to process in the browser.")}>
            <Segmented value={scale} onChange={setScale} options={[{ value: "0.6667", label: "720p (faster)" }, { value: "1", label: "1080p" }]} />
          </Field>
        </>
      }
      run={async (onProgress) => {
        const file = video.file!;
        const target = ratios.find((r) => r.value === ratio)!;
        const W = even(target.w * Number(scale));
        const H = even(target.h * Number(scale));
        const filter =
          mode === "crop"
            ? ["-vf", `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},setsar=1`]
            : mode === "black"
              ? ["-vf", `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1`]
              : ["-filter_complex", `[0:v]split=2[bg][fg];[bg]scale=${even(W / 4)}:${even(H / 4)}:force_original_aspect_ratio=increase,crop=${even(W / 4)}:${even(H / 4)},boxblur=10:2,scale=${W}:${H}[b];[fg]scale=${W}:${H}:force_original_aspect_ratio=decrease[f];[b][f]overlay=(W-w)/2:(H-h)/2,setsar=1[v]`, "-map", "[v]", "-map", "0:a?"];
        const data = await runFFmpeg({
          input: file,
          inputName: inputName(file),
          outputName: "output.mp4",
          onProgress,
          args: ["-i", inputName(file), ...filter, "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "output.mp4"],
        });
        return { blob: mp4(data), name: `${baseName(file.name)}-${ratio.replace(":", "x")}.mp4` };
      }}
    />
  );
}

// ───────────────────────────── Trimmer

function TimeRange({
  duration,
  start,
  end,
  onChange,
  maxLength,
}: {
  duration: number;
  start: number;
  end: number;
  onChange: (start: number, end: number) => void;
  maxLength?: number;
}) {
  const t = useT();
  return (
    <>
      <Field label={`${t("Start")} · ${clock(start)}`}>
        <Range value={start} min={0} max={Math.max(0, duration - 0.1)} step={0.1} onChange={(v) => onChange(v, Math.max(end, Math.min(duration, v + 0.1)))} format={clock} />
      </Field>
      <Field label={`${t("End")} · ${clock(end)}`}>
        <Range
          value={end}
          min={0.1}
          max={duration}
          step={0.1}
          onChange={(v) => {
            const s = Math.min(start, v - 0.1);
            onChange(Math.max(0, maxLength ? Math.max(s, v - maxLength) : s), v);
          }}
          format={clock}
        />
      </Field>
      <p className='text-xs text-neutral-500'>
        {t("Length")}: {clock(end - start)}
      </p>
    </>
  );
}

export function VideoTrimmer() {
  const t = useT();
  const video = useVideoFile();
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [precise, setPrecise] = useState(false);
  useEffect(() => {
    if (video.meta) {
      setStart(0);
      setEnd(video.meta.duration);
    }
  }, [video.meta]);

  return (
    <VideoJob
      video={video}
      action='Trim video'
      controls={
        video.meta ? (
          <>
            <TimeRange duration={video.meta.duration} start={start} end={end} onChange={(s, e) => { setStart(s); setEnd(e); }} />
            <Toggle checked={precise} onChange={setPrecise} label={t("Precise cut (re-encode, slower)")} />
          </>
        ) : null
      }
      run={async (onProgress) => {
        const file = video.file!;
        const ext = precise ? "mp4" : (file.name.split(".").pop()?.toLowerCase() || "mp4");
        const out = `output.${ext}`;
        const codec = precise
          ? ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac"]
          : ["-c", "copy", "-avoid_negative_ts", "make_zero"];
        const data = await runFFmpeg({
          input: file,
          inputName: inputName(file),
          outputName: out,
          onProgress,
          args: ["-ss", start.toFixed(2), "-i", inputName(file), "-t", (end - start).toFixed(2), ...codec, out],
        });
        return { blob: new Blob([data as BlobPart], { type: file.type || "video/mp4" }), name: `${baseName(file.name)}-trimmed.${ext}` };
      }}
    />
  );
}

// ───────────────────────────── Video to GIF

export function VideoToGif() {
  const t = useT();
  const video = useVideoFile();
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [width, setWidth] = useState("480");
  const [fps, setFps] = useState(12);
  useEffect(() => {
    if (video.meta) {
      setStart(0);
      setEnd(Math.min(video.meta.duration, 5));
    }
  }, [video.meta]);

  return (
    <VideoJob
      video={video}
      action='Create GIF'
      controls={
        video.meta ? (
          <>
            <TimeRange duration={video.meta.duration} start={start} end={end} maxLength={30} onChange={(s, e) => { setStart(s); setEnd(Math.min(e, s + 30)); }} />
            <Field label={t("Width")}>
              <Segmented value={width} onChange={setWidth} options={[{ value: "320", label: "320 px" }, { value: "480", label: "480 px" }, { value: "640", label: "640 px" }]} />
            </Field>
            <Field label={t("Frames per second")}>
              <Range value={fps} min={5} max={25} onChange={setFps} />
            </Field>
          </>
        ) : null
      }
      run={async (onProgress) => {
        const file = video.file!;
        const data = await runFFmpeg({
          input: file,
          inputName: inputName(file),
          outputName: "output.gif",
          onProgress,
          args: ["-ss", start.toFixed(2), "-t", (end - start).toFixed(2), "-i", inputName(file), "-vf", `fps=${fps},scale=${width}:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`, "-loop", "0", "output.gif"],
        });
        return { blob: new Blob([data as BlobPart], { type: "image/gif" }), name: `${baseName(file.name)}.gif` };
      }}
    />
  );
}

// ───────────────────────────── Video to MP3

export function VideoToMp3() {
  const t = useT();
  const video = useVideoFile();
  const [bitrate, setBitrate] = useState("192");
  return (
    <VideoJob
      video={video}
      action='Extract MP3'
      controls={
        <Field label={t("MP3 quality")}>
          <Segmented value={bitrate} onChange={setBitrate} options={[{ value: "128", label: "128 kbps" }, { value: "192", label: "192 kbps" }, { value: "320", label: "320 kbps" }]} />
        </Field>
      }
      run={async (onProgress) => {
        const file = video.file!;
        const data = await runFFmpeg({
          input: file,
          inputName: inputName(file),
          outputName: "output.mp3",
          onProgress,
          args: ["-i", inputName(file), "-vn", "-c:a", "libmp3lame", "-b:a", `${bitrate}k`, "output.mp3"],
        }).catch((error) => {
          throw new Error(/does not contain any stream|matches no streams/i.test(String(error?.message)) ? t("This video has no audio track.") : error?.message);
        });
        return { blob: new Blob([data as BlobPart], { type: "audio/mpeg" }), name: `${baseName(file.name)}.mp3` };
      }}
    />
  );
}

// ───────────────────────────── Add Text or Logo to Video

type Pos = Parameters<typeof PositionPicker>[0]["value"];

async function overlayPng(
  W: number,
  H: number,
  opts: { text: string; size: number; color: string; box: boolean; position: Pos; logo: HTMLImageElement | null; logoSize: number }
) {
  const { canvas, context: c } = makeCanvas(W, H);
  const margin = Math.round(Math.min(W, H) * 0.04);
  const fontSize = Math.round((Math.min(W, H) * opts.size) / 100);
  c.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
  c.textBaseline = "middle";
  const textW = opts.text ? c.measureText(opts.text).width : 0;
  const padX = opts.box ? fontSize * 0.5 : 0;
  const logoH = opts.logo ? (Math.min(W, H) * opts.logoSize) / 100 : 0;
  const logoW = opts.logo ? (opts.logo.width / opts.logo.height) * logoH : 0;
  const gap = opts.logo && opts.text ? fontSize * 0.4 : 0;
  const blockW = logoW + gap + textW + padX * 2;
  const blockH = Math.max(logoH, opts.text ? fontSize * 1.6 : 0);
  const [v, h] = opts.position === "center" ? ["middle", "center"] : opts.position.split("-");
  const x = h === "left" ? margin : h === "right" ? W - blockW - margin : (W - blockW) / 2;
  const y = v === "top" ? margin : v === "bottom" ? H - blockH - margin : (H - blockH) / 2;
  if (opts.box && opts.text) {
    c.fillStyle = "rgba(0,0,0,0.6)";
    c.beginPath();
    c.roundRect(x + logoW + gap, y + (blockH - fontSize * 1.6) / 2, textW + padX * 2, fontSize * 1.6, fontSize * 0.3);
    c.fill();
  }
  if (opts.logo) c.drawImage(opts.logo, x, y + (blockH - logoH) / 2, logoW, logoH);
  if (opts.text) {
    c.fillStyle = opts.color;
    if (!opts.box) {
      c.shadowColor = "rgba(0,0,0,0.6)";
      c.shadowBlur = fontSize / 4;
    }
    c.fillText(opts.text, x + logoW + gap + padX, y + blockH / 2);
  }
  return canvasToBlob(canvas, "image/png");
}

export function AddTextToVideo() {
  const t = useT();
  const video = useVideoFile();
  const [text, setText] = useState("@yourbrand");
  const [size, setSize] = useState(5);
  const [color, setColor] = useState("#ffffff");
  const [box, setBox] = useState(true);
  const [position, setPosition] = useState<Pos>("bottom-center");
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [logoSize, setLogoSize] = useState(12);
  const [preview, setPreview] = useState<Blob | null>(null);
  const previewUrl = useObjectUrl(preview);

  useEffect(() => {
    if (!video.meta) return;
    const W = even(video.meta.width);
    const H = even(video.meta.height);
    overlayPng(W, H, { text, size, color, box, position, logo, logoSize }).then(setPreview);
  }, [video.meta, text, size, color, box, position, logo, logoSize]);

  return (
    <VideoJob
      video={video}
      action='Add to video'
      extraResult={
        previewUrl && video.meta ? (
          <div className='relative overflow-hidden rounded-lg bg-neutral-800' style={{ aspectRatio: `${video.meta.width}/${video.meta.height}`, maxHeight: 320 }}>
            <img src={previewUrl} alt={t("Overlay preview")} className='absolute inset-0 size-full object-contain' />
            <span className='absolute start-2 top-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white'>{t("Overlay preview")}</span>
          </div>
        ) : null
      }
      controls={
        <>
          <Field label={t("Text")}>
            <TextInput value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <Field label={t("Text size")}>
            <Range value={size} min={2} max={12} step={0.5} onChange={setSize} />
          </Field>
          <div className='flex flex-wrap items-center gap-4'>
            <ColorInput value={color} onChange={setColor} label={t("Text color")} />
            <Toggle checked={box} onChange={setBox} label={t("Background box")} />
          </div>
          <div className='flex items-center gap-2'>
            <FileDrop accept='image/*' compact onFiles={async ([f]) => setLogo(await loadImage(f))} title={logo ? t("Change logo") : t("Add a logo")} />
            {logo && <Button size='sm' variant='ghost' onClick={() => setLogo(null)}>{t("Remove")}</Button>}
          </div>
          {logo && (
            <Field label={t("Logo size")}>
              <Range value={logoSize} min={4} max={30} onChange={setLogoSize} format={(v) => `${v}%`} />
            </Field>
          )}
          <Field label={t("Position")}>
            <PositionPicker value={position} onChange={setPosition} />
          </Field>
        </>
      }
      run={async (onProgress) => {
        const file = video.file!;
        const W = even(video.meta!.width);
        const H = even(video.meta!.height);
        const overlay = await overlayPng(W, H, { text, size, color, box, position, logo, logoSize });
        const data = await runFFmpeg({
          input: file,
          inputName: inputName(file),
          extraInputs: [{ name: "overlay.png", data: overlay }],
          outputName: "output.mp4",
          onProgress,
          args: ["-i", inputName(file), "-i", "overlay.png", "-filter_complex", `[0:v]scale=${W}:${H}[base];[base][1:v]overlay=0:0,format=yuv420p[v]`, "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-c:a", "aac", "-movflags", "+faststart", "output.mp4"],
        });
        return { blob: mp4(data), name: `${baseName(file.name)}-branded.mp4` };
      }}
    />
  );
}

// ───────────────────────────── Text to Speech

export function TextToSpeech() {
  const t = useT();
  const [text, setText] = useState("Welcome to Genit. These free tools run right in your browser, so they're fast, private, and unlimited.");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voice, setVoice] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!supported) return;
    const load = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      setVoice((current) => current || list.find((v) => v.default)?.voiceURI || list[0]?.voiceURI || "");
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const speak = () => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const selected = voices.find((v) => v.voiceURI === voice);
    if (selected) {
      u.voice = selected;
      u.lang = selected.lang;
    }
    u.rate = rate;
    u.pitch = pitch;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    utterance.current = u;
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  if (!supported) return <Note tone='error'>{t("Your browser doesn't support speech. Try Chrome, Edge or Safari.")}</Note>;

  return (
    <Workspace
      controls={
        <>
          <Field label={t("Voice")}>
            <select
              value={voice}
              onChange={(e) => setVoice(e.target.value)}
              className='w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900'
            >
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("Speed")}>
            <Range value={rate} min={0.5} max={2} step={0.1} onChange={setRate} format={(v) => `${v.toFixed(1)}×`} />
          </Field>
          <Field label={t("Pitch")}>
            <Range value={pitch} min={0.5} max={1.5} step={0.1} onChange={setPitch} format={(v) => v.toFixed(1)} />
          </Field>
          <p className='text-xs text-neutral-500'>
            {voices.length} {t("voices available on this device")}
          </p>
        </>
      }
      result={
        <div className='space-y-4'>
          <TextArea value={text} onChange={(e) => setText(e.target.value)} rows={10} aria-label={t("Text to read")} />
          <div className='flex flex-wrap gap-2'>
            <Button onClick={speak} disabled={!text.trim()}>
              {speaking ? t("Restart") : t("Play")}
            </Button>
            <Button variant='secondary' disabled={!speaking} onClick={() => { window.speechSynthesis.cancel(); setSpeaking(false); }}>
              {t("Stop")}
            </Button>
          </div>
          <p className='text-xs text-neutral-500'>
            {text.trim() ? text.trim().split(/\s+/).length : 0} {t("words")} · ~{Math.max(1, Math.round((text.trim().split(/\s+/).length / 150 / rate) * 60))} {t("seconds")}
          </p>
        </div>
      }
    />
  );
}

