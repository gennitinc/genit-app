import { rateLimited } from "@/lib/free-tools/server";

export const runtime = "nodejs";

const QUALITIES = new Set(["maxresdefault", "sddefault", "hqdefault", "mqdefault", "default"]);

/**
 * Streams a public YouTube thumbnail as a download. Only i.ytimg.com is ever
 * fetched, and only for a valid 11-character video id.
 */
export async function GET(request: Request) {
  if (rateLimited(request, 60)) return new Response("Too many requests", { status: 429 });
  const params = new URL(request.url).searchParams;
  const id = params.get("id") || "";
  const quality = params.get("quality") || "";
  if (!/^[\w-]{11}$/.test(id) || !QUALITIES.has(quality)) {
    return new Response("Invalid request", { status: 400 });
  }
  const upstream = await fetch(`https://i.ytimg.com/vi/${id}/${quality}.jpg`, {
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!upstream?.ok) return new Response("Not found", { status: 404 });
  return new Response(upstream.body, {
    headers: {
      "content-type": "image/jpeg",
      "content-disposition": `attachment; filename="youtube-${id}-${quality}.jpg"`,
      "cache-control": "public, max-age=86400",
    },
  });
}
