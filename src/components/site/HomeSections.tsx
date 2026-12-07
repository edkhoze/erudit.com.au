import Link from "next/link";
import type { ReactNode } from "react";
import {
  BLOG,
  COMPANY,
  CONTACT,
  DIFFERENT,
  SECTION_ORDER,
  SECTIONS,
  SERVICE_ORDER,
  SERVICES,
  WHO_WE_ARE,
  type SectionId,
} from "@/content/site";
import { formatDate } from "@/lib/dates";
import type { Post } from "@/lib/posts";

/** "STOP 1 · ERUDIT HQ": ties each section to its place in the game. */
export function StopLabel({ id }: { id: SectionId }) {
  const s = SECTIONS[id];
  return (
    <span className="font-pixel text-[13px]" style={{ color: s.ink }}>
      STOP {SECTION_ORDER.indexOf(id) + 1} · {s.place.toUpperCase()}
    </span>
  );
}

function Heading({ id, as: Tag = "h2" }: { id: SectionId; as?: "h1" | "h2" }) {
  return (
    <Tag className="m-0 font-display text-[34px] leading-tight font-bold tracking-tight sm:text-[44px]">
      {SECTIONS[id].title}
    </Tag>
  );
}

function Band({ id, tone, children }: { id: SectionId; tone?: string; children: ReactNode }) {
  return (
    <section id={SECTIONS[id].anchor} className={`scroll-mt-4 ${tone ?? ""}`}>
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-[88px]">{children}</div>
    </section>
  );
}

/** Section label and heading. In a row layout, give it a share of the width with `className`. */
function SplitHead({ id, className = "", children }: { id: SectionId; className?: string; children?: ReactNode }) {
  return (
    <div className={`flex flex-col gap-2.5 ${className}`}>
      <StopLabel id={id} />
      <Heading id={id} />
      {children}
    </div>
  );
}

export function WhoWeAre() {
  return (
    <Band id="hq">
      <div className="flex flex-wrap gap-12">
        <SplitHead className="flex-[1_1_280px]" id="hq" />
        <div className="flex flex-[2_1_520px] flex-col gap-[18px] text-lg leading-[1.7] text-body">
          {WHO_WE_ARE.map((p) => (
            <p key={p} className="m-0">
              {p}
            </p>
          ))}
        </div>
      </div>
    </Band>
  );
}

export function Different() {
  return (
    <Band id="workshop" tone="bg-sand">
      <div className="flex flex-col gap-9">
        <SplitHead id="workshop" />
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DIFFERENT.map((point) => (
            <li key={point} className="retro bg-card p-6 text-[17px] leading-[1.55]">
              {point}
            </li>
          ))}
        </ul>
      </div>
    </Band>
  );
}

export function Services() {
  return (
    <Band id="market">
      <div className="flex flex-col gap-9">
        <SplitHead id="market" />
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_ORDER.map((id) => (
            <li key={id} id={`service-${id}`} className="overflow-hidden rounded border-2 border-ink bg-card">
              <div
                aria-hidden="true"
                className="h-11 border-b-2 border-ink"
                style={{ background: `repeating-linear-gradient(90deg, ${SERVICES[id].color} 0 18px, #fffaf0 18px 36px)` }}
              />
              <div className="flex flex-col gap-2 p-[22px]">
                <h3 className="m-0 font-display text-[22px] font-bold">{SERVICES[id].name}</h3>
                <p className="m-0 text-base leading-relaxed text-body">{SERVICES[id].text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Band>
  );
}

export function LatestPosts({ posts }: { posts: Pick<Post, "slug" | "title" | "date" | "excerpt">[] }) {
  return (
    <Band id="news" tone="bg-meadow">
      <div className="flex flex-wrap items-start gap-12">
        <SplitHead className="flex-[1_1_280px]" id="news">
          <p className="m-0 text-[17px] leading-relaxed text-body">{BLOG.intro}</p>
          <Link href="/blog" className="font-bold" style={{ color: SECTIONS.news.ink }}>
            {BLOG.allPosts} →
          </Link>
        </SplitHead>
        <div className="flex flex-[2_1_520px] flex-col gap-6">
          {posts.slice(0, 3).map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </Band>
  );
}

export function PostCard({ post, level = "h3" }: { post: Pick<Post, "slug" | "title" | "date" | "excerpt">; level?: "h2" | "h3" }) {
  const Title = level;
  return (
    <article className="retro relative flex flex-col gap-2.5 bg-card p-7">
      <time dateTime={post.date} className="font-pixel text-xs text-muted">
        {formatDate(post.date).toUpperCase()}
      </time>
      <Title className="m-0 font-display text-[26px] leading-tight font-bold">
        <Link href={`/blog/${post.slug}`} className="text-ink no-underline after:absolute after:inset-0 hover:underline">
          {post.title}
        </Link>
      </Title>
      <p className="m-0 text-base leading-relaxed text-body">{post.excerpt}</p>
      <span aria-hidden="true" className="font-bold" style={{ color: SECTIONS.news.ink }}>
        {BLOG.readPost}
      </span>
    </article>
  );
}

export function Contact() {
  return (
    <Band id="phone">
      <div className="flex flex-wrap gap-12">
        <SplitHead className="flex-[1_1_280px]" id="phone">
          <p className="m-0 text-[17px] leading-relaxed text-body">{CONTACT.intro}</p>
        </SplitHead>
        <div className="flex flex-[1_1_420px] flex-col items-start gap-4">
          <a
            href={`mailto:${COMPANY.email}`}
            className="retro-sm inline-flex h-[52px] items-center px-[22px] font-bold text-white no-underline"
            style={{ background: SECTIONS.phone.ink }}
          >
            {CONTACT.emailLabel}
          </a>
          <p className="m-0 text-sm text-muted">{CONTACT.formNote}</p>
        </div>
      </div>
    </Band>
  );
}
