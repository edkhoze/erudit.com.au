# Logo and brand files (2026-12-07)

The logo is the **street**: the ERUDIT wordmark in pixel letters above the five places of the town
(Erudit HQ, the Workshop, the Market, the Newsstand, the Phone Box) on a road, in the website's
colours. It replaces the old neon "network brain" logo, which belonged to the previous site.

Options considered (picked "street"): [logo-options.png](logo-options.png).

## Files

| File | Use |
|---|---|
| `brand/erudit-logo-300.png` | **LinkedIn company logo** (LinkedIn recommends 300 × 300) |
| `brand/erudit-logo-1200.png` | High-resolution logo: print, slides, other profiles |
| `brand/erudit-logo.svg` | The logo as a vector, any size |
| `brand/linkedin-cover.png` | **LinkedIn cover image** (1128 × 191) |
| `brand/linkedin-cover@2x.png` | The cover at double resolution (sharper on high-DPI screens) |
| `src/app/icon.svg` | Browser tab icon: the street and road without lettering (the wordmark is unreadable at 16 to 32 px) |
| `src/app/apple-icon.png` | Home-screen icon on phones (180 × 180) |

The files in `brand/` are kept in the repository but **not served by the website**: they are for
uploading elsewhere. Only the two icons in `src/app/` are public. If a public logo URL is ever
needed (an email signature, Google's company logo markup, press), copy that one file into `public/`.

## LinkedIn company page

- **Logo:** upload `brand/erudit-logo-300.png`.
- **Cover:** upload `brand/linkedin-cover@2x.png`. LinkedIn shows the cover at 1128 × 191 and lays the
  logo over its lower-left corner, so the street starts a third of the way in and the ERUDIT
  wordmark sits top right.

## Changing the logo

Everything is drawn in code in `scripts/brand/logo.mjs` (pixel letters built from squares, the
place colours from `src/content/site.ts`). After a change:

```
npm run brand                                      # re-export every file above
node scripts/brand/preview.mjs logo-options.png    # optional: compare the variants
```

`tests/brand/logo.test.ts` fails if the exported files no longer match the drawing, or are not the
sizes LinkedIn and browsers expect.
