"use client";

import { CommunityGrid } from "@/components/community/community-feed";
import { LocalizedText } from "@/components/localized-text";
import { Button } from "@/components/ui/button";
import { communityItems, useCommunity } from "@/lib/community-api";
import { HugeiconsIcon } from "@hugeicons/react";
import { Image01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

/** Every design the community has published, newest first, as in the app. */
export default function CommunityPage() {
  const { t: tUI } = useLanguage();
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");

  // Search after typing pauses, not on every key.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query), 350);
    return () => clearTimeout(timer);
  }, [query]);

  const feed = useCommunity(search);
  const items = communityItems(feed.data?.pages);
  const loadMore = () => {
    if (feed.hasNextPage && !feed.isFetchingNextPage) void feed.fetchNextPage();
  };

  return (
    <div className='flex flex-col gap-4'>
      <div>
        <h1 className='font-instrument-serif text-2xl font-semibold tracking-tight sm:text-3xl'>
          <LocalizedText text='Community' />
        </h1>
        <p className='mt-1 text-sm text-zinc-500 dark:text-white/55'>
          <LocalizedText text='Designs other creators published. Open one to make your own version.' />
        </p>
      </div>

      <label className='flex h-11 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 focus-within:ring-2 focus-within:ring-ring dark:border-white/10 dark:bg-white/5'>
        <HugeiconsIcon icon={Search01Icon} className='size-4 shrink-0 text-zinc-400' />
        <span className='sr-only'>
          <LocalizedText text='Search designs' />
        </span>
        <input
          type='search'
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={tUI("Search designs")}
          className='w-full bg-transparent text-base outline-none placeholder:text-zinc-400 sm:text-sm'
        />
      </label>

      {feed.isLoading ? (
        <div className='columns-2 gap-2 sm:gap-3 md:columns-3 xl:columns-4'>
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className='mb-2 aspect-[4/5] animate-pulse rounded-xl bg-zinc-100 sm:mb-3 dark:bg-white/5'
            />
          ))}
        </div>
      ) : feed.isError && !items.length ? (
        <div className='flex flex-col items-center gap-3 py-16 text-center'>
          <p className='text-sm text-zinc-500 dark:text-white/55'>
            <LocalizedText text="Couldn't load the community feed." />
          </p>
          <Button size='sm' variant='outline' onClick={() => feed.refetch()}>
            <LocalizedText text='Try again' />
          </Button>
        </div>
      ) : !items.length ? (
        <div className='flex flex-col items-center gap-2 py-16 text-center'>
          <HugeiconsIcon icon={Image01Icon} className='size-8 text-zinc-300 dark:text-white/25' />
          <p className='text-sm font-medium'>
            <LocalizedText text={search ? "No designs match" : "Nothing published yet"} />
          </p>
          {search ? (
            <p className='text-sm text-zinc-500 dark:text-white/55'>
              <LocalizedText text='Try another word.' />
            </p>
          ) : null}
        </div>
      ) : (
        <CommunityGrid
          items={items}
          onEndReached={loadMore}
          loadingMore={feed.isFetchingNextPage}
        />
      )}
    </div>
  );
}
