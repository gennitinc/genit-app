import { getDocs } from "@/lib/docs";
import { publishedPages } from "@/lib/published-content";
import { marketingCapabilities } from "@/lib/marketing-capabilities";
import {
  comparisonsReviewedOn,
  freeToolChangelog,
  freeToolComparisons,
  freeToolUseCases,
} from "@/lib/free-tools/content";
import { freeTools } from "@/lib/free-tools/tools";
import { useCases } from "@/lib/use-cases";
import { apiResponse } from "@/utils/apiResponse";
import type { MetadataRoute } from "next";

export const revalidate = 3600;

async function optionalEntries<T>(source: string, request: Promise<T[]>): Promise<T[]> {
  try {
    return await request;
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown error";
    console.warn(`[sitemap] Skipping ${source} entries: ${reason}`);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://trygenit.com";

  const staticRoutes = [
    "",
    "/pricing",
    "/platform",
    "/company",
    "/use-cases",
    "/contact",
    "/feedback",
    "/blog",
    "/plugins",
    "/templates",
    "/legal/terms-of-service",
    "/legal/privacy-policy",
    "/docs",
    ...marketingCapabilities.map(({ slug }) => `/platform/${slug}`),
    ...useCases.map(({ slug }) => `/use-cases/${slug}`),
    "/tools",
    "/tools/use-cases",
    "/tools/compare",
    "/tools/changelog",
    ...freeTools.map(({ slug }) => `/tools/${slug}`),
    ...freeToolUseCases.map(({ slug }) => `/tools/use-cases/${slug}`),
    ...freeToolComparisons.map(({ slug }) => `/tools/compare/${slug}`),
  ];

  // Free tools pages change with each changelog release; comparisons when
  // they were last reviewed.
  const toolsUpdated = new Date(freeToolChangelog[0].date);
  const lastModifiedFor = (route: string) =>
    route.startsWith("/tools/compare")
      ? new Date(comparisonsReviewedOn)
      : route.startsWith("/tools")
        ? toolsUpdated
        : undefined;

  const sitemapEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: lastModifiedFor(route),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority:
      route === ""
        ? 1
        : route.startsWith("/platform") ||
            route.startsWith("/use-cases") ||
            route.startsWith("/tools")
          ? 0.9
          : 0.7,
  }));

  const [blogPosts, docs] = await Promise.all([
    optionalEntries("blog", publishedPages<{ slug: string; publishedAt?: string; updatedAt?: string }>(async (page) => {
      const { data } = await apiResponse.get("/blog", {
        params: { page, limit: 100 }, timeout: 10000,
      });
      return { items: data.posts, hasMore: data.hasMore };
    })),
    optionalEntries("docs", getDocs()),
  ]);

  for (const post of blogPosts) {
    const modified = post.updatedAt || post.publishedAt;
    sitemapEntries.push({
      url: `${baseUrl}/blog/${post.slug}`,
      ...(modified && !Number.isNaN(Date.parse(modified))
        ? { lastModified: new Date(modified) } : {}),
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }
  for (const doc of docs) {
    sitemapEntries.push({ url: `${baseUrl}/docs/${doc.slug}`, priority: 0.7 });
  }

  return sitemapEntries;
}
