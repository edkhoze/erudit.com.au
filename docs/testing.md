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
| `tests/game/town.test.ts` | The town: every section has a place and a door, every service one stall and one door, doors clear of buildings and water, a free start point, and **every door reachable on foot from the start** (flood fill with the game's own collision test). |
| `tests/lib/posts.test.ts` | The real `content/blog/*.md`: title, excerpt and valid date on every post, none in the future, company voice in titles, newest first, lookup by slug. |
| `tests/lib/dates.test.ts` | Date formatting ("27 Nov 2025"), no time-zone shifts. |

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
| `e2e/smoke.spec.ts` | Title and meta tags, no console errors, every section on the home page, header links scroll to their sections, street buildings lead to their sections, Play opens the game, blog list → post → back, post images load, 404 for unknown pages and posts, no horizontal scrolling. |
| `e2e/content.spec.ts` | **The website and the game say the same thing**: every sentence of the shared copy appears on the home page and in the matching game panel (opened with `/play?visit=<place>`), including each service tab. |
| `e2e/game.spec.ts` | The game loads and starts without errors, lists the five stops, shows the minimap; the full map lists every place and sets the destination; touch screens get no keyboard hints; panels close; Skip to the website works. |
| `e2e/accessibility.spec.ts` | axe-core (WCAG 2.2 A/AA + best practice) on the home page, blog, a post, the 404 page and the game's start screen. |
| `e2e/visual.spec.ts` | Screenshots of the home page (whole, first screen, each section), blog, a post and the 404 page, compared with baselines in `e2e/__screenshots__/win32/<project>/`. The footer year is masked. The game itself is not screenshotted (WebGL output differs between machines). |

**Visual baselines** are recorded on Windows, because fonts render differently on each OS; CI on
Linux skips them. After an intentional design change, run `npm run test:e2e:update`, look at the
new images, and commit them.

Analytics (`/_vercel/...`) is blocked in the tests, so test runs never send anything.

## Not covered (yet)

- Walking around the game in the browser. Movement and collisions are covered by the unit tests;
  the WebGL picture is checked by hand.
- A broken-link check for external links (there are hardly any yet).
- The contact form (not built yet).

## Adding tests

- Copy changes go in `src/content/site.ts`; the content tests then check both the website and the
  game automatically.
- Collision logic lives in `src/components/game/map.ts` (`makeCollider`) rather than in the
  three.js engine, so layout changes can be tested without a browser.
