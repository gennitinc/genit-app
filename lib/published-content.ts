// Follow the public API pagination so crawlers can discover every published page.
export async function publishedPages<T>(
  load: (page: number) => Promise<{ items: T[]; hasMore: boolean }>
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; ; page++) {
    const result = await load(page);
    items.push(...result.items);
    if (!result.hasMore) return items;
    if (!result.items.length) throw new Error("Empty paginated content response");
  }
}
