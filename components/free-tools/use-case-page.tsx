import { LocalizedText } from "@/components/localized-text";
import { Crumbs, Faq, JsonLd, PageShell, PrimaryLink, SITE, Section, ToolGrid, breadcrumbSchema, faqSchema } from "@/components/free-tools/page-parts";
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
  const others = freeToolUseCases.filter((u) => u.slug !== slug);

  return (
    <PageShell>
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
      <Crumbs items={[{ name: "Free tools", href: "/tools" }, { name: "Use cases", href: "/tools/use-cases" }, { name: item.name }]} />
      <section className='mt-8 max-w-3xl'>
        <h1 className='text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl dark:text-white'>
          <LocalizedText text={item.title} />
        </h1>
        <p className='mt-5 text-base leading-8 text-pretty text-neutral-600 sm:text-lg dark:text-neutral-400'>
          <LocalizedText text={item.intro} />
        </p>
        <div className='mt-8 flex flex-wrap items-center gap-4'>
          <PrimaryLink href={`/tools/${tools[0]?.slug}`}>
            <LocalizedText text={"Start with"} /> <LocalizedText text={tools[0]?.name} />
          </PrimaryLink>
          <Link href={hostHref("/signup")} className='text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'>
            <LocalizedText text={"Automate it with Genit →"} />
          </Link>
        </div>
      </section>

      <Section title='Your free tool kit'>
        <ToolGrid tools={tools} />
      </Section>

      <Section title='A simple workflow'>
        <ol className='grid grid-cols-1 gap-8 md:grid-cols-3'>
          {item.workflow.map((step, index) => (
            <li key={step.title}>
              <span className='flex size-7 items-center justify-center rounded-full border border-neutral-300 text-xs font-semibold text-neutral-700 dark:border-neutral-700 dark:text-neutral-300'>
                {index + 1}
              </span>
              <h3 className='mt-4 font-semibold text-neutral-950 dark:text-white'>
                <LocalizedText text={step.title} />
              </h3>
              <p className='mt-2 text-sm leading-7 text-pretty text-neutral-600 dark:text-neutral-400'>
                <LocalizedText text={step.description} />
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title='Questions'>
        <Faq items={item.faq} />
      </Section>

      <Section title='Other use cases'>
        <div className='flex flex-wrap gap-2'>
          {others.map((u) => (
            <Link key={u.slug} href={`/tools/use-cases/${u.slug}`} className='rounded-full border border-neutral-300 px-4 py-1.5 text-sm text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-900'>
              <LocalizedText text={u.name} />
            </Link>
          ))}
        </div>
      </Section>
    </PageShell>
  );
}
