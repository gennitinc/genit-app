import { ogContentType, ogSize, sectionOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Free tools by use case";

export default function Image() {
  return sectionOgImage("Free tool kits for every kind of work", "Free tools for creators, small businesses, agencies, online stores, YouTubers and more.", "#10b981");
}
