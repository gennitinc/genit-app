import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("youtube-thumbnail-downloader");

export default function YoutubeThumbnailDownloaderToolPage() {
  return <FreeToolPage slug="youtube-thumbnail-downloader" />;
}
