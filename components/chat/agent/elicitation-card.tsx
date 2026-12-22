"use client";

import { PluginLogo } from "../plugin-logo";
import { AgentButton, AgentCard, AgentInput } from "./agent-card";
import { Response } from "@/components/ai-elements/response";
import { LocalizedText } from "@/components/localized-text";
import { BorderBeam } from "@/components/ui/border-beam";
import { AGENT_FILE_ACCEPT, isSupportedAgentFile, type AgentAttachedFile, type AgentElicitation } from "@/lib/agents-api";
import { formatElicitationQuestion } from "@/lib/format-elicitation-question.mjs";
import { LoadingFileLoader } from "@/utils/Loading";
import { apiResponseFileUpload } from "@/utils/apiResponseFileUpload";
import { HugeiconsIcon } from "@hugeicons/react";
import { MessageQuestionIcon, CheckmarkCircle02Icon, PlusSignIcon, Attachment01Icon, Cancel01Icon, SentIcon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { translateUI } from "@/lib/i18n";

export function ElicitationCard({
  elicitation,
  onSubmit,
  disabled,
}: {
  elicitation: AgentElicitation;
  onSubmit: (
    value: string,
    metadata?: { isOther: boolean; attachedFiles?: AgentAttachedFile[] }
  ) => Promise<void> | void;
  disabled?: boolean;
}) {
  const { t } = useLanguage();
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pickedValue, setPickedValue] = useState<string | null>(null);
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [showOther, setShowOther] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const submit = async (v: string, isOther = false) => {
    if (!v.trim() && files.length === 0) return;
    setSubmitting(true);
    setPickedValue(v);
    try {
      let attachedFiles: AgentAttachedFile[] | undefined;
      if (files.length > 0) {
        const body = new FormData();
        files.forEach((file) => body.append("files", file));
        const { data } = await apiResponseFileUpload.post(
          "/agents/upload",
          body
        );
        attachedFiles = data.files;
      }
      await onSubmit(v.trim() || "See attached files.", {
        isOther,
        attachedFiles,
      });
    } catch {
      toast.error(translateUI("Could not send your answer and attachments"));
    } finally {
      setSubmitting(false);
    }
  };

  const addFiles = (selected: File[]) => {
    const accepted = selected.filter((file) => isSupportedAgentFile(file) && file.size <= 10 * 1024 * 1024);
    if (accepted.length !== selected.length) {
      toast.error(translateUI("Attach images, videos, PDFs or Office files up to 10 MB each."));
    }
    setFiles((current) => {
      if (current.length + accepted.length > 4) {
        toast.error(translateUI("You can attach up to 4 files"));
      }
      return [...current, ...accepted].slice(0, 4);
    });
  };

  const hasOptions = !!elicitation.options && elicitation.options.length > 0;
  const isVisualSizePicker = ["image_size", "video_size"].includes(
    elicitation.presentation || ""
  );
  const isDurationPicker = elicitation.presentation === "video_duration";
  const isVisualPicker = isVisualSizePicker || isDurationPicker;
  const isPluginPicker = elicitation.presentation === "plugin_choice";
  const isMultiple = elicitation.multiple === true;

  const toggle = (option: string) =>
    setSelectedValues((current) =>
      current.includes(option)
        ? current.filter((value) => value !== option)
        : [...current, option]
    );

  const imageSizes: Record<
    string,
    { orientation: string; dimensions: string }
  > = {
    "1:1": { orientation: "Square", dimensions: "1024 × 1024" },
    "4:5": { orientation: "Portrait", dimensions: "1024 × 1280" },
    "2:3": { orientation: "Tall portrait", dimensions: "1024 × 1536" },
    "9:16": { orientation: "Story", dimensions: "1080 × 1920" },
    "3:2": { orientation: "Landscape", dimensions: "1536 × 1024" },
    "16:9": { orientation: "Wide", dimensions: "1920 × 1080" },
    "4:3": { orientation: "Standard", dimensions: "1440 × 1080" },
  };
  const videoSizes: typeof imageSizes = {
    "1:1": { orientation: "Square", dimensions: "1080 × 1080" },
    "9:16": { orientation: "Vertical", dimensions: "1080 × 1920" },
    "16:9": { orientation: "Landscape", dimensions: "1920 × 1080" },
    "4:3": { orientation: "Standard", dimensions: "1440 × 1080" },
  };
  const visualSizes =
    elicitation.presentation === "video_size" ? videoSizes : imageSizes;
  const question = formatElicitationQuestion(elicitation.question);

  return (
    <AgentCard
      icon={<HugeiconsIcon icon={MessageQuestionIcon} className='h-3.5 w-3.5' />}
      title={t("Needs your input")}
      tone='neutral'
      className='relative'
    >
      <BorderBeam
        duration={6}
        size={90}
        className='from-transparent via-red-500 to-transparent'
      />
      <BorderBeam
        duration={6}
        delay={10}
        size={90}
        borderWidth={2}
        className='from-transparent via-blue-500 to-transparent'
      />

      <Response
        mode='static'
        className='text-foreground text-sm leading-relaxed [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5'
      >
        {question}
      </Response>

      {hasOptions && (
        <div
          className={
            isVisualPicker
              ? "mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3"
              : isPluginPicker
                ? "mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
                : "mt-3 flex flex-wrap gap-1.5"
          }
          role={isMultiple ? "group" : "radiogroup"}
          aria-label={t("Answer choices")}
        >
          {elicitation.options!.map((opt) => {
            const isPicked = isMultiple
              ? selectedValues.includes(opt.value)
              : pickedValue === opt.value;
            const imageSize = visualSizes[opt.value];
            return (
              <button
                key={opt.value}
                type='button'
                role={isMultiple ? "checkbox" : "radio"}
                aria-checked={isPicked}
                disabled={disabled || submitting}
                onClick={() =>
                  isMultiple ? toggle(opt.value) : submit(opt.value)
                }
                title={opt.description}
                className={
                  isVisualPicker
                    ? isPicked
                      ? "bg-foreground text-background flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-medium transition-colors disabled:opacity-60"
                      : "border-border/70 bg-background text-foreground hover:bg-accent flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border px-3 py-3 text-xs font-medium transition-colors disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                    : isPluginPicker
                      ? isPicked
                        ? "border-foreground bg-accent text-foreground flex min-h-16 items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-[background-color,border-color,transform] active:scale-[0.98] disabled:opacity-60"
                        : "border-border/70 bg-background text-foreground hover:bg-accent flex min-h-16 items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-[background-color,border-color,transform] active:scale-[0.98] disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                      : isPicked
                        ? "bg-foreground text-background inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-60"
                        : "border-border/70 bg-background text-foreground hover:bg-accent inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                }
              >
                {isPluginPicker ? (
                  <>
                    <PluginLogo icon={opt.icon} label={opt.label} />
                    <span className='min-w-0 flex-1'>
                      <span className='flex items-center gap-1.5 text-sm font-semibold'>
                        <span><LocalizedText text={opt.label} /></span>
                        {opt.connected && (
                          <span className='shrink-0 text-[10px] font-medium text-emerald-500'>
                            <LocalizedText text={"Connected"} />
                          </span>
                        )}
                      </span>
                      {opt.description && (
                        <span className='text-muted-foreground mt-0.5 block truncate text-[11px] font-normal'>
                          <LocalizedText text={opt.description} />
                        </span>
                      )}
                    </span>
                    {isPicked && submitting ? (
                      <LoadingFileLoader size={12} />
                    ) : opt.connected ? (
                      <HugeiconsIcon icon={CheckmarkCircle02Icon} className='size-3.5 shrink-0 text-emerald-500' />
                    ) : null}
                  </>
                ) : isDurationPicker ? (
                  <>
                    <span className='text-2xl font-semibold tabular-nums'>
                      {opt.value}s
                    </span>
                    <span><LocalizedText text={opt.label} /></span>
                    {opt.description && (
                      <span className='text-center text-[10px] font-normal opacity-65'>
                        <LocalizedText text={opt.description} />
                      </span>
                    )}
                  </>
                ) : isVisualSizePicker && imageSize ? (
                  <>
                    <span
                      className='block max-h-9 max-w-12 rounded-[2px] border border-current/60'
                      style={{
                        aspectRatio: opt.value.replace(":", "/"),
                        height:
                          Number(opt.value.split(":")[0]) <=
                          Number(opt.value.split(":")[1])
                            ? "36px"
                            : "auto",
                        width:
                          Number(opt.value.split(":")[0]) >
                          Number(opt.value.split(":")[1])
                            ? "48px"
                            : "auto",
                      }}
                    />
                    <span>{imageSize.orientation}</span>
                    <span className='opacity-65'>
                      {opt.value} · {imageSize.dimensions}
                    </span>
                  </>
                ) : (
                  opt.label
                )}
              </button>
            );
          })}
          {elicitation.allowOther && (
            <button
              type='button'
              disabled={disabled || submitting}
              onClick={() => setShowOther(true)}
              className={
                isPluginPicker
                  ? "border-border/70 bg-background text-foreground hover:bg-accent flex min-h-16 items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-[background-color,border-color,transform] active:scale-[0.98] disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                  : "border-border/70 bg-background text-foreground hover:bg-accent inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
              }
            >
              {isPluginPicker && (
                <span className='border-border/70 bg-background flex size-10 shrink-0 items-center justify-center rounded-lg border'>
                  <HugeiconsIcon icon={PlusSignIcon} className='text-muted-foreground size-5' />
                </span>
              )}
              <span>
                <span className='block text-xs font-semibold'><LocalizedText text={"Other"} /></span>
                {isPluginPicker && (
                  <span className='text-muted-foreground mt-0.5 block text-[11px] font-normal'>
                    <LocalizedText text={"Enter another plugin or describe what you need"} />
                  </span>
                )}
              </span>
            </button>
          )}
        </div>
      )}

      {hasOptions && isMultiple && (
        <AgentButton
          type='button'
          variant='primary'
          disabled={disabled || submitting || selectedValues.length === 0}
          className='mt-3 h-8'
          onClick={() => submit(JSON.stringify(selectedValues))}
        >
          {submitting ? <LoadingFileLoader size={12} /> : null}
          <LocalizedText text={"Continue"} /> ({selectedValues.length})
        </AgentButton>
      )}

      {(!hasOptions || showOther) && (
        <div className='mt-3 space-y-2'>
          {files.length > 0 && (
            <div className='flex flex-wrap gap-1.5' aria-label={t("Attachments")}>
              {files.map((file, index) => (
                <span
                  key={`${file.name}-${file.lastModified}-${index}`}
                  className='border-border/70 bg-background text-foreground inline-flex max-w-48 items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] dark:border-white/10 dark:bg-white/[0.03]'
                >
                  <HugeiconsIcon icon={Attachment01Icon} className='text-muted-foreground size-3 shrink-0' />
                  <span className='truncate'>{file.name}</span>
                  <button
                    type='button'
                    aria-label={`Remove ${file.name}`}
                    disabled={submitting}
                    onClick={() =>
                      setFiles((current) =>
                        current.filter((_, itemIndex) => itemIndex !== index)
                      )
                    }
                    className='text-muted-foreground hover:text-foreground disabled:opacity-50'
                  >
                    <HugeiconsIcon icon={Cancel01Icon} className='size-3' />
                  </button>
                </span>
              ))}
            </div>
          )}
          <form
            className='flex items-center gap-2'
            onSubmit={(e) => {
              e.preventDefault();
              submit(value, showOther);
            }}
          >
            <AgentInput
              type='text'
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={disabled || submitting}
              placeholder={
                showOther
                  ? "Name another plugin or describe what you need…"
                  : "Type your answer…"
              }
              autoFocus
            />
            <input
              ref={fileInputRef}
              type='file'
              multiple
              accept={AGENT_FILE_ACCEPT}
              className='hidden'
              onChange={(event) => {
                addFiles(Array.from(event.target.files || []));
                event.target.value = "";
              }}
            />
            <AgentButton
              type='button'
              variant='secondary'
              disabled={disabled || submitting || files.length >= 4}
              className='h-8 px-2'
              aria-label={t("Attach files")}
              title={t("Attach files (10MB max each)")}
              onClick={() => fileInputRef.current?.click()}
            >
              <HugeiconsIcon icon={Attachment01Icon} className='size-3.5' />
            </AgentButton>
            <AgentButton
              type='submit'
              variant='primary'
              disabled={
                disabled || submitting || (!value.trim() && files.length === 0)
              }
              className='h-8'
              aria-label={t("Send")}
            >
              {submitting ? (
                <LoadingFileLoader size={12} />
              ) : (
                <HugeiconsIcon icon={SentIcon} className='h-3 w-3' />
              )}
              <LocalizedText text={"Send"} />
            </AgentButton>
          </form>
        </div>
      )}
    </AgentCard>
  );
}
