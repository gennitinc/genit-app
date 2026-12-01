import { FreeToolUseCasePage, freeToolUseCaseMetadata } from "@/components/free-tools/use-case-page";

export const metadata = freeToolUseCaseMetadata("freelancers");

export default function FreelancersUseCasePage() {
  return <FreeToolUseCasePage slug="freelancers" />;
}
