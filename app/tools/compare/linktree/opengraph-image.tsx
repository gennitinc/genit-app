import { ogContentType, ogSize, comparisonOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Genit vs Linktree: free tools comparison";

export default function Image() {
  return comparisonOgImage("linktree");
}
