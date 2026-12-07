// Renders the logo variants side by side, large and at feed size, to compare them.
// Usage: node scripts/brand/preview.mjs <output.png>
import { chromium } from "@playwright/test";
import { VARIANTS } from "./logo.mjs";

const out = process.argv[2] ?? "logo-preview.png";
const cells = Object.entries(VARIANTS)
  .map(
    ([name, make]) => `
  <figure>
    <div class="big">${make(400)}</div>
    <div class="small">
      <div class="post"><div class="avatar">${make(400)}</div><div class="lines"><b>Erudit</b><span>IT consultancy · 1h</span></div></div>
    </div>
    <figcaption>${name}</figcaption>
  </figure>`,
  )
  .join("");

const html = `<!doctype html><html><head><style>
body{margin:0;padding:32px;background:#e9e6df;font:16px system-ui;display:flex;gap:32px}
figure{margin:0;display:flex;flex-direction:column;gap:16px;align-items:center}
.big svg{display:block;border-radius:8px;box-shadow:0 1px 4px #0003}
.post{display:flex;gap:10px;align-items:center;background:#fff;border-radius:8px;padding:12px;width:376px}
.avatar svg{width:48px;height:48px;display:block;border-radius:4px}
.lines{display:flex;flex-direction:column;font-size:14px}.lines span{color:#666;font-size:12px}
figcaption{font-weight:600}
</style></head><body>${cells}</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 640 } });
await page.setContent(html);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(out);
