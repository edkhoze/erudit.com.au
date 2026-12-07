// All art is drawn in code at low resolution and shown without smoothing,
// which gives a chunky 90s look without any image files.
import * as THREE from "three";
import { COLS, ROWS, groundAt, type Ground, type Town } from "./map";

const PX = 16; // texture pixels per map tile

export function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas not available");
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

export function toTexture(c: HTMLCanvasElement, opts: { repeat?: boolean; smooth?: boolean } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (opts.smooth) {
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
  } else {
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
  }
  t.colorSpace = THREE.SRGBColorSpace;
  if (opts.repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  }
  return t;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function speckle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: string[],
  n: number,
  r: () => number,
) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[Math.floor(r() * colors.length)];
    ctx.fillRect(x + Math.floor(r() * w), y + Math.floor(r() * h), 1, 1);
  }
}

function rect(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

// ---------- ground ----------

function drawWater(ctx: CanvasRenderingContext2D, x: number, y: number, r: () => number) {
  rect(ctx, "#1f5f7e", x, y, PX, PX);
  ctx.fillStyle = "#2b7598";
  for (let i = 0; i < 3; i++) ctx.fillRect(x + Math.floor(r() * 11), y + Math.floor(r() * 15), 3 + Math.floor(r() * 3), 1);
}

export function groundTexture(town: Town) {
  const { c, ctx } = makeCanvas(COLS * PX, ROWS * PX);
  const r = rng(7);
  const at = (col: number, row: number) => groundAt(town, col, row);
  const isLand = (g: Ground | null) => g !== null && g !== "water";

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const g = at(col, row);
      const x = col * PX;
      const y = row * PX;
      switch (g) {
        case "water": {
          drawWater(ctx, x, y, r);
          // Foam where the water meets the seawall.
          ctx.fillStyle = "#9fd0e0";
          if (isLand(at(col, row - 1))) ctx.fillRect(x, y, PX, 2);
          if (isLand(at(col, row + 1))) ctx.fillRect(x, y + PX - 2, PX, 2);
          if (isLand(at(col - 1, row))) ctx.fillRect(x, y, 2, PX);
          if (isLand(at(col + 1, row))) ctx.fillRect(x + PX - 2, y, 2, PX);
          break;
        }
        case "walk": {
          rect(ctx, "#a19c92", x, y, PX, PX);
          ctx.fillStyle = "#8d887f";
          ctx.fillRect(x, y + 7, PX, 1);
          ctx.fillRect(x, y + 15, PX, 1);
          ctx.fillRect(x + 7, y, 1, 7);
          ctx.fillRect(x + 15, y + 8, 1, 7);
          speckle(ctx, x, y, PX, PX, ["#aaa59b", "#96918a"], 8, r);
          // Kerbs beside roads, seawall beside water.
          for (const [dc, dr] of [
            [0, -1],
            [0, 1],
            [-1, 0],
            [1, 0],
          ] as const) {
            const n = at(col + dc, row + dr);
            if (n !== "road" && n !== "water") continue;
            ctx.fillStyle = n === "water" ? "#d9d3c4" : "#c9c3b6";
            if (dr === -1) ctx.fillRect(x, y, PX, 2);
            if (dr === 1) ctx.fillRect(x, y + PX - 2, PX, 2);
            if (dc === -1) ctx.fillRect(x, y, 2, PX);
            if (dc === 1) ctx.fillRect(x + PX - 2, y, 2, PX);
          }
          break;
        }
        case "plaza": {
          // Warm stone in a basket-weave.
          rect(ctx, "#cdbb9c", x, y, PX, PX);
          ctx.fillStyle = "#b9a684";
          for (let i = 0; i < 4; i++) {
            const ox = (i % 2) * 8;
            const oy = Math.floor(i / 2) * 8;
            if ((i + col + row) % 2 === 0) {
              ctx.fillRect(x + ox, y + oy + 3, 8, 1);
              ctx.fillRect(x + ox, y + oy + 7, 8, 1);
            } else {
              ctx.fillRect(x + ox + 3, y + oy, 1, 8);
              ctx.fillRect(x + ox + 7, y + oy, 1, 8);
            }
          }
          speckle(ctx, x, y, PX, PX, ["#d6c6a9", "#bfae8f"], 10, r);
          break;
        }
        case "road": {
          rect(ctx, "#3d3f45", x, y, PX, PX);
          speckle(ctx, x, y, PX, PX, ["#36383d", "#45474d", "#313338"], 22, r);
          const vertical = at(col, row - 1) === "road" || at(col, row + 1) === "road";
          const horizontal = at(col - 1, row) === "road" || at(col + 1, row) === "road";
          ctx.fillStyle = "#e3cf74";
          if (vertical && !horizontal && col === 14) {
            for (let py = 0; py < PX; py++) if ((y + py) % 12 < 6) ctx.fillRect(x + PX - 1, y + py, 1, 1);
          } else if (horizontal && !vertical && row === 11) {
            for (let px = 0; px < PX; px++) if ((x + px) % 12 < 6) ctx.fillRect(x + px, y + PX - 1, 1, 1);
          }
          // Zebra crossings where the road meets the square.
          ctx.fillStyle = "#e9e4d8";
          if (at(col, row + 1) === "plaza") for (let px = 1; px < PX; px += 4) ctx.fillRect(x + px, y + PX - 6, 2, 6);
          if (at(col, row - 1) === "plaza") for (let px = 1; px < PX; px += 4) ctx.fillRect(x + px, y, 2, 6);
          if (at(col + 1, row) === "plaza") for (let py = 1; py < PX; py += 4) ctx.fillRect(x + PX - 6, y + py, 6, 2);
          if (at(col - 1, row) === "plaza") for (let py = 1; py < PX; py += 4) ctx.fillRect(x, y + py, 6, 2);
          break;
        }
        case "grass":
          rect(ctx, "#5a8a3e", x, y, PX, PX);
          speckle(ctx, x, y, PX, PX, ["#669a47", "#4f7c37", "#72a652"], 34, r);
          break;
        case "cobble": {
          rect(ctx, "#7c6f61", x, y, PX, PX);
          for (let cy = 0; cy < 4; cy++) {
            for (let cx = 0; cx < 4; cx++) {
              const sx = cx * 4 + (cy % 2) * 2;
              ctx.fillStyle = r() < 0.5 ? "#958778" : "#8b7d6e";
              ctx.fillRect(x + sx, y + cy * 4, Math.min(3, PX - sx), 3);
            }
          }
          break;
        }
        case "gravel":
          rect(ctx, "#a79c86", x, y, PX, PX);
          speckle(ctx, x, y, PX, PX, ["#958a75", "#b8ae99", "#8a7f6b", "#c2b8a3"], 60, r);
          break;
        case "board":
          rect(ctx, "#8d6a45", x, y, PX, PX);
          ctx.fillStyle = "#6d5034";
          for (let px = 3; px < PX; px += 4) ctx.fillRect(x + px, y, 1, PX);
          speckle(ctx, x, y, PX, PX, ["#9a7650", "#7d5e3d"], 12, r);
          ctx.fillStyle = "#5a422b";
          ctx.fillRect(x + 1, y + 4, 1, 1);
          ctx.fillRect(x + 9, y + 12, 1, 1);
          break;
        case "path":
          rect(ctx, "#cfb98d", x, y, PX, PX);
          speckle(ctx, x, y, PX, PX, ["#bfa87c", "#dcc89d"], 24, r);
          break;
        default:
          rect(ctx, "#2a2a2d", x, y, PX, PX);
      }
    }
  }

  // Flower beds along the HQ lawn and benches in the park.
  const bed = (tx: number, ty: number, w: number) => {
    rect(ctx, "#4b3424", tx, ty, w, 6);
    for (let i = 1; i < w - 1; i += 2) {
      ctx.fillStyle = ["#f2c94c", "#e86a6a", "#f4f1e8", "#c77dd8"][Math.floor(r() * 4)];
      ctx.fillRect(tx + i, ty + 1 + Math.floor(r() * 4), 1, 1);
    }
  };
  bed(3 * PX, 5 * PX + 4, 40);
  bed(9 * PX + 8, 5 * PX + 4, 40);
  const bench = (tx: number, ty: number, vertical: boolean) => {
    const w = vertical ? 4 : 12;
    const h = vertical ? 12 : 4;
    rect(ctx, "#3b2a1c", tx - 1, ty - 1, w + 2, h + 2);
    rect(ctx, "#9b6b3c", tx, ty, w, h);
  };
  bench(18 * PX, 17 * PX + 9, false);
  bench(22 * PX, 17 * PX + 9, false);
  bench(19 * PX + 7, 20 * PX, true);

  return toTexture(c);
}

