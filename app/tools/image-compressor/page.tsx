import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("image-compressor");

export default function ImageCompressorToolPage() {
  return <FreeToolPage slug="image-compressor" />;
}
