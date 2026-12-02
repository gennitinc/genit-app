import { ogContentType, ogSize, comparisonOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Genit vs Hootsuite free tools: free tools comparison";

export default function Image() {
  return comparisonOgImage("hootsuite-free-tools");
}
