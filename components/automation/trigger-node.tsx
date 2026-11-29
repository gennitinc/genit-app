"use client";

import { TRIGGER_SUBTYPES, type TriggerSubtype } from "./automation-types";
import { ComposioCatalogFields } from "./composio-catalog-fields";
import {
  BrevoBrand,
  FacebookBrand,
  GoogleCalendarBrand,
  InstagramBrand,
  MessengerBrand,
  WhatsAppBrand,
  XBrand,
} from "@/app/(auth)/onboarding/_components/social-icons";
import { LocalizedText } from "@/components/localized-text";
import { cn } from "@/lib/utils";
import { LoadingFileLoader } from "@/utils/Loading";
import { HugeiconsIcon } from "@hugeicons/react";
import { ZapIcon, Clock01Icon, WebhookIcon, PlayIcon, Mail01Icon, Task01Icon, PowerServiceIcon, Delete02Icon, PauseIcon } from "@hugeicons/core-free-icons";
import { IconSourceView } from "@/components/ui/icon-source";
import { Handle, type NodeProps, Position } from "reactflow";
import React from "react";
import { useLanguage } from "@/context/LanguageContext";

export const TRIGGER_ICONS: Record<TriggerSubtype, any> = {
  composio_event: ZapIcon,
  schedule: Clock01Icon,
  webhook: WebhookIcon,
  manual: PlayIcon,
  whatsapp_message: WhatsAppBrand,
  gmail_received: Mail01Icon,
  outlook_email_received: Mail01Icon,
  brevo_contact_added: BrevoBrand,
  facebook_comment: FacebookBrand,
  facebook_message: FacebookBrand,
  instagram_comment: InstagramBrand,
  instagram_dm: InstagramBrand,
  calendar_event: GoogleCalendarBrand,
  form_submission: Task01Icon,
  x_mention: XBrand,
  messenger_message: MessengerBrand,
};

// Preset frequencies that run at a chosen local time of day.
const CLOCK_FREQUENCIES = ["Daily", "Every Monday", "Weekly", "Monthly"];
const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const browserTimeZone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

interface TriggerNodeData {
  title: string;
  triggerType: TriggerSubtype;
  scheduleFrequency?: string;
  cronExpression?: string;
  scheduleTime?: string;
  scheduleClock?: string;
  scheduleWeekday?: number;
  scheduleMonthDay?: number;
  timezone?: string;
  filterField?: string;
  filterValue?: string;
  senderFilter?: string;
  webhookUrl?: string;
  isActive?: boolean;
  isTesting?: boolean;
  isEditMode: boolean;
  nodeId: string;
  onRemoveNode: (id: string) => void;
  onNodeDataChange: (id: string, updatedData: any) => void;
  onTestRun?: (id: string) => void;
  [key: string]: any;
}

const inputCls =
  "w-full bg-zinc-50 dark:bg-neutral-950 border border-zinc-200 dark:border-neutral-800 rounded px-2.5 py-1.5 text-xs text-zinc-800 dark:text-neutral-200 outline-none focus:border-amber-500/50 transition-colors";

const selectCls =
  "w-full bg-zinc-50 dark:bg-neutral-950 border border-zinc-200 dark:border-neutral-800 rounded px-2.5 py-1.5 text-xs text-zinc-800 dark:text-neutral-200 outline-none focus:border-amber-500/50 transition-colors cursor-pointer";

const labelCls =
  "block mb-1 text-[9px] font-medium text-zinc-500 dark:text-neutral-400 uppercase tracking-wider";

