import { ogContentType, ogSize, useCaseOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Free tools for content creators by Genit";

export default function Image() {
  return useCaseOgImage("content-creators");
}
