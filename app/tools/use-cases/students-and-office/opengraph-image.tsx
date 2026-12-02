import { ogContentType, ogSize, useCaseOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Free tools for students and office work by Genit";

export default function Image() {
  return useCaseOgImage("students-and-office");
}
