import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("roas-calculator");

export default function RoasCalculatorToolPage() {
  return <FreeToolPage slug="roas-calculator" />;
}
