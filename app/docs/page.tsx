import { DocsClient } from "@/components/docs/DocsClient";
import { getDocs } from "@/lib/docs";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documentation | Genit",
  description:
    "Guides, reference material, and knowledge base articles for Genit.",
  alternates: { canonical: "/docs" },
};

export const dynamic = "force-dynamic";

export default async function DocsPage() {
  return <DocsClient initialDocs={await getDocs()} />;
}
