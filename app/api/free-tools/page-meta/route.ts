import {
  PublicFetchError,
  fetchPublic,
  normalizeUrl,
  parseHtml,
  rateLimited,
} from "@/lib/free-tools/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

/** Page metadata for the Open Graph and SEO checkers. One plain fetch, no AI. */
export async function GET(request: Request) {
  if (rateLimited(request)) {
    return NextResponse.json({ error: "Too many checks. Try again in a minute." }, { status: 429 });
  }
  try {
    const url = normalizeUrl(new URL(request.url).searchParams.get("url"));
    const { response, finalUrl, body, bytes, timeMs } = await fetchPublic(url);
    const type = response.headers.get("content-type") || "";
    if (!/html|xml/i.test(type) && !/^\s*</.test(body.subarray(0, 200).toString())) {
      throw new PublicFetchError("That link isn't a web page.");
    }
    const html = body.toString("utf8");
    return NextResponse.json(
      {
        url: url.toString(),
        finalUrl,
        status: response.status,
        timeMs,
        bytes,
        https: finalUrl.startsWith("https://"),
        xRobotsTag: response.headers.get("x-robots-tag") || "",
        ...parseHtml(html, finalUrl),
      },
      { headers: { "cache-control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof PublicFetchError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "The page couldn't be checked." }, { status: 502 });
  }
}
