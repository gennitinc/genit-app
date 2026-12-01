import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("video-resizer");

export default function VideoResizerToolPage() {
  return <FreeToolPage slug="video-resizer" />;
}
