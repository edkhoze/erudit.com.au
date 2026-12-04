"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { SERVICE_INFO, SERVICE_ORDER, type PlaceId, type ServiceId } from "./map";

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

const SERVICES: Record<ServiceId, string> = {
  sitecore:
    "Enterprise-grade content management and digital experience platform implementation, upgrades and optimisation.",
  dotnet: "Robust, scalable and secure software solutions built on .NET, using the latest AI tools.",
  azure: "Cloud-native architecture, migration, solution development and optimisation on Microsoft Azure.",
  digital: "Helping you make sense of a rapidly changing digital landscape.",
};

const TAB_LABEL: Record<ServiceId, string> = { sitecore: "Sitecore", dotnet: ".NET", azure: "Azure", digital: "Digital" };

function ServiceTabs({ initial }: { initial?: ServiceId }) {
  const [active, setActive] = useState<ServiceId>(initial ?? "sitecore");
  const info = SERVICE_INFO[active];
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
              borderColor: SERVICE_INFO[id].color,
              background: id === active ? SERVICE_INFO[id].color : "transparent",
              color: id === active ? "#fff" : "#f4efe6",
            }}
          >
            {TAB_LABEL[id]}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="flex flex-col gap-2 rounded-md border border-[#3a3f4b] p-4">
        <span className="font-semibold" style={{ color: info.color }}>
          {info.name}
        </span>
        <P>{SERVICES[active]}</P>
        <P>Case studies, typical engagements and pricing approach will live here.</P>
      </div>
    </div>
  );
}

export function placeContent(id: PlaceId, posts: PostSummary[], service?: ServiceId): PlaceContent {
  switch (id) {
    case "hq":
      return {
        section: "Who we are",
        title: "Erudit HQ",
        body: (
          <>
            <P>
              Erudit is an Australian IT consultancy. A senior lead runs every engagement, and we bring in trusted
              specialists when a project needs more hands.
            </P>
            <P>We work across Sitecore, .NET, Azure and digital marketing, from architecture to delivery.</P>
          </>
        ),
      };
    case "workshop":
      return {
        section: "What makes us different",
        title: "The Workshop",
        body: (
          <ul className="flex list-disc flex-col gap-2 pl-5 text-[#d8d3c8]">
            <li>Senior people only: the person you talk to is the person doing the work.</li>
            <li>AI-assisted development and content management, used where it saves you time and money.</li>
            <li>We fix long-standing issues in existing solutions, not just build new ones.</li>
            <li>Solution design and architecture that your own team can maintain.</li>
          </ul>
        ),
      };
    case "market":
      return {
        section: "Services",
        title: "The Market",
        body: <ServiceTabs key={service ?? "all"} initial={service} />,
      };
    case "news":
      return {
        section: "Blog",
        title: "The Newsstand",
        body: (
          <div className="flex flex-col gap-4">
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
              All posts →
            </Link>
          </div>
        ),
      };
    case "phone":
      return {
        section: "Contact",
        title: "The Phone Box",
        body: (
          <div className="flex flex-col gap-3">
            <a
              href="mailto:hello@erudit.com.au"
              className="flex h-12 items-center justify-center rounded-md bg-[#e8453c] font-semibold text-white"
            >
              Email hello@erudit.com.au
            </a>
            <span className="flex h-12 items-center justify-center rounded-md border border-dashed border-[#4a4f5e] text-sm text-[#a7a296]">
              Book a call (coming next)
            </span>
            <span className="flex h-12 items-center justify-center rounded-md border border-dashed border-[#4a4f5e] text-sm text-[#a7a296]">
              Send a message (coming next)
            </span>
          </div>
        ),
      };
  }
}
