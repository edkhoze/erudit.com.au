# The regular website: three design options (2026-12-07)

> **Decision (2026-12-07): option B, Daylight Town.** Built on `redesign/concept`; see
> "What was built" at the end.

The non-game website (`/`, `/blog`, and the section pages to come) is being redesigned to match the
game at `/play` and the agreed copy in [../content/01-site-copy.md](../content/01-site-copy.md).

Design canvas with all three, full-page at desktop width:
**https://claude.ai/artifact/CS1qmYM7Botm8V188Sr97H** (private to Ed until shared).

## What all three share

- The same five sections, in the game's order, with the game's colour for each:
  1 Who we are (cyan) · 2 What makes us different (orange) · 3 Services (magenta) ·
  4 Blog (green) · 5 Contact (red).
- The four services in the Market stall colours: Websites (amber), Cloud & DXP (blue),
  Architecture reviews (purple), Performance & security (red).
- A clear way into the game ("Play the tour") and a clear way past it.
- Email as the contact today; the message form is drawn but marked "coming soon".
- Real copy only, no invented numbers or client logos.
- Pages work at phone width (sections stack, nav wraps).

## The options

| | A · Night Map | B · Daylight Town | C · Blueprint |
|---|---|---|---|
| Feel | The game's HUD as a website: dark, pixel labels, bright place colours | A friendly town guide: cream paper, chunky outlines, hard shadows, pixel buildings | A conventional, corporate site with the game as an opt-in |
| Hero | Headline + a drawn map of the town with the five numbered places | Headline + a street of the five buildings, each a link to its section; road divider | Headline + a dark "Prefer to explore?" card with a small map and Play button |
| Type | Inter, Silkscreen for labels and wordmark | Space Grotesk headings, Inter body, Silkscreen labels | Space Grotesk headings, Inter body; pixel font only on the game card |
| Game link | Everywhere (header, hero, map) | Header, hero street | Header-free; one card in the hero |
| Strength | Feels like one product with the game | Most memorable and warm; still easy to read | Safest for large corporate buyers |
| Risk | Dark sites can feel heavy for long reading | Playful look may read as less "enterprise" | Least distinctive; the game becomes a side note |

**Recommendation: B (Daylight Town).** It carries the game's world (the plaza, the stalls, the
kiosk, the phone box) into the website, which is what makes Erudit stand out, while staying light
and readable for corporate buyers. C is the fallback if the audience turns out to be mostly large
enterprises. A works best if the game becomes the home page.

Each option has an accent colour tweak on the canvas (Tweaks panel).

## After a pick

1. ~~Build the chosen design in the Next.js app~~ **Done** (below).
2. ~~Share one source for the copy between the website and the game~~ **Done**: `src/content/site.ts`.
3. ~~Give each section a real URL~~ **Done** (see "Section pages" below).
4. ~~Restyle `/blog` and `/blog/[slug]` to match~~ **Done.**
5. Contact form (later, with Zoho and an email-sending service).

## What was built (option B)

| Part | Where |
|---|---|
| Shared copy, used by the website and the game | `src/content/site.ts` |
| Theme: colours, fonts, `retro` boxes, road and boardwalk strips | `src/app/globals.css`, fonts in `src/app/layout.tsx` (Inter, Space Grotesk, Silkscreen via `next/font`) |
| Header (wraps to two rows below 768px) and footer | `src/components/site/SiteHeader.tsx`, `SiteFooter.tsx` |
| Street of the five buildings, each linking to its section | `src/components/site/Street.tsx` |
| Home sections: Who we are, Why us, Services, Blog, Contact | `src/components/site/HomeSections.tsx`, `src/app/page.tsx` |
| Blog list and post pages | `src/app/blog/` |
| 404 page | `src/app/not-found.tsx` |

Differences from the canvas mock-up:

- Contact: the email button plus the contact form (FormWit), shared with the game. See
  "Contact form" below.
- Section label colours use darker shades of the game colours (`ink` in `site.ts`) so they pass
  WCAG contrast on the cream backgrounds (unit-tested).
- "Blog" in the header goes to `/blog`; the other links go to sections of the home page.
- Removed the old components (Hero, About, Services, LatestPosts, old header/footer, shadcn card
  and button).
- The game accepts `/play?visit=<place>` (and `&service=<id>` for the market) to open a place
  straight after Start. Used by the tests; the website can link to it later.

## Section pages (2026-12-07)

Each section has its own page, so search engines, links and the game can point at it:

| Section | Page | Place in the game |
|---|---|---|
| Who we are | `/about` | Erudit HQ |
| What makes us different | `/why-us` | The Workshop |
| Services | `/services` (each service at `/services#websites`, `#cloud-dxp`, `#architecture-reviews`, `#performance-security`) | The Market |
| Blog | `/blog` | The Newsstand |
| Contact | `/contact` | The Phone Box |

- The paths live in `src/content/site.ts` (`path` on each section, `slug` on each service).
- The home page still shows every section, as an overview. The header and the street link to the
  pages; the current page is underlined in its colour and marked `aria-current`.
- Each section page ends with tour links: **Next stop** (in the game's order, then back to the
  start) and **See it in the game** (`/play?visit=<place>`; services link to their stall). The game
  puts the visitor on that place's door mat, facing it, and opens its panel; closing the panel
  leaves them standing there, and the guide arrow points on to the next unvisited place.
- In the game, every panel has **Open this page on the website**, back to the same page (a stall
  goes to its service's anchor).
- Every page has its own title, description (built from the agreed copy) and canonical URL on
  `https://erudit.com.au`. `/sitemap.xml` and `/robots.txt` are generated.
- Separate pages per service (`/services/<slug>`) are left for later: with one sentence each they
  would be thin pages. They make sense once there are case studies or more detail.

## Contact form (2026-12-07)

| Part | Where |
|---|---|
| The form (name, email, message, hidden spam trap) | `src/components/ContactForm.tsx`, one component with a light theme for the website and a dark one for the game |
| Sending | `src/lib/contact.ts`: posts JSON to FormWit's endpoint |
| Words | `CONTACT.form` in `src/content/site.ts` |
| Where it appears | `/contact`, the home page's Contact section, the game's Phone Box panel |

- **FormWit** receives the messages and emails them on. Notifications, the destination inbox and
  spam settings are in the FormWit dashboard ("Erudit.com.au Contact Us form"), not in the code.
- The endpoint is public by design (it is what a plain HTML form's `action` would point at).
- Spam: the hidden `botcheck` field is a honeypot; FormWit flags messages that fill it. If spam
  becomes a problem, FormWit's own spam settings or a CAPTCHA come next.
- Each message carries `source: "website"` or `"game"`, so you can see where it came from.
- If sending fails, the message stays in the form and the error offers the email address.
- Tests never reach FormWit: it is blocked in every end-to-end test and replaced by a stand-in
  where a test sends a message (`mockFormWit` in `e2e/helpers.ts`).
