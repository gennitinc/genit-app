"use client";

/**
 * Shared building blocks for the free tools at /tools. Everything here runs
 * in the browser; nothing calls an AI model or spends credits.
 */
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";
import {
  Copy01Icon,
  Download04Icon,
  Tick02Icon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export function useT() {
  return useLanguage().t;
}

// ───────────────────────────── Layout

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-neutral-950",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Controls on the left, result on the right; stacks on phones. */
export function Workspace({
  controls,
  result,
}: {
  controls: ReactNode;
  result: ReactNode;
}) {
  return (
    <div className='grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]'>
      <Panel className='space-y-5'>{controls}</Panel>
      <Panel className='min-h-[280px]'>{result}</Panel>
    </div>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className='text-xs font-semibold tracking-wide text-neutral-500 uppercase'>
      {children}
    </p>
  );
}

// ───────────────────────────── Buttons

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type='button'
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-opacity disabled:cursor-not-allowed disabled:opacity-40",
        size === "md" ? "px-5 py-2.5 text-sm" : "px-3.5 py-1.5 text-xs",
        variant === "primary" &&
          "bg-neutral-950 text-white hover:opacity-90 dark:bg-white dark:text-neutral-950",
        variant === "secondary" &&
          "border border-neutral-300 text-neutral-800 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-900",
        variant === "ghost" &&
          "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white",
        className
      )}
    />
  );
}

export function DownloadButton({
  onClick,
  children,
  disabled,
  variant = "primary",
}: {
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  variant?: "primary" | "secondary";
}) {
  return (
    <Button onClick={onClick} disabled={disabled} variant={variant}>
      <HugeiconsIcon icon={Download04Icon} size={16} />
      {children}
    </Button>
  );
}

export function CopyButton({
  text,
  label,
  size = "sm",
  variant = "secondary",
}: {
  text: string;
  label?: string;
  size?: "sm" | "md";
  variant?: "primary" | "secondary";
}) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <Button
      size={size}
      variant={variant}
      disabled={!text}
      onClick={async () => {
        await copyText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={14} />
      {copied ? t("Copied") : label || t("Copy")}
    </Button>
  );
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

// ───────────────────────────── Inputs

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className='block'>
      <span className='mb-1.5 block text-sm font-medium text-neutral-800 dark:text-neutral-200'>
        {label}
      </span>
      {children}
      {hint && (
        <span className='mt-1 block text-xs text-neutral-500'>{hint}</span>
      )}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-white";

export function TextInput(
  props: React.InputHTMLAttributes<HTMLInputElement>
) {
  return <input {...props} className={cn(inputClass, props.className)} />;
}

export function TextArea(props: React.ComponentProps<"textarea">) {
  return (
    <textarea
      rows={5}
      {...props}
      className={cn(inputClass, "resize-y leading-6", props.className)}
    />
  );
}

export function NumberInput({
  value,
  onChange,
  min,
  max,
  step,
  placeholder,
  ...rest
}: {
  value: number | "";
  onChange: (value: number | "") => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
} & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "min" | "max" | "step"
>) {
  return (
    <input
      type='number'
      inputMode='decimal'
      value={value}
      min={min}
      max={max}
      step={step ?? "any"}
      placeholder={placeholder}
      onChange={(event) =>
        onChange(event.target.value === "" ? "" : Number(event.target.value))
      }
      {...rest}
      className={inputClass}
    />
  );
}

export function Select<T extends string>({
  value,
  onChange,
  options,
  ...rest
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
} & Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "value" | "onChange"
>) {
  const t = useT();
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      {...rest}
      className={inputClass}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {t(option.label)}
        </option>
      ))}
    </select>
  );
}

export function Range({
  value,
  onChange,
  min,
  max,
  step = 1,
  format,
  ...rest
}: {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  format?: (value: number) => string;
} & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "min" | "max" | "step" | "type"
>) {
  return (
    <div className='flex items-center gap-3'>
      <input
        type='range'
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        {...rest}
        className='h-1.5 w-full cursor-pointer accent-neutral-950 dark:accent-white'
      />
      <span className='w-14 shrink-0 text-end text-xs text-neutral-600 tabular-nums dark:text-neutral-400'>
        {format ? format(value) : value}
      </span>
    </div>
  );
}

