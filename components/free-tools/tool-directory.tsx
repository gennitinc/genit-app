"use client";

import { LocalizedText } from "@/components/localized-text";
import { useLanguage } from "@/context/LanguageContext";
import { freeToolCategories, freeTools } from "@/lib/free-tools/tools";
import Link from "next/link";
import { useMemo, useState } from "react";

/** Searchable list of every free tool. All links are server-rendered for crawlers. */
export function ToolDirectory() {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return freeTools.filter((tool) => {
      if (category !== "all" && tool.category !== category) return false;
      if (!q) return true;
      return [tool.name, t(tool.name), tool.description, t(tool.description), ...tool.keywords].join(" ").toLowerCase().includes(q);
    });
  }, [query, category, t]);

  return (
    <div className='space-y-8'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
        <input
          type='search'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("Search 50 free tools…")}
          aria-label={t("Search tools")}
          className='w-full rounded-full border border-neutral-300 bg-white px-5 py-3 text-sm outline-none focus:border-neutral-950 sm:max-w-sm dark:border-neutral-700 dark:bg-neutral-950 dark:focus:border-white'
        />
        <div className='flex flex-wrap gap-1.5'>
          {[{ slug: "all", name: "All" }, ...freeToolCategories].map((c) => (
            <button
              key={c.slug}
              type='button'
              onClick={() => setCategory(c.slug)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                category === c.slug
                  ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                  : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900"
              }`}
            >
              <LocalizedText text={c.name} />
            </button>
          ))}
        </div>
      </div>

      {freeToolCategories.map((c) => {
        const tools = matches.filter((tool) => tool.category === c.slug);
        if (!tools.length) return null;
        return (
          <section key={c.slug} id={c.slug} className='scroll-mt-24'>
            <div className='mb-4 flex items-baseline justify-between gap-4'>
              <h2 className='text-xl font-bold tracking-tight text-neutral-950 dark:text-white'>
                <LocalizedText text={c.name} />
              </h2>
              <p className='hidden text-sm text-neutral-500 sm:block'>
                <LocalizedText text={c.description} />
              </p>
            </div>
            <div className='grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 sm:grid-cols-2 lg:grid-cols-3 dark:border-neutral-800 dark:bg-neutral-800'>
              {tools.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className='group flex flex-col bg-white p-6 transition-colors hover:bg-neutral-50 dark:bg-neutral-950 dark:hover:bg-neutral-900'
                >
                  <h3 className='flex items-center justify-between gap-3 font-semibold text-neutral-950 dark:text-white'>
                    <LocalizedText text={tool.name} />
                    <span className='text-neutral-400 transition-transform group-hover:translate-x-1'>→</span>
                  </h3>
                  <p className='mt-2 line-clamp-3 text-sm leading-6 text-pretty text-neutral-600 dark:text-neutral-400'>
                    <LocalizedText text={tool.description} />
                  </p>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      {!matches.length && (
        <p className='py-16 text-center text-sm text-neutral-500'>
          <LocalizedText text={"No tools match your search."} />
        </p>
      )}
    </div>
  );
}
