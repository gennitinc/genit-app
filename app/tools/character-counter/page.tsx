import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("character-counter");

export default function CharacterCounterToolPage() {
  return <FreeToolPage slug="character-counter" />;
}
