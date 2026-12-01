"use client";

import { useState } from "react";
import {
  Field,
  Note,
  NumberInput,
  Segmented,
  Select,
  Stat,
  Toggle,
  Workspace,
  clampNumber,
  formatMoney,
  formatNumber,
  useT,
} from "../ui";

const currencies = ["USD", "EUR", "GBP", "NGN", "INR", "CAD", "AUD", "BRL", "ZAR", "KES", "MXN", "JPY"].map((c) => ({ value: c, label: c }));

function Formula({ children }: { children: React.ReactNode }) {
  return <p className='rounded-xl bg-neutral-100 px-3.5 py-2.5 font-mono text-xs text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300'>{children}</p>;
}

// ───────────────────────────── Engagement rate

const engagementBenchmarks: Record<string, { label: string; low: number; high: number }> = {
  instagram: { label: "Instagram", low: 1, high: 3 },
  tiktok: { label: "TikTok", low: 3, high: 9 },
  linkedin: { label: "LinkedIn", low: 1, high: 4 },
  facebook: { label: "Facebook", low: 0.1, high: 1 },
  x: { label: "X", low: 0.05, high: 0.5 },
  youtube: { label: "YouTube", low: 2, high: 6 },
};

export function engagementRate(interactions: number, base: number) {
  return base > 0 ? (interactions / base) * 100 : NaN;
}

export function EngagementRateCalculator() {
  const t = useT();
  const [platform, setPlatform] = useState("instagram");
  const [method, setMethod] = useState<"followers" | "reach" | "impressions">("followers");
  const [likes, setLikes] = useState<number | "">(420);
  const [comments, setComments] = useState<number | "">(36);
  const [shares, setShares] = useState<number | "">(12);
  const [saves, setSaves] = useState<number | "">(25);
  const [base, setBase] = useState<number | "">(15000);
  const [posts, setPosts] = useState<number | "">(1);
  const interactions = clampNumber(likes) + clampNumber(comments) + clampNumber(shares) + clampNumber(saves);
  const perPost = interactions / Math.max(1, clampNumber(posts, 1));
  const rate = engagementRate(perPost, clampNumber(base));
  const bench = engagementBenchmarks[platform];
  const verdict = !Number.isFinite(rate) ? "" : rate < bench.low ? "Below the typical range" : rate > bench.high ? "Above the typical range" : "Within the typical range";

  return (
    <Workspace
      controls={
        <>
          <Field label={t("Platform")}>
            <Select value={platform} onChange={setPlatform} options={Object.entries(engagementBenchmarks).map(([value, b]) => ({ value, label: b.label }))} />
          </Field>
          <Field label={t("Calculate by")}>
            <Segmented value={method} onChange={setMethod} options={[{ value: "followers", label: "Followers" }, { value: "reach", label: "Reach" }, { value: "impressions", label: "Impressions" }]} />
          </Field>
          <div className='grid grid-cols-2 gap-3'>
            <Field label={t("Likes")}><NumberInput value={likes} onChange={setLikes} min={0} /></Field>
            <Field label={t("Comments")}><NumberInput value={comments} onChange={setComments} min={0} /></Field>
            <Field label={t("Shares")}><NumberInput value={shares} onChange={setShares} min={0} /></Field>
            <Field label={t("Saves")}><NumberInput value={saves} onChange={setSaves} min={0} /></Field>
          </div>
          <Field label={t(method === "followers" ? "Followers" : method === "reach" ? "Reach" : "Impressions")}>
            <NumberInput value={base} onChange={setBase} min={0} />
          </Field>
          <Field label={t("Number of posts")} hint={t("Enter totals across several posts to get the average.")}>
            <NumberInput value={posts} onChange={setPosts} min={1} />
          </Field>
        </>
      }
      result={
        <div className='space-y-4'>
          <Stat large label={t("Engagement rate")} value={Number.isFinite(rate) ? `${formatNumber(rate, 2)}%` : "–"} hint={verdict ? t(verdict) : undefined} />
          <div className='grid grid-cols-2 gap-3'>
            <Stat label={t("Interactions per post")} value={formatNumber(perPost, 1)} />
            <Stat label={`${t("Typical range on")} ${bench.label}`} value={`${bench.low}–${bench.high}%`} hint={t("By followers. Rough guide.")} />
          </div>
          <Formula>({t("likes")} + {t("comments")} + {t("shares")} + {t("saves")}) ÷ {t(method)} × 100</Formula>
          <Note>{t("Engagement by reach is the most accurate for a single post, because it only counts people who saw it.")}</Note>
        </div>
      }
    />
  );
}

