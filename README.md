# erudit.com.au

Website of Erudit, a boutique Australian IT consultancy. Next.js 16 (App Router), React 19,
Tailwind 4, deployed on Vercel. A push to `main` deploys to production, so work happens on feature
branches with Vercel previews and pull requests.

## Running it

```
npm install
npm run dev        # http://localhost:3000, the game is at /play
npm test           # unit tests
npm run test:e2e   # end-to-end tests on 7 screen sizes (see docs/testing.md)
npm run lint
npm run brand      # re-export the logo, LinkedIn images and site icons (docs/design/03-brand.md)
npm run build
```

## Layout

| Path | What |
|---|---|
| `src/content/site.ts` | **All site copy**, shared by the website and the game. Edit words here. |
| `src/app/` | Pages: home, `/about`, `/why-us`, `/services`, `/blog`, `/blog/[slug]`, `/contact`, `/play` (the game), 404, `sitemap.xml`, `robots.txt` |
| `src/components/site/` | Website header, footer, street and home sections (design option B) |
| `src/components/game/` | The game: town data (`map.ts`), engine (`engine.ts`, three.js), character, textures drawn in code, minimap, panels (`content.tsx`), UI (`CityGame.tsx`) |
| `src/lib/` | Blog posts, dates, SEO (sitemap, social image), contact form sending, security headers and the www redirect (`http-config.ts`) |
| `scripts/brand/` | The logo, drawn in code, and the script that exports it (site icons, and `brand/`) |
| `brand/` | Logo and LinkedIn images for uploading elsewhere; not served by the website |
| `content/blog/` | Blog posts in Markdown with front matter (`title`, `date`, `excerpt`, `tags`) |
| `tests/` | Vitest unit tests |
| `e2e/` | Playwright end-to-end, accessibility and visual tests |
| `docs/` | Discovery, design and content decisions |

## Docs

- [docs/discovery/01-current-state.md](docs/discovery/01-current-state.md): audit of the original site
- [docs/discovery/02-open-questions.md](docs/discovery/02-open-questions.md): questions and answers
- [docs/design/01-game-concept.md](docs/design/01-game-concept.md): the game, prototype history
- [docs/design/02-website-options.md](docs/design/02-website-options.md): three options for the regular site
- [docs/content/01-site-copy.md](docs/content/01-site-copy.md): the agreed copy
- [docs/design/03-brand.md](docs/design/03-brand.md): the logo and brand files (LinkedIn)
- [docs/testing.md](docs/testing.md): tests and CI
- [docs/launch-checklist.md](docs/launch-checklist.md): what's done and what's left before going live
