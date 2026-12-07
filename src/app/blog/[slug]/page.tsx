import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { BLOG, SECTIONS } from "@/content/site";
import { formatDate } from "@/lib/dates";
import { getPostData, getSortedPostsData } from "@/lib/posts";
import { OG_IMAGE } from "@/lib/seo";

export function generateStaticParams() {
  return getSortedPostsData().map((post) => ({ slug: post.slug }));
}

// Only the posts in content/blog exist; anything else is a 404.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostData(slug);
  if (!post) return { title: "Post not found | Erudit" };
  return {
    title: `${post.title} | Erudit`,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { title: post.title, description: post.excerpt, type: "article", publishedTime: post.date, url: `/blog/${post.slug}`, images: [OG_IMAGE] },
  };
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostData(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-[760px] px-5 py-14 sm:px-8 sm:py-20">
      <Link href="/blog" className="font-bold no-underline hover:underline" style={{ color: SECTIONS.news.ink }}>
        ← {BLOG.allPosts}
      </Link>
      <header className="mt-8 mb-10 flex flex-col gap-4">
        <time dateTime={post.date} className="font-pixel text-xs text-muted">
          {formatDate(post.date).toUpperCase()}
        </time>
        <h1 className="m-0 font-display text-[36px] leading-tight font-bold tracking-tight sm:text-[48px]">{post.title}</h1>
        {post.tags && post.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Tags">
            {post.tags.map((tag) => (
              <li key={tag} className="rounded border-2 border-ink bg-card px-2.5 py-0.5 text-sm">
                {tag}
              </li>
            ))}
          </ul>
        )}
      </header>
      <div className="prose prose-lg max-w-none prose-headings:font-display prose-headings:text-ink prose-p:text-body prose-li:text-body prose-strong:text-ink prose-a:text-[#2f6a19]">
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>
    </article>
  );
}
