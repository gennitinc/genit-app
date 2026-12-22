"use client";

import { WebPreviewBody } from "@/components/ai-elements/web-preview";
import { LocalizedText } from "@/components/localized-text";
import Loading from "@/utils/Loading";
import { apiResponse, serverUrlSocket } from "@/utils/apiResponse";
import { useEffect, useState } from "react";

export function BrowserFilePreview({
  projectId,
  url,
}: {
  projectId: string;
  url: string;
}) {
  const [src, setSrc] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    // Chat history can mount several result cards together. Only open the
    // file that remains selected after the panel settles.
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await apiResponse.post<{ liveViewUrl: string }>(
          "/agents/browser/preview",
          { projectId, url },
          { signal: controller.signal, timeout: 60000 }
        );
        const view = new URL(data.liveViewUrl, serverUrlSocket);
        view.searchParams.set("chrome", "0");
        view.searchParams.set("host", window.location.origin);
        if (!controller.signal.aborted) setSrc(view.href);
      } catch (err: any) {
        if (!controller.signal.aborted)
          setError(
            err.response?.data?.message ||
              "Could not start the browser preview."
          );
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [projectId, url]);

  if (src)
    return (
      <WebPreviewBody
        src={src}
        allow='clipboard-read; clipboard-write; fullscreen'
      />
    );
  return (
    <div
      role='status'
      className='flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-sm'
    >
      {!error && <Loading size={20} />}
      <LocalizedText text={error || "Opening file in browser…"} />
      {error && (
        <LocalizedText text='Use Preview to retry or download the original file.' />
      )}
    </div>
  );
}
