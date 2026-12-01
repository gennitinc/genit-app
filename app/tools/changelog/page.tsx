import { LocalizedText } from "@/components/localized-text";
import { Crumbs, FreeToolsNav, JsonLd, PageShell, breadcrumbSchema } from "@/components/free-tools/page-parts";
import { freeToolChangelog } from "@/lib/free-tools/content";
import type { Metadata } from "next";

const title = "Free Tools Changelog | Genit";
const description = "New free tools, improvements and fixes to Genit Free Tools.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/changelog" },
  openGraph: { title, description, url: "/tools/changelog", type: "website" },
};

const badge = {
  new: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  improved: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
  fixed: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};
const badgeLabel = { new: "New", improved: "Improved", fixed: "Fixed" };

export default function ChangelogPage() {
  return (
    <PageShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbSchema([
              { name: "Home", path: "" },
              { name: "Free tools", path: "/tools" },
              { name: "Changelog", path: "/tools/changelog" },
            ]),
            ...freeToolChangelog.map((entry) => ({
              "@type": "BlogPosting",
              headline: entry.title,
              datePublished: entry.date,
              description: entry.summary,
              publisher: { "@id": "https://trygenit.com/#organization" },
            })),
          ],
        }}
      />
      <Crumbs items={[{ name: "Free tools", href: "/tools" }, { name: "Changelog" }]} />
      <section className='mt-8 max-w-3xl'>
        <h1 className='text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl dark:text-white'>
          <LocalizedText text={"Free tools changelog"} />
        </h1>
        <p className='mt-5 text-base leading-8 text-neutral-600 dark:text-neutral-400'>
          <LocalizedText text={"Every new tool, improvement and fix."} />
        </p>
        <div className='mt-8'>
          <FreeToolsNav current='changelog' />
        </div>
      </section>

      <ol className='mt-14 space-y-12'>
        {freeToolChangelog.map((entry) => (
          <li key={entry.version} className='grid grid-cols-1 gap-4 border-t border-neutral-200 pt-10 md:grid-cols-[180px_minmax(0,1fr)] dark:border-neutral-800'>
            <div>
              <time dateTime={entry.date} className='text-sm font-medium text-neutral-900 dark:text-white'>
                {entry.date}
              </time>
              <p className='text-xs text-neutral-500'>v{entry.version}</p>
            </div>
            <article>
              <h2 className='text-xl font-bold tracking-tight text-neutral-950 dark:text-white'>
                <LocalizedText text={entry.title} />
              </h2>
              <p className='mt-2 text-sm leading-7 text-neutral-600 dark:text-neutral-400'>
                <LocalizedText text={entry.summary} />
              </p>
              <ul className='mt-5 space-y-2.5'>
                {entry.items.map((item) => (
                  <li key={item.text} className='flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-300'>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${badge[item.type]}`}>
                      <LocalizedText text={badgeLabel[item.type]} />
                    </span>
                    <LocalizedText text={item.text} />
                  </li>
                ))}
              </ul>
            </article>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}
