import { FreeToolUseCasePage, freeToolUseCaseMetadata } from "@/components/free-tools/use-case-page";

export const metadata = freeToolUseCaseMetadata("students-and-office");

export default function StudentsAndOfficeUseCasePage() {
  return <FreeToolUseCasePage slug="students-and-office" />;
}