/** Sea around the island, repeated. */
export function waterTexture() {
  const { c, ctx } = makeCanvas(32, 32);
  const r = rng(3);
  drawWater(ctx, 0, 0, r);
  drawWater(ctx, 16, 0, r);
  drawWater(ctx, 0, 16, r);
  drawWater(ctx, 16, 16, r);
  return toTexture(c, { repeat: true });
}

/** A ring painted on the ground at a door. */
export function padTexture(color: string) {
  const { c, ctx } = makeCanvas(32, 32);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.arc(16, 17, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(16, 16, 14, 0, Math.PI * 2);
  ctx.arc(16, 16, 10, 0, Math.PI * 2, true);
  ctx.fill();
  return toTexture(c);
}

// ---------- walls (world-scaled, repeated) ----------

export interface WallTex {
  tex: THREE.Texture;
  /** World units covered by one repeat. */
  w: number;
  h: number;
}

/** Glass curtain wall: one floor and two window bays per repeat. */
export function officeWall(): WallTex {
  const { c, ctx } = makeCanvas(32, 20);
  rect(ctx, "#2d6178", 0, 0, 32, 20);
  for (let bay = 0; bay < 2; bay++) {
    const bx = bay * 16;
    rect(ctx, "#3f86a2", bx + 2, 3, 12, 14);
    rect(ctx, "#5aa6c0", bx + 3, 4, 3, 5);
    rect(ctx, "#a9dbe8", bx + 4, 4, 1, 3);
  }
  rect(ctx, "#dfe7ea", 0, 0, 32, 2); // floor slab
  rect(ctx, "#c9d4d8", 15, 0, 2, 20); // mullions
  rect(ctx, "#c9d4d8", 0, 0, 1, 20);
  rect(ctx, "#c9d4d8", 31, 0, 1, 20);
  return { tex: toTexture(c, { repeat: true }), w: 4, h: 2.6 };
}

/** Ribbed metal cladding. */
export function corrugatedWall(): WallTex {
  const { c, ctx } = makeCanvas(16, 16);
  for (let x = 0; x < 16; x++) rect(ctx, x % 4 < 2 ? "#6f7f8b" : "#5f6e79", x, 0, 1, 16);
  rect(ctx, "#4b5862", 0, 15, 16, 1);
  return { tex: toTexture(c, { repeat: true }), w: 3, h: 3 };
}

/** White weatherboards with one window per bay; tinted per house. */
export function weatherboardWall(): WallTex {
  const { c, ctx } = makeCanvas(32, 32);
  rect(ctx, "#f4f1ea", 0, 0, 32, 32);
  ctx.fillStyle = "#c9c4b8";
  for (let y = 3; y < 32; y += 4) ctx.fillRect(0, y, 32, 1);
  rect(ctx, "#f9f8f4", 9, 9, 14, 14);
  rect(ctx, "#2d4458", 11, 11, 10, 10);
  rect(ctx, "#5d86a3", 12, 12, 3, 4);
  rect(ctx, "#f9f8f4", 15, 11, 2, 10);
  return { tex: toTexture(c, { repeat: true }), w: 5, h: 5 };
}

export function timberWall(): WallTex {
  const { c, ctx } = makeCanvas(16, 16);
  const r = rng(21);
  rect(ctx, "#9b6b3c", 0, 0, 16, 16);
  ctx.fillStyle = "#7c5230";
  for (let y = 3; y < 16; y += 4) ctx.fillRect(0, y, 16, 1);
  speckle(ctx, 0, 0, 16, 16, ["#a87745", "#8a5d33"], 20, r);
  return { tex: toTexture(c, { repeat: true }), w: 2, h: 2 };
}

/** Green kiosk panels with magazines on display. */
export function kioskWall(): WallTex {
  const { c, ctx } = makeCanvas(32, 24);
  const r = rng(31);
  rect(ctx, "#2f6b4f", 0, 0, 32, 24);
  rect(ctx, "#24543e", 0, 22, 32, 2);
  rect(ctx, "#f1ecdf", 2, 5, 28, 12);
  const colors = ["#e8453c", "#2a7fd4", "#f2c94c", "#7a52c7", "#3fc1d9", "#f0883c"];
  for (let i = 0; i < 6; i++) {
    rect(ctx, colors[Math.floor(r() * colors.length)], 3 + i * 4 + (i > 2 ? 1 : 0), 6, 3, 10);
    rect(ctx, "#f1ecdf", 3 + i * 4 + (i > 2 ? 1 : 0), 8, 3, 1);
  }
  return { tex: toTexture(c, { repeat: true }), w: 4, h: 3.6 };
}

/** One face of the phone box (fitted to the face, not repeated). */
export function phoneboxWall(): WallTex {
  const { c, ctx } = makeCanvas(16, 24);
  rect(ctx, "#b8302a", 0, 0, 16, 24);
  rect(ctx, "#1e2530", 1, 1, 14, 3);
  rect(ctx, "#f4efe6", 3, 2, 10, 1);
  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 3; gx++) {
      rect(ctx, "#bfe1ea", 2 + gx * 4, 6 + gy * 4, 3, 3);
    }
  }
  rect(ctx, "#8e231f", 0, 22, 16, 2);
  return { tex: toTexture(c), w: 0, h: 0 };
}

