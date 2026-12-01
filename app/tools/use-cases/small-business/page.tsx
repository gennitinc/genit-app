import { FreeToolUseCasePage, freeToolUseCaseMetadata } from "@/components/free-tools/use-case-page";

export const metadata = freeToolUseCaseMetadata("small-business");

export default function SmallBusinessUseCasePage() {
  return <FreeToolUseCasePage slug="small-business" />;
}
