import { ogContentType, ogSize, toolOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Fancy Font Generator: free online tool by Genit";

export default function Image() {
  return toolOgImage("fancy-font-generator");
}
