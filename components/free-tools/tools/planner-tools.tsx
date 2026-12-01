"use client";

import { useEffect, useMemo, useState } from "react";
import { uiLocale } from "@/lib/i18n";
import {
  Button,
  DownloadButton,
  Field,
  Note,
  Panel,
  Segmented,
  Select,
  TextArea,
  TextInput,
  downloadText,
  useT,
} from "../ui";

// ───────────────────────────── Content calendar

type Post = { id: string; date: string; time: string; platform: string; status: string; title: string; caption: string };

const platforms: Record<string, { label: string; color: string }> = {
  instagram: { label: "Instagram", color: "#e1306c" },
  tiktok: { label: "TikTok", color: "#111111" },
  linkedin: { label: "LinkedIn", color: "#0a66c2" },
  x: { label: "X", color: "#525252" },
  facebook: { label: "Facebook", color: "#1877f2" },
  youtube: { label: "YouTube", color: "#ff0000" },
  pinterest: { label: "Pinterest", color: "#bd081c" },
  threads: { label: "Threads", color: "#404040" },
  email: { label: "Email", color: "#6366f1" },
  blog: { label: "Blog", color: "#10b981" },
};
const statuses = [
  { value: "idea", label: "Idea" },
  { value: "draft", label: "Draft" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Published" },
];
const STORAGE = "genit-content-calendar";
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function postsToCsv(posts: Post[]) {
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  return ["Date,Time,Platform,Status,Title,Caption", ...[...posts].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).map((p) => [p.date, p.time, platforms[p.platform]?.label || p.platform, p.status, p.title, p.caption].map(q).join(","))].join("\n");
}

