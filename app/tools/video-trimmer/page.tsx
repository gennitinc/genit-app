import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("video-trimmer");

export default function VideoTrimmerToolPage() {
  return <FreeToolPage slug="video-trimmer" />;
}
