# Testing

Two kinds of tests:

| Kind | Tool | Where | Run |
|---|---|---|---|
| Unit | [Vitest](https://vitest.dev) | `tests/` | `npm test` (watch: `npx vitest`) |
| End-to-end | [Playwright](https://playwright.dev) + [axe-core](https://github.com/dequelabs/axe-core) | `e2e/` | `npm run test:e2e` |

GitHub Actions (`.github/workflows/ci.yml`) runs lint, the TypeScript check, the unit tests and
the end-to-end tests (except the visual ones, see below) on every push and pull request.

## Unit tests

| File | Checks |
|---|---|
| `tests/content/site.test.ts` | The shared copy (`src/content/site.ts`): five sections with unique anchors, text for every service, the "we" voice (no I/my), Australian spelling, typographic quotes, no stray spaces, and **colour contrast** of every section's text colour on every light background. |
| `tests/game/content.test.tsx` | The game's panels use exactly the shared copy, Contact offers the email link, the Newsstand links every post, each market stall opens on its own service. |
| `tests/game/town.test.ts` | The town: every section has a place and a door, every service one stall and one door, doors clear of buildings and water, a free start point, and **every door reachable on foot from the start** (flood fill with the game's own collision test). Placing the visitor for links from the website: the right door for each place and stall, facing the building. |
| `tests/lib/posts.test.ts` | The real `content/blog/*.md`: title, excerpt and valid date on every post, none in the future, company voice in titles, newest first, lookup by slug. |
| `tests/lib/dates.test.ts` | Date formatting ("27 Nov 2025"), no time-zone shifts. |
| `tests/brand/logo.test.ts` | The logo drawing (ERUDIT in pixel letters, sizes, the site's place colours) and the exported files: PNG sizes LinkedIn and browsers expect, SVGs that still match the drawing (run `npm run brand` after changing it), and the LinkedIn files kept out of `public/`. |
| `tests/lib/contact.test.ts` | Sending a contact message: JSON to the FormWit endpoint with trimmed fields, the source and the honeypot; failure on an error status or no connection. The address is eljefe@erudit.com.au and the error message offers it. |
| `tests/lib/http-config.test.ts` | Security headers (no framing, no type sniffing, referrer policy, camera/microphone/location off) applied to every page; www → bare domain redirect, permanent and keeping the path. |
| `tests/lib/seo.test.ts` | Section pages: unique paths and service anchors, title, description (length) and canonical URL for each; the sitemap lists every page and post once; robots.txt points at it. |

## End-to-end tests

Run against a production build (`next build` + `next start` on port 3100), started by
Playwright. Same set-up and screen sizes as edkhoze.com:

| Project | Device | Engine |
|---|---|---|
| `phone-small` | iPhone SE, 375×667 | WebKit |
| `iphone` | iPhone 16, 393×659 | WebKit |
| `android` | Pixel 7, 412×839 | Chromium |
| `tablet-portrait` | iPad Mini, 768×1024 | WebKit |
| `tablet-landscape` | iPad Mini, 1024×768 | WebKit |
| `desktop` | 1280×800 | Chromium |
| `desktop-wide` | 1920×1080 | Chromium |

```
npx playwright install chromium webkit   # once per machine: downloads the test browsers
npm run test:e2e
npx playwright test --project=iphone     # one screen size
npx playwright test e2e/content.spec.ts  # one file
npm run test:e2e:report                  # HTML report with traces and image diffs
```

| File | Checks |
|---|---|
| `e2e/smoke.spec.ts` | Title and meta tags, no console errors, every section on the home page; header links open each section page and mark it current; street buildings open their pages; each section page has its own title, description and canonical URL; the tour links walk through every page in order; See it in the game opens that place; sitemap and robots.txt are served; Play opens the game; blog list → post → back; post images load; 404 for unknown pages and posts; no horizontal scrolling on any page. |
| `e2e/content.spec.ts` | **The website and the game say the same thing**: every sentence of the shared copy appears on the home page, on the section's own page and in the matching game panel (opened with `/play?visit=<place>`), including each service tab. Each service anchor works; each game panel links back to its page (stalls to their service); a link into the game leaves the visitor standing at that place or stall. |
| `e2e/contact.spec.ts` | The contact form on `/contact`, the home page and in the game's Phone Box: sends exactly what was typed (with its source), thanks and clears; explains failures (error status, no connection) and keeps the message; won't send with empty fields or a bad email; hides the spam trap; offers the email too; typing in the game's form doesn't trigger game keys; the Phone Box panel passes axe. **FormWit is never contacted**: blocked in every test, replaced by `mockFormWit()`. |
| `e2e/launch.spec.ts` | Launch basics, desktop only (they don't depend on screen size): security headers on pages, the game and the 404 page; www redirect (308, path kept); bare domain not redirected; social preview image and large card on the home page, a section page and a post, served as PNG; the new street icons are linked (the old icon is gone) and the LinkedIn files are not served. (The image's screenshot is in `visual.spec.ts`.) |
| `e2e/game.spec.ts` | The game loads and starts without errors, lists the five stops, shows the minimap; the full map lists every place and sets the destination; touch screens get no keyboard hints; panels close; Skip to the website works. |
| `e2e/accessibility.spec.ts` | axe-core (WCAG 2.2 A/AA + best practice) on the home page, every section page, a post, the 404 page, the game's start screen, every game panel and every service tab in the Market. |
| `e2e/visual.spec.ts` | Screenshots of the home page (whole, first screen, each section), each section page, blog, a post, the 404 page and the social preview image, compared with baselines in `e2e/__screenshots__/win32/<project>/`. The footer year is masked. The game itself is not screenshotted (WebGL output differs between machines). |

**Visual baselines** are recorded on Windows, because fonts render differently on each OS; CI on
Linux skips them. Keep every screenshot test in `e2e/visual.spec.ts`, inside the "visual"
group: CI skips that group by name, and also runs with `--ignore-snapshots` as a safety net. After an intentional design change, run `npm run test:e2e:update`, look at the
new images, and commit them.

Analytics (`/_vercel/...`) and FormWit are blocked in the tests, so test runs never send anything.
Locally the tests use at most 6 browsers at once (`workers` in `playwright.config.ts`); more
overloads a typical laptop and causes random timeouts.

## Not covered (yet)

- Walking around the game in the browser. Movement and collisions are covered by the unit tests;
  the WebGL picture is checked by hand.
- A broken-link check for external links (there are hardly any yet).

## Adding tests

- Copy changes go in `src/content/site.ts`; the content tests then check both the website and the
  game automatically.
- Collision logic lives in `src/components/game/map.ts` (`makeCollider`) rather than in the
  three.js engine, so layout changes can be tested without a browser.
