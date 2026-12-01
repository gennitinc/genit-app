import { LocalizedText } from "@/components/localized-text";
import {
  Crumbs,
  Faq,
  JsonLd,
  PageShell,
  SITE,
  Section,
  ToolGrid,
  breadcrumbSchema,
  faqSchema,
} from "@/components/free-tools/page-parts";
import { ToolRunner } from "@/components/free-tools/tool-runner";
import { hostHref } from "@/lib/domains";
import { freeToolChangelog, freeToolComparisons, freeToolUseCases } from "@/lib/free-tools/content";
import { freeToolCategories, freeTools, getFreeTool } from "@/lib/free-tools/tools";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export function freeToolMetadata(slug: string): Metadata {
  const tool = getFreeTool(slug);
  if (!tool) return {};
  const title = `${tool.title} | Free, No Sign-up | Genit`;
  return {
    title,
    description: tool.description,
    keywords: tool.keywords,
    alternates: { canonical: `/tools/${slug}` },
    openGraph: { title: tool.title, description: tool.description, url: `/tools/${slug}`, type: "website" },
    twitter: { card: "summary_large_image", title: tool.title, description: tool.description },
  };
}

const privacyFaq = (runsOn: "browser" | "server") =>
  runsOn === "browser"
    ? { question: "Are my files uploaded?", answer: "No. This tool runs entirely in your browser, so your files and text never leave your device." }
    : { question: "What does this tool send to your server?", answer: "Only the public web address you enter. Our server fetches that public page once to read it, and nothing else is stored." };

const genericFaq = { question: "Is this tool free?", answer: "Yes. It is free with no sign-up, no watermark and no usage limit, and it doesn't use AI credits." };