// ───────────────────────────── Influencer rate

const rateCards: Record<string, { label: string; formats: { value: string; label: string; per1k: number }[]; benchmark: number }> = {
  instagram: { label: "Instagram", benchmark: 2, formats: [{ value: "post", label: "Feed post", per1k: 10 }, { value: "reel", label: "Reel", per1k: 12 }, { value: "carousel", label: "Carousel", per1k: 11 }, { value: "story", label: "Story (3 frames)", per1k: 5 }] },
  tiktok: { label: "TikTok", benchmark: 5, formats: [{ value: "video", label: "Video", per1k: 8 }] },
  youtube: { label: "YouTube", benchmark: 4, formats: [{ value: "integration", label: "60–90 s integration", per1k: 20 }, { value: "dedicated", label: "Dedicated video", per1k: 40 }, { value: "short", label: "Short", per1k: 6 }] },
  linkedin: { label: "LinkedIn", benchmark: 2, formats: [{ value: "post", label: "Post", per1k: 8 }] },
  x: { label: "X", benchmark: 0.5, formats: [{ value: "post", label: "Post", per1k: 3 }] },
};

export function influencerRate({ followers, engagement, per1k, benchmark, usage, exclusive }: { followers: number; engagement: number; per1k: number; benchmark: number; usage: number; exclusive: boolean }) {
  const multiplier = Math.max(0.5, Math.min(2, engagement > 0 ? engagement / benchmark : 1));
  const base = (followers / 1000) * per1k * multiplier;
  const total = base * (1 + usage) * (exclusive ? 1.25 : 1);
  return { multiplier, low: total * 0.75, mid: total, high: total * 1.3 };
}

export function InfluencerRateCalculator() {
  const t = useT();
  const [platform, setPlatform] = useState("instagram");
  const [format, setFormat] = useState("post");
  const [followers, setFollowers] = useState<number | "">(25000);
  const [engagement, setEngagement] = useState<number | "">(3);
  const [usage, setUsage] = useState("0");
  const [exclusive, setExclusive] = useState(false);
  const [currency, setCurrency] = useState("USD");
  const card = rateCards[platform];
  const chosen = card.formats.find((f) => f.value === format) ?? card.formats[0];
  const [customRate, setCustomRate] = useState<number | "">("");
  const per1k = customRate === "" ? chosen.per1k : customRate;
  const result = influencerRate({ followers: clampNumber(followers), engagement: clampNumber(engagement), per1k, benchmark: card.benchmark, usage: Number(usage), exclusive });

  return (
    <Workspace
      controls={
        <>
          <Field label={t("Platform")}>
            <Select value={platform} onChange={(v) => { setPlatform(v); setFormat(rateCards[v].formats[0].value); }} options={Object.entries(rateCards).map(([value, c]) => ({ value, label: c.label }))} />
          </Field>
          <Field label={t("Content type")}>
            <Select value={chosen.value} onChange={setFormat} options={card.formats.map(({ value, label }) => ({ value, label }))} />
          </Field>
          <Field label={t(platform === "youtube" ? "Subscribers" : "Followers")}>
            <NumberInput value={followers} onChange={setFollowers} min={0} />
          </Field>
          <Field label={t("Engagement rate (%)")}>
            <NumberInput value={engagement} onChange={setEngagement} min={0} step={0.1} />
          </Field>
          <Field label={t("Usage rights for the brand")}>
            <Select value={usage} onChange={setUsage} options={[{ value: "0", label: "Organic post only" }, { value: "0.3", label: "30 days of ad usage (+30%)" }, { value: "0.6", label: "90 days of ad usage (+60%)" }, { value: "1", label: "Perpetual usage (+100%)" }]} />
          </Field>
          <Toggle checked={exclusive} onChange={setExclusive} label={t("Category exclusivity (+25%)")} />
          <div className='grid grid-cols-2 gap-3'>
            <Field label={t("Currency")}>
              <Select value={currency} onChange={setCurrency} options={currencies} />
            </Field>
            <Field label={t("Rate per 1,000")} hint={`${t("Default")}: ${chosen.per1k}`}>
              <NumberInput value={customRate} onChange={setCustomRate} min={0} placeholder={String(chosen.per1k)} />
            </Field>
          </div>
        </>
      }
      result={
        <div className='space-y-4'>
          <Stat large label={t("Suggested price")} value={formatMoney(result.mid, currency)} hint={`${t("Negotiation range")}: ${formatMoney(result.low, currency)} – ${formatMoney(result.high, currency)}`} />
          <div className='grid grid-cols-2 gap-3'>
            <Stat label={t("Engagement adjustment")} value={`×${formatNumber(result.multiplier, 2)}`} hint={`${t("Compared with a typical")} ${card.benchmark}%`} />
            <Stat label={t("Base rate")} value={`${formatMoney(per1k, currency)} / 1K`} />
          </div>
          <Formula>{t("followers")} ÷ 1,000 × {t("rate")} × {t("engagement adjustment")} × {t("usage")} × {t("exclusivity")}</Formula>
          <Note>{t("An estimate from common industry rules of thumb, not an official rate card. Rates vary by niche, country and audience quality.")}</Note>
        </div>
      }
    />
  );
}

