import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("jpg-to-pdf");

export default function JpgToPdfToolPage() {
  return <FreeToolPage slug="jpg-to-pdf" />;
}
