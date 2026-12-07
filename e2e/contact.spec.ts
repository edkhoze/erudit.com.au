import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { COMPANY, CONTACT } from "../src/content/site";
import { mockFormWit, openPage } from "./helpers";

/**
 * The contact form, on the website and in the game's Phone Box. FormWit is always replaced by
 * a stand-in (mockFormWit), so no test ever sends a real message.
 */

const F = CONTACT.form;

/** The places the form appears, and how to open it there. */
const PLACES: { name: string; source: "website" | "game"; open: (page: Page) => Promise<void> }[] = [
  { name: "contact page", source: "website", open: (page) => openPage(page, "/contact") },
  {
    name: "game's Phone Box",
    source: "game",
    open: async (page) => {
      await openPage(page, "/play?visit=phone");
      await page.getByRole("button", { name: "Start walking" }).click();
    },
  },
];

const form = (page: Page) => page.getByRole("form", { name: F.title });

async function fillIn(page: Page, values = { name: "Test Person", email: "test@example.com", message: "Hello from a test." }) {
  await form(page).getByLabel(F.name).fill(values.name);
  await form(page).getByLabel(F.email).fill(values.email);
  await form(page).getByLabel(F.message).fill(values.message);
}

for (const { name, source, open } of PLACES) {
  test.describe(name, () => {
    test("sends exactly what was typed, says thanks and clears the form", async ({ page }) => {
      await open(page);
      const sent = await mockFormWit(page);
      await fillIn(page, { name: "  Ada Lovelace ", email: "ada@example.com", message: "We need a new website." });
      await form(page).getByRole("button", { name: F.send }).click();

      await expect(form(page).getByRole("status")).toHaveText(F.success);
      expect(sent).toEqual([
        { name: "Ada Lovelace", email: "ada@example.com", message: "We need a new website.", source, botcheck: "" },
      ]);
      await expect(form(page).getByLabel(F.name)).toHaveValue("");
    });

    test("explains what to do when sending fails, and keeps the message", async ({ page }) => {
      await open(page);
      await mockFormWit(page, { status: 500 });
      await fillIn(page);
      await form(page).getByRole("button", { name: F.send }).click();

      await expect(form(page).getByRole("status")).toHaveText(F.error);
      await expect(form(page).getByRole("status")).toContainText(COMPANY.email);
      await expect(form(page).getByLabel(F.message)).toHaveValue("Hello from a test.");
    });

    test("copes with no connection", async ({ page }) => {
      await open(page);
      await mockFormWit(page, "network-error");
      await fillIn(page);
      await form(page).getByRole("button", { name: F.send }).click();
      await expect(form(page).getByRole("status")).toHaveText(F.error);
    });

    test("won't send until every field is filled in with a real email", async ({ page }) => {
      await open(page);
      const sent = await mockFormWit(page);
      await form(page).getByRole("button", { name: F.send }).click();
      await fillIn(page, { name: "A", email: "not-an-email", message: "Hi" });
      await form(page).getByRole("button", { name: F.send }).click();
      await expect(form(page).getByRole("status")).toBeEmpty();
      expect(sent).toEqual([]);
    });

    test("hides the spam trap from people and screen readers", async ({ page }) => {
      await open(page);
      await expect(form(page).locator('input[name="botcheck"]')).toBeHidden();
      await expect(form(page).getByRole("textbox")).toHaveCount(3);
    });

    test("offers the email address too", async ({ page }) => {
      await open(page);
      await expect(page.locator(`a[href="mailto:${COMPANY.email}"]`).first()).toBeVisible();
    });
  });
}

test("the home page has the same form", async ({ page }) => {
  await openPage(page);
  const sent = await mockFormWit(page);
  await fillIn(page);
  await form(page).getByRole("button", { name: F.send }).click();
  await expect(form(page).getByRole("status")).toHaveText(F.success);
  expect(sent[0].source).toBe("website");
});

test("typing in the game's form doesn't move the visitor or open the map", async ({ page }) => {
  await PLACES[1].open(page);
  await form(page).getByLabel(F.message).fill("I'd like a website. Mmm, maybe some testing too.");
  await form(page).getByLabel(F.message).press("Space");
  await expect(page.getByRole("dialog", { name: "Map" })).toBeHidden();
  await expect(form(page).getByLabel(F.message)).toHaveValue(/testing too\. $/);
});

test("the Phone Box panel, with its form and a message, has no accessibility violations", async ({ page }) => {
  await PLACES[1].open(page);
  await mockFormWit(page, { status: 500 });
  await fillIn(page);
  await form(page).getByRole("button", { name: F.send }).click();
  await expect(form(page).getByRole("status")).toHaveText(F.error);

  const { violations } = await new AxeBuilder({ page })
    .include('[role="dialog"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  const report = violations.flatMap((v) => v.nodes.map((n) => `[${v.impact}] ${v.id}: ${n.target.join(" ")}`));
  expect(report, report.join("\n")).toEqual([]);
});
