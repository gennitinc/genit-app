"use client";

import {
  WebPreview,
  WebPreviewBody,
  WebPreviewNavigation,
  WebPreviewUrl,
} from "../ai-elements/web-preview";
import AutomationWorkflow from "../automation";
import GenittWorkflow from "../workflow";
import { AgentThinkingOverlay } from "./agent-thinking-overlay";
import { BrowserFilePreview } from "./browser-file-preview";
import { GraphicsCanvas } from "./graphics-canvas";
import { LiveBrowserPreview, isLiveBrowserUrl } from "./live-browser-preview";
import { LocalizedText } from "@/components/localized-text";
import { Button } from "@/components/ui/button";
import { useProjectDesign } from "@/context/DesignProject";
import type { CanvasPreviewType } from "@/lib/chat-preview";
import { cn } from "@/lib/utils";
import Loading from "@/utils/Loading";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowShrink01Icon, ArrowExpand01Icon, Layout01Icon, ViewIcon, LinkSquare02Icon, Download01Icon, GlobeIcon } from "@hugeicons/core-free-icons";
import React from "react";
import { useLanguage } from "@/context/LanguageContext";

export const PreviewPanel = ({
  previewType,
  thinking,
  isThinking,
  isFullscreen,
  onToggleFullscreen,
}: {
  previewType: CanvasPreviewType | "website" | null;
  thinking?: string;
  isThinking?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}) => {
  const { artifactPreview } = useProjectDesign();

  return (
    <>
      <PreviewPanelContent
        previewType={previewType}
        thinking={thinking}
        isThinking={isThinking}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      />
      {onToggleFullscreen &&
        !artifactPreview &&
        previewType !== "automation" &&
        previewType !== "graphics" && (
          <button
            onClick={onToggleFullscreen}
            className='border-border/50 bg-background/80 text-foreground hover:bg-accent absolute top-4 right-4 z-50 flex h-8 w-8 items-center justify-center rounded-md border shadow-sm backdrop-blur'
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? (
              <HugeiconsIcon icon={ArrowShrink01Icon} className='h-4 w-4' />
            ) : (
              <HugeiconsIcon icon={ArrowExpand01Icon} className='h-4 w-4' />
            )}
          </button>
        )}
    </>
  );
};

