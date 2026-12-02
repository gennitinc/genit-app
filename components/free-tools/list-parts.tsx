import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { LocalizedText } from "@/components/localized-text";
import { freeTools, type FreeTool } from "@/lib/free-tools/tools";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { fallbackToolIcon, toolIconColor, toolIcons } from "./tool-icons";

/**
 * Building blocks for the plugins-style list pages: /tools, the use-case hub
 * and each use case.
 */

export function ListPageShell({ children }: { children: ReactNode }) {
  return (
    <div className='min-h-screen w-full bg-white dark:bg-black'>
      <LandingNavbar />
      <main className='w-full overflow-x-clip px-2 md:px-4'>
        <div className='relative z-10 mx-auto max-w-4xl px-4 pt-12 pb-20 sm:px-6 lg:px-8'>{children}</div>
      </main>
      <LandingFooter />
    </div>
  );
}

export function ListPageHeader({ title, count, countLabel = "tools", children }: { title: string; count?: number; countLabel?: string; children?: ReactNode }) {
  return (
    <div className='mb-10 text-left'>
      <div className='flex flex-wrap items-center gap-3'>
        <h1 className='text-foreground text-3xl font-bold tracking-tight sm:text-4xl'>
          <LocalizedText text={title} />
        </h1>
        {count !== undefined && (
          <span className='border-border bg-muted/60 text-muted-foreground rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums'>
            {count} <LocalizedText text={countLabel} />
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export function ListSection({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className='mt-12 scroll-mt-32 first:mt-0'>
      <div className='mb-2 border-b border-zinc-100/80 pb-3 dark:border-zinc-900/80'>
        <h2 className='text-sm font-semibold tracking-wider text-zinc-900 uppercase dark:text-zinc-100'>
          <LocalizedText text={title} />
        </h2>
      </div>
      {children}
    </section>
  );
}

export function ListGrid({ children }: { children: ReactNode }) {
  return <div className='grid grid-cols-1 gap-x-12 gap-y-1 md:grid-cols-2'>{children}</div>;
}

export function ListRow({
  href,
  icon,
  color,
  title,
  description,
  action = "Open",
}: {
  href: string;
  icon: ComponentProps<typeof HugeiconsIcon>["icon"];
  color: string;
  title: string;
  description: string;
  action?: string;
}) {
  return (
    <Link
      href={href}
      className='group flex items-center justify-between border-b border-zinc-100/40 py-4 last:border-b-0 dark:border-zinc-900/50'
    >
      <div className='flex min-w-0 flex-1 items-center'>
        <div className='flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg border border-zinc-200/60 bg-zinc-50 shadow-xs transition-colors group-hover:bg-zinc-100 sm:h-14 sm:w-14 dark:border-zinc-800/80 dark:bg-zinc-950 dark:group-hover:bg-zinc-900'>
          <HugeiconsIcon icon={icon} className={`h-6 w-6 sm:h-7 sm:w-7 ${color}`} />
        </div>
        <div className='flex min-w-0 flex-1 flex-col justify-center pr-3 pl-4'>
          <h3 className='truncate text-sm font-semibold tracking-tight text-zinc-900 sm:text-base dark:text-zinc-100'>
            <LocalizedText text={title} />
          </h3>
          <p className='mt-0.5 line-clamp-2 text-xs leading-snug text-zinc-500 sm:text-sm dark:text-zinc-400'>
            <LocalizedText text={description} />
          </p>
        </div>
      </div>
      <span className='ml-3 flex-shrink-0 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-[background-color,transform] group-hover:bg-indigo-700 group-active:scale-95'>
        <LocalizedText text={action} />
      </span>
    </Link>
  );
}

export function ToolRow({ tool }: { tool: FreeTool }) {
  return (
    <ListRow
      href={`/tools/${tool.slug}`}
      icon={toolIcons[tool.slug] ?? fallbackToolIcon}
      // By position in the full list, so a tool keeps its color on every page.
      color={toolIconColor(freeTools.indexOf(tool))}
      title={tool.name}
      description={tool.description}
    />
  );
}
