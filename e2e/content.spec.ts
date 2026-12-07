import { expect, test, type Page } from "@playwright/test";
import {
  BLOG,
  COMPANY,
  CONTACT,
  DIFFERENT,
  SECTION_ORDER,
  SECTIONS,
  SERVICE_ORDER,
  SERVICES,
  TOUR,
  WHO_WE_ARE,
  type SectionId,
} from "../src/content/site";
import { openPage, squash } from "./helpers";

/**
 * The website and the game must say the same thing. Both read src/content/site.ts; these
 * tests check that every sentence from it actually shows up in both places.
 */

/** The copy each section must show, on the website and in the game's panel. */
const COPY: Record<SectionId, string[]> = {
  hq: WHO_WE_ARE,
  workshop: DIFFERENT,
  market: SERVICE_ORDER.map((id) => SERVICES[id].text),
  news: [BLOG.intro],
  phone: [CONTACT.intro, CONTACT.emailLabel, CONTACT.form.title, CONTACT.form.privacy],
};

const textOf = async (page: Page, selector: string) => squash((await page.locator(selector).innerText()) ?? "");

test.describe("website", () => {
  for (const id of SECTION_ORDER) {
    test(`home page shows the ${SECTIONS[id].title} copy`, async ({ page }) => {
      await openPage(page);
      const text = await textOf(page, `#${SECTIONS[id].anchor}`);
      expect(text).toContain(SECTIONS[id].title);
      expect(text).toContain(SECTIONS[id].place.toUpperCase());
      for (const line of COPY[id]) expect(text).toContain(squash(line));
    });
  }

  for (const id of SECTION_ORDER) {
    test(`${SECTIONS[id].path} shows the ${SECTIONS[id].title} copy`, async ({ page }) => {
      await openPage(page, SECTIONS[id].path);
      const text = squash(await page.locator("main").innerText());
      expect(text).toContain(SECTIONS[id].title);
      for (const line of COPY[id]) expect(text).toContain(squash(line));
    });
  }

  test("each service has an anchor on the services page", async ({ page }) => {
    for (const id of SERVICE_ORDER) {
      await openPage(page, `${SECTIONS.market.path}#${SERVICES[id].slug}`);
      await expect(page.locator(`#${SERVICES[id].slug}`)).toBeInViewport();
      await expect(page.locator(`#${SERVICES[id].slug}`).getByRole("heading", { level: 2 })).toHaveText(SERVICES[id].name);
    }
  });

  test("home page names every service", async ({ page }) => {
    await openPage(page);
    for (const id of SERVICE_ORDER) {
      await expect(page.locator(`[data-service="${id}"]`).getByRole("heading", { level: 3 })).toHaveText(SERVICES[id].name);
    }
  });

  test("contact uses the company email", async ({ page }) => {
    await openPage(page);
    await expect(page.locator(`#${SECTIONS.phone.anchor} a[href="mailto:${COMPANY.email}"]`)).toBeVisible();
  });
});

test.describe("game", () => {
  for (const id of SECTION_ORDER) {
    test(`${SECTIONS[id].place} panel shows the same copy`, async ({ page }) => {
      await openPage(page, `/play?visit=${id}`);
      await page.getByRole("button", { name: "Start walking" }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog.getByRole("heading", { level: 2 })).toHaveText(SECTIONS[id].place);
      const text = squash(await dialog.innerText());
      expect(text.toLowerCase()).toContain(SECTIONS[id].title.toLowerCase());
      // The market shows one service at a time, in tabs: check each tab.
      if (id === "market") {
        for (const s of SERVICE_ORDER) {
          await dialog.getByRole("tab", { name: SERVICES[s].tab }).click();
          await expect(dialog.getByRole("tabpanel")).toContainText(SERVICES[s].text);
        }
        return;
      }
      for (const line of COPY[id]) expect(text).toContain(squash(line));
    });
  }

  test("each panel links to the same section on the website", async ({ page }) => {
    for (const id of SECTION_ORDER.filter((s) => s !== "news")) {
      await openPage(page, `/play?visit=${id}`);
      await page.getByRole("button", { name: "Start walking" }).click();
      await page.getByRole("dialog").getByRole("link", { name: TOUR.openAsPage }).click();
      await expect(page).toHaveURL(SECTIONS[id].path);
    }
  });

  test("a market stall's panel links to that service on the website", async ({ page }) => {
    await openPage(page, "/play?visit=market&service=security");
    await page.getByRole("button", { name: "Start walking" }).click();
    await page.getByRole("dialog").getByRole("link", { name: TOUR.openAsPage }).click();
    await expect(page).toHaveURL(`${SECTIONS.market.path}#${SERVICES.security.slug}`);
  });

  for (const id of SECTION_ORDER) {
    test(`a link to ${SECTIONS[id].place} leaves the visitor standing there`, async ({ page }) => {
      await openPage(page, `/play?visit=${id}`);
      await page.getByRole("button", { name: "Start walking" }).click();
      await page.getByRole("button", { name: "Back outside" }).click();
      // The "Enter …" prompt (keyboard) or button (touch) only shows at a door.
      await expect(page.getByRole("button", { name: new RegExp(`Enter ${SECTIONS[id].place}`) })).toBeVisible();
    });
  }

  test("a stall link leaves the visitor at that stall", async ({ page }) => {
    await openPage(page, "/play?visit=market&service=cloud");
    await page.getByRole("button", { name: "Start walking" }).click();
    await page.getByRole("button", { name: "Back outside" }).click();
    await expect(page.getByRole("button", { name: /Enter (Cloud & DXP stall|CLOUD & DXP)/ })).toBeVisible();
  });

  test("a market stall link opens on that service", async ({ page }) => {
    await openPage(page, "/play?visit=market&service=architecture");
    await page.getByRole("button", { name: "Start walking" }).click();
    await expect(page.getByRole("tab", { selected: true })).toHaveText(SERVICES.architecture.tab);
  });
});
