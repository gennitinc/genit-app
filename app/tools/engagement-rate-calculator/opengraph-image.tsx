import { ogContentType, ogSize, toolOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Engagement Rate Calculator: free online tool by Genit";

export default function Image() {
  return toolOgImage("engagement-rate-calculator");
}
