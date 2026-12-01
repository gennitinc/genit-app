import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("email-signature-generator");

export default function EmailSignatureGeneratorToolPage() {
  return <FreeToolPage slug="email-signature-generator" />;
}
