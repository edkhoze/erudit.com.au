import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { C, linkedinCover, logo, pixelText, streetIcon } from "../../scripts/brand/logo.mjs";

/** Width and height of a PNG, from its header. */
function pngSize(path: string) {
  const b = readFileSync(path);
  expect(b.subarray(1, 4).toString(), `${path} is a PNG`).toBe("PNG");
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

const svgSize = (svg: string) => {
  const m = svg.match(/^<svg[^>]* width="([\d.]+)" height="([\d.]+)"/);
  return { width: Number(m![1]), height: Number(m![2]) };
};

describe("logo drawing", () => {
  it("spells ERUDIT in pixel letters of the right size", () => {
    const word = pixelText("ERUDIT", { size: 10 });
    // 6 letters of 5 squares, 1 square between them; 7 squares tall.
    expect(word.width).toBe(350);
    expect(word.height).toBe(70);
  });

  it("draws the logo, icon and cover at the sizes asked for", () => {
    expect(svgSize(logo(400))).toEqual({ width: 400, height: 400 });
    expect(svgSize(streetIcon(64))).toEqual({ width: 64, height: 64 });
    expect(svgSize(linkedinCover())).toEqual({ width: 1128, height: 191 });
  });

  it("uses the five place colours from the site", () => {
    const site = readFileSync("src/content/site.ts", "utf8");
    for (const c of C.places) expect(site, c).toContain(`color: "${c}"`);
  });
});

describe("exported files", () => {
  it("are the sizes LinkedIn and browsers expect", () => {
    expect(pngSize("brand/erudit-logo-300.png")).toEqual({ width: 300, height: 300 });
    expect(pngSize("brand/erudit-logo-1200.png")).toEqual({ width: 1200, height: 1200 });
    expect(pngSize("brand/linkedin-cover.png")).toEqual({ width: 1128, height: 191 });
    expect(pngSize("brand/linkedin-cover@2x.png")).toEqual({ width: 2256, height: 382 });
    expect(pngSize("src/app/apple-icon.png")).toEqual({ width: 180, height: 180 });
  });

  it("match the drawing (run `npm run brand` after changing scripts/brand/logo.mjs)", () => {
    expect(readFileSync("brand/erudit-logo.svg", "utf8")).toBe(logo(400));
    expect(readFileSync("brand/linkedin-cover.svg", "utf8")).toBe(linkedinCover());
    expect(readFileSync("src/app/icon.svg", "utf8")).toBe(streetIcon(64));
  });
});

describe("where the files live", () => {
  it("keeps the LinkedIn files out of the public website", () => {
    expect(existsSync("public/brand")).toBe(false);
  });
});
