import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { SECTION_DESCRIPTIONS, SECTION_ORDER, SECTIONS, SERVICE_ORDER, SERVICES } from "@/content/site";
import { getSortedPostsData } from "@/lib/posts";
import { OG_IMAGE, SITE_URL, sectionMetadata } from "@/lib/seo";

describe("section pages", () => {
  it("each have their own unique path", () => {
    const paths = SECTION_ORDER.map((id) => SECTIONS[id].path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) expect(p).toMatch(/^\/[a-z-]+$/);
  });

  it("give every service a unique anchor on the services page", () => {
    const slugs = SERVICE_ORDER.map((id) => SERVICES[id].slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z-]+$/);
  });

  it("have a title, description and canonical URL", () => {
    for (const id of SECTION_ORDER) {
      const m = sectionMetadata(id);
      expect(m.title).toBe(`${SECTIONS[id].title} | Erudit`);
      expect(m.description).toBe(SECTION_DESCRIPTIONS[id]);
      expect(m.description!.length, id).toBeGreaterThan(30);
      expect(m.description!.length, `${id} description is too long for search results`).toBeLessThanOrEqual(240);
      expect(m.alternates?.canonical).toBe(SECTIONS[id].path);
    }
  });

  it("keep the social preview image (setting openGraph would otherwise drop it)", () => {
    for (const id of SECTION_ORDER) {
      expect((sectionMetadata(id).openGraph as { images: unknown[] }).images, id).toEqual([OG_IMAGE]);
    }
    expect(OG_IMAGE).toMatchObject({ url: "/opengraph-image", width: 1200, height: 630 });
  });
});

describe("sitemap and robots", () => {
  const urls = sitemap().map((e) => e.url);

  it("list the home page, every section page, the game and every post", () => {
    expect(urls).toContain(SITE_URL);
    for (const id of SECTION_ORDER) expect(urls).toContain(`${SITE_URL}${SECTIONS[id].path}`);
    expect(urls).toContain(`${SITE_URL}/play`);
    for (const post of getSortedPostsData()) expect(urls).toContain(`${SITE_URL}/blog/${post.slug}`);
  });

  it("have no duplicates", () => {
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("let crawlers in and point them at the sitemap", () => {
    const r = robots();
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    expect(r.rules).toEqual({ userAgent: "*", allow: "/" });
  });
});
