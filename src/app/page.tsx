import { Street } from "@/components/site/Street";
import { Contact, Different, LatestPosts, Services, WhoWeAre } from "@/components/site/HomeSections";
import { HERO } from "@/content/site";
import { getSortedPostsData } from "@/lib/posts";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const posts = getSortedPostsData().map(({ slug, title, date, excerpt }) => ({ slug, title, date, excerpt }));
  return (
    <>
      <section className="mx-auto flex max-w-[1200px] flex-col items-start gap-[22px] px-5 pt-10 pb-10 sm:px-8 sm:pt-16">
        <span className="font-pixel text-[13px] tracking-wide text-muted">{HERO.kicker.toUpperCase()}</span>
        <h1 className="m-0 max-w-[900px] font-display text-[40px] leading-[1.04] font-bold tracking-[-0.03em] sm:text-[56px] lg:text-[68px]">
          {HERO.headline}
        </h1>
        <p className="m-0 max-w-[640px] text-lg leading-relaxed text-body sm:text-[19px]">{HERO.lead}</p>
        <Link
          href="/play"
          className="retro-sm inline-flex h-[52px] items-center bg-amber px-6 font-bold text-ink no-underline hover:bg-[#ffc95f]"
        >
          {HERO.playLabel}
        </Link>
      </section>
      <Street />
      <WhoWeAre />
      <Different />
      <Services />
      <LatestPosts posts={posts} />
      <Contact />
    </>
  );
}
