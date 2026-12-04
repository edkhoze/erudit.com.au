// Draws the town as a flat map, for the corner minimap and the full map.
// Plain 2D canvas, no three.js, so it can live in the React bundle.
import {
  COLS,
  PLACE_INFO,
  PLACE_ORDER,
  ROWS,
  SERVICE_INFO,
  TILE,
  type Ground,
  type PlaceId,
  type StructureKind,
  type Town,
} from "./map";

const GROUND: Record<Ground, string> = {
  water: "#1f5f7e",
  walk: "#a19c92",
  plaza: "#cdbb9c",
  road: "#4a4c52",
  grass: "#5a8a3e",
  cobble: "#8b7d6e",
  gravel: "#a79c86",
  board: "#8d6a45",
  path: "#cfb98d",
};

const STRUCTURE: Record<StructureKind, string> = {
  office: "#2d6178",
  warehouse: "#6f7f8b",
  stall: "#9b6b3c",
  kiosk: "#2f6b4f",
  phonebox: "#b8302a",
  house: "#b5583a",
  fountain: "#3a8fb5",
  crate: "#a9773f",
  hedge: "#2f6a2c",
};

/** The static part of the map, drawn once. ppt = pixels per tile. */
export function drawTownBase(town: Town, ppt: number) {
  const c = document.createElement("canvas");
  c.width = COLS * ppt;
  c.height = ROWS * ppt;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      ctx.fillStyle = GROUND[town.ground[row * COLS + col]];
      ctx.fillRect(col * ppt, row * ppt, ppt, ppt);
    }
  }
  const s = ppt / TILE;
  ctx.fillStyle = "#2c5a2e";
  for (const t of town.trees) {
    ctx.beginPath();
    ctx.arc(t.x * s, t.z * s, t.r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const st of town.structures) {
    ctx.fillStyle = st.kind === "stall" && st.service ? SERVICE_INFO[st.service].color : STRUCTURE[st.kind];
    if (st.kind === "fountain") {
      ctx.beginPath();
      ctx.arc(((st.x0 + st.x1) / 2) * s, ((st.z0 + st.z1) / 2) * s, ((st.x1 - st.x0) / 2) * s, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(st.x0 * s, st.z0 * s, (st.x1 - st.x0) * s, (st.z1 - st.z0) * s);
    }
  }
  return c;
}

export interface MapFrame {
  player: { x: number; z: number; heading: number };
  target: PlaceId | null;
  visited: PlaceId[];
  time: number;
  /** Radius of the place badges, in CSS pixels. */
  badge: number;
}

/** Draws the map at w x h CSS pixels (the context is already scaled for DPR). */
export function drawMap(ctx: CanvasRenderingContext2D, base: HTMLCanvasElement, town: Town, w: number, h: number, f: MapFrame) {
  const s = w / (COLS * TILE);
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(base, 0, 0, w, h);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const p of town.places) {
    const x = p.x * s;
    const y = p.z * s;
    const info = PLACE_INFO[p.id];
    const r = f.badge;
    if (p.id === f.target) {
      const pulse = (f.time * 1.6) % 1;
      ctx.strokeStyle = info.color;
      ctx.globalAlpha = 1 - pulse;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, r + 2 + pulse * r * 1.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "#14161b";
    ctx.beginPath();
    ctx.arc(x, y, r + 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = f.visited.includes(p.id) ? "#3a3f4b" : info.color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = f.visited.includes(p.id) ? info.color : "#14161b";
    ctx.font = `bold ${Math.round(r * 1.25)}px monospace`;
    ctx.fillText(f.visited.includes(p.id) ? "✓" : String(PLACE_ORDER.indexOf(p.id) + 1), x, y + 0.5);
  }

  // The visitor: an arrow in their jacket colour.
  const px = f.player.x * s;
  const py = f.player.z * s;
  const size = Math.max(5, f.badge * 0.95);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(f.player.heading);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.75, size * 0.8);
  ctx.lineTo(0, size * 0.35);
  ctx.lineTo(-size * 0.75, size * 0.8);
  ctx.closePath();
  ctx.fillStyle = "#ffc83d";
  ctx.strokeStyle = "#14161b";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}
