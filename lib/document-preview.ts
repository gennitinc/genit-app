// Chromium can display PDFs directly. Office artifacts already include a
// browser-readable copy. Keep the original URL for downloads.
export const getDocumentPreviewUrl = ({
  format,
  fileUrl,
  fallbackUrl,
}: {
  format?: string;
  fileUrl: string;
  fallbackUrl: string;
}) =>
  format?.toLowerCase() === "pdf" && fileUrl ? fileUrl : fallbackUrl || fileUrl;
