import { LocalizedText } from "@/components/localized-text";
import { Crumbs, JsonLd, PageShell, PrimaryLink, Section, ToolGrid, breadcrumbSchema, faqSchema, Faq } from "@/components/free-tools/page-parts";
import { comparisonsReviewed, comparisonsReviewedOn, freeToolComparisons, getFreeToolComparison } from "@/lib/free-tools/content";
import { getFreeTool } from "@/lib/free-tools/tools";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export function comparisonMetadata(slug: string): Metadata {
  const item = getFreeToolComparison(slug);
  if (!item) return {};
  return {
    title: item.title,
    description: item.description,
    alternates: { canonical: `/tools/compare/${slug}` },
    openGraph: { title: item.title, description: item.description, url: `/tools/compare/${slug}`, type: "article" },
  };
}

export function ComparisonPage({ slug }: { slug: string }) {
  const item = getFreeToolComparison(slug);
  if (!item) notFound();
  const tools = item.tools.map(getFreeTool).filter((t) => t !== undefined);
  const faq = [
    { question: `Is Genit a free alternative to ${item.competitor}?`, answer: item.verdict },
    { question: "Where does Genit process my files?", answer: "Genit's image, video and PDF tools run in your browser, so files stay on your device." },
  ];

  return (
    <PageShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbSchema([
              { name: "Home", path: "" },
              { name: "Free tools", path: "/tools" },
              { name: "Comparisons", path: "/tools/compare" },
              { name: item.title, path: `/tools/compare/${slug}` },
            ]),
            { "@type": "Article", headline: item.title, description: item.description, dateModified: comparisonsReviewedOn, author: { "@id": "https://trygenit.com/#organization" }, publisher: { "@id": "https://trygenit.com/#organization" } },
            faqSchema(faq),
          ],
        }}
      />
      <Crumbs items={[{ name: "Free tools", href: "/tools" }, { name: "Comparisons", href: "/tools/compare" }, { name: `Genit vs ${item.competitor}` }]} />
      <section className='mt-8 max-w-3xl'>
        <h1 className='text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl dark:text-white'>
          <LocalizedText text={item.title} />
        </h1>
        <p className='mt-5 text-base leading-8 text-pretty text-neutral-600 sm:text-lg dark:text-neutral-400'>
          <LocalizedText text={item.summary} />
        </p>
        <p className='mt-3 text-xs text-neutral-500'>
          <LocalizedText text={"Last reviewed"} />: {comparisonsReviewed}. <LocalizedText text={"Features and plans change, so check each product's own site for current details."} />
        </p>
      </section>

      <Section title='Side by side'>
        <div className='overflow-x-auto rounded-2xl border border-neutral-200 dark:border-neutral-800'>
          <table className='w-full min-w-[560px] text-sm'>
            <thead className='bg-neutral-50 text-start dark:bg-neutral-950'>
              <tr>
                <th className='px-4 py-3 text-start font-medium text-neutral-500'></th>
                <th className='px-4 py-3 text-start font-semibold text-neutral-950 dark:text-white'>Genit</th>
                <th className='px-4 py-3 text-start font-semibold text-neutral-950 dark:text-white'>{item.competitor}</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-neutral-200 dark:divide-neutral-800'>
              {item.rows.map((row) => (
                <tr key={row.label}>
                  <th scope='row' className='px-4 py-3 text-start font-medium text-neutral-800 dark:text-neutral-200'>
                    <LocalizedText text={row.label} />
                  </th>
                  <td className='px-4 py-3 text-neutral-700 dark:text-neutral-300'>
                    <LocalizedText text={row.genit} />
                  </td>
                  <td className='px-4 py-3 text-neutral-700 dark:text-neutral-300'>
                    <LocalizedText text={row.competitor} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title='Where each one wins'>
        <div className='grid grid-cols-1 gap-8 md:grid-cols-2'>
          <div>
            <h3 className='font-semibold text-neutral-950 dark:text-white'>{item.competitor}</h3>
            <ul className='mt-3 space-y-2'>
              {item.competitorStrengths.map((s) => (
                <li key={s} className='border-s border-neutral-300 ps-4 text-sm leading-7 text-neutral-700 dark:border-neutral-700 dark:text-neutral-300'>
                  <LocalizedText text={s} />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className='font-semibold text-neutral-950 dark:text-white'>Genit</h3>
            <ul className='mt-3 space-y-2'>
              {item.genitStrengths.map((s) => (
                <li key={s} className='border-s border-neutral-950 ps-4 text-sm leading-7 text-neutral-700 dark:border-white dark:text-neutral-300'>
                  <LocalizedText text={s} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section title='The verdict'>
        <p className='max-w-3xl text-base leading-8 text-neutral-700 dark:text-neutral-300'>
          <LocalizedText text={item.verdict} />
        </p>
        <div className='mt-6'>
          <PrimaryLink href={`/tools/${tools[0]?.slug}`}>
            <LocalizedText text={"Try"} /> <LocalizedText text={tools[0]?.name} />
          </PrimaryLink>
        </div>
      </Section>

      <Section title='Genit tools in this comparison'>
        <ToolGrid tools={tools} />
      </Section>

      <Section title='Questions'>
        <Faq items={faq} />
      </Section>

      <p className='mt-12 text-xs text-neutral-500'>
        <LocalizedText text={"Product names are trademarks of their owners and are used only to identify them."} />{" "}
        <Link href='/tools/compare' className='underline-offset-4 hover:underline'>
          <LocalizedText text={"All comparisons"} />
        </Link>
      </p>
    </PageShell>
  );
}
