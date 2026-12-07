# Concept: erudit.com.au as a top-down driving game

_Status: direction chosen 2026-12-04. The first canvas sketches (hybrid / mission board) are
superseded: Ed wants a **game-first** site._

## The brief (from Ed)

- The site **is** an in-browser game, like **bruno-simon.com** and **peteroravec.com**.
- The look and feel of the **original 1997 top-down Grand Theft Auto**: an overhead camera above a
  city, buildings that lean away from the centre of the screen, chunky 90s pixel textures, driving
  around town.
- The visitor plays the **client** and visits the sections: Who we are · What makes us different ·
  Services · Blog, plus Contact (form and eljefe@erudit.com.au; call booking dropped).
- Erudit is presented as a company ("we").

## The two reference sites

| | bruno-simon.com | peteroravec.com |
|---|---|---|
| Engine | three.js (3D) + Rapier physics (WASM) | Phaser (2D), Tiled map |
| First load | ~7.3 MB, 114 requests (1.6 MB of it physics) | ~1.1 MB, 64 requests |
| Content | In the 3D world | In the game **and** as real HTML in the page (crawlable) |
| Lesson | Wow factor comes from years of polish: physics, sound, small details | A solo developer can ship a charming, light pixel world |

## Is it doable? Yes

The "1997 top-down" look is simple to produce. It's a **block city rendered in 3D, seen from
straight above with a perspective camera**: walls become visible as buildings move away from the
centre, which gives the famous leaning effect. Add low-resolution textures with no smoothing,
optionally render at low resolution and scale up, and you get the feel with no 3D modelling at all.
Top-down car handling is simple arcade maths on a flat plane, so no physics engine is needed.

## Where the line is (intellectual property)

We use the **genre and its techniques**: overhead perspective camera, leaning buildings, retro
pixel textures, a car you drive around, the camera zooming out with speed, an arrow pointing to
your destination.

We **don't** use anything that belongs to Rockstar/Take-Two: the name or logo, their textures,
sprites or cars, their HUD (the pager), fonts, sounds or music, or the Liberty City / Vice City /
San Andreas maps and names. We also don't build from their screenshots. Our art is our own.
This isn't over-caution: a business site imitating a Take-Two game would be an easy takedown target.

Theme: playful 90s crime-caper energy without the crime. You drive **your own** car (or hail a
cab) around town. No theft, weapons or police.

## Proposed approach

- **Engine:** three.js inside the Next.js app as a client-only, lazy-loaded component. Plain three.js
  or react-three-fiber, decided in the prototype. Target first load **under ~2 MB**.
- **City:** a tile map (grid of blocks with heights) built from data, so districts can be moved
  without redrawing art.
- **Textures:** start with **procedural pixel textures drawn in code** (roads, kerbs, windows, roofs,
  signage). They're original, consistent and cost nothing. Commission a pixel artist later if wanted.
- **Sections = places in the city.** Pull up at a building → an overlay opens with that section's
  content, and the URL changes (`/about`, `/services/sitecore`, `/blog/...`).
- **Content stays HTML.** Each section is also a real, crawlable page rendered from Markdown, which is
  good for Google, screen readers and "skip the game" (as peteroravec.com does).
- **Mobile:** on-screen steering or tap-to-drive-to-destination, landscape preferred.
- **Respect:** sound off by default, reduced-motion users go to the HTML site, keyboard-only works.

## Places (first draft, renameable)

| Section | Place |
|---|---|
| Who we are | Erudit HQ |
| What makes us different | The Workshop / test track |
| Services | Four districts: Sitecore, .NET, Azure (harbour side), Digital Marketing |
| Blog | The newsstand |
| Contact | The phone box (contact form / eljefe@erudit.com.au) |

## Plan

1. **Prototype (first):** drivable car in a small block city with the leaning-buildings camera and
   pixel textures. Proves the look and the feel before anything else.
2. **World and content:** districts, enter-zones, overlays wired to real routes and Markdown.
3. **Site plumbing:** HTML pages and SEO, contact (Resend + Cal.com + spam protection), mobile
   controls, loading screen, performance budget.
4. **Polish:** art pass, sound, mini "missions" that are really case studies, easter eggs.
5. **Launch** via PR, after a Vercel preview review.

## Open questions

1. On foot, in a car, or both? Recommendation: start in the car, get out to walk into buildings.
2. Are you happy with "no theft, weapons or police"?
3. Phones: a playable touch version, or the HTML site on phones with the game on desktop/tablet?
4. Art: procedural textures to start, with a commissioned artist later (or never)?