export function ColorInput({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <label className='flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300'>
      <input
        type='color'
        value={value}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
        className='size-8 cursor-pointer rounded-lg border border-neutral-300 bg-transparent p-0.5 dark:border-neutral-700'
      />
      {label}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <label className='flex cursor-pointer items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300'>
      <input
        type='checkbox'
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className='size-4 accent-neutral-950 dark:accent-white'
      />
      {label}
    </label>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  label?: string;
}) {
  const t = useT();
  return (
    <div
      role='radiogroup'
      aria-label={label}
      className='flex flex-wrap gap-1 rounded-xl border border-neutral-200 p-1 dark:border-neutral-800'
    >
      {options.map((option) => (
        <button
          key={option.value}
          type='button'
          role='radio'
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex-1 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
            value === option.value
              ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
              : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900"
          )}
        >
          {t(option.label)}
        </button>
      ))}
    </div>
  );
}

// ───────────────────────────── File drop

export function FileDrop({
  accept,
  multiple,
  onFiles,
  title,
  hint,
  compact,
}: {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title?: string;
  hint?: string;
  compact?: boolean;
}) {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const take = (list: FileList | null) => {
    if (!list?.length) return;
    const files = Array.from(list).filter((file) => acceptsFile(file, accept));
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  };

  return (
    <div
      role='button'
      tabIndex={0}
      onClick={() => input.current?.click()}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") input.current?.click();
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        take(event.dataTransfer.files);
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed text-center transition-colors",
        compact ? "gap-1 px-4 py-5" : "gap-2 px-6 py-10",
        over
          ? "border-neutral-950 bg-neutral-100 dark:border-white dark:bg-neutral-900"
          : "border-neutral-300 hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
      )}
    >
      <HugeiconsIcon
        icon={Upload04Icon}
        size={compact ? 20 : 26}
        className='text-neutral-500'
      />
      <p className='text-sm font-medium text-neutral-900 dark:text-white'>
        {title || (multiple ? t("Choose files or drop them here") : t("Choose a file or drop it here"))}
      </p>
      {hint && <p className='text-xs text-neutral-500'>{hint}</p>}
      <input
        ref={input}
        type='file'
        accept={accept}
        multiple={multiple}
        className='hidden'
        data-testid='file-input'
        onChange={(event) => {
          take(event.target.files);
          event.target.value = "";
        }}
      />
    </div>
  );
}

function acceptsFile(file: File, accept: string) {
  if (!accept || accept === "*") return true;
  const name = file.name.toLowerCase();
  return accept.split(",").some((rule) => {
    const r = rule.trim().toLowerCase();
    if (r.startsWith(".")) return name.endsWith(r);
    if (r.endsWith("/*")) return file.type.startsWith(r.slice(0, -1));
    return file.type === r;
  });
}

// ───────────────────────────── Feedback

export function Note({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "error" | "success";
}) {
  return (
    <p
      role={tone === "error" ? "alert" : undefined}
      className={cn(
        "rounded-xl px-3.5 py-2.5 text-sm leading-6",
        tone === "neutral" &&
          "bg-neutral-100 text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300",
        tone === "error" &&
          "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
        tone === "success" &&
          "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
      )}
    >
      {children}
    </p>
  );
}

export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label?: string;
}) {
  return (
    <div className='space-y-1.5'>
      {label && (
        <p className='text-sm text-neutral-600 dark:text-neutral-400'>{label}</p>
      )}
      <div className='h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800'>
        <div
          className='h-full rounded-full bg-neutral-950 transition-[width] dark:bg-white'
          style={{ width: `${Math.max(2, Math.min(100, value * 100))}%` }}
        />
      </div>
    </div>
  );
}

