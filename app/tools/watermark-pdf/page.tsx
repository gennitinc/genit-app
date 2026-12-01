import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("watermark-pdf");

export default function WatermarkPdfToolPage() {
  return <FreeToolPage slug="watermark-pdf" />;
}
