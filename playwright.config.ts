import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PW_PORT ?? 3100);

// Make Chromium's text rendering deterministic (no GPU / LCD sub-pixel anti-aliasing), so
// pixel-exact comparisons don't flake when many tests run in parallel.
const deterministicChromium = {
  launchOptions: {
    args: [
      "--disable-lcd-text",
      "--font-render-hinting=none",
      "--force-color-profile=srgb",
      "--disable-skia-runtime-opts",
    ],
  },
};

/**
 * End-to-end tests for erudit.com.au: behaviour, shared copy, the game, accessibility and
 * visual regression. Runs against a production build served by `next start`.
 *
 *   npm run test:e2e            run everything
 *   npm run test:e2e:update     accept current rendering as the new baseline
 *   npm run test:e2e:report     open the HTML report (shows image diffs)
 *
 * Same set-up and screen sizes as edkhoze.com. See docs/testing.md.
 */
export default defineConfig({
  testDir: "./e2e",
  // Baselines are OS-specific (font rendering differs), so keep them per platform.
  snapshotPathTemplate: "{testDir}/__screenshots__/{platform}/{projectName}/{arg}{ext}",
  fullyParallel: true,
  // Over ~6 browsers at once (the default is half the CPU cores) overloads a typical laptop
  // and causes random timeouts.
  workers: process.env.CI ? undefined : 6,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],

  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      // Per-pixel colour tolerance; no pixel-count tolerance, so a one-letter edit still fails.
      threshold: 0.35,
    },
  },

  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },

  // One project per screen size that matters for the layout. Tailwind breakpoints:
  // sm = 640px, md = 768px (one-row header), lg = 1024px (five buildings and four cards in a row).
  // iPhone/iPad projects run in WebKit (Safari's engine); the others in Chromium.
  projects: [
    { name: "phone-small", use: { ...devices["iPhone SE (3rd gen)"] } }, // 375x667
    { name: "iphone", use: { ...devices["iPhone 16"] } }, // 393x659
    { name: "android", use: { ...devices["Pixel 7"], ...deterministicChromium } }, // 412x839
    { name: "tablet-portrait", use: { ...devices["iPad Mini"] } }, // 768x1024
    { name: "tablet-landscape", use: { ...devices["iPad Mini landscape"] } }, // 1024x768
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], ...deterministicChromium, viewport: { width: 1280, height: 800 } },
    },
    {
      name: "desktop-wide",
      use: { ...devices["Desktop Chrome"], ...deterministicChromium, viewport: { width: 1920, height: 1080 } },
    },
  ],

  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
