import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("image-converter");

export default function ImageConverterToolPage() {
  return <FreeToolPage slug="image-converter" />;
}
