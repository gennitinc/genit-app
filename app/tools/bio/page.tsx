import type { Metadata } from "next";
import { BioViewer } from "./bio-viewer";

export const metadata: Metadata = {
  title: "Link in bio | Made with Genit",
  robots: { index: false, follow: false },
};

export default function BioPage() {
  return <BioViewer />;
}
