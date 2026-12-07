import { expect, test } from "@playwright/test";
import { SECTION_ORDER, SECTIONS } from "../src/content/site";
import { openPage } from "./helpers";

/**
 * Visual regression tests. Every screenshot test lives in this file, inside the "visual" group:
 * CI skips that group by name, because the baselines are recorded on Windows.
 * Each screenshot is compared against the baseline in
 * e2e/__screenshots__/<platform>/<project>/. After an intentional design change, run
 * `npm run test:e2e:update` and commit the new images.
 *
 * The footer's copyright year is masked, so the new year doesn't fail every shot.
 * The game is not screenshotted: WebGL output differs between machines and GPUs.
 */

test.describe("visual", () => {
  test("home: full page", async ({ page }) => {
    await openPage(page);
    await expect(page).toHaveScreenshot("home-full.png", {
      fullPage: true,
      mask: [page.getByTestId("copyright")],
    });
  });

  test("home: first screen", async ({ page }) => {
    await openPage(page);
    await expect(page).toHaveScreenshot("home-first-screen.png");
  });

  for (const id of SECTION_ORDER) {
    test(`home section: ${SECTIONS[id].title}`, async ({ page }) => {
      await openPage(page);
      // Clip from a full-page capture rather than scrolling: scrolling can land on fractional
      // pixel offsets, which shifts text anti-aliasing between runs.
      const box = await page.locator(`#${SECTIONS[id].anchor}`).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height };
      });
      await expect(page).toHaveScreenshot(`section-${SECTIONS[id].anchor}.png`, { fullPage: true, clip: box });
    });
  }

  for (const id of SECTION_ORDER.filter((s) => s !== "news")) {
    test(`page: ${SECTIONS[id].path}`, async ({ page }) => {
      await openPage(page, SECTIONS[id].path);
      await expect(page).toHaveScreenshot(`page${SECTIONS[id].path.replace("/", "-")}.png`, {
        fullPage: true,
        mask: [page.getByTestId("copyright")],
      });
    });
  }

  test("blog index", async ({ page }) => {
    await openPage(page, "/blog");
    await expect(page).toHaveScreenshot("blog-index.png", { fullPage: true, mask: [page.getByTestId("copyright")] });
  });

  test("blog post: first screen", async ({ page }) => {
    await openPage(page, "/blog/antigravity");
    await page.waitForFunction(() => Array.from(document.images).every((img) => img.complete));
    await expect(page).toHaveScreenshot("blog-post.png");
  });

  test("not found page", async ({ page }) => {
    await openPage(page, "/this-page-does-not-exist");
    await expect(page).toHaveScreenshot("not-found.png");
  });

  test("social preview image", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "The image is the same at every screen size");
    await page.goto("/opengraph-image");
    await expect(page).toHaveScreenshot("social-preview.png");
  });
});
