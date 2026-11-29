"use client";

import { AgentCard } from "./agent-card";
import type { AgentTask } from "@/lib/agents-api";
import { LoadingFileLoader } from "@/utils/Loading";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon, AlertCircleIcon, CircleIcon, TaskDone01Icon } from "@hugeicons/core-free-icons";
import { LocalizedText } from "@/components/localized-text";
import { useLanguage } from "@/context/LanguageContext";

function Icon({ status }: { status: AgentTask["status"] }) {
  if (status === "running") return <LoadingFileLoader size={12} />;
  if (status === "done")
    return (
      <HugeiconsIcon icon={CheckmarkCircle02Icon} className='h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400' />
    );
  if (status === "failed")
    return <HugeiconsIcon icon={AlertCircleIcon} className='h-3.5 w-3.5 text-amber-500' />;
  return <HugeiconsIcon icon={CircleIcon} className='text-muted-foreground/40 h-3.5 w-3.5' />;
}

export function AgentPlan({ tasks }: { tasks: AgentTask[] }) {
  const { t: tUI } = useLanguage();
  if (!tasks || tasks.length === 0) return null;
  const done = tasks.filter((t) => t.status === "done").length;
  return (
    <AgentCard
      icon={<HugeiconsIcon icon={TaskDone01Icon} className='h-3.5 w-3.5' />}
      title={tUI("Plan")}
      meta={`${done}/${tasks.length}`}
    >
      <ol className='space-y-1.5'>
        {tasks.map((t) => (
          <li key={t.id} className='flex items-start gap-2.5 text-[12.5px]'>
            <span className='mt-[2px] shrink-0'>
              <Icon status={t.status} />
            </span>
            <span className='min-w-0 flex-1 leading-relaxed'>
              <span
                className={
                  t.status === "done"
                    ? "text-muted-foreground decoration-muted-foreground/40 line-through"
                    : t.status === "failed"
                      ? "text-foreground font-medium"
                      : t.status === "running"
                        ? "text-foreground font-medium"
                        : "text-foreground"
                }
              >
                <LocalizedText text={t.title} />
              </span>
              {t.detail && (
                <span className='text-muted-foreground ml-1.5 text-[11.5px]'>
                  · {t.detail}
                </span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </AgentCard>
  );
}
