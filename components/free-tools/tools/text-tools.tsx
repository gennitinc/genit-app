"use client";

import { useMemo, useRef, useState } from "react";
import {
  Button,
  CopyButton,
  Field,
  Note,
  Panel,
  Segmented,
  TextArea,
  TextInput,
  Toggle,
  useT,
} from "../ui";

// ───────────────────────────── Unicode styles

type Style = { id: string; label: string; convert: (text: string) => string };

const range = (upper?: number, lower?: number, digit?: number, exceptions: Record<string, string> = {}) =>
  (text: string) =>
    Array.from(text)
      .map((ch) => {
        if (exceptions[ch]) return exceptions[ch];
        const code = ch.codePointAt(0)!;
        if (upper !== undefined && code >= 65 && code <= 90) return String.fromCodePoint(upper + code - 65);
        if (lower !== undefined && code >= 97 && code <= 122) return String.fromCodePoint(lower + code - 97);
        if (digit !== undefined && code >= 48 && code <= 57) return String.fromCodePoint(digit + code - 48);
        return ch;
      })
      .join("");

const table = (from: string, to: string, transform?: (s: string) => string) => {
  const src = Array.from(from);
  const dst = Array.from(to);
  return (text: string) =>
    Array.from(transform ? transform(text) : text)
      .map((ch) => {
        const i = src.indexOf(ch);
        return i >= 0 ? dst[i] : ch;
      })
      .join("");
};

const combining = (mark: string) => (text: string) =>
  Array.from(text)
    .map((ch) => (ch === " " ? ch : ch + mark))
    .join("");

const lowerAZ = "abcdefghijklmnopqrstuvwxyz";