export function ContentCalendar() {
  const t = useT();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [editing, setEditing] = useState<Post | null>(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    try {
      setPosts(JSON.parse(localStorage.getItem(STORAGE) || "[]"));
    } catch {
      /* storage blocked */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE, JSON.stringify(posts));
    } catch {
      /* storage blocked */
    }
  }, [posts, loaded]);

  const days = useMemo(() => {
    const first = new Date(month);
    const offset = (first.getDay() + 6) % 7; // Monday first
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset);
    return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }, [month]);
  const visible = posts.filter((p) => filter === "all" || p.platform === filter);
  const today = iso(new Date());
  const monthLabel = month.toLocaleDateString(uiLocale(), { month: "long", year: "numeric" });
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(uiLocale(), { weekday: "short" }));

  const save = (post: Post) => {
    setPosts((list) => (list.some((p) => p.id === post.id) ? list.map((p) => (p.id === post.id ? post : p)) : [...list, post]));
    setEditing(null);
  };

  return (
    <div className='space-y-5'>
      <Panel className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex items-center gap-2'>
          <Button size='sm' variant='secondary' aria-label={t("Previous month")} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>←</Button>
          <h3 className='min-w-40 text-center text-lg font-semibold text-neutral-950 capitalize dark:text-white' data-testid='month'>{monthLabel}</h3>
          <Button size='sm' variant='secondary' aria-label={t("Next month")} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>→</Button>
          <Button size='sm' variant='ghost' onClick={() => { const d = new Date(); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)); }}>{t("Today")}</Button>
        </div>
        <div className='flex flex-wrap items-center gap-2'>
          <div className='w-40'>
            <Select value={filter} onChange={setFilter} options={[{ value: "all", label: "All platforms" }, ...Object.entries(platforms).map(([value, p]) => ({ value, label: p.label }))]} />
          </div>
          <DownloadButton variant='secondary' disabled={!posts.length} onClick={() => downloadText(postsToCsv(posts), "content-calendar.csv", "text/csv")}>CSV</DownloadButton>
          <Button variant='secondary' onClick={() => window.print()}>{t("Print")}</Button>
        </div>
      </Panel>

      <div className='overflow-x-auto'>
        <div className='grid min-w-[720px] grid-cols-7 gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-800' data-testid='calendar'>
          {weekdays.map((d) => (
            <div key={d} className='bg-neutral-50 px-2 py-2 text-xs font-semibold text-neutral-500 capitalize dark:bg-neutral-900'>{d}</div>
          ))}
          {days.map((day) => {
            const key = iso(day);
            const inMonth = day.getMonth() === month.getMonth();
            const dayPosts = visible.filter((p) => p.date === key).sort((a, b) => a.time.localeCompare(b.time));
            return (
              <div
                key={key}
                role='button'
                tabIndex={0}
                aria-label={`${t("Add post on")} ${key}`}
                onClick={() => setEditing({ id: crypto.randomUUID(), date: key, time: "10:00", platform: filter === "all" ? "instagram" : filter, status: "idea", title: "", caption: "" })}
                onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLElement).click()}
                className={`min-h-28 cursor-pointer space-y-1 p-1.5 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900 ${inMonth ? "bg-white dark:bg-neutral-950" : "bg-neutral-50/60 dark:bg-neutral-950/60"}`}
              >
                <span className={`inline-flex size-6 items-center justify-center rounded-full text-xs ${key === today ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950" : inMonth ? "text-neutral-800 dark:text-neutral-200" : "text-neutral-400"}`}>{day.getDate()}</span>
                {dayPosts.map((post) => (
                  <button
                    key={post.id}
                    type='button'
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditing(post);
                    }}
                    className={`block w-full truncate rounded-md px-1.5 py-1 text-start text-[11px] font-medium text-white ${post.status === "published" ? "opacity-60" : ""}`}
                    style={{ background: platforms[post.platform]?.color || "#525252" }}
                    data-testid='calendar-post'
                  >
                    {post.time} {post.title || t(statuses.find((s) => s.value === post.status)?.label || "")}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {editing && (
        <Panel className='space-y-4'>
          <div className='flex items-center justify-between'>
            <h3 className='font-semibold text-neutral-950 dark:text-white'>{posts.some((p) => p.id === editing.id) ? t("Edit post") : t("New post")}</h3>
            <Button size='sm' variant='ghost' onClick={() => setEditing(null)}>{t("Close")}</Button>
          </div>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-4'>
            <Field label={t("Date")}><TextInput type='date' value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} /></Field>
            <Field label={t("Time")}><TextInput type='time' value={editing.time} onChange={(e) => setEditing({ ...editing, time: e.target.value })} /></Field>
            <Field label={t("Platform")}><Select value={editing.platform} onChange={(platform) => setEditing({ ...editing, platform })} options={Object.entries(platforms).map(([value, p]) => ({ value, label: p.label }))} /></Field>
            <Field label={t("Status")}><Select value={editing.status} onChange={(status) => setEditing({ ...editing, status })} options={statuses} /></Field>
          </div>
          <Field label={t("Title")}><TextInput value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder={t("Product launch teaser")} /></Field>
          <Field label={t("Caption or notes")}><TextArea value={editing.caption} onChange={(e) => setEditing({ ...editing, caption: e.target.value })} rows={4} /></Field>
          <div className='flex flex-wrap gap-2'>
            <Button onClick={() => save(editing)} disabled={!editing.date}>{t("Save post")}</Button>
            {posts.some((p) => p.id === editing.id) && (
              <Button variant='secondary' onClick={() => { setPosts((l) => l.filter((p) => p.id !== editing.id)); setEditing(null); }}>{t("Delete")}</Button>
            )}
          </div>
        </Panel>
      )}
      <div className='flex flex-wrap gap-3 text-xs text-neutral-500'>
        {Object.values(platforms).map((p) => (
          <span key={p.label} className='flex items-center gap-1.5'><span className='size-2.5 rounded-full' style={{ background: p.color }} />{p.label}</span>
        ))}
      </div>
      <Note>{t("Your calendar is saved in this browser only. Export to CSV to back it up.")}</Note>
    </div>
  );
}

// ───────────────────────────── Best time to post + holidays

const windows: Record<string, { label: string; slots: { days: string; from: string; to: string }[] }> = {
  instagram: { label: "Instagram", slots: [{ days: "Mon–Fri", from: "11:00", to: "13:00" }, { days: "Mon–Thu", from: "19:00", to: "21:00" }] },
  tiktok: { label: "TikTok", slots: [{ days: "Tue–Thu", from: "18:00", to: "22:00" }, { days: "Sat–Sun", from: "10:00", to: "12:00" }] },
  linkedin: { label: "LinkedIn", slots: [{ days: "Tue–Thu", from: "08:00", to: "10:00" }, { days: "Tue–Thu", from: "12:00", to: "13:00" }] },
  x: { label: "X", slots: [{ days: "Mon–Fri", from: "08:00", to: "10:00" }, { days: "Mon–Fri", from: "12:00", to: "13:00" }] },
  facebook: { label: "Facebook", slots: [{ days: "Mon–Fri", from: "09:00", to: "12:00" }] },
  youtube: { label: "YouTube", slots: [{ days: "Thu–Sun", from: "14:00", to: "17:00" }] },
  pinterest: { label: "Pinterest", slots: [{ days: "Fri–Sun", from: "20:00", to: "23:00" }] },
  threads: { label: "Threads", slots: [{ days: "Mon–Fri", from: "07:00", to: "09:00" }, { days: "Mon–Fri", from: "18:00", to: "20:00" }] },
};

