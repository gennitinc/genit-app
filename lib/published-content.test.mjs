import assert from "node:assert/strict";
import test from "node:test";
import { publishedPages } from "./published-content.ts";

test("includes later pages and stops at the last page", async () => {
  const calls = [];
  const result = await publishedPages(async (page) => {
    calls.push(page);
    return { items: [{ slug: `article-${page}` }], hasMore: page < 3 };
  });
  assert.deepEqual(calls, [1, 2, 3]);
  assert.deepEqual(result.map(({ slug }) => slug), ["article-1", "article-2", "article-3"]);
});

test("accepts an empty collection", async () => {
  assert.deepEqual(await publishedPages(async () => ({ items: [], hasMore: false })), []);
});

test("does not publish a partial sitemap when a later request fails", async () => {
  await assert.rejects(publishedPages(async (page) => {
    if (page === 2) throw new Error("API unavailable");
    return { items: ["first"], hasMore: true };
  }), /API unavailable/);
});

test("rejects broken pagination rather than looping forever", async () => {
  await assert.rejects(publishedPages(async () => ({ items: [], hasMore: true })), /Empty paginated/);
});