export function FreeToolPage({ slug }: { slug: string }) {
  const tool = getFreeTool(slug);
  if (!tool) notFound();

  const category = freeToolCategories.find((c) => c.slug === tool.category)!;
  const related = tool.related.map(getFreeTool).filter((t) => t !== undefined);
  const useCases = freeToolUseCases.filter((u) => u.tools.includes(slug));
  const comparisons = freeToolComparisons.filter((c) => c.tools.includes(slug));
  const faq = [genericFaq, privacyFaq(tool.runsOn), ...tool.faq];
  const updated = freeToolChangelog[0]?.date;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbSchema([
        { name: "Home", path: "" },
        { name: "Free tools", path: "/tools" },
        { name: tool.name, path: `/tools/${slug}` },
      ]),
      {
        "@type": "WebPage",
        "@id": `${SITE}/tools/${slug}#page`,
        url: `${SITE}/tools/${slug}`,
        name: tool.title,
        description: tool.description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE}/tools#page` },
        mainEntity: { "@id": `${SITE}/tools/${slug}#app` },
        dateModified: updated,
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE}/tools/${slug}#app`,
        name: tool.name,
        url: `${SITE}/tools/${slug}`,
        description: tool.description,
        abstract: tool.answer,
        applicationCategory: tool.category === "pdf" ? "BusinessApplication" : tool.category === "video" || tool.category === "image" || tool.category === "design" ? "MultimediaApplication" : "UtilitiesApplication",
        operatingSystem: "Any (web browser)",
        browserRequirements: "Requires a modern web browser with JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: tool.features,
        inLanguage: ["en", "es", "fr"],
        dateModified: updated,
        publisher: { "@id": `${SITE}/#organization` },
      },
      {
        "@type": "HowTo",
        name: `How to use the ${tool.name}`,
        totalTime: "PT1M",
        estimatedCost: { "@type": "MonetaryAmount", currency: "USD", value: "0" },
        step: tool.steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, name: text, text })),
      },
      faqSchema(faq),
    ],
  };

  return (
    <PageShell>
      <JsonLd data={structuredData} />
      <Crumbs items={[{ name: "Free tools", href: "/tools" }, { name: category.name, href: `/tools#${category.slug}` }, { name: tool.name }]} />

      <section className='mt-8 max-w-3xl'>
        <h1 className='text-3xl font-bold tracking-tight text-neutral-950 sm:text-5xl dark:text-white'>
          <LocalizedText text={tool.title} />
        </h1>
        <p className='mt-5 text-base leading-8 text-pretty text-neutral-600 sm:text-lg dark:text-neutral-400'>
          <LocalizedText text={tool.description} />
        </p>
        <ul className='mt-5 flex flex-wrap gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300'>
          {["Free", "No sign-up", "No watermark", tool.runsOn === "browser" ? "Runs in your browser" : "Public URLs only"].map((badge) => (
            <li key={badge} className='rounded-full border border-neutral-300 px-3 py-1 dark:border-neutral-700'>
              <LocalizedText text={badge} />
            </li>
          ))}
        </ul>
      </section>

      <section className='mt-10' aria-label='Tool'>
        <ToolRunner slug={slug} />
      </section>

      <section aria-labelledby='quick-answer' className='mt-10 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 dark:border-neutral-800 dark:bg-neutral-950'>
        <h2 id='quick-answer' className='text-sm font-semibold tracking-wide text-neutral-500 uppercase'>
          <LocalizedText text={"In short"} />
        </h2>
        <p className='mt-2 text-base leading-7 text-pretty text-neutral-800 dark:text-neutral-200'>
          <LocalizedText text={tool.answer} />
        </p>
      </section>

      <section className='mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-neutral-950 p-6 text-white sm:flex-row sm:items-center sm:p-8 dark:bg-white dark:text-neutral-950'>
        <div>
          <p className='text-lg font-semibold'>
            <LocalizedText text={"Want this done for you, every week?"} />
          </p>
          <p className='mt-1 text-sm opacity-70'>
            <LocalizedText text={"Genit's AI marketing agents create, schedule and publish your content across every channel."} />
          </p>
        </div>
        <Link
          href={hostHref(tool.cta.href)}
          className='shrink-0 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90 dark:bg-neutral-950 dark:text-white'
        >
          <LocalizedText text={tool.cta.label} />
        </Link>
      </section>

      <Section title='How to use it'>
        <ol className='grid grid-cols-1 gap-8 md:grid-cols-3'>
          {tool.steps.map((step, index) => (
            <li key={step}>
              <span className='flex size-7 items-center justify-center rounded-full border border-neutral-300 text-xs font-semibold text-neutral-700 dark:border-neutral-700 dark:text-neutral-300'>
                {index + 1}
              </span>
              <p className='mt-4 text-sm leading-7 text-pretty text-neutral-700 dark:text-neutral-300'>
                <LocalizedText text={step} />
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title='Features'>
        <ul className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
          {tool.features.map((feature) => (
            <li key={feature} className='flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-300'>
              <span className='mt-0.5 text-emerald-600'>✓</span>
              <LocalizedText text={feature} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title='Questions'>
        <Faq items={faq} />
      </Section>

      {(useCases.length > 0 || comparisons.length > 0) && (
        <Section title='Who uses it'>
          <div className='flex flex-wrap gap-2'>
            {useCases.map((u) => (
              <Link key={u.slug} href={`/tools/use-cases/${u.slug}`} className='rounded-full border border-neutral-300 px-4 py-1.5 text-sm text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-900'>
                <LocalizedText text={u.name} />
              </Link>
            ))}
            {comparisons.map((c) => (
              <Link key={c.slug} href={`/tools/compare/${c.slug}`} className='rounded-full border border-neutral-300 px-4 py-1.5 text-sm text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-900'>
                Genit vs {c.competitor}
              </Link>
            ))}
          </div>
        </Section>
      )}

      <Section title='Related free tools'>
        <ToolGrid tools={related} />
        <p className='mt-6 text-sm'>
          <Link href='/tools' className='font-medium text-neutral-900 underline-offset-4 hover:underline dark:text-white'>
            <LocalizedText text={"See all 50 free tools →"} />
          </Link>
        </p>
      </Section>

      {updated && (
        <p className='mt-12 text-xs text-neutral-500'>
          <LocalizedText text={"Last updated"} />: <time dateTime={updated}>{updated}</time>
        </p>
      )}
    </PageShell>
  );
}
