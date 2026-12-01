import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("qr-code-generator");

export default function QrCodeGeneratorToolPage() {
  return <FreeToolPage slug="qr-code-generator" />;
}
