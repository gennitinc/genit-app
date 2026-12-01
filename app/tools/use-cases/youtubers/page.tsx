import { FreeToolUseCasePage, freeToolUseCaseMetadata } from "@/components/free-tools/use-case-page";

export const metadata = freeToolUseCaseMetadata("youtubers");

export default function YoutubersUseCasePage() {
  return <FreeToolUseCasePage slug="youtubers" />;
}
