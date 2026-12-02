import { ogContentType, ogSize, toolOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Carousel Splitter: free online tool by Genit";

export default function Image() {
  return toolOgImage("carousel-splitter");
}