const PreviewPanelContent = ({
  previewType,
  thinking,
  isThinking,
  isFullscreen,
  onToggleFullscreen,
}: {
  previewType: CanvasPreviewType | "website" | null;
  thinking?: string;
  isThinking?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}) => {
  const { t } = useLanguage();
  const { artifactPreview, project, isLoadingProject, aiStatus } =
    useProjectDesign();
  const [artifactReloadKey, setArtifactReloadKey] = React.useState(0);
  const artifactPreviewRef = React.useRef<HTMLDivElement>(null);

  if (isLoadingProject) {
    return (
      <div className='bg-muted/90 flex h-full w-full items-center justify-center rounded-3xl border border-zinc-200 shadow-2xl dark:border-zinc-800/50'>
        <Loading size={20} />
      </div>
    );
  }

  if (!project) {
    return (
      <div className='bg-muted/90 flex h-full flex-col items-center justify-center gap-4 opacity-50'>
        <HugeiconsIcon icon={Layout01Icon} className='text-muted-foreground h-12 w-12' />
        <p className='text-muted-foreground text-sm font-medium'>
          <LocalizedText text={"Select a project to see preview"} />
        </p>
      </div>
    );
  }

  if (
    artifactPreview?.type === "website" &&
    isLiveBrowserUrl(artifactPreview.url)
  ) {
    return (
      <div ref={artifactPreviewRef} className='h-full w-full'>
        <LiveBrowserPreview
          projectId={String(project._id)}
          key={artifactPreview.url}
          url={artifactPreview.url}
          displayUrl={artifactPreview.displayUrl}
        />
      </div>
    );
  }

  if (artifactPreview) {
    return (
      <div ref={artifactPreviewRef} className='h-full w-full'>
        <WebPreview
          key={artifactPreview.url}
          defaultUrl={artifactPreview.url}
          className='bg-muted/90 min-h-0 overflow-hidden rounded-3xl border border-zinc-200 shadow-2xl dark:border-zinc-800/50'
        >
          <WebPreviewNavigation className='bg-background/95 grid h-12 shrink-0 grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] items-center gap-3 px-4 py-1 backdrop-blur-sm'>
            <div className='flex min-w-0 items-center gap-2'>
              <div className='hidden items-center space-x-1.5 px-2 xl:flex'>
                <span className='h-2 w-2 rounded-full bg-red-400' />
                <span className='h-2 w-2 rounded-full bg-yellow-400' />
                <span className='h-2 w-2 rounded-full bg-green-400' />
              </div>
              <span className='truncate text-sm font-semibold'>
                <LocalizedText
                  text={
                    artifactPreview.type === "website"
                      ? "Live browser"
                      : "Document"
                  }
                />
              </span>
            </div>

            <WebPreviewUrl
              value={artifactPreview.type === "document" ? artifactPreview.fileName || artifactPreview.title : artifactPreview.displayUrl || artifactPreview.url}
              readOnly
              aria-label={
                artifactPreview.type === "website"
                  ? "Live browser URL"
                  : "Document name"
              }
              className='bg-muted/900 h-7 w-full min-w-0 rounded-md border-0 px-3 text-center text-xs shadow-none'
            />

            <div className='bg-background/80 border-border ml-auto flex items-center gap-1 rounded-md border p-1 shadow-sm backdrop-blur-sm'>
              <Button
                variant='ghost'
                size='sm'
                className='text-muted-foreground hover:text-foreground h-7 gap-1.5 rounded-md px-2 text-xs'
                onClick={() => setArtifactReloadKey((value) => value + 1)}
              >
                <HugeiconsIcon icon={ViewIcon} className='h-3.5 w-3.5' />
                <LocalizedText text={"Preview"} />
              </Button>
              {onToggleFullscreen && (
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={onToggleFullscreen}
                  className={cn(
                    "text-muted-foreground hover:text-foreground h-7 w-7 rounded-md p-0",
                    isFullscreen && "bg-muted text-foreground"
                  )}
                  title={isFullscreen ? "Exit fullscreen" : "Enlarge"}
                >
                  {isFullscreen ? (
                    <HugeiconsIcon icon={ArrowShrink01Icon} className='h-3.5 w-3.5' />
                  ) : (
                    <HugeiconsIcon icon={ArrowExpand01Icon} className='h-3.5 w-3.5' />
                  )}
                </Button>
              )}
              <Button
                asChild
                variant='ghost'
                size='sm'
                className='h-7 w-7 rounded-md p-0'
              >
                <a
                  href={
                    artifactPreview.openUrl ||
                    artifactPreview.displayUrl ||
                    artifactPreview.url
                  }
                  target='_blank'
                  rel='noreferrer'
                  title={t("Open")}
                >
                  <HugeiconsIcon icon={LinkSquare02Icon} className='h-3.5 w-3.5' />
                </a>
              </Button>
              {artifactPreview.downloadUrl && (
                <Button
                  asChild
                  variant='ghost'
                  size='sm'
                  className='h-7 w-7 rounded-md p-0'
                >
                  <a
                    href={artifactPreview.downloadUrl}
                    download={artifactPreview.fileName}
                    title={t("Download")}
                  >
                    <HugeiconsIcon icon={Download01Icon} className='h-3.5 w-3.5' />
                  </a>
                </Button>
              )}
            </div>
          </WebPreviewNavigation>
          {artifactPreview.type === "document" ? (
            <BrowserFilePreview
              key={JSON.stringify([project._id, artifactPreview.url, artifactReloadKey])}
              projectId={String(project._id)}
              url={artifactPreview.url}
            />
          ) : (
            <WebPreviewBody
              key={artifactReloadKey}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation allow-downloads allow-modals allow-pointer-lock"
              allow="clipboard-read; clipboard-write; fullscreen"
              className="h-full"
            />
          )}
        </WebPreview>
      </div>
    );
  }

  if (previewType === "automation") {
    return (
      <div className='bg-muted/90 flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-200 p-0 shadow-2xl dark:border-zinc-800/50'>
        <div className='relative min-h-0 flex-1'>
          <AutomationWorkflow
            slug={project._id}
            embedMode={true}
            isFullscreen={isFullscreen}
            onToggleFullscreen={onToggleFullscreen}
          />
        </div>
      </div>
    );
  }

  if (previewType === "workflow") {
    return (
      <div className='bg-muted/90 flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-200 p-0 shadow-2xl dark:border-zinc-800/50'>
        <div className='relative min-h-0 flex-1'>
          <GenittWorkflow slug={project._id} embedMode={true} />
        </div>
      </div>
    );
  }

  if (previewType === "website") {
    // We expect website data to be in messages or a specific field
    // For now, let's just show the default WebPreview
    return (
      <div className='bg-muted/90 flex h-full flex-col rounded-3xl border border-zinc-200 p-4 py-2 shadow-2xl dark:border-zinc-800/50'>
        <div className='mb-4 flex items-center gap-2 px-2 py-1'>
          <HugeiconsIcon icon={GlobeIcon} className='text-primary h-4 w-4' />
          <span className='text-sm font-semibold'>
            <LocalizedText text={"Website Preview"} />
          </span>
        </div>
        <WebPreview className='bg-muted/90 flex-1 overflow-hidden rounded-xl border-none shadow-2xl'>
          <WebPreviewNavigation />
          <WebPreviewBody />
        </WebPreview>
      </div>
    );
  }

  if (previewType === "graphics") {
    return (
      <div className='bg-muted/90 flex h-full w-full flex-col overflow-hidden rounded-3xl border border-zinc-200 shadow-2xl dark:border-zinc-800/50'>
        <div className='relative h-full min-h-0 w-full flex-1'>
          <GraphicsCanvas
            isFullscreen={isFullscreen}
            onToggleFullscreen={onToggleFullscreen}
          />
        </div>
      </div>
    );
  }

  return (
    <AgentThinkingOverlay
      status={aiStatus}
      thinking={thinking}
      active={isThinking}
    />
  );
};
