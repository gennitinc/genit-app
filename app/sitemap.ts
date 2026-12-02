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

  // Fetch dynamic blog posts
  try {
    const response = await apiResponse.get("/blog", { timeout: 5000 });
    if (response.data && response.data.posts) {
      const blogPosts = response.data.posts;
      blogPosts.forEach((post: any) => {
        sitemapEntries.push({
          url: `${baseUrl}/blog/${post.slug}`,
          lastModified: new Date(post.publishedAt || new Date()),
          changeFrequency: "weekly",
          priority: 0.7,
        });
      });
    }
  } catch (error) {
    // Keep the sitemap accurate when the content API is unavailable.
  }

  return sitemapEntries;
}
