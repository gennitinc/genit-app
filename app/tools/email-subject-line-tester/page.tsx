import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("email-subject-line-tester");

export default function EmailSubjectLineTesterToolPage() {
  return <FreeToolPage slug="email-subject-line-tester" />;
}
