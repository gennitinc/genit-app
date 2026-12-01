import { FreeToolUseCasePage, freeToolUseCaseMetadata } from "@/components/free-tools/use-case-page";

export const metadata = freeToolUseCaseMetadata("marketing-agencies");

export default function MarketingAgenciesUseCasePage() {
  return <FreeToolUseCasePage slug="marketing-agencies" />;
}
