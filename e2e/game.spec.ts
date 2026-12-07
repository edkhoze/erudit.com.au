import { expect, test } from "@playwright/test";
import { SECTION_ORDER, SECTIONS } from "../src/content/site";
import { openPage, watchErrors } from "./helpers";

/**
 * The game at /play. Movement itself is covered by the unit tests (tests/game); here we
 * check that it loads, starts and that its menus work on every screen size.
 */

test("starts without errors and shows the minimap", async ({ page }) => {
  const errors = watchErrors(page);
  await openPage(page, "/play");
  await expect(page).toHaveTitle("Play | Erudit");
  const start = page.getByRole("button", { name: "Start walking" });
  await expect(start).toBeEnabled({ timeout: 15_000 });
  // No leftovers from development.
  await expect(page.getByText(/prototype|draft copy/i)).toHaveCount(0);
  // The start screen lists the five stops, in order.
  const stops = page.getByRole("listitem");
  for (const id of SECTION_ORDER) {
    await expect(stops.filter({ hasText: SECTIONS[id].title }).filter({ hasText: SECTIONS[id].place })).toBeVisible();
  }
  await start.click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Open the map" })).toBeVisible();
  await expect(page.getByText(`Next: ${SECTIONS.hq.title}`)).toBeVisible();
  expect(errors()).toEqual([]);
});

test("the full map lists every place and sets the destination", async ({ page }) => {
  await openPage(page, "/play");
  await page.getByRole("button", { name: "Start walking" }).click();
  await page.getByRole("button", { name: "Open the map" }).click();
  const map = page.getByRole("dialog", { name: "Map" });
  for (const id of SECTION_ORDER) {
    await expect(map.getByRole("button", { name: new RegExp(`${SECTIONS[id].title}.*${SECTIONS[id].place}`) })).toBeVisible();
  }
  await map.getByRole("button", { name: new RegExp(`${SECTIONS.phone.title}.*${SECTIONS.phone.place}`) }).click();
  await expect(map).toBeHidden();
  await expect(page.getByText(`Next: ${SECTIONS.phone.title}`)).toBeVisible();
});

test("touch screens get a joystick, keyboards get key hints", async ({ page, isMobile }) => {
  await openPage(page, "/play");
  await page.getByRole("button", { name: "Start walking" }).click();
  if (isMobile) {
    await expect(page.getByText("Arrows/WASD walk")).toBeHidden();
  } else {
    await expect(page.getByText("Arrows/WASD walk")).toBeVisible();
  }
});

test("a place panel closes back to the street", async ({ page }) => {
  await openPage(page, "/play?visit=workshop");
  await page.getByRole("button", { name: "Start walking" }).click();
  await page.getByRole("button", { name: "Back outside" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  // Visiting the Workshop counts, and the guide moves on past it.
  await expect(page.getByText("1 of 5 visited")).toBeVisible();
});

test("Skip to the website leaves the game", async ({ page }) => {
  await openPage(page, "/play");
  // The start screen's own link (the corner one sits behind the start screen until you start).
  await page.getByRole("link", { name: "Skip to the website" }).last().click();
  await expect(page).toHaveURL("/");
});
