import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("content-calendar");

export default function ContentCalendarToolPage() {
  return <FreeToolPage slug="content-calendar" />;
}
