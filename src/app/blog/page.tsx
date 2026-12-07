import type { Metadata } from "next";
import { PostCard, StopLabel } from "@/components/site/HomeSections";
import { BLOG, SECTIONS } from "@/content/site";
import { getSortedPostsData } from "@/lib/posts";

export const metadata: Metadata = {
  title: `${SECTIONS.news.title} | Erudit`,
  description: BLOG.intro,
};

export default function BlogIndex() {
  const posts = getSortedPostsData();
  return (
    <div className="bg-meadow">
      <div className="mx-auto flex max-w-[900px] flex-col gap-10 px-5 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-col gap-2.5">
          <StopLabel id="news" />
          <h1 className="m-0 font-display text-[40px] leading-tight font-bold tracking-tight sm:text-[52px]">
            {SECTIONS.news.title}
          </h1>
          <p className="m-0 text-lg leading-relaxed text-body">{BLOG.intro}</p>
        </div>
        <div className="flex flex-col gap-6">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} level="h2" />
          ))}
        </div>
      </div>
    </div>
  );
}
