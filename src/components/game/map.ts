// Layout of the Erudit town: a small island with four areas around a
// central square. Everything is data, so places can move without
// redrawing any art. World units: 1 tile = 4 units, x = east, z = south.
import {
  SECTION_ORDER,
  SECTIONS,
  SERVICE_ORDER as SERVICES_IN_ORDER,
  SERVICES,
  type SectionId,
  type ServiceId as SiteServiceId,
} from "@/content/site";


export const TILE = 4;
export const COLS = 30;
export const ROWS = 24;
export const WORLD_W = COLS * TILE;
export const WORLD_D = ROWS * TILE;

export type Ground = "water" | "walk" | "plaza" | "road" | "grass" | "cobble" | "gravel" | "board" | "path";

// Places and services come from the shared site copy, so the game and the
// website always use the same names and colours.
export type PlaceId = SectionId;
export type ServiceId = SiteServiceId;

/** Suggested visiting order; the guide arrow follows it. */
export const PLACE_ORDER: PlaceId[] = SECTION_ORDER;

export const PLACE_INFO = Object.fromEntries(
  SECTION_ORDER.map((id) => [id, { name: SECTIONS[id].place, section: SECTIONS[id].title, color: SECTIONS[id].color }]),
) as Record<PlaceId, { name: string; section: string; color: string }>;

export const SERVICE_ORDER: ServiceId[] = SERVICES_IN_ORDER;

export const SERVICE_INFO = Object.fromEntries(
  SERVICES_IN_ORDER.map((id) => [id, { name: SERVICES[id].name, short: SERVICES[id].awning, color: SERVICES[id].color }]),
) as Record<ServiceId, { name: string; short: string; color: string }>;

export type StructureKind =
  | "office"
  | "warehouse"
  | "stall"
  | "kiosk"
  | "phonebox"
  | "house"
  | "fountain"
  | "crate"
  | "hedge";

export type Side = "n" | "s" | "e" | "w";

export interface Structure {
  kind: StructureKind;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  /** Wall height. Roofs may rise above it. */
  h: number;
  /** Tint for houses, awning colour for stalls. */
  color?: string;
  label?: string;
  service?: ServiceId;
  /** Which side the door or counter faces. */
  front?: Side;
}

export interface Door {
  place: PlaceId;
  service?: ServiceId;
  x: number;
  z: number;
}

export interface Place {
  id: PlaceId;
  /** Where the floating arrow points and the guide arrow leads. */
  x: number;
  z: number;
}

export interface Tree {
  x: number;
  z: number;
  r: number;
}

export interface Area {
  name: string;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

export interface Town {
  ground: Ground[];
  structures: Structure[];
  doors: Door[];
  places: Place[];
  trees: Tree[];
  areas: Area[];
  spawn: { x: number; z: number; heading: number };
}

export function groundAt(town: Town, col: number, row: number): Ground | null {
  if (col < 0 || row < 0 || col >= COLS || row >= ROWS) return null;
  return town.ground[row * COLS + col];
}

export function groundSolid(town: Town, x: number, z: number): boolean {
  const g = groundAt(town, Math.floor(x / TILE), Math.floor(z / TILE));
  return g === null || g === "water";
}

/** Radius of the visitor's body for collisions, in world units. */
export const WALK_RADIUS = 1;

/**
 * Returns a function that says whether a circle of radius r at (x, z)
 * would overlap water, the edge of the world, a structure or a tree trunk.
 */
export function makeCollider(town: Town) {
  const boxes = town.structures.filter((s) => s.kind !== "fountain");
  const circles = town.structures
    .filter((s) => s.kind === "fountain")
    .map((s) => ({ x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2, r: (s.x1 - s.x0) / 2 }))
    .concat(town.trees.map((t) => ({ x: t.x, z: t.z, r: 0.45 })));

  return (x: number, z: number, r: number) => {
    if (groundSolid(town, x, z)) return true;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      if (groundSolid(town, x + Math.cos(a) * r, z + Math.sin(a) * r)) return true;
    }
    for (const s of boxes) {
      const cx = Math.max(s.x0, Math.min(x, s.x1));
      const cz = Math.max(s.z0, Math.min(z, s.z1));
      if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return true;
    }
    for (const c of circles) if ((x - c.x) ** 2 + (z - c.z) ** 2 < (r + c.r) ** 2) return true;
    return false;
  };
}