// ───────────────────────────── ROAS / ROI

export function roas({ spend, revenue, margin, other }: { spend: number; revenue: number; margin: number; other: number }) {
  const gross = revenue * (margin / 100);
  const profit = gross - spend - other;
  return {
    roas: spend > 0 ? revenue / spend : NaN,
    roi: spend + other > 0 ? (profit / (spend + other)) * 100 : NaN,
    profit,
    breakEven: margin > 0 ? 100 / margin : NaN,
  };
}

export function RoasCalculator() {
  const t = useT();
  const [spend, setSpend] = useState<number | "">(2000);
  const [revenue, setRevenue] = useState<number | "">(9000);
  const [margin, setMargin] = useState<number | "">(35);
  const [other, setOther] = useState<number | "">(300);
  const [currency, setCurrency] = useState("USD");
  const r = roas({ spend: clampNumber(spend), revenue: clampNumber(revenue), margin: clampNumber(margin), other: clampNumber(other) });
  const profitable = r.roas >= r.breakEven;

  return (
    <Workspace
      controls={
        <>
          <Field label={t("Ad spend")}><NumberInput value={spend} onChange={setSpend} min={0} /></Field>
          <Field label={t("Revenue from ads")}><NumberInput value={revenue} onChange={setRevenue} min={0} /></Field>
          <Field label={t("Profit margin (%)")} hint={t("What you keep from each sale after product costs.")}><NumberInput value={margin} onChange={setMargin} min={0} max={100} /></Field>
          <Field label={t("Other campaign costs")} hint={t("Creative, agency or tool fees.")}><NumberInput value={other} onChange={setOther} min={0} /></Field>
          <Field label={t("Currency")}><Select value={currency} onChange={setCurrency} options={currencies} /></Field>
        </>
      }
      result={
        <div className='space-y-4'>
          <div className='grid grid-cols-2 gap-3'>
            <Stat large label='ROAS' value={Number.isFinite(r.roas) ? `${formatNumber(r.roas, 2)}×` : "–"} />
            <Stat large label='ROI' value={Number.isFinite(r.roi) ? `${formatNumber(r.roi, 1)}%` : "–"} />
            <Stat label={t("Profit")} value={formatMoney(r.profit, currency)} />
            <Stat label={t("Break-even ROAS")} value={Number.isFinite(r.breakEven) ? `${formatNumber(r.breakEven, 2)}×` : "–"} />
          </div>
          {Number.isFinite(r.roas) && Number.isFinite(r.breakEven) && (
            <Note tone={profitable ? "success" : "error"}>{t(profitable ? "This campaign is above break-even." : "This campaign is below break-even. Lower costs or raise conversion before scaling.")}</Note>
          )}
          <Formula>ROAS = {t("revenue")} ÷ {t("ad spend")} · ROI = ({t("revenue")} × {t("margin")} − {t("costs")}) ÷ {t("costs")} · {t("Break-even ROAS")} = 1 ÷ {t("margin")}</Formula>
        </div>
      }
    />
  );
}

// ───────────────────────────── Ad cost (CPM / CPC / CPA)

export function adMetrics({ spend, impressions, clicks, conversions }: { spend: number; impressions: number; clicks: number; conversions: number }) {
  return {
    cpm: impressions > 0 ? (spend / impressions) * 1000 : NaN,
    cpc: clicks > 0 ? spend / clicks : NaN,
    ctr: impressions > 0 ? (clicks / impressions) * 100 : NaN,
    cpa: conversions > 0 ? spend / conversions : NaN,
    cvr: clicks > 0 ? (conversions / clicks) * 100 : NaN,
  };
}