export function EmptyResult({ children }: { children: ReactNode }) {
  return (
    <div className='flex h-full min-h-[240px] items-center justify-center text-center text-sm text-neutral-500'>
      {children}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  large,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  large?: boolean;
}) {
  return (
    <div className='rounded-xl border border-neutral-200 p-4 dark:border-neutral-800'>
      <p className='text-xs text-neutral-500'>{label}</p>
      <p
        className={cn(
          "mt-1 font-semibold tracking-tight text-neutral-950 tabular-nums dark:text-white",
          large ? "text-3xl" : "text-xl"
        )}
        data-testid='stat-value'
      >
        {value}
      </p>
      {hint && <p className='mt-1 text-xs text-neutral-500'>{hint}</p>}
    </div>
  );
}

/** Checkered backdrop so transparent pixels are visible. */
export const checkerboard =
  "bg-[conic-gradient(#e5e5e5_25%,#fff_0_50%,#e5e5e5_0_75%,#fff_0)] bg-[length:16px_16px] dark:bg-[conic-gradient(#262626_25%,#171717_0_50%,#262626_0_75%,#171717_0)]";

// ───────────────────────────── Files and canvas helpers

export function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes)) return "–";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function baseName(name: string) {
  return name.replace(/\.[^.]+$/, "") || "file";
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function downloadText(text: string, filename: string, type = "text/plain") {
  downloadBlob(new Blob([text], { type: `${type};charset=utf-8` }), filename);
}

export async function downloadZip(
  files: { name: string; blob: Blob }[],
  zipName: string
) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const file of files) zip.file(file.name, file.blob);
  downloadBlob(await zip.generateAsync({ type: "blob" }), zipName);
}

export function loadImage(source: File | Blob | string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = typeof source === "string" ? source : URL.createObjectURL(source);
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("This image couldn't be opened."));
    image.src = url;
  });
}

export function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not supported in this browser.");
  return { canvas, context };
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type = "image/png",
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Export failed."))),
      type,
      quality
    )
  );
}

export const imageExtension = (type: string) =>
  type === "image/jpeg" ? "jpg" : type === "image/webp" ? "webp" : "png";

/** Draws `image` to cover (crop) or fit inside the w×h box. */
export function drawImageFit(
  context: CanvasRenderingContext2D,
  image: CanvasImageSource & { width: number; height: number },
  x: number,
  y: number,
  w: number,
  h: number,
  mode: "cover" | "contain"
) {
  const scale =
    mode === "cover"
      ? Math.max(w / image.width, h / image.height)
      : Math.min(w / image.width, h / image.height);
  const dw = image.width * scale;
  const dh = image.height * scale;
  context.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

/** An object URL for a blob that is revoked when the blob changes. */
export function useObjectUrl(blob: Blob | null | undefined) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!blob) {
      setUrl(null);
      return;
    }
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  return url;
}

/** Re-renders a preview canvas whenever `deps` change. */
export function useCanvasPreview(
  draw: (canvas: HTMLCanvasElement) => void | Promise<void>,
  deps: unknown[]
) {
  const ref = useRef<HTMLCanvasElement>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(draw, deps);
  useEffect(() => {
    if (ref.current) void run(ref.current);
  }, [run]);
  return ref;
}

export function wrapLines(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
) {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push("");
      continue;
    }
    let line = words[0];
    for (const word of words.slice(1)) {
      const next = `${line} ${word}`;
      if (context.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

export function isValidColor(value: string) {
  return /^#[0-9a-f]{6}$/i.test(value);
}

export function clampNumber(value: number | "", fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function formatNumber(value: number, digits = 2) {
  if (!Number.isFinite(value)) return "–";
  return value.toLocaleString(undefined, {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  });
}

export function formatMoney(value: number, currency = "USD") {
  if (!Number.isFinite(value)) return "–";
  try {
    return value.toLocaleString(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: Math.abs(value) < 1000 ? 2 : 0,
    });
  } catch {
    return `${currency} ${formatNumber(value)}`;
  }
}
