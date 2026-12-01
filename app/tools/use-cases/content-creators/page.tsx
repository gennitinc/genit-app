import { FreeToolUseCasePage, freeToolUseCaseMetadata } from "@/components/free-tools/use-case-page";

export const metadata = freeToolUseCaseMetadata("content-creators");

export default function ContentCreatorsUseCasePage() {
  return <FreeToolUseCasePage slug="content-creators" />;
}
