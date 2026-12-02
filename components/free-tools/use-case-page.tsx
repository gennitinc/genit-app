import { LocalizedText } from "@/components/localized-text";
import { ListGrid, ListPageHeader, ListPageShell, ListRow, ListSection, ToolRow } from "@/components/free-tools/list-parts";
import { Crumbs, Faq, JsonLd, SITE, breadcrumbSchema, faqSchema } from "@/components/free-tools/page-parts";
import { fallbackToolIcon, toolIconColor, useCaseIcons } from "@/components/free-tools/tool-icons";
import { hostHref } from "@/lib/domains";
import { freeToolUseCases, getFreeToolUseCase } from "@/lib/free-tools/content";
import { getFreeTool } from "@/lib/free-tools/tools";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export function freeToolUseCaseMetadata(slug: string): Metadata {
  const item = getFreeToolUseCase(slug);
  if (!item) return {};
  return {
    title: `${item.title} | Genit`,
    description: item.description,
    alternates: { canonical: `/tools/use-cases/${slug}` },
    openGraph: { title: item.title, description: item.description, url: `/tools/use-cases/${slug}`, type: "article" },
  };
}

export function FreeToolUseCasePage({ slug }: { slug: string }) {
  const item = getFreeToolUseCase(slug);
  if (!item) notFound();
  const tools = item.tools.map(getFreeTool).filter((t) => t !== undefined);

  return (
    <ListPageShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbSchema([
              { name: "Home", path: "" },
              { name: "Free tools", path: "/tools" },
              { name: "Use cases", path: "/tools/use-cases" },
              { name: item.name, path: `/tools/use-cases/${slug}` },
            ]),
            {
              "@type": "ItemList",
              name: item.title,
              itemListElement: tools.map((tool, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/tools/${tool.slug}`, name: tool.name })),
            },
            faqSchema(item.faq),
          ],
        }}
      />
      <div className='mb-6'>
        <Crumbs items={[{ name: "Free tools", href: "/tools" }, { name: "Use cases", href: "/tools/use-cases" }, { name: item.name }]} />
      </div>
      <ListPageHeader title={item.title} count={tools.length}>
        <p className='mt-2 text-sm text-zinc-500 sm:text-base dark:text-zinc-400'>
          <LocalizedText text={item.intro} />
        </p>
        <div className='mt-5 flex flex-wrap items-center gap-4'>
          {tools[0] && (
            <Link
              href={`/tools/${tools[0].slug}`}
              className='rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-[background-color,transform] hover:bg-indigo-700 active:scale-95'
            >
              <LocalizedText text={"Start with"} /> <LocalizedText text={tools[0].name} />
            </Link>
          )}
          <Link href={hostHref("/signup")} className='text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'>
            <LocalizedText text={"Automate it with Genit →"} />
          </Link>
        </div>
      </ListPageHeader>

      <ListSection title='Your free tool kit'>
        <ListGrid>
          {tools.map((tool) => (
            <ToolRow key={tool.slug} tool={tool} />
          ))}
        </ListGrid>
      </ListSection>

      <ListSection title='A simple workflow'>
        <ol>
          {item.workflow.map((step, index) => (
            <li key={step.title} className='flex items-start gap-4 border-b border-zinc-100/40 py-4 last:border-b-0 dark:border-zinc-900/50'>
              <span className='flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-zinc-200/60 bg-zinc-50 text-sm font-semibold text-zinc-700 tabular-nums dark:border-zinc-800/80 dark:bg-zinc-950 dark:text-zinc-300'>
                {index + 1}
              </span>
              <div className='min-w-0'>
                <h3 className='text-sm font-semibold tracking-tight text-zinc-900 sm:text-base dark:text-zinc-100'>
                  <LocalizedText text={step.title} />
                </h3>
                <p className='mt-0.5 text-xs leading-snug text-zinc-500 sm:text-sm dark:text-zinc-400'>
                  <LocalizedText text={step.description} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </ListSection>

      <ListSection title='Questions'>
        <Faq items={item.faq} />
      </ListSection>

      <ListSection title='Other use cases'>
        <ListGrid>
          {freeToolUseCases.map((u, i) =>
            u.slug === slug ? null : (
              <ListRow
                key={u.slug}
                href={`/tools/use-cases/${u.slug}`}
                icon={useCaseIcons[u.slug] ?? fallbackToolIcon}
                color={toolIconColor(i)}
                title={u.name}
                description={u.description}
                action='View'
              />
            )
          )}
        </ListGrid>
      </ListSection>
    </ListPageShell>
  );
}