export function stoneWall(): WallTex {
  const { c, ctx } = makeCanvas(16, 8);
  rect(ctx, "#b9b2a4", 0, 0, 16, 8);
  ctx.fillStyle = "#958e80";
  ctx.fillRect(0, 3, 16, 1);
  ctx.fillRect(0, 7, 16, 1);
  ctx.fillRect(5, 0, 1, 3);
  ctx.fillRect(13, 4, 1, 3);
  return { tex: toTexture(c, { repeat: true }), w: 3, h: 1.5 };
}

export function hedgeWall(): WallTex {
  const { c, ctx } = makeCanvas(16, 16);
  const r = rng(41);
  rect(ctx, "#2f6a2c", 0, 0, 16, 16);
  speckle(ctx, 0, 0, 16, 16, ["#3b7f36", "#255622", "#4a8f3f"], 90, r);
  return { tex: toTexture(c, { repeat: true }), w: 2, h: 2 };
}

/** Crate side with a cross brace (fitted). */
export function crateWall(): WallTex {
  const { c, ctx } = makeCanvas(16, 16);
  rect(ctx, "#a9773f", 0, 0, 16, 16);
  ctx.fillStyle = "#7c5229";
  ctx.fillRect(0, 0, 16, 2);
  ctx.fillRect(0, 14, 16, 2);
  ctx.fillRect(0, 0, 2, 16);
  ctx.fillRect(14, 0, 2, 16);
  for (let i = 2; i < 14; i++) {
    ctx.fillRect(i, i, 2, 1);
    ctx.fillRect(15 - i, i, 1, 1);
  }
  return { tex: toTexture(c), w: 0, h: 0 };
}

