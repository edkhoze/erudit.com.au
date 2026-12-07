"use client";

// The game's place panels. All words come from the shared site copy in
// src/content/site.ts, so the website and the game always say the same thing.
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  BLOG,
  COMPANY,
  CONTACT,
  DIFFERENT,
  SECTIONS,
  SERVICE_ORDER,
  SERVICES,
  WHO_WE_ARE,
  type SectionId,
  type ServiceId,
} from "@/content/site";

export interface PostSummary {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
}

interface PlaceContent {
  section: string;
  title: string;
  body: ReactNode;
}

const P = ({ children }: { children: ReactNode }) => <p className="leading-relaxed text-[#d8d3c8]">{children}</p>;

function ServiceTabs({ initial }: { initial?: ServiceId }) {
  const [active, setActive] = useState<ServiceId>(initial ?? SERVICE_ORDER[0]);
  const info = SERVICES[active];
  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Services" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SERVICE_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={id === active}
            onClick={() => setActive(id)}
            className="flex h-11 items-center justify-center rounded-md border-2 px-2 text-sm font-semibold"
            style={{
              borderColor: SERVICES[id].color,
              background: id === active ? SERVICES[id].color : "transparent",
              color: id === active ? "#fff" : "#f4efe6",
            }}
          >
            {SERVICES[id].tab}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="flex flex-col gap-2 rounded-md border border-[#3a3f4b] p-4">
        <span className="font-semibold" style={{ color: info.color }}>
          {info.name}
        </span>
        <P>{info.text}</P>
      </div>
    </div>
  );
}

export function placeContent(id: SectionId, posts: PostSummary[], service?: ServiceId): PlaceContent {
  const { title: section, place: title } = SECTIONS[id];
  switch (id) {
    case "hq":
      return {
        section,
        title,
        body: (
          <>
            {WHO_WE_ARE.map((p) => (
              <P key={p}>{p}</P>
            ))}
          </>
        ),
      };
    case "workshop":
      return {
        section,
        title,
        body: (
          <ul className="flex list-disc flex-col gap-2 pl-5 text-[#d8d3c8]">
            {DIFFERENT.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        ),
      };
    case "market":
      return { section, title, body: <ServiceTabs key={service ?? "all"} initial={service} /> };
    case "news":
      return {
        section,
        title,
        body: (
          <div className="flex flex-col gap-4">
            <P>{BLOG.intro}</P>
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="flex flex-col gap-1 rounded-md border border-[#3a3f4b] p-4 hover:border-[#6cc04a]"
              >
                <span className="text-xs text-[#a7a296]">{post.date}</span>
                <span className="font-semibold text-[#f4efe6]">{post.title}</span>
                <span className="text-sm text-[#c4bfb4]">{post.excerpt}</span>
              </Link>
            ))}
            <Link href="/blog" className="text-[#6cc04a] hover:underline">
              {BLOG.allPosts} →
            </Link>
          </div>
        ),
      };
    case "phone":
      return {
        section,
        title,
        body: (
          <div className="flex flex-col gap-3">
            <P>{CONTACT.intro}</P>
            <a
              href={`mailto:${COMPANY.email}`}
              className="flex h-12 items-center justify-center rounded-md bg-[#e8453c] font-semibold text-white"
            >
              {CONTACT.emailLabel}
            </a>
            <span className="flex min-h-12 items-center justify-center rounded-md border border-dashed border-[#4a4f5e] px-3 text-center text-sm text-[#a7a296]">
              {CONTACT.formNote}
            </span>
          </div>
        ),
      };
  }
}
