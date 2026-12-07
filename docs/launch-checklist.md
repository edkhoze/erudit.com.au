# Launch checklist (redesign → main)

> **Launched 2026-12-07** (pull request #3), version 1.0.0. Logo and icons followed in pull request #4.

Merging `redesign/concept` into `main` deploys the new site to https://erudit.com.au.

## Done in the code (2026-12-07)

- [x] Next.js upgraded from 16.1.1 to **16.5.0**: fixes 8 published advisories, one critical.
      `npm audit` reports **0 vulnerabilities** (dev tools included: Vitest 5, Node 22 types,
      `postcss-selector-parser` pinned to a patched 6.x through `overrides` in `package.json`).
- [x] **Security headers** on every page (`src/lib/http-config.ts`, applied in `next.config.ts`):
      no framing by other sites, no file-type guessing, a strict referrer policy, camera /
      microphone / location switched off. Vercel adds HSTS (HTTPS only) itself.
- [x] **www.erudit.com.au redirects** to erudit.com.au (permanent, path kept), so there is one
      copy of the site for search engines.
- [x] **Social preview image** (`src/app/opengraph-image.tsx`), 1200×630, on every page, with a
      large card for X/Twitter.
- [x] Unused packages, the shadcn helper and template images removed.
- [x] Old ETF tool environment variables: none left in the Vercel project.
- [x] Sitemap, robots.txt, canonical URLs, per-page titles and descriptions.
- [x] Contact: eljefe@erudit.com.au and the FormWit form.
- [x] New logo (the street) and site icons; LinkedIn logo and cover exported to `brand/` (not served by the site).

## For Ed (accounts and settings)

- [ ] **Vercel plan.** The project is on Hobby, which Vercel limits to non-commercial use. A
      business site likely needs Pro.
- [ ] **Old ETF tool keys:** revoke the Firecrawl API key and remove the reCAPTCHA site, if not
      done already.
- [ ] **FormWit:** notifications go to eljefe@erudit.com.au; check the free plan's monthly limit.
- [ ] **Manual end-to-end test** on the preview, including one real message from the website and
      one from the game.
- [x] **GitHub branch protection** on `main`: require the CI check to pass before merging.
- [x] **Merge** pull request #3 (`redesign/concept` → `main`).

## After going live

- [ ] LinkedIn company page: logo `brand/erudit-logo-300.png`, cover
      `brand/linkedin-cover@2x.png` (see `docs/design/03-brand.md`).
- [x] Check https://erudit.com.au, https://www.erudit.com.au (should redirect) and a few pages.
- [ ] Share a link (LinkedIn, Slack) to see the preview image.
- [ ] Google Search Console: add erudit.com.au and submit `https://erudit.com.au/sitemap.xml`.
- [ ] If anything is badly wrong: Vercel › Deployments › previous production deployment ›
      **Instant Rollback**.

- [ ] Tag the launch: `v1.0.0` on `main` once pull request #4 is merged; delete the
      `redesign/concept` branch.

## Later (not blocking)

- A full Content-Security-Policy (needs allow-listing for the game, inline styles, Vercel
  Analytics and FormWit).
- The site's own fonts in the social preview image (needs the font files in the repository).
- The game: a reduced-motion setting, and a try on a slow phone.
- Screenshot tests in CI (needs Linux baselines).