export function AdCostCalculator() {
  const t = useT();
  const [mode, setMode] = useState<"results" | "plan">("results");
  const [currency, setCurrency] = useState("USD");
  const [spend, setSpend] = useState<number | "">(500);
  const [impressions, setImpressions] = useState<number | "">(80000);
  const [clicks, setClicks] = useState<number | "">(1200);
  const [conversions, setConversions] = useState<number | "">(48);
  const [budget, setBudget] = useState<number | "">(1000);
  const [cpm, setCpm] = useState<number | "">(8);
  const [ctr, setCtr] = useState<number | "">(1.2);
  const [cvr, setCvr] = useState<number | "">(3);
  const m = adMetrics({ spend: clampNumber(spend), impressions: clampNumber(impressions), clicks: clampNumber(clicks), conversions: clampNumber(conversions) });
  const planImpressions = clampNumber(cpm) > 0 ? (clampNumber(budget) / clampNumber(cpm)) * 1000 : 0;
  const planClicks = planImpressions * (clampNumber(ctr) / 100);
  const planConversions = planClicks * (clampNumber(cvr) / 100);

  return (
    <Workspace
      controls={
        <>
          <Field label={t("Mode")}>
            <Segmented value={mode} onChange={setMode} options={[{ value: "results", label: "Analyze results" }, { value: "plan", label: "Plan a budget" }]} />
          </Field>
          <Field label={t("Currency")}><Select value={currency} onChange={setCurrency} options={currencies} /></Field>
          {mode === "results" ? (
            <>
              <Field label={t("Spend")}><NumberInput value={spend} onChange={setSpend} min={0} /></Field>
              <Field label={t("Impressions")}><NumberInput value={impressions} onChange={setImpressions} min={0} /></Field>
              <Field label={t("Clicks")}><NumberInput value={clicks} onChange={setClicks} min={0} /></Field>
              <Field label={t("Conversions (optional)")}><NumberInput value={conversions} onChange={setConversions} min={0} /></Field>
            </>
          ) : (
            <>
              <Field label={t("Budget")}><NumberInput value={budget} onChange={setBudget} min={0} /></Field>
              <Field label={t("Expected CPM")}><NumberInput value={cpm} onChange={setCpm} min={0} /></Field>
              <Field label={t("Expected CTR (%)")}><NumberInput value={ctr} onChange={setCtr} min={0} step={0.1} /></Field>
              <Field label={t("Expected conversion rate (%)")}><NumberInput value={cvr} onChange={setCvr} min={0} step={0.1} /></Field>
            </>
          )}
        </>
      }
      result={
        mode === "results" ? (
          <div className='space-y-4'>
            <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
              <Stat label='CPM' value={formatMoney(m.cpm, currency)} />
              <Stat label='CPC' value={formatMoney(m.cpc, currency)} />
              <Stat label='CTR' value={Number.isFinite(m.ctr) ? `${formatNumber(m.ctr, 2)}%` : "–"} />
              <Stat label='CPA' value={formatMoney(m.cpa, currency)} />
              <Stat label={t("Conversion rate")} value={Number.isFinite(m.cvr) ? `${formatNumber(m.cvr, 2)}%` : "–"} />
            </div>
            <Formula>CPM = {t("spend")} ÷ {t("impressions")} × 1000 · CPC = {t("spend")} ÷ {t("clicks")} · CTR = {t("clicks")} ÷ {t("impressions")} · CPA = {t("spend")} ÷ {t("conversions")}</Formula>
          </div>
        ) : (
          <div className='space-y-4'>
            <div className='grid grid-cols-2 gap-3'>
              <Stat label={t("Impressions")} value={formatNumber(planImpressions, 0)} />
              <Stat label={t("Clicks")} value={formatNumber(planClicks, 0)} />
              <Stat label={t("Conversions")} value={formatNumber(planConversions, 1)} />
              <Stat label='CPA' value={planConversions > 0 ? formatMoney(clampNumber(budget) / planConversions, currency) : "–"} />
            </div>
            <Note>{t("Forecasts assume your CPM, CTR and conversion rate stay constant as you spend.")}</Note>
          </div>
        )
      }
    />
  );
}

