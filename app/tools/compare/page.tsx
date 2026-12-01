import { LocalizedText } from "@/components/localized-text";
import { Crumbs, FreeToolsNav, JsonLd, PageShell, SITE, breadcrumbSchema } from "@/components/free-tools/page-parts";
import { comparisonsReviewed, freeToolComparisons } from "@/lib/free-tools/content";
import type { Metadata } from "next";
import Link from "next/link";

const title = "Genit Free Tools vs Alternatives | Honest Comparisons";
const description = "How Genit's free tools compare with iLovePDF, Smallpdf, Canva, remove.bg, Linktree, Kapwing, Adobe Express, CloudConvert, HubSpot and Hootsuite.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/compare" },
  openGraph: { title, description, url: "/tools/compare", type: "website" },
};

export default function ComparisonsPage() {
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
            ]),
            {
              "@type": "ItemList",
              itemListElement: freeToolComparisons.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/tools/compare/${c.slug}`, name: c.title })),
            },
          ],
        }}
      />
      <Crumbs items={[{ name: "Free tools", href: "/tools" }, { name: "Comparisons" }]} />
      <section className='mt-8 max-w-3xl'>
        <h1 className='text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl dark:text-white'>
          <LocalizedText text={"How Genit's free tools compare"} />
        </h1>
        <p className='mt-5 text-base leading-8 text-pretty text-neutral-600 sm:text-lg dark:text-neutral-400'>
          <LocalizedText text={"Honest, side-by-side comparisons with popular alternatives, including where they are the better choice."} />
        </p>
        <p className='mt-3 text-xs text-neutral-500'>
          <LocalizedText text={"Last reviewed"} />: {comparisonsReviewed}
        </p>
        <div className='mt-8'>
          <FreeToolsNav current='compare' />
        </div>
      </section>
      <div className='mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 sm:grid-cols-2 dark:border-neutral-800 dark:bg-neutral-800'>
        {freeToolComparisons.map((c) => (
          <Link key={c.slug} href={`/tools/compare/${c.slug}`} className='group bg-white p-7 transition-colors hover:bg-neutral-50 dark:bg-neutral-950 dark:hover:bg-neutral-900'>
            <h2 className='flex items-center justify-between text-lg font-semibold text-neutral-950 dark:text-white'>
              <span>Genit vs {c.competitor}</span>
              <span className='text-neutral-400 transition-transform group-hover:translate-x-1'>→</span>
            </h2>
            <p className='mt-2 text-sm leading-6 text-pretty text-neutral-600 dark:text-neutral-400'>
              <LocalizedText text={c.description} />
            </p>
          </Link>
        ))}
      </div>
    </PageShell>
  );
}
