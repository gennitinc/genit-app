import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("compress-pdf");

export default function CompressPdfToolPage() {
  return <FreeToolPage slug="compress-pdf" />;
}
