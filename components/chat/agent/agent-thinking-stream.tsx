"use client";

import { Response } from "@/components/ai-elements/response";
import { HugeiconsIcon } from "@hugeicons/react";
import { BrainIcon, ArrowDown01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useState } from "react";
import { LocalizedText } from "@/components/localized-text";

export function AgentThinkingStream({
  text,
  active,
}: {
  text: string;
  active: boolean;
}) {
  const [userOpen, setUserOpen] = useState(false);
  const open = active || userOpen;

  useEffect(() => {
    if (!active) {
      setUserOpen(false);
    }
  }, [active]);

  if (!text && !active) return null;

  return (
    <div className='border-border/50 bg-muted-foreground/[0.04] mb-2 overflow-hidden rounded-lg border text-[12.5px] dark:border-white/[0.07] dark:bg-white/[0.025]'>
      <button
        type='button'
        onClick={() => {
          if (!active) {
            setUserOpen((o) => !o);
          }
        }}
        aria-expanded={open}
        className='hover:bg-muted-foreground/[0.04] flex w-full items-center gap-2 px-3 py-2 text-left transition-colors dark:hover:bg-white/[0.03]'
      >
        <HugeiconsIcon icon={BrainIcon}
          className={
            active
              ? "text-foreground h-3.5 w-3.5 animate-pulse"
              : "text-muted-foreground h-3.5 w-3.5"
          }
        />
        <span className='text-foreground text-[12px] font-medium tracking-tight'>
          {active ? <LocalizedText text={"Thinking…"} /> : <LocalizedText text={"Thought process"} />}
        </span>
        {active && (
          <span className='ml-0.5 inline-flex gap-0.5'>
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className='bg-muted-foreground/50 h-1 w-1 animate-bounce rounded-full'
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </span>
        )}
        <span className='ml-auto'>
          {open ? (
            <HugeiconsIcon icon={ArrowDown01Icon} className='text-muted-foreground h-3.5 w-3.5' />
          ) : (
            <HugeiconsIcon icon={ArrowRight01Icon} className='text-muted-foreground h-3.5 w-3.5' />
          )}
        </span>
      </button>

      {open && (
        <div className='border-border/50 border-t px-3 py-2.5 dark:border-white/[0.07]'>
          <Response
            mode='static'
            className='text-muted-foreground max-h-60 overflow-y-auto leading-relaxed [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5'
          >
            {text || (active ? "…" : "")}
          </Response>
        </div>
      )}
    </div>
  );
}