const commonZones = ["America/Los_Angeles", "America/Chicago", "America/New_York", "America/Sao_Paulo", "Europe/London", "Europe/Paris", "Africa/Lagos", "Africa/Johannesburg", "Africa/Nairobi", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney"];

/** Minutes east of UTC for `zone` at `date`. */
function zoneOffset(zone: string, date: Date) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(date).map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour) % 24, Number(parts.minute));
  return Math.round((asUtc - date.getTime()) / 60000);
}

/** Converts HH:MM in `from` zone to HH:MM in `to` zone, with a day shift. */
export function convertTime(hhmm: string, from: string, to: string, at = new Date()) {
  const [h, m] = hhmm.split(":").map(Number);
  const minutes = h * 60 + m - zoneOffset(from, at) + zoneOffset(to, at);
  const day = Math.floor(minutes / 1440);
  const norm = ((minutes % 1440) + 1440) % 1440;
  return { time: `${String(Math.floor(norm / 60)).padStart(2, "0")}:${String(norm % 60).padStart(2, "0")}`, day };
}

type Holiday = { date: string; name: string; tag: string };

const nthWeekday = (year: number, month: number, weekday: number, n: number) => {
  const first = new Date(year, month, 1);
  return new Date(year, month, 1 + ((weekday - first.getDay() + 7) % 7) + (n - 1) * 7);
};
function easter(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

export function holidaysFor(year: number): Holiday[] {
  const fixed: [number, number, string, string][] = [
    [0, 1, "New Year's Day", "Global"], [1, 4, "World Cancer Day", "Awareness"], [1, 14, "Valentine's Day", "Global"],
    [2, 8, "International Women's Day", "Awareness"], [2, 17, "St. Patrick's Day", "Culture"], [2, 20, "International Day of Happiness", "Awareness"],
    [3, 1, "April Fools' Day", "Fun"], [3, 7, "World Health Day", "Awareness"], [3, 22, "Earth Day", "Awareness"],
    [4, 1, "International Workers' Day", "Global"], [5, 5, "World Environment Day", "Awareness"], [5, 21, "International Yoga Day", "Awareness"],
    [5, 30, "Social Media Day", "Marketing"], [6, 17, "World Emoji Day", "Marketing"], [7, 12, "International Youth Day", "Awareness"],
    [7, 19, "World Photography Day", "Creative"], [8, 21, "International Day of Peace", "Awareness"], [8, 27, "World Tourism Day", "Awareness"],
    [9, 1, "International Coffee Day", "Fun"], [9, 10, "World Mental Health Day", "Awareness"], [9, 16, "World Food Day", "Awareness"],
    [9, 31, "Halloween", "Culture"], [10, 13, "World Kindness Day", "Awareness"], [10, 19, "International Men's Day", "Awareness"],
    [11, 24, "Christmas Eve", "Global"], [11, 25, "Christmas Day", "Global"], [11, 31, "New Year's Eve", "Global"],
  ];
  const list: Holiday[] = fixed.map(([m, d, name, tag]) => ({ date: iso(new Date(year, m, d)), name, tag }));
  const thanksgiving = nthWeekday(year, 10, 4, 4);
  const plus = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const e = easter(year);
  list.push(
    { date: iso(plus(e, -2)), name: "Good Friday", tag: "Culture" },
    { date: iso(e), name: "Easter Sunday", tag: "Culture" },
    { date: iso(nthWeekday(year, 4, 0, 2)), name: "Mother's Day (US, CA, AU)", tag: "Retail" },
    { date: iso(nthWeekday(year, 5, 0, 3)), name: "Father's Day (US, UK, CA)", tag: "Retail" },
    { date: iso(nthWeekday(year, 8, 1, 1)), name: "Labor Day (US)", tag: "Retail" },
    { date: iso(thanksgiving), name: "Thanksgiving (US)", tag: "Retail" },
    { date: iso(plus(thanksgiving, 1)), name: "Black Friday", tag: "Retail" },
    { date: iso(plus(thanksgiving, 2)), name: "Small Business Saturday", tag: "Retail" },
    { date: iso(plus(thanksgiving, 4)), name: "Cyber Monday", tag: "Retail" },
    { date: iso(plus(thanksgiving, 5)), name: "Giving Tuesday", tag: "Awareness" },
  );
  return list.sort((a, b) => a.date.localeCompare(b.date));
}

export function holidaysIcs(holidays: Holiday[]) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const events = holidays.map((h) => {
    const start = h.date.replace(/-/g, "");
    const next = new Date(`${h.date}T00:00:00`);
    next.setDate(next.getDate() + 1);
    return ["BEGIN:VEVENT", `UID:${start}-${h.name.replace(/\W+/g, "-").toLowerCase()}@trygenit.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${start}`, `DTEND;VALUE=DATE:${iso(next).replace(/-/g, "")}`, `SUMMARY:${h.name}`, "END:VEVENT"].join("\r\n");
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Genit//Free Tools//EN", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR"].join("\r\n");
}

export function BestTimeToPost() {
  const t = useT();
  const local = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";
  const zones = useMemo(() => Array.from(new Set([local, ...commonZones])), [local]);
  const [platform, setPlatform] = useState("instagram");
  const [audience, setAudience] = useState(local);
  const [view, setView] = useState<"times" | "holidays">("times");
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const holidays = useMemo(() => holidaysFor(year), [year]);
  const todayIso = iso(now);
  const upcoming = year === now.getFullYear() ? holidays.filter((h) => h.date >= todayIso) : holidays;

  return (
    <div className='space-y-5'>
      <Panel>
        <Segmented value={view} onChange={setView} options={[{ value: "times", label: "Best times" }, { value: "holidays", label: "Social media holidays" }]} />
      </Panel>
      {view === "times" ? (
        <div className='grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]'>
          <Panel className='space-y-4'>
            <Field label={t("Platform")}>
              <Select value={platform} onChange={setPlatform} options={Object.entries(windows).map(([value, w]) => ({ value, label: w.label }))} />
            </Field>
            <Field label={t("Where most of your audience lives")}>
              <Select value={audience} onChange={setAudience} options={zones.map((z) => ({ value: z, label: z.replace(/_/g, " ") }))} />
            </Field>
            <p className='text-xs text-neutral-500'>{t("Your time zone")}: {local.replace(/_/g, " ")}</p>
          </Panel>
          <Panel className='space-y-4'>
            <ul className='space-y-3' data-testid='windows'>
              {windows[platform].slots.map((slot, i) => {
                const from = convertTime(slot.from, audience, local);
                const to = convertTime(slot.to, audience, local);
                return (
                  <li key={i} className='rounded-xl border border-neutral-200 p-4 dark:border-neutral-800'>
                    <p className='text-sm font-semibold text-neutral-950 dark:text-white'>{t(slot.days)}</p>
                    <p className='mt-1 text-2xl font-semibold text-neutral-950 tabular-nums dark:text-white'>
                      {from.time} – {to.time}
                      {from.day !== 0 && <span className='ms-2 text-sm font-normal text-neutral-500'>({from.day > 0 ? t("next day") : t("previous day")})</span>}
                    </p>
                    <p className='text-xs text-neutral-500'>
                      {t("Your time")} · {slot.from}–{slot.to} {t("for your audience")}
                    </p>
                  </li>
                );
              })}
            </ul>
            <Note>{t("These are common starting points, not guarantees. Post at these times for a few weeks, then compare with your own analytics.")}</Note>
          </Panel>
        </div>
      ) : (
        <Panel className='space-y-4'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <div className='flex items-center gap-2'>
              <Button size='sm' variant='secondary' onClick={() => setYear(year - 1)}>←</Button>
              <span className='font-semibold text-neutral-950 tabular-nums dark:text-white'>{year}</span>
              <Button size='sm' variant='secondary' onClick={() => setYear(year + 1)}>→</Button>
            </div>
            <DownloadButton variant='secondary' onClick={() => downloadText(holidaysIcs(holidays), `social-media-holidays-${year}.ics`, "text/calendar")}>
              {t("Add to calendar (.ics)")}
            </DownloadButton>
          </div>
          <ul className='divide-y divide-neutral-200 dark:divide-neutral-800' data-testid='holidays'>
            {upcoming.map((h) => (
              <li key={`${h.date}-${h.name}`} className='flex items-center gap-4 py-3'>
                <span className='w-28 shrink-0 text-sm text-neutral-500 tabular-nums'>
                  {new Date(`${h.date}T00:00:00`).toLocaleDateString(uiLocale(), { weekday: "short", month: "short", day: "numeric" })}
                </span>
                <span className='flex-1 text-sm font-medium text-neutral-900 dark:text-white'>{t(h.name)}</span>
                <span className='rounded-full border border-neutral-200 px-2 py-0.5 text-xs text-neutral-500 dark:border-neutral-800'>{t(h.tag)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
