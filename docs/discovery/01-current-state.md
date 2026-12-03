# erudit.com.au — Current State (Discovery)

_Audit date: 2026-12-03 · Commit audited: `a0cce6e` (2025-12-26, "added speed insights")_

This is a snapshot of what exists before the redesign. It's meant to be the baseline we compare
against, and a checklist of things to keep, drop or fix.

---

## 1. Summary

- A **single-page marketing site plus a blog with one post**, built in Nov 2025 with Google
  Antigravity / Gemini, on Next.js 16 + Tailwind 4 + shadcn/ui, hosted on Vercel.
- **Not changed in ~11 months** (last commit 2025-12-26). The footer still says © 2025.
- Generic "AI-template" look and copy: dark navy, cyan/purple gradients, glow effects, stock
  AI-generated abstract images, "Elevate your digital presence".
- One unrelated, password-protected tool, **ETF Sectors** (`/tools/etfsectors`), with a few
  security and privacy problems (see §6).
- Little SEO groundwork: no sitemap, no robots.txt, no Open Graph images, no structured data.

---

## 2. Hosting & infrastructure

| Item | Value |
|---|---|
| Repo | github.com/edkhoze/erudit.com.au, **public**, branch `main`, 15 commits |
| Host | Vercel, project `erudit.com.au`, team "Ed Khoze's projects", **Hobby plan** |
| Deploys | Git integration: a push to `main` goes to production. No preview/staging convention |
| Domains | `erudit.com.au`, `www.erudit.com.au`, `eruditcomau.vercel.app` (the GitHub "homepage" link) |
| Function region | `iad1` (US East). Static pages are served from the Sydney edge (`syd1`), so this only matters for server actions (the ETF tool) |
| Runtime | Node 24.x, Fluid Compute on, Standard build machine (4 vCPU / 8 GB) |
| Protection | Standard deployment protection, firewall active, skew protection off |
| Analytics | `@vercel/analytics` + `@vercel/speed-insights`. About 10 visitors a week, about 87 CDN requests in 6 hours |
| Email | MX records point to **Zoho Mail** (mx/mx2/mx3.zoho.com) |
| Env vars (Vercel) | `FIRECRAWL_API_KEY`, `RECAPTCHA_SECRET_KEY`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` (inferred from code) |

**Points to note**

- **Vercel Hobby is for personal, non-commercial use only** under Vercel's terms. A consultancy's
  marketing site is arguably commercial. Options: move to Pro ($20/month), or keep it as a
  low-traffic site and accept the risk. This is your call.
- `.github/workflows/nextjs.yml` is a leftover **GitHub Pages** template. It can't work with this
  app (server actions, no `output: 'export'`), and no runs are recorded, so Actions is probably off.
  **Delete it.**
- `README.md` is the unchanged create-next-app boilerplate.

---

## 3. Tech stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js **16.1.1** (App Router, React Compiler on) | Current major |
| React | **19.2.0** (pinned exactly) | Next bundles its own RSC runtime, and 16.1.1 includes the Dec 2025 React2Shell fix. We should still move to the latest 19.2.x |
| Styling | Tailwind CSS 4.1 + `tw-animate-css` + `@tailwindcss/typography` | Theme tokens in OKLCH in `globals.css` |
| Components | shadcn/ui ("new-york"), only `button` and `card` are installed | |
| Icons | lucide-react | |
| Font | Inter (`next/font/google`) | `globals.css` refers to the Geist variable, which is never defined. Harmless but messy |
| Content | Markdown in `content/blog/*.md` + `gray-matter` + `react-markdown` | No MDX, no syntax highlighting, no images pipeline |
| Theme | `<html class="dark">` hard-coded | A light theme is defined but never used. No theme switcher |
| Lint/Types | ESLint 9 (next config), TypeScript 5 | No tests, no Prettier |
| ETF tool deps | `@mendable/firecrawl-js`, `cheerio`, `axios` (unused?), `react-google-recaptcha`, `date-fns` | |

---

## 4. Information architecture (live)

```
/                       Home (single scrolling page)
  ├─ Hero               "Elevate Your Digital Presence with Erudit" + AI abstract image
  ├─ About              "Driving Digital Excellence" + 4 bullet points + AI image
  ├─ #services          4 cards: Sitecore DXP · AI-assisted .NET · Azure Cloud · Digital Consulting
  ├─ Latest Insights    Latest 3 blog posts (there is only 1)
  └─ #contact           "Let's get to work", mailto:jobs@edkhoze.com
/blog                   Blog index (cards with tags)
/blog/antigravity       "My Thoughts on Google's Antigravity IDE"
/tools/etfsectors       Password-protected ETF sector aggregator (not linked from nav)
```

Header nav: Home · Services · Blog · Contact + "Let's get to work" button.
Footer: copyright only (Privacy/Terms links are commented out).

### Current positioning (copy inventory)

- **Tagline:** "Next-Gen Digital Consulting"
- **Hero:** "Expert consulting in Sitecore DXP, .NET, Azure Cloud, and Digital Marketing. We build
  scalable, secure, highly personalized and performant digital experiences."
- **About bullets:** Solution Design & Architecture · Digital Marketing Consulting · AI-assisted
  content management and software development · Fixing long-standing issues with existing solutions
- **Services:** Sitecore DXP · AI-assisted .NET Development · Azure Cloud · Digital Consulting Services
- **Blog tagline:** "Thoughts on technology, strategy, and AI / LLMs"

Missing: who is behind Erudit (no person, bio, photo or LinkedIn), case studies or clients,
testimonials, certifications (e.g. Sitecore MVP or certified dev, Azure certs), engagement models
or pricing, location, ABN, and a contact form.

---

## 5. Design & UX assessment

**What works**
- A modern, fast stack. Pages are statically prerendered and served from the Vercel edge cache.
- Clean component split (`Hero`, `About`, `Services`, `LatestPosts`, `Header`, `Footer`).
- Theme tokens already exist as CSS variables, so a new design system can replace them in one place.

**Problems**
1. **Generic look.** Dark gradient, glow and floating AI art is the default output of AI site
   builders in 2025. Nothing about it is specific to Erudit or tells a visitor what makes it different.
2. **Vague, inflated copy.** "Elevate your digital presence", "Driving digital excellence". No
   proof, no outcomes, no named expertise. "We" is used without saying who "we" is.
3. **No mobile navigation.** Nav links are `hidden md:flex` and there is no hamburger, so on mobile
   only the CTA button shows.
4. **Weak conversion path.** The only CTA is a `mailto:` to a **personal-domain address**
   (`jobs@edkhoze.com`), although Zoho mail is set up on erudit.com.au. No form, no booking link.
5. **Thin content.** The blog has one post with the **wrong date** (front matter says 2024-11-27,
   the text says Nov 2025). Dates show raw (`2024-11-27`). Tags appear on the index but don't link.
6. **Heavy images.** PNGs of 400–900 KB, including a 410 KB `logo.png` shown at 32×32.
   `next/image` reduces the served size, but the sources should be replaced anyway.
7. **Accessibility.** Gradient-clipped text with low-contrast fades (`to-white/50`), decorative
   images with descriptive alt text, infinite float/pulse animations with no `prefers-reduced-motion` handling.
8. **Stale.** © 2025, nothing published since Nov 2025.

---

## 6. ETF Sectors tool (`/tools/etfsectors`): REMOVED 2026-12-03

> **Decision:** the tool isn't part of the consultancy site, so it was deleted along with its
> dependencies (`@mendable/firecrawl-js`, `cheerio`, `axios`, `react-google-recaptcha`, `date-fns`).
> The site is now fully static. Still to do in Vercel: delete the env vars
> `FIRECRAWL_API_KEY`, `RECAPTCHA_SECRET_KEY` and `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, and revoke
> the Firecrawl key and the reCAPTCHA site. The password and holdings stay in git history (accepted).
> The audit notes below are kept for reference.

**What it does:** a portfolio "look-through" tool. For each ASX ETF you hold, it scrapes the issuer's
page or fact-sheet PDF with Firecrawl (falling back to a DuckDuckGo search), parses the sector
weightings, and adds them up weighted by holding value. It has a password gate, a reCAPTCHA gate and
a 15-minute session cookie.

**Problems (in a public repo):**

| # | Severity | Issue | Where |
|---|---|---|---|
| 1 | **High** | The tool password is **hard-coded in source** (`const PASSWORD = '…'`) in a public repo, so anyone can read it | `src/app/actions/etf.ts:9` |
| 2 | **High** | The auth cookie is the literal string `true` and isn't signed. Anyone can set `etf_auth=true` in devtools and skip the password. The same goes for `etf_human=true` and the captcha. The Firecrawl API key (paid credits) is then usable by anyone | `etf.ts` (`verifyPassword`, `checkSession`, `verifyCaptchaInternal`) |
| 3 | **Medium (privacy)** | **What look like real personal holdings, with AUD amounts**, are committed as defaults | `src/lib/etfsectors-config.ts` |
| 4 | Low | The scraper uses a spoofed browser User-Agent against DuckDuckGo's HTML endpoint, which breaks easily and is against their terms | `duckDuckGoCandidates()` |
| 5 | Low | `axios` appears unused | `package.json` |

Removing items 1 and 3 from the current files **does not remove them from git history**. Changing the
password, and treating the old holdings as already public, is the realistic fix. Rewriting the
history of a public repo is possible but disruptive.

The redesign needs a decision on whether this tool stays on the consultancy site, moves elsewhere,
or becomes a polished public "free tool" (see questions).

---

## 7. SEO & metadata

| Check | Status |
|---|---|
| `<title>` / description | Present on home, blog and posts |
| `metadataBase`, canonical URLs | Missing |
| Open Graph / Twitter images | Missing |
| `robots.txt` / `sitemap.xml` | **404** |
| Structured data (Organization / ProfessionalService / Person / Article) | Missing |
| `www` vs apex | Both serve 200, with no redirect to one canonical host |
| Favicon | `src/app/icon.png` (present) |
| `lang` | `en` (could be `en-AU`) |

---

## 8. Assets

| File | Size | Used by |
|---|---|---|
| `public/logo.png` | 410 KB | Header (32 px) |
| `public/images/hero-abstract.png` | 895 KB | Hero |
| `public/images/about-tech.png` | 583 KB | About |
| `public/images/antigravity-ide.png` | 683 KB | Blog post |
| `public/images/ai-agent.png` | 805 KB | Blog post |
| `public/{file,globe,next,vercel,window}.svg` | — | Unused create-next-app leftovers |

There is no SVG logo or brand guide. All imagery is AI-generated.

---

## 9. What to keep

- Next.js + Vercel + Tailwind + shadcn, unless the new direction calls for something else.
- Markdown-in-repo blog. We could upgrade it to MDX with code highlighting, reading time and an RSS feed.
- The URL `/blog/antigravity`, or a redirect from it, plus the analytics already set up.
- The domain, Zoho email and the Vercel project.

## 10. Quick fixes we can do whatever the design

1. Fix the ETF tool auth: password from an env var, a signed or HMAC session cookie, rotate the password.
2. Move the personal holdings out of the repo (env/KV, or localStorage only).
3. Delete the GitHub Pages workflow, the unused SVGs and `axios`. Replace the README.
4. Add `robots.ts`, `sitemap.ts`, `metadataBase`, OG images, and a www→apex redirect.
5. Upgrade `react`/`react-dom` to the latest 19.2.x and `eslint-config-next` to match `next`.
