import { ogContentType, ogSize, sectionOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Genit free tools changelog";

export default function Image() {
  return sectionOgImage("Free tools changelog", "Every new tool, improvement and fix.", "#8b5cf6");
}
