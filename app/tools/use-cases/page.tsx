import { LocalizedText } from "@/components/localized-text";
import { ListGrid, ListPageHeader, ListPageShell, ListRow, ListSection } from "@/components/free-tools/list-parts";
import { Crumbs, JsonLd, SITE, breadcrumbSchema } from "@/components/free-tools/page-parts";
import { fallbackToolIcon, toolIconColor, useCaseIcons } from "@/components/free-tools/tool-icons";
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
    <ListPageShell>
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
      <div className='mb-6'>
        <Crumbs items={[{ name: "Free tools", href: "/tools" }, { name: "Use cases" }]} />
      </div>
      <ListPageHeader title='Free tool kits for every kind of work' count={freeToolUseCases.length} countLabel='use cases'>
        <p className='mt-2 text-sm text-zinc-500 sm:text-base dark:text-zinc-400'>
          <LocalizedText text={"Pick your role to see the free tools that save you the most time, and a simple workflow to use them together."} />
        </p>
      </ListPageHeader>

      <ListSection title='Use cases'>
        <ListGrid>
          {freeToolUseCases.map((u, i) => (
            <ListRow
              key={u.slug}
              href={`/tools/use-cases/${u.slug}`}
              icon={useCaseIcons[u.slug] ?? fallbackToolIcon}
              color={toolIconColor(i)}
              title={u.name}
              description={u.description}
              action='View'
            />
          ))}
        </ListGrid>
      </ListSection>

      <p className='text-muted-foreground mt-12 text-center text-xs'>
        <Link href='/tools' className='text-foreground underline-offset-4 hover:underline'>
          <LocalizedText text={"Browse all 50 free tools"} />
        </Link>
      </p>
    </ListPageShell>
  );
}
