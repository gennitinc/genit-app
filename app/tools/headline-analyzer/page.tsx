import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("headline-analyzer");

export default function HeadlineAnalyzerToolPage() {
  return <FreeToolPage slug="headline-analyzer" />;
}
