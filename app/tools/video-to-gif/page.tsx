import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("video-to-gif");

export default function VideoToGifToolPage() {
  return <FreeToolPage slug="video-to-gif" />;
}
