import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("meme-generator");

export default function MemeGeneratorToolPage() {
  return <FreeToolPage slug="meme-generator" />;
}
