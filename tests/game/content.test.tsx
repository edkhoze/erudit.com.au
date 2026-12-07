import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { placeContent, type PostSummary } from "@/components/game/content";
import { PLACE_INFO, PLACE_ORDER, SERVICE_INFO, SERVICE_ORDER } from "@/components/game/map";
import { BLOG, COMPANY, CONTACT, DIFFERENT, SECTIONS, SERVICES, WHO_WE_ARE } from "@/content/site";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const posts: PostSummary[] = [{ slug: "first-post", title: "First post", date: "2025-11-27", excerpt: "An excerpt." }];

/** Visible text of a panel, with HTML entities decoded. */
const text = (node: ReactNode) =>
  renderToStaticMarkup(<>{node}</>)
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ");

describe("game panels", () => {
  it("take every place's name and section from the shared copy", () => {
    for (const id of PLACE_ORDER) {
      const c = placeContent(id, posts);
      expect(c.section).toBe(SECTIONS[id].title);
      expect(c.title).toBe(SECTIONS[id].place);
      expect(PLACE_INFO[id]).toEqual({ name: SECTIONS[id].place, section: SECTIONS[id].title, color: SECTIONS[id].color });
    }
  });

  it("show exactly the website's words", () => {
    const expected: Record<string, string[]> = {
      hq: WHO_WE_ARE,
      workshop: DIFFERENT,
      news: [BLOG.intro],
      phone: [CONTACT.intro, CONTACT.emailLabel, CONTACT.form.title, CONTACT.form.privacy],
    };
    for (const [id, lines] of Object.entries(expected)) {
      const body = text(placeContent(id as (typeof PLACE_ORDER)[number], posts).body);
      for (const line of lines) expect(body, id).toContain(line);
    }
  });

  it("offers email on the contact panel", () => {
    expect(renderToStaticMarkup(<>{placeContent("phone", posts).body}</>)).toContain(`href="mailto:${COMPANY.email}"`);
  });

  it("link every blog post from the newsstand", () => {
    const html = renderToStaticMarkup(<>{placeContent("news", posts).body}</>);
    expect(html).toContain('href="/blog/first-post"');
    expect(html).toContain('href="/blog"');
  });

  it("open the market on the stall the visitor walked up to, with that service's text", () => {
    for (const id of SERVICE_ORDER) {
      const body = text(placeContent("market", posts, id).body);
      expect(body).toContain(SERVICES[id].name);
      expect(body).toContain(SERVICES[id].text);
      expect(SERVICE_INFO[id].name).toBe(SERVICES[id].name);
    }
  });
});
