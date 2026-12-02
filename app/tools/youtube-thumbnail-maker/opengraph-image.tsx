import { ogContentType, ogSize, toolOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "YouTube Thumbnail Maker: free online tool by Genit";

export default function Image() {
  return toolOgImage("youtube-thumbnail-maker");
}