export function rollerDoorTexture() {
  const { c, ctx } = makeCanvas(32, 24);
  rect(ctx, "#f0883c", 0, 0, 32, 24);
  ctx.fillStyle = "#c86a26";
  for (let y = 2; y < 24; y += 3) ctx.fillRect(0, y, 32, 1);
  rect(ctx, "#3a2a1c", 0, 0, 32, 2);
  rect(ctx, "#1e2129", 12, 20, 8, 2);
  return toTexture(c);
}

export function glassDoorTexture() {
  const { c, ctx } = makeCanvas(24, 16);
  rect(ctx, "#dfe7ea", 0, 0, 24, 16);
  rect(ctx, "#1d3644", 1, 1, 10, 15);
  rect(ctx, "#1d3644", 13, 1, 10, 15);
  rect(ctx, "#4f8fa8", 2, 2, 2, 6);
  rect(ctx, "#4f8fa8", 14, 2, 2, 6);
  rect(ctx, "#f2c94c", 9, 8, 1, 2);
  rect(ctx, "#f2c94c", 14, 8, 1, 2);
  return toTexture(c);
}

export function frontDoorTexture() {
  const { c, ctx } = makeCanvas(8, 16);
  rect(ctx, "#f4f1ea", 0, 0, 8, 16);
  rect(ctx, "#2f4a63", 1, 1, 6, 15);
  rect(ctx, "#f2c94c", 5, 8, 1, 1);
  return toTexture(c);
}

