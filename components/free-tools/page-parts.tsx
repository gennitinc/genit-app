import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { LocalizedText } from "@/components/localized-text";
import { freeToolCategories, type FreeTool } from "@/lib/free-tools/tools";
import Link from "next/link";
import type { ReactNode } from "react";

export const SITE = "https://trygenit.com";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className='min-h-screen bg-white text-neutral-900 dark:bg-black dark:text-neutral-100'>
      <LandingNavbar />
      <main className='mx-auto max-w-6xl px-5 py-14 sm:px-8 md:py-20'>{children}</main>
      <LandingFooter />
    </div>
  );
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function Crumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label='Breadcrumb' className='flex flex-wrap items-center gap-2 text-sm text-neutral-500'>
      {items.map((item, i) => (
        <span key={item.name} className='flex items-center gap-2'>
          {i > 0 && <span className='text-neutral-300 dark:text-neutral-700'>/</span>}
          {item.href ? (
            <Link href={item.href} className='transition-colors hover:text-neutral-900 dark:hover:text-white'>
              <LocalizedText text={item.name} />
            </Link>
          ) : (
            <span className='text-neutral-900 dark:text-white'>
              <LocalizedText text={item.name} />
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: `${SITE}${item.path}`,
  })),
});

export const faqSchema = (faq: { question: string; answer: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: faq.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='mt-16 border-t border-neutral-200 pt-12 dark:border-neutral-800'>
      <h2 className='text-2xl font-bold tracking-tight text-neutral-950 dark:text-white'>
        <LocalizedText text={title} />
      </h2>
      <div className='mt-6'>{children}</div>
    </section>
  );
}

export function Faq({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className='divide-y divide-neutral-200 dark:divide-neutral-800'>
      {items.map(({ question, answer }) => (
        <div key={question} className='py-5'>
          <h3 className='font-semibold text-neutral-950 dark:text-white'>
            <LocalizedText text={question} />
          </h3>
          <p className='mt-2 text-sm leading-7 text-pretty text-neutral-600 dark:text-neutral-400'>
            <LocalizedText text={answer} />
          </p>
        </div>
      ))}
    </div>
  );
}

export function ToolCard({ tool }: { tool: FreeTool }) {
  const category = freeToolCategories.find((c) => c.slug === tool.category);
  return (
    <Link
      href={`/tools/${tool.slug}`}
      className='group flex h-full flex-col bg-white p-6 transition-colors hover:bg-neutral-50 dark:bg-neutral-950 dark:hover:bg-neutral-900'
    >
      <span className='text-xs font-medium text-neutral-500'>
        <LocalizedText text={category?.name ?? ""} />
      </span>
      <h3 className='mt-1 flex items-center justify-between gap-3 font-semibold text-neutral-950 dark:text-white'>
        <span>
          <LocalizedText text={tool.name} />
        </span>
        <span className='text-neutral-400 transition-transform group-hover:translate-x-1'>→</span>
      </h3>
      <p className='mt-2 line-clamp-3 text-sm leading-6 text-pretty text-neutral-600 dark:text-neutral-400'>
        <LocalizedText text={tool.description} />
      </p>
    </Link>
  );
}

export function ToolGrid({ tools }: { tools: FreeTool[] }) {
  return (
    <div className='grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 sm:grid-cols-2 lg:grid-cols-3 dark:border-neutral-800 dark:bg-neutral-800'>
      {tools.map((tool) => (
        <ToolCard key={tool.slug} tool={tool} />
      ))}
    </div>
  );
}

export function PrimaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className='rounded-full bg-neutral-950 px-6 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-neutral-950'
    >
      {children}
    </Link>
  );
}

export function FreeToolsNav({ current }: { current?: "tools" | "use-cases" | "compare" | "changelog" }) {
  const items = [
    { key: "tools", href: "/tools", label: "All tools" },
    { key: "use-cases", href: "/tools/use-cases", label: "Use cases" },
    { key: "compare", href: "/tools/compare", label: "Comparisons" },
    { key: "changelog", href: "/tools/changelog", label: "Changelog" },
  ];
  return (
    <nav aria-label='Free tools' className='flex flex-wrap gap-2'>
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
            current === item.key
              ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
              : "border-neutral-300 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-900"
          }`}
        >
          <LocalizedText text={item.label} />
        </Link>
      ))}
    </nav>
  );
}