/** The door for a place, or for one market stall. Falls back to the place's main door. */
export function doorFor(town: Town, place: PlaceId, service?: ServiceId): Door {
  const main = town.doors.find((d) => d.place === place && !d.service)!;
  if (!service) return main;
  return town.doors.find((d) => d.place === place && d.service === service) ?? main;
}

const BUILDING_KINDS: StructureKind[] = ["office", "warehouse", "stall", "kiosk", "phonebox"];

/**
 * Heading (0 = north, clockwise, radians) from a door to the nearest building, so a visitor
 * placed on the door mat faces the place they came to see.
 */
export function facingAt(town: Town, x: number, z: number): number {
  let best = { d: Infinity, dx: 0, dz: -1 };
  for (const s of town.structures) {
    if (!BUILDING_KINDS.includes(s.kind)) continue;
    const cx = Math.max(s.x0, Math.min(x, s.x1));
    const cz = Math.max(s.z0, Math.min(z, s.z1));
    const d = Math.hypot(cx - x, cz - z);
    if (d < best.d) best = { d, dx: cx - x, dz: cz - z };
  }
  return Math.atan2(best.dx, -best.dz);
}

export function areaAt(town: Town, x: number, z: number): string {
  for (const a of town.areas) if (x >= a.x0 && x < a.x1 && z >= a.z0 && z < a.z1) return a.name;
  return "Town Square";
}

