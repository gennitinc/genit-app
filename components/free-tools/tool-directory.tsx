"use client";

import { LocalizedText } from "@/components/localized-text";
import { useLanguage } from "@/context/LanguageContext";
import { freeToolCategories, freeTools, type FreeTool } from "@/lib/free-tools/tools";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { fallbackToolIcon, toolIconColor, toolIcons } from "./tool-icons";

/** Short tab labels, like the plugins page ("Ads", "Email"). */
const tabLabels: Record<string, string> = {
  image: "Image",
  design: "Design",
  video: "Video",
  pdf: "PDF",
  text: "Text",
  links: "Links",
  calculators: "Calculators",
  planners: "Planners",
};

function ToolRow({ tool }: { tool: FreeTool }) {
  const icon = toolIcons[tool.slug] ?? fallbackToolIcon;
  // By position in the full list, so a tool keeps its color when filtering.
  const color = toolIconColor(freeTools.indexOf(tool));
  return (
    <Link
      href={`/tools/${tool.slug}`}
      className='group flex items-center justify-between border-b border-zinc-100/40 py-4 last:border-b-0 dark:border-zinc-900/50'
    >
      <div className='flex min-w-0 flex-1 items-center'>
        <div className='flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg border border-zinc-200/60 bg-zinc-50 shadow-xs transition-colors group-hover:bg-zinc-100 sm:h-14 sm:w-14 dark:border-zinc-800/80 dark:bg-zinc-950 dark:group-hover:bg-zinc-900'>
          <HugeiconsIcon icon={icon} className={`h-6 w-6 sm:h-7 sm:w-7 ${color}`} />
        </div>
        <div className='flex min-w-0 flex-1 flex-col justify-center pr-3 pl-4'>
          <h3 className='truncate text-sm font-semibold tracking-tight text-zinc-900 sm:text-base dark:text-zinc-100'>
            <LocalizedText text={tool.name} />
          </h3>
          <p className='mt-0.5 line-clamp-2 text-xs leading-snug text-zinc-500 sm:text-sm dark:text-zinc-400'>
            <LocalizedText text={tool.description} />
          </p>
        </div>
      </div>
      <span className='ml-3 flex-shrink-0 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-[background-color,transform] group-hover:bg-indigo-700 group-active:scale-95'>
        <LocalizedText text={"Open"} />
      </span>
    </Link>
  );
}

/**
 * Searchable list of every free tool, laid out like the plugins page. All
 * links are server-rendered, so crawlers see every tool.
 */
export function ToolDirectory() {
  const { t, tc } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = freeTools.filter((tool) => {
      if (category !== "all" && tool.category !== category) return false;
      if (!q) return true;
      return [tool.name, t(tool.name), tool.description, t(tool.description), ...tool.keywords]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
    return freeToolCategories
      .map((c) => [c, matches.filter((tool) => tool.category === c.slug)] as const)
      .filter(([, tools]) => tools.length > 0);
  }, [query, category, t]);

  return (
    <>
      <div className='sticky top-14 z-20 -mx-4 mb-5 flex items-center gap-3 border-b border-zinc-100/80 bg-white/90 px-4 py-3 backdrop-blur-xl dark:border-zinc-900/80 dark:bg-black/90'>
        <div className='relative flex-1'>
          <HugeiconsIcon icon={Search01Icon} className='pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400' />
          <input
            type='search'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Search 50 free tools…")}
            aria-label={t("Search tools")}
            className='w-full rounded-md border border-zinc-200 bg-zinc-50/50 py-2.5 pr-4 pl-10 text-sm text-zinc-900 shadow-xs transition-colors placeholder:text-zinc-400 focus:border-zinc-300 focus:outline-none dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-700/80'
          />
        </div>
        <button
          type='button'
          onClick={() => {
            setQuery("");
            setCategory("all");
          }}
          className='flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50/50 text-zinc-500 shadow-xs transition-all hover:bg-zinc-100 hover:text-zinc-800 active:scale-95 dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
          title={t("Clear search and filters")}
          aria-label={t("Clear search and filters")}
        >
          <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className='h-4 w-4'>
            <line x1='4' y1='21' x2='4' y2='14' />
            <line x1='4' y1='10' x2='4' y2='3' />
            <line x1='12' y1='21' x2='12' y2='12' />
            <line x1='12' y1='8' x2='12' y2='3' />
            <line x1='20' y1='21' x2='20' y2='16' />
            <line x1='20' y1='12' x2='20' y2='3' />
            <line x1='1' y1='14' x2='7' y2='14' />
            <line x1='9' y1='8' x2='15' y2='8' />
            <line x1='17' y1='16' x2='23' y2='16' />
          </svg>
        </button>
      </div>

      <div className='no-scrollbar mb-8 flex gap-2 overflow-x-auto scroll-smooth pb-2'>
        {[{ slug: "all", label: "All" }, ...freeToolCategories.map((c) => ({ slug: c.slug, label: tabLabels[c.slug] }))].map((tab) => (
          <button
            key={tab.slug}
            type='button'
            onClick={() => setCategory(tab.slug)}
            aria-pressed={category === tab.slug}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 select-none sm:text-sm ${
              category === tab.slug
                ? "bg-zinc-900 text-white dark:bg-zinc-800 dark:text-zinc-100"
                : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900/60 dark:hover:text-zinc-200"
            }`}
          >
            {tc(tab.label, "tool category")}
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <div className='py-16 text-center'>
          <p className='text-sm text-zinc-500 dark:text-zinc-400'>
            <LocalizedText text={"No tools match your search."} />
          </p>
        </div>
      ) : (
        <div className='space-y-12'>
          {grouped.map(([c, tools]) => (
            <section key={c.slug} id={c.slug} className='scroll-mt-32'>
              <div className='mb-2 border-b border-zinc-100/80 pb-3 dark:border-zinc-900/80'>
                <h2 className='text-sm font-semibold tracking-wider text-zinc-900 uppercase dark:text-zinc-100'>
                  <LocalizedText text={c.name} />
                </h2>
              </div>
              <div className='grid grid-cols-1 gap-x-12 gap-y-1 md:grid-cols-2'>
                {tools.map((tool) => (
                  <ToolRow key={tool.slug} tool={tool} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
