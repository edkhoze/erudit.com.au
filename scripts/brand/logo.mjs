// Erudit logo, drawn in code as SVG: pixel letters built from squares, the site's colours.
// Shared by scripts/brand/build.mjs (exports PNGs) and the site's icons.

export const C = {
  paper: "#f6f1e6",
  card: "#fffaf0",
  ink: "#1b1d22",
  amber: "#f2b54a",
  asphalt: "#3d3f45",
  kerb: "#cfc9bc",
  dash: "#e3cf74",
  // The five places, in the game's order (src/content/site.ts).
  places: ["#3fc1d9", "#f0883c", "#e2508f", "#6cc04a", "#e8453c"],
};

// 5 x 7 pixel glyphs, chunky like the site's Silkscreen wordmark.
const GLYPHS = {
  E: ["11111", "11000", "11000", "11110", "11000", "11000", "11111"],
  R: ["11110", "11011", "11011", "11110", "11011", "11011", "11011"],
  U: ["11011", "11011", "11011", "11011", "11011", "11011", "11111"],
  D: ["11110", "11011", "11011", "11011", "11011", "11011", "11110"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
};

/** Squares for a word in pixel letters. Returns { svg, width, height }. */
export function pixelText(text, { x = 0, y = 0, size = 10, gap = 1, color = C.ink } = {}) {
  let out = "";
  let cx = x;
  for (const ch of text) {
    const g = GLYPHS[ch];
    g.forEach((row, r) =>
      [...row].forEach((bit, c) => {
        if (bit === "1") out += `<rect x="${cx + c * size}" y="${y + r * size}" width="${size}" height="${size}" fill="${color}"/>`;
      }),
    );
    cx += (5 + gap) * size;
  }
  return { svg: out, width: (text.length * (5 + gap) - gap) * size, height: 7 * size };
}

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${body}</svg>`;

/** A row of the five place colours as small outlined blocks. */
function placeStrip(x, y, w, h, gap, stroke) {
  return C.places
    .map((c, i) => `<rect x="${x + i * (w + gap)}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${C.ink}" stroke-width="${stroke}"/>`)
    .join("");
}

/** A: a cream tile with an ink outline and hard shadow, a pixel E, the five colours beneath. */
export function tileMark(s = 400) {
  const k = s / 400;
  const E = pixelText("E", { x: 0, y: 0, size: 26 * k });
  const tile = { x: 62 * k, y: 48 * k, w: 262 * k, h: 262 * k };
  const ex = tile.x + (tile.w - E.width) / 2;
  const ey = tile.y + (tile.h - E.height) / 2;
  return svg(
    s,
    s,
    `<rect width="${s}" height="${s}" fill="${C.paper}"/>` +
      `<rect x="${tile.x + 16 * k}" y="${tile.y + 16 * k}" width="${tile.w}" height="${tile.h}" fill="${C.ink}"/>` +
      `<rect x="${tile.x}" y="${tile.y}" width="${tile.w}" height="${tile.h}" fill="${C.card}" stroke="${C.ink}" stroke-width="${10 * k}"/>` +
      pixelText("E", { x: ex, y: ey, size: 26 * k }).svg +
      placeStrip(70 * k, 344 * k, 44 * k, 18 * k, 10 * k, 4 * k),
  );
}

/**
 * The five places as a little street, drawn in a 400-unit box: buildings standing on y = 300.
 * k scales it, (ox, oy) moves it.
 */
function street(k, ox = 0, oy = 0) {
  const X = (v) => ox + v * k;
  const Y = (v) => oy + v * k;
  const inkW = 5 * k;
  const b = (x, y, w, h, fill) =>
    `<rect x="${X(x)}" y="${Y(y)}" width="${w * k}" height="${h * k}" fill="${fill}" stroke="${C.ink}" stroke-width="${inkW}"/>`;
  const r = (x, y, w, h, fill) => `<rect x="${X(x)}" y="${Y(y)}" width="${w * k}" height="${h * k}" fill="${fill}"/>`;
  return (
    // Erudit HQ: glass office with lit windows
    b(34, 200, 74, 96, "#2d6178") +
    r(44, 212, 54, 10, "#9fd3e4") +
    r(44, 232, 54, 10, "#f3d58c") +
    r(44, 252, 54, 10, "#9fd3e4") +
    // The Workshop: shed with an orange roller door
    b(118, 236, 78, 60, "#6f7f8b") +
    b(140, 258, 34, 38, C.places[1]) +
    // The Market: a striped stall
    b(206, 250, 34, 46, C.card) +
    r(212, 252, 8, 42, "#e5a11f") +
    r(228, 252, 8, 42, "#e5a11f") +
    // The Newsstand
    b(250, 244, 62, 52, "#2f6b4f") +
    // The Phone Box
    b(326, 222, 30, 74, "#b8302a") +
    r(333, 234, 16, 36, "#bfe1ea")
  );
}

/** Kerb, asphalt and dashed centre line, from y (top of the kerb) for height h. */
function road(x, y, w, h, k) {
  const kerb = 10 * k;
  const dashW = 28 * k;
  const step = 50 * k;
  const dashes = [];
  for (let dx = 10 * k; dx < w; dx += step) {
    dashes.push(`<rect x="${x + dx}" y="${y + kerb + (h - kerb) / 2 - 4 * k}" width="${Math.min(dashW, w - dx)}" height="${8 * k}" fill="${C.dash}"/>`);
  }
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${kerb}" fill="${C.kerb}"/>` +
    `<rect x="${x}" y="${y + kerb}" width="${w}" height="${h - kerb}" fill="${C.asphalt}"/>` +
    dashes.join("")
  );
}

