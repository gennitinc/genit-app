import { apiResponse } from "@/utils/apiResponse";
import { publishedPages } from "@/lib/published-content";
import { cache } from "react";

export type DocPage = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  section: string;
  order: number;
  readTime: string;
  tags: string[];
};

export const getDocs = cache(() => publishedPages<DocPage>(async (page) => {
  const { data } = await apiResponse.get("/docs", {
    params: { page, limit: 100 }, timeout: 10000,
  });
  return { items: data.docs, hasMore: data.hasMore };
}));
