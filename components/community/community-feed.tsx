"use client";

import { LocalizedText } from "@/components/localized-text";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useProjectDesign } from "@/context/DesignProject";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  blockCreator,
  communityKeys,
  reportCommunityItem,
  type CommunityItem,
} from "@/lib/community-api";
import { cn } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CheckmarkBadge01Icon,
  RefreshIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

/** Until a picture reports its size, tiles hold this shape (4:5). */
const DEFAULT_RATIO = 4 / 5;

type Ratios = Record<string, number>;

function useRatios() {
  const [ratios, setRatios] = useState<Ratios>({});
  const setRatio = (id: string, ratio: number) =>
    setRatios((current) =>
      current[id] === ratio ? current : { ...current, [id]: ratio }
    );
  return [ratios, setRatio] as const;
}

/**
 * Home's community row, as in the app: two rows of equal height scrolling
 * sideways, each design as wide as its own shape so nothing is cropped.
 * Nearing the end loads the next batch.
 */
export function CommunityStrip({
  items,
  onEndReached,
  loadingMore,
}: {
  items: CommunityItem[];
  onEndReached?: () => void;
  loadingMore?: boolean;
}) {
  const [ratios, setRatio] = useRatios();
  const [open, setOpen] = useState<CommunityItem | null>(null);
  const isPhone = useMediaQuery("(max-width: 639px)");
  const rowHeight = isPhone ? 190 : 240;
  const gap = 8;
  const widthOf = (item: CommunityItem) =>
    Math.round(rowHeight * (ratios[item.id] ?? DEFAULT_RATIO));

  // Each design joins the shorter row, so both rows run about the same length.
  const rows: CommunityItem[][] = [[], []];
  const lengths = [0, 0];
  for (const item of items) {
    const row = lengths[0] <= lengths[1] ? 0 : 1;
    rows[row].push(item);
    lengths[row] += widthOf(item) + gap;
  }

  return (
    <>
      <div
        className='scrollbar-none -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0'
        onScroll={(event) => {
          const el = event.currentTarget;
          if (el.scrollLeft + el.clientWidth >= el.scrollWidth - el.clientWidth)
            onEndReached?.();
        }}
      >
        <div className='flex w-max items-center gap-2'>
          <div className='flex flex-col gap-2'>
            {rows.map((row, index) => (
              <div key={index} className='flex gap-2' style={{ height: rowHeight }}>
                {row.map((item) => (
                  <div
                    key={item.id}
                    className='shrink-0'
                    style={{ width: widthOf(item), height: rowHeight }}
                  >
                    <Tile
                      item={item}
                      compact
                      fill
                      onSize={(ratio) => setRatio(item.id, ratio)}
                      onOpen={() => setOpen(item)}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
          {loadingMore ? <Spinner className='mx-4' /> : null}
        </div>
      </div>
      <CommunityPreview item={open} onClose={() => setOpen(null)} />
    </>
  );
}

/**
 * The full community page: a masonry grid, each design at its own shape.
 * Scrolling near the bottom loads the next batch.
 */
export function CommunityGrid({
  items,
  onEndReached,
  loadingMore,
}: {
  items: CommunityItem[];
  onEndReached?: () => void;
  loadingMore?: boolean;
}) {
  const [open, setOpen] = useState<CommunityItem | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const reachEnd = useRef(onEndReached);
  reachEnd.current = onEndReached;

  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => entries[0]?.isIntersecting && reachEnd.current?.(),
      { rootMargin: "600px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className='columns-2 gap-2 sm:gap-3 md:columns-3 xl:columns-4'>
        {items.map((item) => (
          <div key={item.id} className='mb-2 break-inside-avoid sm:mb-3'>
            <Tile item={item} onOpen={() => setOpen(item)} />
          </div>
        ))}
      </div>
      <div ref={sentinel} className='h-px' />
      {loadingMore ? <Spinner className='mx-auto my-6' /> : null}
      <CommunityPreview item={open} onClose={() => setOpen(null)} />
    </>
  );
}

function Spinner({ className }: { className?: string }) {
  const { t: tUI } = useLanguage();
  return (
    <span
      role='status'
      aria-label={tUI("Loading more designs")}
      className={cn(
        "block size-5 animate-spin rounded-full border-2 border-zinc-300 border-t-primary dark:border-white/20",
        className
      )}
    />
  );
}

function Tile({
  item,
  compact,
  fill,
  onSize,
  onOpen,
}: {
  item: CommunityItem;
  /** Home's strip: no creator strip, it wouldn't fit. */
  compact?: boolean;
  /** Fill a fixed-size box instead of sizing to the picture. */
  fill?: boolean;
  onSize?: (ratio: number) => void;
  onOpen: () => void;
}) {
  // A picture that fails (often a dropped connection) shows a placeholder;
  // clicking it tries again instead of opening the design.
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <button
      type='button'
      aria-label={failed ? `${item.alt}. Couldn't load, click to retry` : item.alt}
      onClick={() => {
        if (!failed) return onOpen();
        setFailed(false);
        setAttempt((count) => count + 1);
      }}
      className={cn(
        "group relative block w-full overflow-hidden rounded-xl bg-zinc-100 text-left transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:bg-white/5",
        fill && "h-full"
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={attempt}
        src={item.src}
        alt={item.alt}
        loading='lazy'
        className={cn(
          "w-full object-cover transition-opacity duration-150",
          fill ? "h-full" : loaded ? "h-auto" : "aspect-[4/5]",
          loaded && !failed ? "opacity-100" : "opacity-0"
        )}
        onLoad={(event) => {
          const { naturalWidth, naturalHeight } = event.currentTarget;
          setLoaded(true);
          if (naturalWidth && naturalHeight) onSize?.(naturalWidth / naturalHeight);
        }}
        onError={() => setFailed(true)}
      />
      {failed ? (
        <span className='absolute inset-0 flex flex-col items-center justify-center gap-1 text-xs text-zinc-500 dark:text-white/50'>
          <HugeiconsIcon icon={RefreshIcon} className='size-5' />
          <LocalizedText text='Click to retry' />
        </span>
      ) : null}
      {item.creator && !compact ? (
        <span className='absolute inset-x-0 bottom-0 bg-black/45 px-2 py-1.5'>
          <CreatorChip creator={item.creator} overlay />
        </span>
      ) : null}
    </button>
  );
}

function CreatorChip({
  creator,
  overlay,
}: {
  creator: NonNullable<CommunityItem["creator"]>;
  overlay?: boolean;
}) {
  const { t } = useLanguage();
  const size = overlay ? "size-4" : "size-7";
  return (
    <span
      className={cn(
        "flex min-w-0 items-center gap-1.5",
        overlay ? "text-[11px] text-white" : "text-[15px]"
      )}
    >
      {creator.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={creator.avatar} alt='' className={cn(size, "shrink-0 rounded-full object-cover")} />
      ) : (
        <span
          className={cn(
            size,
            "flex shrink-0 items-center justify-center rounded-full",
            overlay ? "bg-white/25" : "bg-zinc-200 dark:bg-white/10"
          )}
        >
          <HugeiconsIcon icon={UserIcon} className={overlay ? "size-2.5" : "size-4"} />
        </span>
      )}
      <span className='truncate font-semibold'>{creator.username}</span>
      {creator.verified ? (
        <HugeiconsIcon
          icon={CheckmarkBadge01Icon}
          className={cn("shrink-0 text-sky-500", overlay ? "size-3.5" : "size-[18px]")}
          aria-label={t("Verified")}
        />
      ) : null}
    </span>
  );
}

/**
 * The design at full size, its creator, and a way to make your own version.
 * A bottom drawer on phones (as in the app), a dialog on larger screens.
 */
function CommunityPreview({
  item,
  onClose,
}: {
  item: CommunityItem | null;
  onClose: () => void;
}) {
  const { t: tUI } = useLanguage();
  const isPhone = useMediaQuery("(max-width: 639px)");
  const router = useRouter();
  const client = useQueryClient();
  const { setSelectedFiles } = useProjectDesign();
  const [reporting, setReporting] = useState(false);
  const [details, setDetails] = useState("");
  const [reported, setReported] = useState(false);
  const [busy, setBusy] = useState<"report" | "block" | null>(null);
  const [error, setError] = useState("");

  // Start each design with a clean report form.
  useEffect(() => {
    setReporting(false);
    setDetails("");
    setReported(false);
    setError("");
  }, [item?.id]);

  const remix = () => {
    if (!item) return;
    // The new chat starts with this design attached as the reference.
    setSelectedFiles([item.src]);
    onClose();
    router.push("/chat");
  };

  const sendReport = async () => {
    if (!item) return;
    if (!details.trim()) return setError("Please describe the problem.");
    setBusy("report");
    setError("");
    try {
      await reportCommunityItem(item.id, details.trim());
      setReported(true);
      setReporting(false);
    } catch (caught: any) {
      setError(caught?.response?.data?.message || "Couldn't send the report.");
    } finally {
      setBusy(null);
    }
  };

  const block = async () => {
    if (!item?.creator?.id) return;
    setBusy("block");
    setError("");
    try {
      await blockCreator(item.creator.id);
      await client.invalidateQueries({ queryKey: communityKeys.all });
      onClose();
    } catch (caught: any) {
      setError(caught?.response?.data?.message || "Couldn't block this creator.");
    } finally {
      setBusy(null);
    }
  };

  const body = item ? (
    <div className='flex flex-col gap-3'>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.src}
        alt={item.alt}
        className='max-h-[55vh] w-full rounded-xl bg-zinc-100 object-contain dark:bg-white/5'
      />
      {item.creator ? <CreatorChip creator={item.creator} /> : null}
      <p className='text-sm leading-5 text-zinc-500 dark:text-white/55'>
        <LocalizedText text='Start a chat with this design as your reference, and Genit will make a version for your brand.' />
      </p>

      {reported ? (
        <p className='text-sm text-emerald-600 dark:text-emerald-400'>
          <LocalizedText text='Your report has been received for review. Thank you.' />
        </p>
      ) : reporting ? (
        <div className='flex flex-col gap-2'>
          <label htmlFor='community-report' className='text-sm font-medium'>
            <LocalizedText text='What is wrong with this design?' />
          </label>
          <textarea
            id='community-report'
            value={details}
            maxLength={4000}
            onChange={(event) => setDetails(event.target.value)}
            placeholder={tUI("Describe the issue…")}
            className='min-h-20 rounded-lg border border-zinc-200 bg-transparent p-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm dark:border-white/10'
          />
          <div className='flex gap-2'>
            <Button size='sm' onClick={sendReport} disabled={busy === "report"}>
              <LocalizedText text={busy === "report" ? "Sending…" : "Send report"} />
            </Button>
            <Button size='sm' variant='ghost' onClick={() => setReporting(false)}>
              <LocalizedText text='Cancel' />
            </Button>
          </div>
        </div>
      ) : (
        <div className='flex flex-wrap gap-1'>
          <Button size='sm' variant='ghost' onClick={() => setReporting(true)}>
            <LocalizedText text='Report content' />
          </Button>
          {item.creator?.id ? (
            <Button size='sm' variant='ghost' onClick={block} disabled={busy === "block"}>
              <LocalizedText text={busy === "block" ? "Blocking…" : "Block creator"} />
            </Button>
          ) : null}
        </div>
      )}
      {error ? (
        <p role='alert' className='text-sm text-red-600 dark:text-red-400'>
          {error}
        </p>
      ) : null}
    </div>
  ) : null;

  const action = (
    <Button className='w-full' onClick={remix}>
      <LocalizedText text='Make my version' />
    </Button>
  );

  if (isPhone) {
    return (
      <Drawer open={!!item} onOpenChange={(open) => !open && onClose()}>
        <DrawerContent className='max-h-[92dvh]'>
          <DrawerHeader className='text-left'>
            <DrawerTitle>
              <LocalizedText text='Community design' />
            </DrawerTitle>
            <DrawerDescription className='sr-only'>{item?.alt}</DrawerDescription>
          </DrawerHeader>
          <div className='overflow-y-auto px-4'>{body}</div>
          <DrawerFooter>{action}</DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='max-h-[92dvh] overflow-y-auto sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>
            <LocalizedText text='Community design' />
          </DialogTitle>
          <DialogDescription className='sr-only'>{item?.alt}</DialogDescription>
        </DialogHeader>
        {body}
        <DialogFooter>{action}</DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export type { CommunityItem };