/** B (the chosen logo): the ERUDIT wordmark above a little street of the five places on a road. */
export function streetMark(s = 400) {
  const k = s / 400;
  const word = pixelText("ERUDIT", { size: 9 * k });
  const wx = (s - word.width) / 2;
  return svg(
    s,
    s,
    `<rect width="${s}" height="${s}" fill="${C.paper}"/>` +
      pixelText("ERUDIT", { x: wx, y: 96 * k, size: 9 * k }).svg +
      street(k) +
      road(0, 300 * k, s, 70 * k, k),
  );
}

/** Small icon (browser tab, home screen): the street and road without the lettering. */
export function streetIcon(s = 64) {
  // The street spans x 34..356 and, with its road, y 196..370 of the 400 box: centre it,
  // with paper above and below, like the logo.
  const k = s / 350;
  const ox = s / 2 - 195 * k;
  const oy = s / 2 - 283 * k;
  return svg(s, s, `<rect width="${s}" height="${s}" fill="${C.paper}"/>` + street(k, ox, oy) + road(0, oy + 300 * k, s, 70 * k, k));
}

/** LinkedIn cover, 1128 x 191: a long street on a road. The logo overlaps the lower left. */
export function linkedinCover(w = 1128, h = 191) {
  const k = 0.62;
  const roadTop = h - 44;
  const streetAt = (ox) => street(k, ox, roadTop - 300 * k);
  const tree = (x) =>
    `<rect x="${x}" y="${roadTop - 52}" width="8" height="52" fill="#5b3d26"/><rect x="${x - 18}" y="${roadTop - 92}" width="44" height="44" fill="#33703a" stroke="${C.ink}" stroke-width="3"/>`;
  return svg(
    w,
    h,
    `<rect width="${w}" height="${h}" fill="${C.paper}"/>` +
      pixelText("ERUDIT", { x: w - 6 * 6 * 6 - 34, y: 26, size: 6 }).svg +
      tree(300) +
      streetAt(330) +
      tree(590) +
      streetAt(620) +
      road(0, roadTop, w, h - roadTop, 0.62),
  );
}

/** C: a night badge, ink background, a cream pixel E with an amber drop, the five colours. */
export function nightMark(s = 400) {
  const k = s / 400;
  const E = pixelText("E", { size: 30 * k });
  const ex = (s - E.width) / 2 - 6 * k;
  const ey = 62 * k;
  return svg(
    s,
    s,
    `<rect width="${s}" height="${s}" fill="${C.ink}"/>` +
      pixelText("E", { x: ex + 14 * k, y: ey + 14 * k, size: 30 * k, color: C.amber }).svg +
      pixelText("E", { x: ex, y: ey, size: 30 * k, color: C.paper }).svg +
      C.places.map((c, i) => `<rect x="${(100 + i * 44) * k}" y="${320 * k}" width="${24 * k}" height="${24 * k}" fill="${c}"/>`).join(""),
  );
}

export const VARIANTS = { tile: tileMark, street: streetMark, night: nightMark };

/** The chosen logo (2026-12-07). */
export const logo = streetMark;