export const unicodeStyles: Style[] = [
  { id: "bold", label: "Bold", convert: range(0x1d400, 0x1d41a, 0x1d7ce) },
  { id: "italic", label: "Italic", convert: range(0x1d434, 0x1d44e, undefined, { h: "ℎ" }) },
  { id: "bold-italic", label: "Bold italic", convert: range(0x1d468, 0x1d482) },
  { id: "sans-bold", label: "Sans bold", convert: range(0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { id: "sans-italic", label: "Sans italic", convert: range(0x1d608, 0x1d622) },
  { id: "sans-bold-italic", label: "Sans bold italic", convert: range(0x1d63c, 0x1d656) },
  { id: "sans", label: "Sans", convert: range(0x1d5a0, 0x1d5ba, 0x1d7e2) },
  {
    id: "script",
    label: "Script",
    convert: range(0x1d49c, 0x1d4b6, undefined, { B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ" }),
  },
  { id: "bold-script", label: "Bold script", convert: range(0x1d4d0, 0x1d4ea) },
  { id: "fraktur", label: "Gothic", convert: range(0x1d504, 0x1d51e, undefined, { C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ" }) },
  { id: "bold-fraktur", label: "Bold gothic", convert: range(0x1d56c, 0x1d586) },
  {
    id: "double",
    label: "Double-struck",
    convert: range(0x1d538, 0x1d552, 0x1d7d8, { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" }),
  },
  { id: "mono", label: "Monospace", convert: range(0x1d670, 0x1d68a, 0x1d7f6) },
  { id: "circled", label: "Bubble", convert: range(0x24b6, 0x24d0, undefined, { "0": "⓪", "1": "①", "2": "②", "3": "③", "4": "④", "5": "⑤", "6": "⑥", "7": "⑦", "8": "⑧", "9": "⑨" }) },
  { id: "circled-dark", label: "Dark bubble", convert: (s) => range(0x1f150)(s.toUpperCase()) },
  { id: "squared", label: "Squares", convert: (s) => range(0x1f130)(s.toUpperCase()) },
  { id: "squared-dark", label: "Dark squares", convert: (s) => range(0x1f170)(s.toUpperCase()) },
  { id: "wide", label: "Wide", convert: (s) => range(0xff21, 0xff41, 0xff10, { " ": "　" })(s) },
  { id: "small-caps", label: "Small caps", convert: table(lowerAZ, "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ", (s) => s.toLowerCase()) },
  { id: "tiny", label: "Tiny", convert: table(lowerAZ, "ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ", (s) => s.toLowerCase()) },
  {
    id: "upside-down",
    label: "Upside down",
    convert: (s) => table(`${lowerAZ}.,!?'`, "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz˙'¡¿,", (x) => x.toLowerCase())(Array.from(s).reverse().join("")),
  },
  { id: "strike", label: "Strikethrough", convert: combining("̶") },
  { id: "underline", label: "Underline", convert: combining("̲") },
  { id: "slash", label: "Slashed", convert: combining("̸") },
  { id: "spaced", label: "Spaced", convert: (s) => Array.from(s).join(" ") },
  { id: "sparkles", label: "Sparkles", convert: (s) => `✨ ${s} ✨` },
];

/** Maps any styled letter back to plain ASCII (for re-formatting). */
const plainMap = (() => {
  const map = new Map<string, string>();
  const sample = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  for (const style of unicodeStyles.filter((s) => !["upside-down", "spaced", "sparkles", "strike", "underline", "slash", "squared", "squared-dark", "circled-dark", "small-caps", "tiny"].includes(s.id))) {
    const styled = Array.from(style.convert(sample));
    Array.from(sample).forEach((ch, i) => {
      if (styled[i] && styled[i] !== ch) map.set(styled[i], ch);
    });
  }
  return map;
})();

export const toPlain = (text: string) =>
  Array.from(text.replace(/[̶̸̲]/g, ""))
    .map((ch) => plainMap.get(ch) ?? ch)
    .join("");

export function FancyFontGenerator() {
  const t = useT();
  const [text, setText] = useState("Genit free tools");
  return (
    <div className='space-y-5'>
      <Panel>
        <Field label={t("Your text")}>
          <TextInput value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Type something…")} className='text-base' />
        </Field>
      </Panel>
      <ul className='grid grid-cols-1 gap-3 md:grid-cols-2' data-testid='styles'>
        {unicodeStyles.map((style) => {
          const output = style.convert(text || "Type something");
          return (
            <li key={style.id} className='flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950'>
              <div className='min-w-0 flex-1'>
                <p className='text-xs text-neutral-500'>{t(style.label)}</p>
                <p className='truncate text-lg text-neutral-950 dark:text-white'>{output}</p>
              </div>
              <CopyButton text={output} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ───────────────────────────── LinkedIn formatter

const linkedInStyles = ["bold", "italic", "bold-italic", "sans-bold", "mono", "underline", "strike"] as const;

function seeMore(text: string, chars: number, lines: number) {
  const allLines = text.split("\n");
  let cut = text.length;
  if (allLines.length > lines) cut = Math.min(cut, allLines.slice(0, lines).join("\n").length);
  cut = Math.min(cut, chars);
  return cut < text.length ? text.slice(0, cut).trimEnd() : null;
}

export function LinkedInTextFormatter() {
  const t = useT();
  const [text, setText] = useState("I tested 50 free marketing tools.\n\nHere's what I learned:\n\nFree beats fancy when you need it done today.\nPrivacy matters: most of these never upload your files.\n\nWhat's your favorite free tool?");
  const area = useRef<HTMLTextAreaElement>(null);

  const transformSelection = (fn: (s: string) => string) => {
    const el = area.current!;
    const { selectionStart: a, selectionEnd: b } = el;
    if (a === b) return;
    const next = text.slice(0, a) + fn(text.slice(a, b)) + text.slice(b);
    setText(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a, a + fn(text.slice(a, b)).length);
    });
  };
  const transformLines = (prefix: (i: number) => string) => {
    const el = area.current!;
    const start = text.lastIndexOf("\n", el.selectionStart - 1) + 1;
    const endIndex = text.indexOf("\n", el.selectionEnd);
    const end = endIndex === -1 ? text.length : endIndex;
    const block = text
      .slice(start, end)
      .split("\n")
      .map((line, i) => (line.trim() ? prefix(i) + line.replace(/^(•|\d+\.|→|✅)\s*/, "") : line))
      .join("\n");
    setText(text.slice(0, start) + block + text.slice(end));
  };

  const length = Array.from(text).length;
  const preview = seeMore(text, 210, 3);

  return (
    <div className='grid grid-cols-1 gap-5 lg:grid-cols-2'>
      <Panel className='space-y-3'>
        <div className='flex flex-wrap gap-1.5'>
          {linkedInStyles.map((id) => {
            const style = unicodeStyles.find((s) => s.id === id)!;
            return (
              <Button key={id} size='sm' variant='secondary' onMouseDown={(e) => e.preventDefault()} onClick={() => transformSelection((s) => style.convert(toPlain(s)))}>
                {style.convert(t(style.label))}
              </Button>
            );
          })}
          <Button size='sm' variant='secondary' onMouseDown={(e) => e.preventDefault()} onClick={() => transformLines(() => "• ")}>• {t("Bullets")}</Button>
          <Button size='sm' variant='secondary' onMouseDown={(e) => e.preventDefault()} onClick={() => transformLines((i) => `${i + 1}. `)}>1. {t("Numbers")}</Button>
          <Button size='sm' variant='secondary' onMouseDown={(e) => e.preventDefault()} onClick={() => transformLines(() => "→ ")}>→ {t("Arrows")}</Button>
          <Button size='sm' variant='ghost' onMouseDown={(e) => e.preventDefault()} onClick={() => transformSelection(toPlain)}>{t("Clear formatting")}</Button>
        </div>
        <TextArea ref={area} value={text} onChange={(e) => setText(e.target.value)} rows={14} aria-label={t("Post text")} />
        <div className='flex items-center justify-between'>
          <span className={`text-sm tabular-nums ${length > 3000 ? "text-red-600" : "text-neutral-500"}`} data-testid='count'>
            {length.toLocaleString()} / 3,000
          </span>
          <CopyButton text={text} label={t("Copy post")} size='md' variant='primary' />
        </div>
        <p className='text-xs text-neutral-500'>{t("Select words, then choose a style.")}</p>
      </Panel>
      <Panel>
        <p className='mb-3 text-xs font-semibold tracking-wide text-neutral-500 uppercase'>{t("Feed preview")}</p>
        <div className='rounded-xl border border-neutral-200 p-4 dark:border-neutral-800'>
          <div className='mb-3 flex items-center gap-2'>
            <span className='size-10 rounded-full bg-neutral-200 dark:bg-neutral-800' />
            <div>
              <p className='text-sm font-semibold text-neutral-900 dark:text-white'>{t("Your Name")}</p>
              <p className='text-xs text-neutral-500'>{t("Your headline")}</p>
            </div>
          </div>
          <p className='text-sm leading-6 whitespace-pre-wrap text-neutral-800 dark:text-neutral-200'>
            {preview ?? text}
            {preview && <span className='text-neutral-500'>…{t("see more")}</span>}
          </p>
        </div>
      </Panel>
    </div>
  );
}

// ───────────────────────────── Instagram line breaks

const BLANK = "⠀";

export function instagramSpacing(text: string, { dots, trim }: { dots: boolean; trim: boolean }) {
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => (trim ? line.replace(/\s+$/, "") : line))
    .map((line) => (line.trim() === "" ? (dots ? "." : BLANK) : line))
    .join("\n")
    .replace(new RegExp(`^(${BLANK}|\\.|\\n)+|(\\n(${BLANK}|\\.))+$`, "g"), "");
}

export function InstagramLineBreak() {
  const t = useT();
  const [text, setText] = useState("New drop is live 🚀\n\nThree things to know:\n\n1. It's free\n2. It's fast\n3. It's private\n\nLink in bio 👆\n\n#marketing #freetools");
  const [dots, setDots] = useState(false);
  const [trim, setTrim] = useState(true);
  const output = instagramSpacing(text, { dots, trim });

  return (
    <div className='grid grid-cols-1 gap-5 lg:grid-cols-2'>
      <Panel className='space-y-3'>
        <Field label={t("Your caption")}>
          <TextArea value={text} onChange={(e) => setText(e.target.value)} rows={12} />
        </Field>
        <div className='flex flex-wrap gap-4'>
          <Toggle checked={trim} onChange={setTrim} label={t("Remove trailing spaces")} />
          <Toggle checked={dots} onChange={setDots} label={t("Use dots instead of invisible lines")} />
        </div>
      </Panel>
      <Panel className='space-y-3'>
        <p className='text-xs font-semibold tracking-wide text-neutral-500 uppercase'>{t("Ready to paste")}</p>
        <pre className='min-h-60 rounded-xl bg-neutral-100 p-4 font-sans text-sm leading-6 whitespace-pre-wrap text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100' data-testid='output'>
          {output}
        </pre>
        <div className='flex items-center justify-between'>
          <span className='text-sm text-neutral-500 tabular-nums'>{Array.from(output).length} / 2,200</span>
          <CopyButton text={output} label={t("Copy caption")} size='md' variant='primary' />
        </div>
      </Panel>
    </div>
  );
}

// ───────────────────────────── Character counter

/** X counts most emoji and CJK characters as 2, and every link as 23. */
export function xLength(text: string) {
  const withoutUrls = text.replace(/https?:\/\/\S+/g, "");
  const urls = (text.match(/https?:\/\/\S+/g) || []).length;
  let weight = 0;
  for (const ch of Array.from(withoutUrls)) {
    const c = ch.codePointAt(0)!;
    const light = c <= 4351 || (c >= 8192 && c <= 8205) || (c >= 8208 && c <= 8223) || (c >= 8242 && c <= 8247);
    weight += light ? 1 : 2;
  }
  return weight + urls * 23;
}

const platformLimits: { id: string; label: string; limit: number; fold?: number; count?: (s: string) => number }[] = [
  { id: "x", label: "X post", limit: 280, count: xLength },
  { id: "ig", label: "Instagram caption", limit: 2200, fold: 125 },
  { id: "ig-bio", label: "Instagram bio", limit: 150 },
  { id: "threads", label: "Threads post", limit: 500 },
  { id: "tiktok", label: "TikTok caption", limit: 4000 },
  { id: "li", label: "LinkedIn post", limit: 3000, fold: 210 },
  { id: "li-headline", label: "LinkedIn headline", limit: 220 },
  { id: "yt-title", label: "YouTube title", limit: 100, fold: 70 },
  { id: "yt-desc", label: "YouTube description", limit: 5000 },
  { id: "pin", label: "Pinterest description", limit: 500 },
  { id: "bsky", label: "Bluesky post", limit: 300 },
  { id: "meta", label: "Google meta description", limit: 160 },
];

export function CharacterCounter() {
  const t = useT();
  const [text, setText] = useState("");
  const chars = Array.from(text).length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const hashtags = (text.match(/#[\p{L}\p{N}_]+/gu) || []).length;
  const mentions = (text.match(/@[\w.]+/g) || []).length;
  const lines = text ? text.split("\n").length : 0;

  return (
    <div className='grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]'>
      <Panel className='space-y-4'>
        <TextArea value={text} onChange={(e) => setText(e.target.value)} rows={12} placeholder={t("Paste or type your post…")} aria-label={t("Post text")} />
        <div className='grid grid-cols-2 gap-2 sm:grid-cols-5' data-testid='totals'>
          {[
            [t("Characters"), chars],
            [t("Words"), words],
            [t("Hashtags"), hashtags],
            [t("Mentions"), mentions],
            [t("Lines"), lines],
          ].map(([label, value]) => (
            <div key={String(label)} className='rounded-xl border border-neutral-200 p-3 dark:border-neutral-800'>
              <p className='text-xs text-neutral-500'>{label}</p>
              <p className='text-lg font-semibold text-neutral-950 tabular-nums dark:text-white'>{value}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel>
        <ul className='space-y-3' data-testid='platforms'>
          {platformLimits.map((p) => {
            const used = p.count ? p.count(text) : chars;
            const over = used > p.limit;
            return (
              <li key={p.id}>
                <div className='flex items-center justify-between text-sm'>
                  <span className='text-neutral-800 dark:text-neutral-200'>{t(p.label)}</span>
                  <span className={`tabular-nums ${over ? "font-semibold text-red-600" : "text-neutral-500"}`}>
                    {used.toLocaleString()} / {p.limit.toLocaleString()}
                  </span>
                </div>
                <div className='mt-1 h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800'>
                  <div className={`h-full rounded-full ${over ? "bg-red-500" : used > p.limit * 0.9 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(100, (used / p.limit) * 100)}%` }} />
                </div>
                {p.fold && used > p.fold && (
                  <p className='mt-1 text-xs text-neutral-500'>
                    {t("Shown before 'more'")}: “{Array.from(text).slice(0, p.fold).join("").trim()}…”
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}

// ───────────────────────────── Headline analyzer

const powerWords = "free,new,proven,secret,instant,easy,simple,ultimate,essential,best,now,today,you,your,because,save,guaranteed,exclusive,limited,boost,powerful,effortless,quick,fast,surprising,discover,hack,mistakes,little-known,complete,step-by-step,definitive,why,how,what,stop,never,always,finally,breakthrough,amazing,incredible,remarkable,master,unlock,win,smart,cheap,affordable,results".split(",");
const emotionalWords = "love,hate,fear,afraid,shocking,heartbreaking,beautiful,brilliant,dangerous,worst,best,happy,sad,angry,stunning,inspiring,hilarious,crazy,insane,painful,terrifying,awesome,epic,embarrassing,jaw-dropping,mind-blowing,unbelievable,unforgettable,heartwarming,genius,dream,struggle,regret,wish,secret,warning,lies,truth,real,honest".split(",");
const commonWords = "a,about,after,all,also,an,and,any,are,as,at,be,been,but,by,can,could,do,for,from,get,had,has,have,he,her,his,i,if,in,into,is,it,its,just,me,more,my,no,not,of,on,one,or,our,out,so,some,than,that,the,their,them,then,there,these,they,this,to,up,us,was,we,were,what,when,which,who,will,with,would,you,your".split(",");

export function analyzeHeadline(headline: string) {
  const text = headline.trim();
  const words = text.toLowerCase().match(/[\p{L}\p{N}'-]+/gu) || [];
  const chars = Array.from(text).length;
  const power = words.filter((w) => powerWords.includes(w));
  const emotional = words.filter((w) => emotionalWords.includes(w));
  const common = words.filter((w) => commonWords.includes(w));
  const hasNumber = /\d/.test(text);
  const allCaps = words.filter((w) => w.length > 2 && text.includes(w.toUpperCase()) && /[A-Z]/.test(w.toUpperCase()) && w.toUpperCase() !== w.toLowerCase()).length;
  const type = /^(how|why|what|when|where|who)\b/i.test(text) ? "How-to / question" : /^\d+/.test(text) ? "List" : /\?$/.test(text) ? "Question" : "General";
  const checks = [
    { label: "Length (50–60 characters is ideal)", pass: chars >= 40 && chars <= 70, points: chars >= 50 && chars <= 60 ? 20 : chars >= 40 && chars <= 70 ? 14 : chars >= 25 ? 6 : 0, detail: `${chars} characters` },
    { label: "Word count (6–12 words)", pass: words.length >= 6 && words.length <= 12, points: words.length >= 6 && words.length <= 12 ? 15 : words.length >= 4 && words.length <= 15 ? 8 : 0, detail: `${words.length} words` },
    { label: "Power words", pass: power.length > 0, points: Math.min(15, power.length * 8), detail: power.join(", ") || "None found" },
    { label: "Emotional words", pass: emotional.length > 0, points: Math.min(15, emotional.length * 8), detail: emotional.join(", ") || "None found" },
    { label: "Includes a number", pass: hasNumber, points: hasNumber ? 10 : 0, detail: hasNumber ? "Yes" : "No" },
    { label: "Balance of common words (20–40%)", pass: words.length > 0 && common.length / words.length >= 0.2 && common.length / words.length <= 0.4, points: words.length && common.length / words.length >= 0.15 && common.length / words.length <= 0.5 ? 15 : 5, detail: words.length ? `${Math.round((common.length / words.length) * 100)}%` : "–" },
    { label: "Not shouting (avoid ALL CAPS)", pass: text !== text.toUpperCase() || !/[A-Z]/.test(text), points: text === text.toUpperCase() && /[A-Z]{4,}/.test(text) ? 0 : 10, detail: allCaps ? "Some caps" : "OK" },
  ];
  const score = text ? Math.min(100, checks.reduce((sum, c) => sum + c.points, 0)) : 0;
  return { score, checks, type, chars };
}

function ScoreRing({ score }: { score: number }) {
  const color = score >= 70 ? "#10b981" : score >= 45 ? "#f59e0b" : "#ef4444";
  return (
    <div className='relative size-28 shrink-0'>
      <svg viewBox='0 0 36 36' className='size-full -rotate-90'>
        <circle cx='18' cy='18' r='15.9' fill='none' strokeWidth='3' className='stroke-neutral-200 dark:stroke-neutral-800' />
        <circle cx='18' cy='18' r='15.9' fill='none' strokeWidth='3' stroke={color} strokeDasharray={`${score} 100`} strokeLinecap='round' />
      </svg>
      <span className='absolute inset-0 flex items-center justify-center text-3xl font-bold text-neutral-950 tabular-nums dark:text-white' data-testid='score'>
        {score}
      </span>
    </div>
  );
}

function CheckList({ checks }: { checks: { label: string; pass: boolean; detail: string }[] }) {
  const t = useT();
  return (
    <ul className='divide-y divide-neutral-200 dark:divide-neutral-800'>
      {checks.map((check) => (
        <li key={check.label} className='flex items-start gap-3 py-3'>
          <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-xs text-white ${check.pass ? "bg-emerald-500" : "bg-amber-500"}`}>{check.pass ? "✓" : "!"}</span>
          <div className='min-w-0'>
            <p className='text-sm font-medium text-neutral-900 dark:text-white'>{t(check.label)}</p>
            <p className='text-xs break-words text-neutral-500'>{t(check.detail)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function HeadlineAnalyzer() {
  const t = useT();
  const [headline, setHeadline] = useState("7 Free Marketing Tools That Will Save You Hours Every Week");
  const result = useMemo(() => analyzeHeadline(headline), [headline]);
  return (
    <div className='grid grid-cols-1 gap-5 lg:grid-cols-2'>
      <Panel className='space-y-5'>
        <Field label={t("Your headline")}>
          <TextInput value={headline} onChange={(e) => setHeadline(e.target.value)} className='text-base' />
        </Field>
        <div className='flex items-center gap-5'>
          <ScoreRing score={result.score} />
          <div>
            <p className='text-sm text-neutral-500'>{t("Headline type")}</p>
            <p className='font-semibold text-neutral-950 dark:text-white'>{t(result.type)}</p>
          </div>
        </div>
        <div className='rounded-xl border border-neutral-200 p-4 dark:border-neutral-800'>
          <p className='mb-1 text-xs text-neutral-500'>{t("Search result preview")}</p>
          <p className='truncate text-lg text-[#1a0dab] dark:text-[#8ab4f8]'>{result.chars > 60 ? `${Array.from(headline).slice(0, 57).join("")}…` : headline}</p>
          <p className='text-sm text-emerald-700 dark:text-emerald-400'>yourwebsite.com › blog</p>
        </div>
      </Panel>
      <Panel>
        <CheckList checks={result.checks} />
      </Panel>
    </div>
  );
}

// ───────────────────────────── Email subject line tester

const spamWords = "100% free,act now,apply now,buy now,call now,cash,cash bonus,cheap,click here,click below,congratulations,deal,double your,earn money,easy money,eliminate debt,extra income,fast cash,free access,free gift,free money,free trial,get paid,guarantee,guaranteed,income,increase sales,instant,limited time,lowest price,make money,million dollars,miracle,no catch,no cost,no fees,no obligation,offer expires,once in a lifetime,order now,risk-free,save big,special promotion,urgent,winner,you won,you've been selected,$$$,act immediately,amazing,bargain,best price,buy direct,dear friend,don't delete,exclusive deal,final notice,free,giveaway,hidden,lose weight,luxury,opportunity,prize,promise you,pure profit,rich,satisfaction,unsecured,viagra,weight loss".split(",");

export function analyzeSubject(subject: string, previewText: string) {
  const s = subject.trim();
  const lower = s.toLowerCase();
  const chars = Array.from(s).length;
  const words = s ? s.split(/\s+/).length : 0;
  const found = spamWords.filter((w) => new RegExp(`(^|[^a-z])${w.replace(/[$]/g, "\\$")}([^a-z]|$)`, "i").test(lower));
  const capsWords = (s.match(/\b[A-Z]{3,}\b/g) || []).length;
  const exclamations = (s.match(/!/g) || []).length;
  const emoji = (s.match(/\p{Extended_Pictographic}/gu) || []).length;
  const personal = /\{\{?\s*\w+\s*\}?\}|\*\|\w+\|\*|%\w+%|\[\w+\]/.test(s);
  const checks = [
    { label: "Length (30–50 characters)", pass: chars >= 30 && chars <= 50, points: chars >= 30 && chars <= 50 ? 25 : chars >= 20 && chars <= 65 ? 15 : 5, detail: `${chars} characters, ${words} words` },
    { label: "Spam trigger words", pass: found.length === 0, points: found.length === 0 ? 25 : found.length === 1 ? 12 : 0, detail: found.join(", ") || "None found" },
    { label: "No ALL CAPS words", pass: capsWords === 0, points: capsWords === 0 ? 15 : 0, detail: capsWords ? `${capsWords} found` : "OK" },
    { label: "At most one exclamation mark", pass: exclamations <= 1, points: exclamations <= 1 ? 10 : 0, detail: `${exclamations}` },
    { label: "Emoji used sparingly", pass: emoji <= 1, points: emoji <= 1 ? 10 : 3, detail: `${emoji}` },
    { label: "Personalization", pass: personal, points: personal ? 10 : 0, detail: personal ? "Merge tag found" : "Try adding the first name" },
    { label: "Preview text filled in", pass: previewText.trim().length >= 30, points: previewText.trim().length >= 30 ? 5 : 0, detail: `${previewText.trim().length} characters` },
  ];
  return { score: s ? Math.min(100, checks.reduce((sum, c) => sum + c.points, 0)) : 0, checks, chars };
}

export function EmailSubjectLineTester() {
  const t = useT();
  const [subject, setSubject] = useState("{first_name}, your free marketing toolkit is ready");
  const [previewText, setPreviewText] = useState("50 tools that run in your browser. No sign-up, no watermark.");
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const result = useMemo(() => analyzeSubject(subject, previewText), [subject, previewText]);
  const limit = device === "mobile" ? 38 : 70;
  const cut = (s: string, n: number) => (Array.from(s).length > n ? `${Array.from(s).slice(0, n - 1).join("")}…` : s);

  return (
    <div className='grid grid-cols-1 gap-5 lg:grid-cols-2'>
      <Panel className='space-y-5'>
        <Field label={t("Subject line")}>
          <TextInput value={subject} onChange={(e) => setSubject(e.target.value)} />
        </Field>
        <Field label={t("Preview text")}>
          <TextInput value={previewText} onChange={(e) => setPreviewText(e.target.value)} />
        </Field>
        <div className='flex items-center gap-5'>
          <ScoreRing score={result.score} />
          <Segmented value={device} onChange={setDevice} options={[{ value: "mobile", label: "Mobile" }, { value: "desktop", label: "Desktop" }]} />
        </div>
        <div className='rounded-xl border border-neutral-200 p-4 dark:border-neutral-800' data-testid='inbox-preview'>
          <div className='flex items-center justify-between'>
            <p className='text-sm font-semibold text-neutral-900 dark:text-white'>{t("Your Brand")}</p>
            <p className='text-xs text-neutral-500'>9:41</p>
          </div>
          <p className='text-sm font-medium text-neutral-900 dark:text-white'>{cut(subject, limit)}</p>
          <p className='text-sm text-neutral-500'>{cut(previewText, device === "mobile" ? 80 : 110)}</p>
        </div>
      </Panel>
      <Panel>
        <CheckList checks={result.checks} />
        <Note>{t("Spam filters weigh many signals. Use this as a checklist, not a guarantee.")}</Note>
      </Panel>
    </div>
  );
}
