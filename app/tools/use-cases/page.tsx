import { LocalizedText } from "@/components/localized-text";
import { Crumbs, FreeToolsNav, JsonLd, PageShell, SITE, breadcrumbSchema } from "@/components/free-tools/page-parts";
import { freeToolUseCases } from "@/lib/free-tools/content";
import type { Metadata } from "next";
import Link from "next/link";

const title = "Free Tools by Use Case | Genit";
const description = "Free tool kits for small businesses, creators, social media managers, agencies, online stores, YouTubers, freelancers and office work.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/use-cases" },
  openGraph: { title, description, url: "/tools/use-cases", type: "website" },
};

export default function FreeToolUseCasesPage() {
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
            ]),
            {
              "@type": "ItemList",
              itemListElement: freeToolUseCases.map((u, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/tools/use-cases/${u.slug}`, name: u.title })),
            },
          ],
        }}
      />
      <Crumbs items={[{ name: "Free tools", href: "/tools" }, { name: "Use cases" }]} />
      <section className='mt-8 max-w-3xl'>
        <h1 className='text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl dark:text-white'>
          <LocalizedText text={"Free tool kits for every kind of work"} />
        </h1>
        <p className='mt-5 text-base leading-8 text-pretty text-neutral-600 sm:text-lg dark:text-neutral-400'>
          <LocalizedText text={"Pick your role to see the free tools that save you the most time, and a simple workflow to use them together."} />
        </p>
        <div className='mt-8'>
          <FreeToolsNav current='use-cases' />
        </div>
      </section>
      <div className='mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 sm:grid-cols-2 dark:border-neutral-800 dark:bg-neutral-800'>
        {freeToolUseCases.map((u) => (
          <Link key={u.slug} href={`/tools/use-cases/${u.slug}`} className='group bg-white p-7 transition-colors hover:bg-neutral-50 dark:bg-neutral-950 dark:hover:bg-neutral-900'>
            <h2 className='flex items-center justify-between text-lg font-semibold text-neutral-950 dark:text-white'>
              <LocalizedText text={u.name} />
              <span className='text-neutral-400 transition-transform group-hover:translate-x-1'>→</span>
            </h2>
            <p className='mt-2 text-sm leading-6 text-pretty text-neutral-600 dark:text-neutral-400'>
              <LocalizedText text={u.description} />
            </p>
          </Link>
        ))}
      </div>
    </PageShell>
  );
}
