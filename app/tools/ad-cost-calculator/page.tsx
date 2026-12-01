import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("ad-cost-calculator");

export default function AdCostCalculatorToolPage() {
  return <FreeToolPage slug="ad-cost-calculator" />;
}
