import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("split-pdf");

export default function SplitPdfToolPage() {
  return <FreeToolPage slug="split-pdf" />;
}