export function TriggerNode({ id, data }: NodeProps<TriggerNodeData>) {
  const { t: tUI } = useLanguage();
  const isEdit = data.isEditMode;
  const subtype = TRIGGER_SUBTYPES.find((t) => t.id === data.triggerType);
  const Icon = TRIGGER_ICONS[data.triggerType] ?? ZapIcon;
  // Schedule times are the user's local wall time; the server runs them in
  // the saved timezone, not its own.
  const updateSchedule = (patch: Record<string, unknown>) =>
    data.onNodeDataChange(id, {
      ...patch,
      timezone: data.timezone || browserTimeZone(),
    });

  return (
    <div
      className={cn(
        "relative w-[240px] overflow-hidden rounded-lg border border-zinc-200 bg-white text-zinc-800 shadow-xl transition-[border-color,box-shadow] duration-200 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200",
        isEdit
          ? "border-zinc-300 ring-2 ring-amber-500/40 dark:border-neutral-700"
          : ""
      )}
    >
      {/* Header */}
      <div className='flex items-center justify-between border-b border-zinc-200 bg-zinc-50/50 px-4 py-3 dark:border-neutral-800/70 dark:bg-neutral-950/40'>
        <div className='flex items-center gap-1.5 text-zinc-500 dark:text-neutral-400'>
          {data.triggerType === "composio_event" && data.composioLogo ? (
            <img
              src={data.composioLogo}
              alt=''
              className='h-4 w-4 rounded object-contain'
            />
          ) : (
            <HugeiconsIcon icon={PowerServiceIcon} className='h-4 w-4' />
          )}
          <span className='font-sans text-[10px] font-semibold tracking-wider uppercase'>
            <LocalizedText text={"Trigger"} />
          </span>
        </div>
        <div className='flex items-center gap-1'>
          {isEdit && (
            <button
              type='button'
              onClick={() => data.onRemoveNode(id)}
              className='nodrag nopan rounded p-1 text-zinc-500 transition-colors hover:text-red-500 dark:text-neutral-400 dark:hover:text-red-400'
            >
              <HugeiconsIcon icon={Delete02Icon} className='h-3.5 w-3.5' />
            </button>
          )}
          {!isEdit && data.isActive === false && (
            <span className='rounded bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-amber-500 uppercase'>
              <LocalizedText text={"Paused"} />
            </span>
          )}
          {!isEdit &&
            data.triggerType === "composio_event" &&
            data.composioStatus === "active" && (
              <span className='rounded bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-emerald-500 uppercase'>
                <LocalizedText text={"Live"} />
              </span>
            )}
        </div>
      </div>

      {/* Body */}
      <div className='space-y-4 p-4'>
        {isEdit ? (
          <>
            <div>
              <label className={labelCls}>
                <LocalizedText text={"Name"} />
              </label>
              <input
                type='text'
                value={data.title}
                onChange={(e) =>
                  data.onNodeDataChange(id, { title: e.target.value })
                }
                className={inputCls}
                placeholder={tUI("Node name")}
              />
            </div>

            <div>
              <label className={labelCls}>
                <LocalizedText text={"Trigger"} />
              </label>
              <select
                value={data.triggerType}
                onChange={(e) =>
                  data.onNodeDataChange(id, { triggerType: e.target.value })
                }
                className={selectCls}
              >
                {TRIGGER_SUBTYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {data.triggerType === "composio_event" && (
              <ComposioCatalogFields
                mode='trigger'
                data={data}
                onChange={(fields) => data.onNodeDataChange(id, fields)}
              />
            )}

            {data.validationErrors?.length > 0 && (
              <p className='rounded bg-red-500/10 px-2 py-1.5 text-[10px] text-red-600 dark:text-red-400'>
                {data.validationErrors.join(" · ")}
              </p>
            )}

            {data.triggerType === "schedule" && (
              <div>
                <label className={labelCls}>
                  <LocalizedText text={"Frequency"} />
                </label>
                <select
                  value={data.scheduleFrequency || "Once"}
                  onChange={(e) =>
                    updateSchedule({
                      scheduleFrequency: e.target.value,
                      ...(CLOCK_FREQUENCIES.includes(e.target.value) &&
                      !data.scheduleClock
                        ? { scheduleClock: "09:00" }
                        : {}),
                    })
                  }
                  className={selectCls}
                >
                  {[
                    "Once",
                    "Every 5 minutes",
                    "Every 10 minutes",
                    "Every 15 minutes",
                    "Every 30 minutes",
                    "Hourly",
                    "Daily",
                    "Every Monday",
                    "Weekly",
                    "Monthly",
                    "Custom",
                  ].map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                {data.scheduleFrequency === "Custom" && (
                  <input
                    type='text'
                    value={data.cronExpression || ""}
                    onChange={(e) =>
                      data.onNodeDataChange(id, {
                        cronExpression: e.target.value,
                      })
                    }
                    className={cn(inputCls, "mt-1.5 font-mono")}
                    placeholder='*/5 * * * *'
                  />
                )}
                {(!data.scheduleFrequency ||
                  data.scheduleFrequency === "Once") && (
                  <input
                    type='datetime-local'
                    value={data.scheduleTime || ""}
                    onChange={(e) =>
                      updateSchedule({ scheduleTime: e.target.value })
                    }
                    className={cn(inputCls, "mt-1.5")}
                  />
                )}
                {CLOCK_FREQUENCIES.includes(data.scheduleFrequency || "") && (
                  <div className='mt-1.5 flex gap-1.5'>
                    {data.scheduleFrequency === "Weekly" && (
                      <select
                        value={data.scheduleWeekday ?? 1}
                        onChange={(e) =>
                          updateSchedule({
                            scheduleWeekday: Number(e.target.value),
                          })
                        }
                        className={selectCls}
                      >
                        {WEEKDAYS.map((day, index) => (
                          <option key={day} value={index}>
                            {day}
                          </option>
                        ))}
                      </select>
                    )}
                    {data.scheduleFrequency === "Monthly" && (
                      <select
                        value={data.scheduleMonthDay ?? 1}
                        onChange={(e) =>
                          updateSchedule({
                            scheduleMonthDay: Number(e.target.value),
                          })
                        }
                        className={selectCls}
                      >
                        {Array.from({ length: 28 }, (_, i) => i + 1).map(
                          (day) => (
                            <option key={day} value={day}>
                              <LocalizedText text={"Day"} />{" "}{day}
                            </option>
                          )
                        )}
                      </select>
                    )}
                    <input
                      type='time'
                      value={data.scheduleClock || ""}
                      onChange={(e) =>
                        updateSchedule({ scheduleClock: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                )}
                {data.scheduleFrequency !== "Custom" && (
                  <p className='mt-1 text-[9px] text-zinc-500 dark:text-neutral-400'>
                    <LocalizedText text={"Time zone"} />:{" "}
                    {data.timezone || browserTimeZone()}
                  </p>
                )}
              </div>
            )}

            {["webhook", "form_submission"].includes(data.triggerType) && (
              <div>
                <label className={labelCls}>
                  <LocalizedText text={"Webhook URL"} />
                </label>
                <div className='dark:border-neutral-850 rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 font-mono text-[10px] break-all text-zinc-500 dark:bg-neutral-950 dark:text-neutral-400'>
                  {data.webhookUrl || <LocalizedText text={"Generated on save"} />}
                </div>
              </div>
            )}

            {(data.triggerType === "whatsapp_message" ||
              data.triggerType === "facebook_message" ||
              data.triggerType === "instagram_dm" ||
              data.triggerType === "messenger_message" ||
              data.triggerType === "facebook_comment" ||
              data.triggerType === "instagram_comment" ||
              data.triggerType === "x_mention") && (
              <div>
                <label className={labelCls}>
                  <LocalizedText text={"Keyword filter"} />
                </label>
                <input
                  type='text'
                  value={data.filterValue || ""}
                  onChange={(e) =>
                    data.onNodeDataChange(id, { filterValue: e.target.value })
                  }
                  className={inputCls}
                  placeholder={tUI("Leave empty to match all")}
                />
              </div>
            )}

            {(data.triggerType === "gmail_received" ||
              data.triggerType === "outlook_email_received") && (
              <>
                <div>
                  <label className={labelCls}>
                    <LocalizedText text={"From"} />
                  </label>
                  <input
                    type='text'
                    value={data.senderFilter || ""}
                    onChange={(e) =>
                      data.onNodeDataChange(id, {
                        senderFilter: e.target.value,
                      })
                    }
                    className={inputCls}
                    placeholder={tUI("sender@example.com")}
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    <LocalizedText text={"Subject contains"} />
                  </label>
                  <input
                    type='text'
                    value={data.filterValue || ""}
                    onChange={(e) =>
                      data.onNodeDataChange(id, { filterValue: e.target.value })
                    }
                    className={inputCls}
                    placeholder={tUI("e.g. invoice")}
                  />
                </div>
              </>
            )}

            {data.triggerType === "brevo_contact_added" && (
              <div>
                <label className={labelCls}>
                  <LocalizedText text={"List"} />
                </label>
                <input
                  type='text'
                  value={data.filterValue || ""}
                  onChange={(e) =>
                    data.onNodeDataChange(id, { filterValue: e.target.value })
                  }
                  className={inputCls}
                  placeholder={tUI("List name")}
                />
              </div>
            )}

            {data.triggerType === "calendar_event" && (
              <div>
                <label className={labelCls}>
                  <LocalizedText text={"Event type"} />
                </label>
                <select
                  value={data.filterValue || "created"}
                  onChange={(e) =>
                    data.onNodeDataChange(id, { filterValue: e.target.value })
                  }
                  className={selectCls}
                >
                  <option value='created'>
                    <LocalizedText text={"Created"} />
                  </option>
                  <option value='starting'>
                    <LocalizedText text={"Starting"} />
                  </option>
                  <option value='updated'>
                    <LocalizedText text={"Updated"} />
                  </option>
                  <option value='cancelled'>
                    <LocalizedText text={"Cancelled"} />
                  </option>
                </select>
              </div>
            )}
            {isEdit && data.onTestRun && (
              <div className='flex items-center gap-2 pt-2'>
                <button
                  onClick={() =>
                    data.onNodeDataChange(id, {
                      isActive: data.isActive === false ? true : false,
                    })
                  }
                  disabled={data.isTesting}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.97]",
                    data.isActive === false
                      ? "border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-400 dark:hover:bg-amber-900/40"
                      : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800/50 dark:bg-zinc-900/20 dark:text-zinc-400 dark:hover:bg-zinc-900/40",
                    data.isTesting && "cursor-not-allowed opacity-50"
                  )}
                  title={
                    data.isActive === false
                      ? "Resume Automation"
                      : "Pause Automation"
                  }
                >
                  {data.isActive === false ? (
                    <HugeiconsIcon icon={PlayIcon} className='h-3.5 w-3.5' />
                  ) : (
                    <HugeiconsIcon icon={PauseIcon} className='h-3.5 w-3.5' />
                  )}
                  {data.isActive === false ? <LocalizedText text={"Paused"} /> : <LocalizedText text={"Active"} />}
                </button>
                <button
                  onClick={() => data.onTestRun!(id)}
                  disabled={data.isTesting}
                  title={tUI("Simulate the complete workflow without generating, publishing, or using credits")}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.97]",
                    "border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:border-blue-800/50 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40",
                    data.isTesting && "cursor-not-allowed opacity-50"
                  )}
                >
                  {data.isTesting ? (
                    <LoadingFileLoader size={20} />
                  ) : (
                    <HugeiconsIcon icon={PlayIcon} className='h-3.5 w-3.5' />
                  )}
                  {data.isTesting ? <LocalizedText text={"Simulating..."} /> : <LocalizedText text={"Dry Run"} />}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className='space-y-1.5'>
            <h4 className='truncate text-xs font-medium text-zinc-900 dark:text-neutral-100'>
              <LocalizedText text={data.title} />
            </h4>
            <div className='space-y-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-[10px] text-zinc-600 dark:border-neutral-800/50 dark:bg-neutral-950 dark:text-neutral-400'>
              <div className='flex items-center gap-1.5'>
                {data.triggerType === "composio_event" && data.composioLogo ? (
                  <img
                    src={data.composioLogo}
                    alt=''
                    className='h-3.5 w-3.5 rounded object-contain'
                  />
                ) : (
                  <IconSourceView icon={Icon} className='h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-neutral-400' />
                )}
                <span className='text-zinc-850 font-medium dark:text-neutral-200'>
                  {subtype?.label || data.triggerType}
                </span>
              </div>
              {(data.scheduleFrequency || data.filterValue) && (
                <p className='truncate pl-5 text-zinc-500 dark:text-neutral-400'>
                  {data.scheduleFrequency || data.filterValue}
                  {data.scheduleClock &&
                  CLOCK_FREQUENCIES.includes(data.scheduleFrequency || "")
                    ? ` · ${data.scheduleClock}`
                    : ""}
                </p>
              )}
              {data.triggerType === "composio_event" && (
                <p className='truncate pl-5 text-zinc-500 dark:text-neutral-400'>
                  {data.composioToolkit || <LocalizedText text={"Choose an app"} />}
                  {data.composioTriggerSlug
                    ? ` · ${data.composioTriggerSlug}`
                    : ""}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <Handle
        type='source'
        position={Position.Bottom}
        className='!h-2 !w-2 !border-2 !border-white !bg-amber-500 dark:!border-neutral-900'
      />
    </div>
  );
}
