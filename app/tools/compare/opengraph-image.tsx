import { ogContentType, ogSize, sectionOgImage } from "@/components/free-tools/og-image";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Genit free tools comparisons";

export default function Image() {
  return sectionOgImage("How Genit's free tools compare", "Honest comparisons with iLovePDF, Smallpdf, Canva, remove.bg, Linktree and more.", "#f59e0b");
}
