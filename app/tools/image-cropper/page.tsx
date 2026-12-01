import { FreeToolPage, freeToolMetadata } from "@/components/free-tools/tool-page";

export const metadata = freeToolMetadata("image-cropper");

export default function ImageCropperToolPage() {
  return <FreeToolPage slug="image-cropper" />;
}
