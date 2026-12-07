import { expect, test } from "@playwright/test";
import { HERO, META, SECTION_ORDER, SECTIONS } from "../src/content/site";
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

test("header links go to their sections and the blog", async ({ page }) => {
  await openPage(page);
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const id of SECTION_ORDER.filter((s) => s !== "news")) {
    await nav.getByRole("link", { name: SECTIONS[id].navLabel, exact: true }).click();
    await expect(page.locator(`#${SECTIONS[id].anchor}`)).toBeInViewport();
  }
  await nav.getByRole("link", { name: SECTIONS.news.navLabel, exact: true }).click();
  await expect(page).toHaveURL("/blog");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SECTIONS.news.title);
});

test("each building on the street leads to its section", async ({ page }) => {
  await openPage(page);
  const street = page.getByRole("list", { name: "Places in the Erudit town" });
  await street.getByRole("link", { name: new RegExp(SECTIONS.market.title) }).click();
  await expect(page.locator(`#${SECTIONS.market.anchor}`)).toBeInViewport();
  await street.getByRole("link", { name: new RegExp(SECTIONS.phone.title) }).click();
  await expect(page.locator(`#${SECTIONS.phone.anchor}`)).toBeInViewport();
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

for (const url of ["/", "/blog", "/blog/antigravity"]) {
  test(`no horizontal scrolling on ${url}`, async ({ page }) => {
    await openPage(page, url);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, "page is wider than the screen").toBeLessThanOrEqual(0);
  });
}
