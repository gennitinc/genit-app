import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("sign-pdf");

export default function SignPdfToolPage() {
  return <FreeToolPage slug="sign-pdf" />;
}
