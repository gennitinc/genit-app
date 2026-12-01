import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("background-remover");

export default function BackgroundRemoverToolPage() {
  return <FreeToolPage slug="background-remover" />;
}
