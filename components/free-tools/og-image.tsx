import { freeToolComparisons, freeToolUseCases } from "@/lib/free-tools/content";
import { freeToolCategories, freeTools, getFreeTool } from "@/lib/free-tools/tools";
import { ImageResponse } from "next/og";

/**
 * Link-preview images (Open Graph and X) for the /tools pages, generated at
 * build time. Each page folder has opengraph-image.tsx and twitter-image.tsx
 * files that call one of the helpers below.
 */

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const accents = ["#f43f5e", "#0ea5e9", "#f59e0b", "#10b981", "#8b5cf6", "#f97316", "#14b8a6", "#d946ef", "#6366f1", "#84cc16", "#ef4444", "#06b6d4"];

function Card({ eyebrow, title, subtitle, accent, badges }: { eyebrow: string; title: string; subtitle: string; accent: string; badges: string[] }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background: "#0a0a0a",
        color: "#fafafa",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: accent, display: "flex" }} />
        <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>Genit</div>
        <div style={{ marginLeft: 12, fontSize: 24, color: "#a3a3a3" }}>{eyebrow}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ fontSize: title.length > 42 ? 62 : 76, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, maxWidth: 1050 }}>{title}</div>
        <div style={{ fontSize: 30, color: "#a3a3a3", lineHeight: 1.35, maxWidth: 1000 }}>{subtitle.length > 130 ? `${subtitle.slice(0, 127)}…` : subtitle}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 12 }}>
          {badges.map((badge) => (
            <div key={badge} style={{ display: "flex", padding: "10px 20px", borderRadius: 999, border: "1px solid #404040", fontSize: 22, color: "#e5e5e5" }}>
              {badge}
            </div>
          ))}
        </div>
        <div style={{ fontSize: 24, color: accent }}>trygenit.com/tools</div>
      </div>
    </div>
  );
}

const render = (props: Parameters<typeof Card>[0]) => new ImageResponse(<Card {...props} />, ogSize);

export function toolOgImage(slug: string) {
  const tool = getFreeTool(slug)!;
  const category = freeToolCategories.find((c) => c.slug === tool.category);
  return render({
    eyebrow: `Free tools · ${category?.name ?? ""}`,
    title: tool.name,
    subtitle: tool.description,
    accent: accents[freeTools.indexOf(tool) % accents.length],
    badges: ["Free", "No sign-up", tool.runsOn === "browser" ? "Runs in your browser" : "No watermark"],
  });
}

export function useCaseOgImage(slug: string) {
  const item = freeToolUseCases.find((u) => u.slug === slug)!;
  return render({
    eyebrow: "Free tools · Use case",
    title: item.title,
    subtitle: item.description,
    accent: accents[freeToolUseCases.indexOf(item) % accents.length],
    badges: [`${item.tools.length} free tools`, "No sign-up"],
  });
}

export function comparisonOgImage(slug: string) {
  const item = freeToolComparisons.find((c) => c.slug === slug)!;
  return render({
    eyebrow: "Free tools · Comparison",
    title: `Genit vs ${item.competitor}`,
    subtitle: item.summary,
    accent: accents[freeToolComparisons.indexOf(item) % accents.length],
    badges: ["Honest comparison", "Updated 2026"],
  });
}

export function sectionOgImage(title: string, subtitle: string, accent = "#6366f1") {
  return render({ eyebrow: "Free tools", title, subtitle, accent, badges: ["50 tools", "Free", "No sign-up"] });
}
