import { describe, expect, it } from "vitest";
import * as site from "@/content/site";
import { SECTION_ORDER, SECTIONS, SERVICE_ORDER, SERVICES } from "@/content/site";

/** Every string in the copy module, for whole-copy checks. */
function allStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (value && typeof value === "object") return Object.values(value).flatMap(allStrings);
  return [];
}
const COPY = allStrings(site);

/** WCAG relative luminance and contrast ratio. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Backgrounds used on the website (src/app/globals.css).
const BACKGROUNDS = { paper: "#f6f1e6", card: "#fffaf0", sand: "#ebe3d2", meadow: "#e4ecd9" };

describe("shared site copy", () => {
  it("has five sections with unique anchors and nav labels", () => {
    expect(SECTION_ORDER).toHaveLength(5);
    expect(new Set(SECTION_ORDER.map((id) => SECTIONS[id].anchor)).size).toBe(5);
    expect(new Set(SECTION_ORDER.map((id) => SECTIONS[id].navLabel)).size).toBe(5);
  });

  it("has text for every service", () => {
    for (const id of SERVICE_ORDER) {
      expect(SERVICES[id].text.length, id).toBeGreaterThan(40);
      expect(SERVICES[id].awning, id).toBe(SERVICES[id].awning.toUpperCase());
    }
  });

  it("speaks as a company, not a person", () => {
    for (const s of COPY) expect(s, s).not.toMatch(/\b(I|I’m|I'm|my|me|mine)\b/);
  });

  it("uses Australian spelling", () => {
    // "Optimizely" is a product name, so it is allowed.
    for (const s of COPY) expect(s.replace(/Optimizely/g, ""), s).not.toMatch(/\w(iz|yz)(e|es|ed|ing|ation)\b/);
  });

  it("uses typographic apostrophes and quotes consistently", () => {
    for (const s of COPY) expect(s, s).not.toMatch(/['"]/);
  });

  it("has no empty strings or double spaces", () => {
    for (const s of COPY) {
      expect(s.trim(), "empty string").not.toBe("");
      expect(s, s).not.toMatch(/ {2}/);
    }
  });

  it("gives every section a text colour readable on every light background", () => {
    for (const id of SECTION_ORDER) {
      for (const [name, bg] of Object.entries(BACKGROUNDS)) {
        expect(contrast(SECTIONS[id].ink, bg), `${id} on ${name}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("keeps white text readable on the contact button", () => {
    expect(contrast("#ffffff", SECTIONS.phone.ink)).toBeGreaterThanOrEqual(4.5);
  });
});
