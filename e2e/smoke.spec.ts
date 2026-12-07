import { expect, test } from "@playwright/test";
import { HERO, META, SECTION_DESCRIPTIONS, SECTION_ORDER, SECTIONS, TOUR } from "../src/content/site";
import { openPage, watchErrors } from "./helpers";

/** Behaviour checks: things that should keep working whatever the design. */

test("home page loads with title, meta tags and no console errors", async ({ page }) => {
  const errors = watchErrors(page);
  await openPage(page);

  await expect(page).toHaveTitle(META.title);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(HERO.headline);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", META.description);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", META.title);
  await expect(page.locator("html")).toHaveAttribute("lang", "en-AU");
  expect(errors()).toEqual([]);
});

test("every section is on the home page", async ({ page }) => {
  await openPage(page);
  for (const id of SECTION_ORDER) {
    const section = page.locator(`#${SECTIONS[id].anchor}`);
    await expect(section).toBeAttached();
    await expect(section.getByRole("heading", { level: 2, name: SECTIONS[id].title })).toBeAttached();
  }
});

test("header links open each section's page and mark it as current", async ({ page }) => {
  await openPage(page);
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const id of SECTION_ORDER) {
    const link = nav.getByRole("link", { name: SECTIONS[id].navLabel, exact: true });
    await link.click();
    await expect(page).toHaveURL(SECTIONS[id].path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(SECTIONS[id].title);
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  }
});

test("each building on the street opens its page", async ({ page }) => {
  await openPage(page);
  const street = page.getByRole("list", { name: "Places in the Erudit town" });
  for (const id of ["market", "phone"] as const) {
    await street.getByRole("link", { name: new RegExp(SECTIONS[id].title) }).click();
    await expect(page).toHaveURL(SECTIONS[id].path);
    await page.goBack();
  }
});

for (const id of SECTION_ORDER) {
  test(`${SECTIONS[id].path} has its own title, description and canonical URL`, async ({ page }) => {
    const errors = watchErrors(page);
    await openPage(page, SECTIONS[id].path);
    await expect(page).toHaveTitle(`${SECTIONS[id].title} | Erudit`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", SECTION_DESCRIPTIONS[id]);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://erudit.com.au${SECTIONS[id].path}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    expect(errors()).toEqual([]);
  });
}

test("the tour links walk through every page in order, then back to the start", async ({ page }) => {
  await openPage(page, SECTIONS[SECTION_ORDER[0]].path);
  for (const next of SECTION_ORDER.slice(1)) {
    await page.getByRole("navigation", { name: "Tour" }).getByRole("link", { name: new RegExp(SECTIONS[next].title) }).click();
    await expect(page).toHaveURL(SECTIONS[next].path);
  }
  await page.getByRole("link", { name: TOUR.backToStart }).click();
  await expect(page).toHaveURL("/");
});

test("See it in the game opens that place in the game", async ({ page }) => {
  await openPage(page, SECTIONS.workshop.path);
  await page.getByRole("navigation", { name: "Tour" }).getByRole("link", { name: TOUR.seeInGame }).click();
  await expect(page).toHaveURL("/play?visit=workshop");
  await page.getByRole("button", { name: "Start walking" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { level: 2 })).toHaveText(SECTIONS.workshop.place);
});

test("sitemap and robots.txt are served", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const id of SECTION_ORDER) expect(sitemap).toContain(`<loc>https://erudit.com.au${SECTIONS[id].path}</loc>`);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Sitemap: https://erudit.com.au/sitemap.xml");
});

test("Play the tour opens the game", async ({ page }) => {
  await openPage(page);
  await page.getByRole("link", { name: HERO.playLabel }).first().click();
  await expect(page).toHaveURL("/play");
  await expect(page.getByRole("button", { name: /Start walking|Loading|Couldn't load/ })).toBeVisible();
});

test("blog lists posts and opens one", async ({ page }) => {
  const errors = watchErrors(page);
  await openPage(page, "/blog");
  const first = page.getByRole("article").first().getByRole("link");
  const title = (await first.textContent())!.trim();
  await first.click();
  await expect(page).toHaveURL(/\/blog\/.+/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  await expect(page).toHaveTitle(`${title} | Erudit`);
  await page.getByRole("link", { name: /All posts/ }).click();
  await expect(page).toHaveURL("/blog");
  expect(errors()).toEqual([]);
});

test("all images on a blog post load", async ({ page }) => {
  await openPage(page, "/blog/antigravity");
  await page.locator("footer").scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.src),
  );
  expect(broken).toEqual([]);
});

test("unknown URLs show the Not Found page", async ({ page }) => {
  for (const url of ["/no-such-page", "/blog/no-such-post"]) {
    const res = await page.goto(url);
    expect(res?.status(), url).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  }
  await page.getByRole("link", { name: "Back to the home page" }).click();
  await expect(page).toHaveURL("/");
});

for (const url of ["/", ...SECTION_ORDER.map((id) => SECTIONS[id].path), "/blog/antigravity"]) {
  test(`no horizontal scrolling on ${url}`, async ({ page }) => {
    await openPage(page, url);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, "page is wider than the screen").toBeLessThanOrEqual(0);
  });
}
