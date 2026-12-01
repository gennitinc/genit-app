import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("merge-pdf");

export default function MergePdfToolPage() {
  return <FreeToolPage slug="merge-pdf" />;
}