export function buildTown(): Town {
  const ground: Ground[] = new Array(COLS * ROWS).fill("water");
  const fill = (k: Ground, c0: number, r0: number, c1: number, r1: number) => {
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) ground[r * COLS + c] = k;
  };

  // Tile ranges are inclusive.
  fill("walk", 1, 1, 28, 22);
  fill("grass", 2, 2, 12, 8); // HQ lawn
  fill("plaza", 3, 6, 11, 8); // HQ forecourt
  fill("gravel", 17, 2, 27, 8); // Workshop yard
  fill("road", 14, 2, 15, 8);
  fill("road", 2, 11, 27, 12);
  fill("road", 14, 15, 15, 21);
  fill("plaza", 11, 9, 18, 14); // Town square
  fill("cobble", 2, 15, 12, 21); // Market
  fill("grass", 17, 15, 23, 21); // Park
  fill("path", 20, 14, 20, 21);
  fill("path", 17, 18, 23, 18);
  fill("grass", 24, 15, 27, 21); // Gardens
  fill("board", 1, 22, 28, 22); // Boardwalk

  const structures: Structure[] = [
    // Who we are: a small glass office.
    { kind: "office", x0: 17, z0: 9, x1: 43, z1: 23, h: 10.4, label: "ERUDIT", front: "s" },

    // What makes us different: a workshop shed with a saw-tooth roof.
    { kind: "warehouse", x0: 72, z0: 9, x1: 104, z1: 25, h: 6, front: "s" },
    { kind: "crate", x0: 106, z0: 11, x1: 108.4, z1: 13.4, h: 1.8 },
    { kind: "crate", x0: 106.3, z0: 14.2, x1: 108.7, z1: 16.6, h: 1.8 },
    { kind: "crate", x0: 109, z0: 12.4, x1: 111.4, z1: 14.8, h: 3.4 },
    { kind: "crate", x0: 73, z0: 29, x1: 75.4, z1: 31.4, h: 1.8 },

    // Services: four market stalls, counters facing the aisle.
    { kind: "stall", x0: 15, z0: 63, x1: 21, z1: 68.5, h: 1.4, service: "websites", front: "e" },
    { kind: "stall", x0: 39, z0: 63, x1: 45, z1: 68.5, h: 1.4, service: "cloud", front: "w" },
    { kind: "stall", x0: 15, z0: 76, x1: 21, z1: 81.5, h: 1.4, service: "architecture", front: "e" },
    { kind: "stall", x0: 39, z0: 76, x1: 45, z1: 81.5, h: 1.4, service: "security", front: "w" },

    // Blog: a newsstand in the park.
    { kind: "kiosk", x0: 78, z0: 63, x1: 86, z1: 68.5, h: 3.6, label: "NEWS", front: "s" },

    // Contact: a phone box on the square.
    { kind: "phonebox", x0: 46.4, z0: 52.4, x1: 49.6, z1: 55.6, h: 5, front: "e" },

    // The square's fountain.
    { kind: "fountain", x0: 55, z0: 43, x1: 65, z1: 53, h: 0.9 },

    // Houses on the east side.
    { kind: "house", x0: 99, z0: 61, x1: 109, z1: 68, h: 3.8, color: "#9cc3d5", front: "w" },
    { kind: "house", x0: 99, z0: 75, x1: 109, z1: 82, h: 3.8, color: "#e8d48f", front: "w" },

    // Low hedges framing the HQ lawn.
    { kind: "hedge", x0: 8.5, z0: 23.5, x1: 13, z1: 25 , h: 1.3 },
    { kind: "hedge", x0: 47, z0: 23.5, x1: 51.5, z1: 25, h: 1.3 },
  ];

  const doors: Door[] = [
    { place: "hq", x: 30, z: 26.5 },
    { place: "workshop", x: 88, z: 28.5 },
    { place: "market", x: 30, z: 72.5 },
    { place: "market", service: "websites", x: 24.4, z: 65.8 },
    { place: "market", service: "cloud", x: 35.6, z: 65.8 },
    { place: "market", service: "architecture", x: 24.4, z: 78.8 },
    { place: "market", service: "security", x: 35.6, z: 78.8 },
    { place: "news", x: 82, z: 72 },
    { place: "phone", x: 52.2, z: 54 },
  ];

  const places: Place[] = [
    { id: "hq", x: 30, z: 26.5 },
    { id: "workshop", x: 88, z: 28.5 },
    { id: "market", x: 30, z: 72.5 },
    { id: "news", x: 82, z: 72 },
    { id: "phone", x: 52.2, z: 54 },
  ];

  const trees: Tree[] = [
    // HQ lawn
    { x: 11, z: 13, r: 2.2 },
    { x: 48, z: 12, r: 2.4 },
    { x: 11, z: 31, r: 1.9 },
    { x: 49, z: 31, r: 1.9 },
    // North promenade
    { x: 8, z: 6, r: 1.7 },
    { x: 68, z: 6, r: 1.7 },
    { x: 113, z: 6, r: 1.7 },
    // Boulevard
    { x: 10, z: 42, r: 1.8 },
    { x: 24, z: 42, r: 1.8 },
    { x: 38, z: 42, r: 1.8 },
    { x: 82, z: 42, r: 1.8 },
    { x: 96, z: 42, r: 1.8 },
    { x: 110, z: 42, r: 1.8 },
    { x: 10, z: 54, r: 1.8 },
    { x: 38, z: 54, r: 1.8 },
    { x: 82, z: 54, r: 1.8 },
    { x: 110, z: 54, r: 1.8 },
    // Park
    { x: 71.5, z: 63, r: 2.4 },
    { x: 92, z: 64, r: 2.2 },
    { x: 72, z: 84, r: 2.3 },
    { x: 90, z: 82, r: 2.5 },
    { x: 75, z: 79, r: 1.6 },
    // Gardens
    { x: 112, z: 71.5, r: 2.0 },
    { x: 112, z: 86, r: 1.8 },
    // Market corners
    { x: 10, z: 63, r: 1.8 },
    { x: 10, z: 85, r: 1.8 },
    { x: 50, z: 85, r: 1.8 },
  ];

  const areas: Area[] = [
    { name: "The Boardwalk", x0: 0, z0: 88, x1: WORLD_W, z1: WORLD_D },
    { name: "Erudit HQ", x0: 0, z0: 0, x1: 54, z1: 38 },
    { name: "The Workshop", x0: 66, z0: 0, x1: WORLD_W, z1: 38 },
    { name: "The Market", x0: 0, z0: 60, x1: 54, z1: 88 },
    { name: "Bayview Terrace", x0: 96, z0: 60, x1: WORLD_W, z1: 88 },
    { name: "Newsstand Park", x0: 66, z0: 60, x1: 96, z1: 88 },
  ];

  return { ground, structures, doors, places, trees, areas, spawn: { x: 60, z: 57.5, heading: 0 } };
}
