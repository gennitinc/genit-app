import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("pdf-to-jpg");

export default function PdfToJpgToolPage() {
  return <FreeToolPage slug="pdf-to-jpg" />;
}
