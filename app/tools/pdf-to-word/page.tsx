import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("pdf-to-word");

export default function PdfToWordToolPage() {
  return <FreeToolPage slug="pdf-to-word" />;
}
