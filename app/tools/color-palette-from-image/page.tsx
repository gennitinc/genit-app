import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("color-palette-from-image");

export default function ColorPaletteFromImageToolPage() {
  return <FreeToolPage slug="color-palette-from-image" />;
}
