import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("text-to-speech");

export default function TextToSpeechToolPage() {
  return <FreeToolPage slug="text-to-speech" />;
}