// ---------- roofs ----------

/** Flat office roof with a name painted on, readable from above. */
export function officeRoof(label: string, wUnits: number, dUnits: number) {
  const W = Math.round(wUnits * 8);
  const H = Math.round(dUnits * 8);
  const { c, ctx } = makeCanvas(W, H);
  const r = rng(77);
  rect(ctx, "#4b5359", 0, 0, W, H);
  speckle(ctx, 0, 0, W, H, ["#454c52", "#525a60"], W * H * 0.15, r);
  // Parapet
  ctx.fillStyle = "#dfe7ea";
  ctx.fillRect(0, 0, W, 3);
  ctx.fillRect(0, H - 3, W, 3);
  ctx.fillRect(0, 0, 3, H);
  ctx.fillRect(W - 3, 0, 3, H);
  // Rooftop plant
  rect(ctx, "#8b9297", W - 34, 8, 22, 14);
  rect(ctx, "#6d7479", W - 32, 10, 8, 10);
  rect(ctx, "#6d7479", W - 22, 10, 8, 10);
  rect(ctx, "#8b9297", 10, H - 22, 14, 12);
  // Name
  ctx.font = `bold ${Math.floor(H * 0.42)}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillText(label, W / 2 + 1, H / 2 + 2);
  ctx.fillStyle = "#3fc1d9";
  ctx.fillText(label, W / 2, H / 2);
  return toTexture(c);
}

export function metalRoof() {
  const { c, ctx } = makeCanvas(16, 16);
  for (let x = 0; x < 16; x++) rect(ctx, x % 4 < 2 ? "#9aa3a8" : "#868f94", x, 0, 1, 16);
  return toTexture(c, { repeat: true });
}

export function glazingTexture() {
  const { c, ctx } = makeCanvas(16, 8);
  rect(ctx, "#3d7d99", 0, 0, 16, 8);
  rect(ctx, "#9fd3e4", 1, 1, 4, 1);
  ctx.fillStyle = "#2c5b70";
  for (let x = 3; x < 16; x += 4) ctx.fillRect(x, 0, 1, 8);
  return toTexture(c, { repeat: true });
}

/** Terracotta tiles, repeated. */
export function tileRoof() {
  const { c, ctx } = makeCanvas(16, 16);
  rect(ctx, "#b5583a", 0, 0, 16, 16);
  ctx.fillStyle = "#8f4129";
  for (let y = 3; y < 16; y += 4) ctx.fillRect(0, y, 16, 1);
  for (let y = 0; y < 16; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < 16; x += 4) ctx.fillRect(x, y, 1, 3);
  return toTexture(c, { repeat: true });
}

/** Striped market awning with the service name on it. */
export function awningTexture(color: string, label: string) {
  const W = 96;
  const H = 72;
  const { c, ctx } = makeCanvas(W, H);
  for (let x = 0; x < W; x += 12) {
    rect(ctx, color, x, 0, 6, H);
    rect(ctx, "#f6f1e6", x + 6, 0, 6, H);
  }
  rect(ctx, "rgba(0,0,0,0.25)", 0, 0, W, 3);
  // Name plate
  rect(ctx, "#1e2129", 6, H / 2 - 13, W - 12, 26);
  // Shrink long names until they fit the plate.
  let size = 18;
  ctx.font = `bold ${size}px monospace`;
  while (ctx.measureText(label).width > W - 18 && size > 9) {
    size -= 1;
    ctx.font = `bold ${size}px monospace`;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f6f1e6";
  ctx.fillText(label, W / 2, H / 2 + 1);
  return toTexture(c, { smooth: true });
}

/** Kiosk roof: green and white stripes with a name. */
export function kioskRoof(label: string) {
  const W = 80;
  const H = 56;
  const { c, ctx } = makeCanvas(W, H);
  for (let y = 0; y < H; y += 8) {
    rect(ctx, "#2f6b4f", 0, y, W, 4);
    rect(ctx, "#eef0e4", 0, y + 4, W, 4);
  }
  rect(ctx, "#1e3d2e", 0, 0, W, 3);
  rect(ctx, "#1e3d2e", 0, H - 3, W, 3);
  rect(ctx, "#1e2129", 10, H / 2 - 12, W - 20, 24);
  ctx.font = "bold 18px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#6cc04a";
  ctx.fillText(label, W / 2, H / 2 + 1);
  return toTexture(c, { smooth: true });
}

export function phoneboxRoof() {
  const { c, ctx } = makeCanvas(16, 16);
  rect(ctx, "#8e231f", 0, 0, 16, 16);
  rect(ctx, "#c63a32", 2, 2, 12, 12);
  rect(ctx, "#f4efe6", 6, 6, 4, 4);
  return toTexture(c);
}

export function fountainTop() {
  const S = 64;
  const { c, ctx } = makeCanvas(S, S);
  ctx.fillStyle = "#b9b2a4";
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3a8fb5";
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S / 2 - 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8fd0e6";
  ctx.lineWidth = 1;
  for (const rad of [12, 19, 25]) {
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, rad, 0.3, 2.2);
    ctx.stroke();
  }
  ctx.fillStyle = "#d9d3c4";
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e9f7fb";
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, 3, 0, Math.PI * 2);
  ctx.fill();
  return toTexture(c);
}

export function hedgeTop() {
  return hedgeWall().tex;
}

export function crateTop() {
  return crateWall().tex;
}

export function treeTexture() {
  const { c, ctx } = makeCanvas(24, 24);
  const r = rng(9);
  ctx.fillStyle = "#24502a";
  ctx.beginPath();
  ctx.arc(12, 12, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#33703a";
  ctx.beginPath();
  ctx.arc(11, 11, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#43883f";
  ctx.beginPath();
  ctx.arc(9, 9, 5, 0, Math.PI * 2);
  ctx.fill();
  speckle(ctx, 3, 3, 18, 18, ["#2c5f30", "#4f9a48", "#1f4524"], 50, r);
  return toTexture(c);
}

export function shadowTexture() {
  const { c, ctx } = makeCanvas(16, 16);
  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.beginPath();
  ctx.arc(8, 8, 7.5, 0, Math.PI * 2);
  ctx.fill();
  return toTexture(c);
}

// ---------- floating signs ----------

/**
 * Sign board for a place: section name in the place colour, place name
 * below. Drawn at a higher resolution with smoothing, then shown pixelated.
 */
export function drawSign(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  section: string,
  name: string,
  color: string,
  font: string,
  visited: boolean,
) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(4, 6, W - 4, H - 6);
  ctx.fillStyle = "#1a1d24";
  ctx.fillRect(0, 0, W - 4, H - 6);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W - 4, 4);
  ctx.fillRect(0, H - 10, W - 4, 4);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const cx = (W - 4) / 2;
  let size = Math.floor(H * 0.3);
  ctx.font = `${size}px ${font}`;
  const title = section.toUpperCase();
  while (ctx.measureText(title).width > W - 24 && size > 8) {
    size -= 1;
    ctx.font = `${size}px ${font}`;
  }
  ctx.fillStyle = color;
  ctx.fillText(title, cx, H * 0.36);
  ctx.font = `${Math.floor(H * 0.2)}px ${font}`;
  ctx.fillStyle = "#f4efe6";
  ctx.fillText(visited ? `${name}  ✓` : name, cx, H * 0.66);
}

export const SIGN_TEX = { w: 256, h: 72 };

export function signTexture() {
  const { c, ctx } = makeCanvas(SIGN_TEX.w, SIGN_TEX.h);
  ctx.imageSmoothingEnabled = true;
  return { canvas: c, ctx, tex: toTexture(c, { smooth: true }) };
}
