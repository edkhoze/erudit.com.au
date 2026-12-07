// Exports the Erudit logo files from scripts/brand/logo.mjs.  Usage: npm run brand
//
// brand/ is kept in the repository but not served by the website: these files are for uploading
// elsewhere (LinkedIn, slides). Only the two site icons are public.
//
//   brand/erudit-logo.svg                   the logo, any size
//   brand/erudit-logo-300.png               LinkedIn company logo (LinkedIn recommends 300 x 300)
//   brand/erudit-logo-1200.png              high-resolution copy
//   brand/linkedin-cover.png                LinkedIn cover image (1128 x 191)
//   brand/linkedin-cover@2x.png             the same at double resolution
//   src/app/icon.svg                        browser tab icon (street only, no lettering)
//   src/app/apple-icon.png                  home-screen icon (180 x 180)
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { linkedinCover, logo, streetIcon } from "./logo.mjs";

await mkdir("brand", { recursive: true });

const browser = await chromium.launch();

/** Renders an SVG string to a PNG file at exactly w x h pixels (or scale times that). */
async function png(svgText, w, h, path, scale = 1) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await page.setContent(`<html><body style="margin:0">${svgText.replace("<svg ", '<svg style="display:block" ')}</body></html>`);
  await page.screenshot({ path, clip: { x: 0, y: 0, width: w, height: h } });
  await page.close();
  console.log(path);
}

await writeFile("brand/erudit-logo.svg", logo(400));
await png(logo(300), 300, 300, "brand/erudit-logo-300.png");
await png(logo(1200), 1200, 1200, "brand/erudit-logo-1200.png");

await writeFile("brand/linkedin-cover.svg", linkedinCover());
await png(linkedinCover(), 1128, 191, "brand/linkedin-cover.png");
await png(linkedinCover(), 1128, 191, "brand/linkedin-cover@2x.png", 2);

await writeFile("src/app/icon.svg", streetIcon(64));
await png(streetIcon(180), 180, 180, "src/app/apple-icon.png");

await browser.close();
