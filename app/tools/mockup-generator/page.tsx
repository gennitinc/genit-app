import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("mockup-generator");

export default function MockupGeneratorToolPage() {
  return <FreeToolPage slug="mockup-generator" />;
}
