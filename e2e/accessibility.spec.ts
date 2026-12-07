import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { SECTION_ORDER, SECTIONS } from "../src/content/site";
import { openPage } from "./helpers";

/**
 * Accessibility checks with axe-core at every screen size: WCAG 2.2 A/AA plus axe's best
 * practices (labels, headings, landmarks, colour contrast, ...).
 */

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

const PAGES: [string, string][] = [
  ["home page", "/"],
  ...SECTION_ORDER.filter((id) => id !== "news").map((id): [string, string] => [`${SECTIONS[id].title} page`, SECTIONS[id].path]),
  ["blog", "/blog"],
  ["blog post", "/blog/antigravity"],
  ["not found page", "/this-page-does-not-exist"],
  ["game start screen", "/play"],
];

for (const [name, path] of PAGES) {
  test(`${name} has no accessibility violations`, async ({ page }) => {
    await openPage(page, path);
    if (path === "/play") await page.getByRole("button", { name: "Start walking" }).waitFor();

    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();

    const report = violations.flatMap((v) =>
      v.nodes.map(
        (n) => `[${v.impact}] ${v.id}: ${n.target.join(" ")}\n    ${n.failureSummary?.split("\n").slice(1).join(" ")}`,
      ),
    );
    expect(report, `axe violations:\n${report.join("\n")}`).toEqual([]);
  });
}

for (const id of SECTION_ORDER) {
  test(`game panel for ${SECTIONS[id].place} has no accessibility violations`, async ({ page }) => {
    await openPage(page, `/play?visit=${id}`);
    await page.getByRole("button", { name: "Start walking" }).click();
    await page.getByRole("dialog").waitFor();

    const { violations } = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(TAGS).analyze();

    const report = violations.flatMap((v) => v.nodes.map((n) => `[${v.impact}] ${v.id}: ${n.target.join(" ")}`));
    expect(report, `axe violations:\n${report.join("\n")}`).toEqual([]);
  });
}

test("every service tab in the game's Market has no accessibility violations", async ({ page }) => {
  await openPage(page, "/play?visit=market");
  await page.getByRole("button", { name: "Start walking" }).click();
  for (const tab of await page.getByRole("tab").all()) {
    await tab.click();
    const { violations } = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(TAGS).analyze();
    const report = violations.flatMap((v) => v.nodes.map((n) => `[${v.impact}] ${v.id}: ${n.target.join(" ")}`));
    expect(report, `${await tab.textContent()}:\n${report.join("\n")}`).toEqual([]);
  }
});
