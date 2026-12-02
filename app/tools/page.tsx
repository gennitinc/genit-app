import { LocalizedText } from "@/components/localized-text";
import { Faq, JsonLd, SITE, breadcrumbSchema, faqSchema } from "@/components/free-tools/page-parts";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { ToolDirectory } from "@/components/free-tools/tool-directory";
import { freeToolComparisons, freeToolUseCases } from "@/lib/free-tools/content";
import { freeTools } from "@/lib/free-tools/tools";
import type { Metadata } from "next";
import Link from "next/link";

const title = "50 Free Marketing Tools: Image, Video, PDF & Social | Genit";
const description =
  "50 free online tools for marketers and creators: resize images, remove backgrounds, compress video, merge PDFs, format captions, build UTM links and more. No sign-up, no watermark.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools" },
  keywords: ["free marketing tools", "free online tools", "free social media tools", "free pdf tools", "free image tools"],
  openGraph: { title, description, url: "/tools", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

const hubFaq = [
  {
    question: "Are Genit's free tools really free?",
    answer: "Yes. All 50 tools are free with no sign-up, no watermark and no daily limit. They don't use AI credits, so they cost nothing to use.",
  },
  {
    question: "Are my files uploaded?",
    answer: "Image, video and PDF tools run entirely in your browser, so your files never leave your device. Only the Open Graph checker, SEO checker and YouTube thumbnail downloader fetch a public web address on our server.",
  },
  {
    question: "Do I need an account?",
    answer: "No. Every tool works without an account. A free Genit account adds AI agents that create, schedule and publish content for you.",
  },
  {
    question: "Which languages are supported?",
    answer: "The tools are available in English, Spanish and French. Change the language from the menu at the bottom of the page.",
  },
];

export default function FreeToolsPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbSchema([
        { name: "Home", path: "" },
        { name: "Free tools", path: "/tools" },
      ]),
      {
        "@type": "CollectionPage",
        "@id": `${SITE}/tools#page`,
        url: `${SITE}/tools`,
        name: title,
        description,
        isPartOf: { "@id": `${SITE}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: freeTools.length,
          itemListElement: freeTools.map((tool, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE}/tools/${tool.slug}`,
            name: tool.name,
          })),
        },
      },
      faqSchema(hubFaq),
    ],
  };

  return (
    <div className='min-h-screen w-full bg-white dark:bg-black'>
      <JsonLd data={structuredData} />
      <LandingNavbar />
      <main className='w-full overflow-x-clip px-2 md:px-4'>
        <section className='relative z-10'>
          <div className='mx-auto max-w-4xl px-4 pt-12 pb-20 sm:px-6 lg:px-8'>
            <div className='mb-10 text-left'>
              <div className='flex flex-wrap items-center gap-3'>
                <h1 className='text-foreground text-3xl font-bold tracking-tight sm:text-4xl'>
                  <LocalizedText text={"Free marketing tools"} />
                </h1>
                <span className='border-border bg-muted/60 text-muted-foreground rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums'>
                  {freeTools.length} <LocalizedText text={"tools"} />
                </span>
              </div>
              <p className='mt-2 text-sm text-zinc-500 sm:text-base dark:text-zinc-400'>
                <LocalizedText text={"Resize, compress, convert, sign, format, track and plan. Free, no sign-up, no watermark, and your files stay on your device."} />
              </p>
            </div>

            <ToolDirectory />

            <section className='mt-16'>
              <div className='mb-4'>
                <h2 className='text-foreground text-lg font-semibold tracking-tight'>
                  <LocalizedText text={"Use cases"} />
                </h2>
                <p className='text-muted-foreground mt-0.5 text-xs'>
                  <LocalizedText text={"Free tool kits for your kind of work"} />
                </p>
              </div>
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
                {freeToolUseCases.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/tools/use-cases/${item.slug}`}
                    className='group border-border bg-background rounded-lg border p-4 transition-all hover:-translate-y-0.5 hover:shadow-sm'
                  >
                    <h3 className='text-foreground text-sm font-semibold'>
                      <LocalizedText text={item.name} />
                    </h3>
                    <p className='text-muted-foreground mt-1 text-xs'>
                      {item.tools.length} <LocalizedText text={"tools"} />
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            <section className='mt-12'>
              <div className='mb-4'>
                <h2 className='text-foreground text-lg font-semibold tracking-tight'>
                  <LocalizedText text={"Comparisons"} />
                </h2>
                <p className='text-muted-foreground mt-0.5 text-xs'>
                  <LocalizedText text={"How Genit compares with popular alternatives"} />
                </p>
              </div>
              <div className='flex flex-wrap gap-2'>
                {freeToolComparisons.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/tools/compare/${item.slug}`}
                    className='rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 sm:text-sm dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900/60 dark:hover:text-zinc-200'
                  >
                    Genit vs {item.competitor}
                  </Link>
                ))}
              </div>
            </section>

            <section className='mt-12'>
              <h2 className='text-foreground mb-2 text-lg font-semibold tracking-tight'>
                <LocalizedText text={"Questions"} />
              </h2>
              <Faq items={hubFaq} />
            </section>

            <div className='mt-12 text-center'>
              <p className='text-muted-foreground mb-4 text-sm'>
                <LocalizedText text={"Need another tool?"} />
              </p>
              <Link
                href='/feedback'
                className='border-border bg-card/60 text-foreground hover:bg-accent inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10'
              >
                <LocalizedText text={"Suggest a tool"} />
              </Link>
              <p className='text-muted-foreground mt-6 text-xs'>
                <Link href='/tools/changelog' className='text-foreground underline-offset-4 hover:underline'>
                  <LocalizedText text={"What's new in free tools"} />
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
}
