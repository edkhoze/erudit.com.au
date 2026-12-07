import type { Page } from "@playwright/test";

/** FormWit, which receives contact form messages. Blocked in every test; see mockFormWit(). */
export const FORMWIT = /app\.formwit\.com\/api\//;

/**
 * Load a page in a deterministic state:
 * - Vercel Analytics and Speed Insights blocked, so test runs never send anything
 *   (and their scripts, which only exist on Vercel, don't log 404s)
 * - FormWit blocked, so no test ever sends a real contact message
 * - smooth scrolling off, so "scrolls to the section" checks don't race the animation
 * - web fonts fully loaded before any check or screenshot
 */
export async function openPage(page: Page, url = "/") {
  await page.route(/\/_vercel\//, (route) => route.abort());
  await page.route(FORMWIT, (route) => route.abort());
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

/**
 * Stand in for FormWit. Returns the JSON body of every message "sent", so tests can check
 * them; nothing reaches the real service. Call after openPage(): later routes take priority.
 */
export async function mockFormWit(
  page: Page,
  reply: { status: number; body?: object } | "network-error" = { status: 200, body: { success: true } },
) {
  const sent: Record<string, string>[] = [];
  await page.route(FORMWIT, async (route) => {
    sent.push(JSON.parse(route.request().postData() ?? "{}"));
    if (reply === "network-error") return route.abort("internetdisconnected");
    await route.fulfill({ status: reply.status, json: reply.body ?? {} });
  });
  return sent;
}
