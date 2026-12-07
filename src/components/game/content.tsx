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
  websites: "Website design, development and testing, for small and medium businesses and large corporates.",
  cloud:
    "Solution design and development on the leading cloud platforms (Azure and AWS) and some of the best DXPs and CMSs available (Sitecore and Optimizely).",
  architecture:
    "Reviews of existing and target-state architectures, with a focus on quality attributes and non-functional requirements such as performance and security.",
  security:
    "Hands-on assessments of how your solution performs and how well it stands up to cybersecurity threats in the age of AI.",
};

const TAB_LABEL: Record<ServiceId, string> = {
  websites: "Websites",
  cloud: "Cloud & DXP",
  architecture: "Architecture",
  security: "Security",
};

function ServiceTabs({ initial }: { initial?: ServiceId }) {
  const [active, setActive] = useState<ServiceId>(initial ?? "websites");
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
              Erudit is a boutique Australian IT consultancy with a global mindset. Don&apos;t let the word
              &ldquo;consultancy&rdquo; fool you: we do the work ourselves, and we&apos;re focused on tangible results for
              our clients, delivered on time and on budget.
            </P>
            <P>
              We specialise in websites for small businesses and large corporates, digital experience platforms
              (Sitecore and Optimizely), cloud (Azure and AWS), architecture, solution and cybersecurity reviews, and
              AI-enabled development and testing using custom LLM workflows and AI agents that run in your own
              environment.
            </P>
          </>
        ),
      };
    case "workshop":
      return {
        section: "What makes us different",
        title: "The Workshop",
        body: (
          <ul className="flex list-disc flex-col gap-2 pl-5 text-[#d8d3c8]">
            <li>Experience with some of the world&apos;s biggest businesses and busiest websites</li>
            <li>A hands-on, no-nonsense approach to delivery</li>
            <li>Deep expertise in good old-fashioned computer science, solution design and system architecture</li>
            <li>AI-enabled delivery that keeps our solutions cost-effective</li>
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
            <P>Notes from our work: what we&apos;re building, testing and learning.</P>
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
            <P>Tell us about your project.</P>
            <a
              href="mailto:hello@erudit.com.au"
              className="flex h-12 items-center justify-center rounded-md bg-[#e8453c] font-semibold text-white"
            >
              Email hello@erudit.com.au
            </a>
            <span className="flex h-12 items-center justify-center rounded-md border border-dashed border-[#4a4f5e] text-sm text-[#a7a296]">
              Send us a message (form coming soon)
            </span>
          </div>
        ),
      };
  }
}
