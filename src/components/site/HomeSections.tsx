import Link from "next/link";
import type { ReactNode } from "react";
import { ContactForm } from "@/components/ContactForm";
import {
  BLOG,
  COMPANY,
  CONTACT,
  DIFFERENT,
  SECTION_ORDER,
  SECTIONS,
  SERVICE_ORDER,
  SERVICES,
  TOUR,
  WHO_WE_ARE,
  type SectionId,
} from "@/content/site";
import { formatDate } from "@/lib/dates";
import type { Post } from "@/lib/posts";

/**
 * The five sections. Each renders either as a band on the home page, or as the whole of its
 * own page (`asPage`): then its title is the page's h1 and the tour links follow it.
 */
interface SectionProps {
  asPage?: boolean;
}

/** "STOP 1 · ERUDIT HQ": ties each section to its place in the game. */
export function StopLabel({ id }: { id: SectionId }) {
  const s = SECTIONS[id];
  return (
    <span className="font-pixel text-[13px]" style={{ color: s.ink }}>
      STOP {SECTION_ORDER.indexOf(id) + 1} · {s.place.toUpperCase()}
    </span>
  );
}

function Heading({ id, asPage }: { id: SectionId; asPage?: boolean }) {
  const Tag = asPage ? "h1" : "h2";
  return (
    <Tag
      className={`m-0 font-display leading-tight font-bold tracking-tight ${asPage ? "text-[40px] sm:text-[52px]" : "text-[34px] sm:text-[44px]"}`}
    >
      {SECTIONS[id].title}
    </Tag>
  );
}

function Band({ id, tone, asPage, children }: { id: SectionId; tone?: string; asPage?: boolean; children: ReactNode }) {
  return (
    <section id={SECTIONS[id].anchor} className={`scroll-mt-4 ${tone ?? ""} ${asPage ? "flex-1" : ""}`}>
      <div className={`mx-auto max-w-[1200px] px-5 sm:px-8 ${asPage ? "py-12 sm:py-16" : "py-16 sm:py-[88px]"}`}>
        {children}
        {asPage && <TourLinks id={id} />}
      </div>
    </section>
  );
}

/** Section label and heading. In a row layout, give it a share of the width with `className`. */
function SplitHead({
  id,
  asPage,
  className = "",
  children,
}: {
  id: SectionId;
  asPage?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-2.5 ${className}`}>
      <StopLabel id={id} />
      <Heading id={id} asPage={asPage} />
      {children}
    </div>
  );
}

/** At the end of a section page: into the game, and on to the next stop. */
export function TourLinks({ id }: { id: SectionId }) {
  const i = SECTION_ORDER.indexOf(id);
  const next = SECTION_ORDER[i + 1];
  return (
    <nav aria-label="Tour" className="mt-14 flex flex-wrap items-center gap-4 border-t-2 border-dashed border-ink/30 pt-8">
      {next ? (
        <Link
          href={SECTIONS[next].path}
          className="retro-sm inline-flex min-h-12 items-center gap-2 bg-card px-5 py-2 font-bold text-ink no-underline hover:bg-white"
        >
          <span className="text-muted">{TOUR.nextStop}:</span> {SECTIONS[next].title} →
        </Link>
      ) : (
        <Link
          href="/"
          className="retro-sm inline-flex min-h-12 items-center bg-card px-5 py-2 font-bold text-ink no-underline hover:bg-white"
        >
          {TOUR.backToStart}
        </Link>
      )}
      <Link href={`/play?visit=${id}`} className="inline-flex min-h-12 items-center font-bold underline underline-offset-4" style={{ color: SECTIONS[id].ink }}>
        {TOUR.seeInGame}
      </Link>
    </nav>
  );
}

export function WhoWeAre({ asPage }: SectionProps) {
  return (
    <Band id="hq" asPage={asPage}>
      <div className="flex flex-wrap gap-12">
        <SplitHead className="flex-[1_1_280px]" id="hq" asPage={asPage} />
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

export function Different({ asPage }: SectionProps) {
  return (
    <Band id="workshop" tone="bg-sand" asPage={asPage}>
      <div className="flex flex-col gap-9">
        <SplitHead id="workshop" asPage={asPage} />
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

export function Services({ asPage }: SectionProps) {
  const ServiceTitle = asPage ? "h2" : "h3";
  return (
    <Band id="market" asPage={asPage}>
      <div className="flex flex-col gap-9">
        <SplitHead id="market" asPage={asPage} />
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_ORDER.map((id) => (
            <li
              key={id}
              id={asPage ? SERVICES[id].slug : undefined}
              data-service={id}
              className="scroll-mt-4 overflow-hidden rounded border-2 border-ink bg-card"
            >
              <div
                aria-hidden="true"
                className="h-11 border-b-2 border-ink"
                style={{ background: `repeating-linear-gradient(90deg, ${SERVICES[id].color} 0 18px, #fffaf0 18px 36px)` }}
              />
              <div className="flex flex-col gap-2 p-[22px]">
                <ServiceTitle className="m-0 font-display text-[22px] font-bold">{SERVICES[id].name}</ServiceTitle>
                <p className="m-0 text-base leading-relaxed text-body">{SERVICES[id].text}</p>
                {asPage && (
                  <Link
                    href={`/play?visit=market&service=${id}`}
                    className="mt-1 text-sm font-bold underline underline-offset-4"
                    style={{ color: SECTIONS.market.ink }}
                  >
                    {TOUR.seeInGame}
                    <span className="sr-only">: {SERVICES[id].name}</span>
                  </Link>
                )}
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

export function Contact({ asPage }: SectionProps) {
  return (
    <Band id="phone" asPage={asPage}>
      <div className="flex flex-wrap gap-12">
        <SplitHead className="flex-[1_1_280px]" id="phone" asPage={asPage}>
          <p className="m-0 text-[17px] leading-relaxed text-body">{CONTACT.intro}</p>
          <a
            href={`mailto:${COMPANY.email}`}
            className="retro-sm mt-2 inline-flex min-h-[52px] items-center self-start px-[22px] py-2 font-bold break-all text-white no-underline"
            style={{ background: SECTIONS.phone.ink }}
          >
            {CONTACT.emailLabel}
          </a>
        </SplitHead>
        <div className="flex flex-[1_1_420px] flex-col gap-3">
          <p className="m-0 font-display text-xl font-bold">{CONTACT.form.title}</p>
          <ContactForm source="website" theme="light" />
        </div>
      </div>
    </Band>
  );
}
