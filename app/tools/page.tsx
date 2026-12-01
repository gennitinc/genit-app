import { LocalizedText } from "@/components/localized-text";
import {
  Faq,
  FreeToolsNav,
  JsonLd,
  PageShell,
  SITE,
  Section,
  breadcrumbSchema,
  faqSchema,
} from "@/components/free-tools/page-parts";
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
    <PageShell>
      <JsonLd data={structuredData} />
      <section className='max-w-3xl'>
        <p className='text-sm font-medium text-neutral-500'>
          <LocalizedText text={"Genit Free Tools"} />
        </p>
        <h1 className='mt-3 text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl dark:text-white'>
          <LocalizedText text={"50 free tools for marketers and creators"} />
        </h1>
        <p className='mt-5 text-base leading-8 text-pretty text-neutral-600 sm:text-lg dark:text-neutral-400'>
          <LocalizedText text={"Resize, compress, convert, sign, format, track and plan. Every tool is free, needs no sign-up, adds no watermark and runs in your browser, so your files stay on your device."} />
        </p>
        <ul className='mt-6 flex flex-wrap gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300'>
          {["No sign-up", "No watermark", "No daily limit", "Files stay on your device", "English, Spanish and French"].map((badge) => (
            <li key={badge} className='rounded-full border border-neutral-300 px-3 py-1 dark:border-neutral-700'>
              <LocalizedText text={badge} />
            </li>
          ))}
        </ul>
        <div className='mt-8'>
          <FreeToolsNav current='tools' />
        </div>
      </section>

      <div className='mt-14'>
        <ToolDirectory />
      </div>

      <Section title='Free tools by use case'>
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
          {freeToolUseCases.map((item) => (
            <Link
              key={item.slug}
              href={`/tools/use-cases/${item.slug}`}
              className='rounded-2xl border border-neutral-200 p-5 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-900'
            >
              <p className='font-semibold text-neutral-950 dark:text-white'>
                <LocalizedText text={item.name} />
              </p>
              <p className='mt-1 text-xs text-neutral-500'>
                {item.tools.length} <LocalizedText text={"tools"} />
              </p>
            </Link>
          ))}
        </div>
      </Section>

      <Section title='How Genit compares'>
        <div className='flex flex-wrap gap-2'>
          {freeToolComparisons.map((item) => (
            <Link
              key={item.slug}
              href={`/tools/compare/${item.slug}`}
              className='rounded-full border border-neutral-300 px-4 py-1.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-900'
            >
              Genit vs {item.competitor}
            </Link>
          ))}
        </div>
      </Section>

      <Section title='Questions'>
        <Faq items={hubFaq} />
      </Section>
    </PageShell>
  );
}
