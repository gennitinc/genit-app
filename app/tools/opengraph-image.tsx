import { ogContentType, ogSize, sectionOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "50 free marketing tools by Genit";

export default function Image() {
  return sectionOgImage("50 free marketing tools", "Image, video, PDF, text, link and planning tools. Free, no sign-up, and your files stay on your device.");
}
