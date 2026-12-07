import { describe, expect, it } from "vitest";
import { getPostData, getSortedPostsData } from "@/lib/posts";

// These run against the real Markdown files in content/blog, so a post
// with missing or malformed front matter fails the build early.
const posts = getSortedPostsData();

describe("blog posts", () => {
  it("finds at least one post", () => {
    expect(posts.length).toBeGreaterThan(0);
  });

  it("has a title, excerpt and valid ISO date on every post", () => {
    for (const p of posts) {
      expect(p.title, p.slug).toBeTruthy();
      expect(p.excerpt, p.slug).toBeTruthy();
      expect(p.date, p.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(p.date)), p.slug).toBe(false);
    }
  });

  it("dates no post in the future", () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const p of posts) expect(p.date <= today, `${p.slug} is dated ${p.date}`).toBe(true);
  });

  it("uses the company voice in titles", () => {
    for (const p of posts) expect(p.title, p.slug).not.toMatch(/^My\b/);
  });

  it("lists the newest post first", () => {
    const dates = posts.map((p) => p.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("loads a single post by slug, and returns null for an unknown one", () => {
    expect(getPostData(posts[0].slug)?.title).toBe(posts[0].title);
    expect(getPostData("no-such-post")).toBeNull();
  });
});