---

## Answers (2026-12-04)

1. Start in a car; walking as well → **both built in v0.1**.
2. No theft, weapons or police → agreed.
3. Playable touch version → **built in v0.1** (joystick + action button).
4. Textures drawn in code → **done**: the game uses no image files.

## Prototype v0.1: what exists

Route: **`/play`** (the current site is unchanged; a "Play" link was added to its header).

| Area | Where | What |
|---|---|---|
| City data | `src/components/game/map.ts` | 50×42 tile map, 6×4 blocks, harbour + pier, 8 places, districts, seeded random buildings |
| Art | `src/components/game/textures.ts` | Ground, walls (5 styles), roofs, landmark roofs with painted names, car, character, trees: all drawn on canvas at low resolution |
| Engine | `src/components/game/engine.ts` | three.js, top-down perspective camera (leaning buildings), low-res render scaled up, car handling with handbrake, walking, get in/out, tile collisions, camera zoom with speed, fixed-step simulation |
| UI | `src/components/game/CityGame.tsx` | Start screen, district names, destination arrow + "Where to?", prompts, place panels, touch joystick + action button, "Skip to the website" |
| Content | `src/components/game/content.tsx` | Draft copy per place; blog posts come from the Markdown files |

Download: three.js + game code ≈ **134 KB gzipped**, loaded only on `/play`. No images.

Controls: arrows/WASD drive or walk · Space handbrake · E/Enter get out, get in, enter a building ·
Esc closes panels. Touch: drag the stick, tap the yellow button.

## Prototype v0.2: on foot, smaller town (2026-12-04)

Feedback on v0.1: drop the car, make the character bigger and better looking, use a smaller map with
four distinct areas, add a minimap and big floating arrows, and keep it simple to find and read the
content.

| Area | Where | What |
|---|---|---|
| Town data | `map.ts` | Hand-placed island town, 30×24 tiles. Central square with fountain; four areas around it; boardwalk to the south |
| Character | `character.ts` | Blocky 3D figure (yellow jacket, teal backpack), swinging arms and legs, turns smoothly, shadow |
| Engine | `engine.ts` | Walking only, smooth acceleration, box and circle collisions, camera tilted slightly so fronts and faces show, closer view on portrait phones |
| Guidance | `engine.ts` | A floating sign and a bouncing arrow over each place (fades when you're close, hidden once visited); an arrow at the visitor's feet points to the next place; coloured rings on the ground at each door |
| Map | `minimap.ts`, `CityGame.tsx` | Corner minimap (numbered places, ticks when visited, pulsing target, visitor arrow); tap it or press M for a full map where you pick a destination |
| Content | `content.tsx` | Services shown as tabs; each market stall opens its own tab. Copy: see `docs/content/01-site-copy.md` |

The places, in the suggested order (the guide follows it and moves on after each visit):

| # | Section | Place | Look |
|---|---|---|---|
| 1 | Who we are | Erudit HQ | Glass office, name on the roof, canopy over the doors, flower beds |
| 2 | What makes us different | The Workshop | Ribbed metal shed with a saw-tooth roof (glazing faces south, as in Australia), orange roller door, crates |
| 3 | Services | The Market | Four stalls with striped awnings: Websites, Cloud & DXP, Architecture, Security (changed 2026-12-07 with the agreed copy) |
| 4 | Blog | The Newsstand | Green-and-white kiosk in a park with paths and benches |
| 5 | Contact | The Phone Box | Red phone box on the square, next to where you start |

Also on the island, for character: two weatherboard houses with tiled roofs (Bayview Terrace), the
fountain, trees and the boardwalk.

Download: ≈ **142 KB gzipped**, still no images. Controls: arrows/WASD walk · E/Enter/Space enter ·
M map · Esc close. Touch: stick to walk, round button to enter.

## Known gaps / next

- Each place should be a **real URL** (`/about`, `/services/sitecore` …) rendered as HTML, with the
  game opening the same content. Needed for SEO and accessibility.
- Content: real copy for every section (positioning still undecided).
- ~~Contact: address and message form~~ Done 2026-12-07: eljefe@erudit.com.au and a FormWit form in the Phone Box (see `02-website-options.md`).
- Life in the streets: people walking, the ferry, the ibis.
- Sound (off by default), a loading screen, `prefers-reduced-motion` handling.
- Shadows under buildings, street lights, a night mode.
- Make `/play` the home page once it's good enough.
