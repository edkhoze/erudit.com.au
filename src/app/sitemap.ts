import type { MetadataRoute } from "next";
import { SECTION_ORDER, SECTIONS } from "@/content/site";
import { getSortedPostsData } from "@/lib/posts";
import { SITE_URL } from "@/lib/seo";

/** /sitemap.xml: the home page, every section page, the game and every blog post. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", ...SECTION_ORDER.map((id) => SECTIONS[id].path), "/play"];
  return [
    ...pages.map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}` })),
    ...getSortedPostsData().map((post) => ({ url: `${SITE_URL}/blog/${post.slug}`, lastModified: post.date })),
  ];
}
