import { DocsClient } from "@/components/docs/DocsClient";
import { getDocs } from "@/lib/docs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const doc = (await getDocs()).find((doc) => doc.slug === slug);
  if (!doc) notFound();
  return {
    title: `${doc.title} | Genit Docs`,
    description: doc.excerpt,
    alternates: { canonical: `/docs/${slug}` },
  };
}

export default async function DocSlugPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const docs = await getDocs();
  if (!docs.some((doc) => doc.slug === slug)) notFound();
  return <DocsClient initialSlug={slug} initialDocs={docs} />;
}
