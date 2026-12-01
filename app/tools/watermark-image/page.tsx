import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("watermark-image");

export default function WatermarkImageToolPage() {
  return <FreeToolPage slug="watermark-image" />;
}
