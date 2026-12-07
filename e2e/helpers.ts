import type { Page } from "@playwright/test";

/**
 * Load a page in a deterministic state:
 * - Vercel Analytics and Speed Insights blocked, so test runs never send anything
 *   (and their scripts, which only exist on Vercel, don't log 404s)
 * - smooth scrolling off, so "scrolls to the section" checks don't race the animation
 * - web fonts fully loaded before any check or screenshot
 */
export async function openPage(page: Page, url = "/") {
  await page.route(/\/_vercel\//, (route) => route.abort());
  await page.goto(url);
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  await page.evaluate(() => document.fonts.ready);
}

/** Width at which the header fits on one row (Tailwind `md`). */
export const ONE_ROW_HEADER_MIN_WIDTH = 768;

/** Collect console errors and uncaught exceptions while a test runs. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
  page.on("pageerror", (err) => errors.push(err.message));
  // Blocked analytics requests show up as failed loads: not real errors.
  return () => errors.filter((e) => !/_vercel|ERR_FAILED|net::ERR_ABORTED/i.test(e));
}

/** Normalise whitespace, so text checks don't depend on line wrapping. */
export const squash = (s: string) => s.replace(/\s+/g, " ").trim();
