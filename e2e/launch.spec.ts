import { expect, test } from "@playwright/test";
import { HERO, SECTIONS } from "../src/content/site";
import { openPage } from "./helpers";

/**
 * Launch basics: security headers, the www redirect and the social preview image.
 * (The image's screenshot is with the other screenshots, in visual.spec.ts.)
 * These don't depend on the screen size, so they run once (desktop project).
 */

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Server checks only need to run once");
});

for (const path of ["/", SECTIONS.market.path, "/blog/antigravity", "/play", "/this-page-does-not-exist"]) {
  test(`${path} is served with the security headers`, async ({ request }) => {
    const res = await request.get(path);
    const h = res.headers();
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["permissions-policy"]).toContain("camera=()");
  });
}

test("www.erudit.com.au redirects to erudit.com.au, keeping the path", async ({ request }) => {
  const res = await request.get("/about?x=1", { headers: { host: "www.erudit.com.au" }, maxRedirects: 0 });
  expect(res.status()).toBe(308);
  expect(res.headers()["location"]).toBe("https://erudit.com.au/about?x=1");
});

test("the bare domain is not redirected", async ({ request }) => {
  const res = await request.get("/about", { maxRedirects: 0 });
  expect(res.status()).toBe(200);
});

for (const path of ["/", SECTIONS.hq.path, "/blog/antigravity"]) {
  test(`${path} has a social preview image and a large card`, async ({ page, request }) => {
    await openPage(page, path);
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(og).toMatch(/^https:\/\/erudit\.com\.au\/opengraph-image/);
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute("content", "630");
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", new RegExp(HERO.headline));
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");

    // The image itself is served locally under the same path.
    const img = await request.get(new URL(og!).pathname + new URL(og!).search);
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toBe("image/png");
  });
}

test("pages use the new street icons, and the old icon is gone", async ({ page, request }) => {
  await openPage(page, "/");
  const icon = await page.locator('link[rel="icon"][type="image/svg+xml"]').getAttribute("href");
  const apple = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
  expect(icon).toMatch(/^\/icon\.svg/);
  expect(apple).toMatch(/^\/apple-icon\.png/);
  expect((await request.get(icon!)).headers()["content-type"]).toContain("image/svg+xml");
  expect((await request.get(apple!)).headers()["content-type"]).toBe("image/png");
  expect((await request.get("/icon.png")).status()).toBe(404);
});

test("the LinkedIn logo files are not on the website", async ({ request }) => {
  for (const f of ["erudit-logo-300.png", "linkedin-cover.png", "erudit-logo.svg"]) {
    expect((await request.get(`/brand/${f}`)).status(), f).toBe(404);
  }
});