// ───────────────────────────── YouTube / TikTok earnings

const earningPlatforms: Record<string, { label: string; low: number; high: number; note: string }> = {
  youtube: { label: "YouTube long-form", low: 1, high: 5, note: "RPM is what creators earn per 1,000 views after YouTube's share." },
  shorts: { label: "YouTube Shorts", low: 0.02, high: 0.08, note: "Shorts revenue comes from a shared pool, so RPM is much lower." },
  tiktok: { label: "TikTok Creator Rewards", low: 0.4, high: 1, note: "Only qualified views of videos over one minute count." },
};
const niches: Record<string, { label: string; factor: number }> = {
  general: { label: "General / lifestyle", factor: 1 },
  finance: { label: "Finance and business", factor: 3 },
  tech: { label: "Tech and software", factor: 2 },
  education: { label: "Education", factor: 1.5 },
  health: { label: "Health and fitness", factor: 1.3 },
  beauty: { label: "Beauty and fashion", factor: 1.1 },
  gaming: { label: "Gaming", factor: 0.7 },
  entertainment: { label: "Entertainment and comedy", factor: 0.7 },
};
const regions: Record<string, { label: string; factor: number }> = {
  tier1: { label: "US, UK, Canada, Australia", factor: 1.5 },
  europe: { label: "Western Europe", factor: 1 },
  mixed: { label: "Mixed / global", factor: 0.7 },
  emerging: { label: "Africa, South Asia, Latin America", factor: 0.35 },
};

export function earnings({ dailyViews, low, high }: { dailyViews: number; low: number; high: number }) {
  const day = (rpm: number) => (dailyViews / 1000) * rpm;
  return { day: [day(low), day(high)], month: [day(low) * 30, day(high) * 30], year: [day(low) * 365, day(high) * 365] };
}

export function YouTubeMoneyCalculator() {
  const t = useT();
  const [platform, setPlatform] = useState("youtube");
  const [views, setViews] = useState<number | "">(10000);
  const [niche, setNiche] = useState("general");
  const [region, setRegion] = useState("mixed");
  const [lowOverride, setLowOverride] = useState<number | "">("");
  const [highOverride, setHighOverride] = useState<number | "">("");
  const p = earningPlatforms[platform];
  const factor = niches[niche].factor * regions[region].factor;
  const low = lowOverride === "" ? p.low * factor : lowOverride;
  const high = highOverride === "" ? p.high * factor : highOverride;
  const e = earnings({ dailyViews: clampNumber(views), low, high });
  const range = ([a, b]: number[]) => `${formatMoney(a)} – ${formatMoney(b)}`;

  return (
    <Workspace
      controls={
        <>
          <Field label={t("Platform")}>
            <Select value={platform} onChange={setPlatform} options={Object.entries(earningPlatforms).map(([value, x]) => ({ value, label: x.label }))} />
          </Field>
          <Field label={t("Daily views")}><NumberInput value={views} onChange={setViews} min={0} /></Field>
          <Field label={t("Niche")}>
            <Select value={niche} onChange={setNiche} options={Object.entries(niches).map(([value, x]) => ({ value, label: x.label }))} />
          </Field>
          <Field label={t("Main audience region")}>
            <Select value={region} onChange={setRegion} options={Object.entries(regions).map(([value, x]) => ({ value, label: x.label }))} />
          </Field>
          <div className='grid grid-cols-2 gap-3'>
            <Field label={t("RPM low (USD)")}><NumberInput value={lowOverride} onChange={setLowOverride} min={0} placeholder={formatNumber(p.low * factor, 2)} /></Field>
            <Field label={t("RPM high (USD)")}><NumberInput value={highOverride} onChange={setHighOverride} min={0} placeholder={formatNumber(p.high * factor, 2)} /></Field>
          </div>
        </>
      }
      result={
        <div className='space-y-4'>
          <Stat large label={t("Estimated monthly earnings")} value={range(e.month)} />
          <div className='grid grid-cols-2 gap-3'>
            <Stat label={t("Per day")} value={range(e.day)} />
            <Stat label={t("Per year")} value={range(e.year)} />
          </div>
          <Formula>{t("views")} ÷ 1,000 × RPM ({formatMoney(low)} – {formatMoney(high)})</Formula>
          <Note>{t(p.note)} {t("These are estimates. Your own analytics show your real RPM.")}</Note>
        </div>
      }
    />
  );
}

