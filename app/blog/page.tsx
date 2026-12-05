import BlogIndex from "./blog-index";
import { apiResponse } from "@/utils/apiResponse";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const { data } = await apiResponse.get("/blog", {
    params: { page: 1, limit: 6, category: "Latest" }, timeout: 10000,
  });
  return <BlogIndex initialPosts={data.posts} initialHasMore={data.hasMore} />;
}
