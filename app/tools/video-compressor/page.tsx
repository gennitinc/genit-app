import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("video-compressor");

export default function VideoCompressorToolPage() {
  return <FreeToolPage slug="video-compressor" />;
}
