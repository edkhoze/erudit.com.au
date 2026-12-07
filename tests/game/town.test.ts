import { describe, expect, it } from "vitest";
import {
  buildTown,
  COLS,
  makeCollider,
  PLACE_INFO,
  PLACE_ORDER,
  ROWS,
  SERVICE_ORDER,
  WALK_RADIUS,
  WORLD_D,
  WORLD_W,
  areaAt,
  doorFor,
  facingAt,
} from "@/components/game/map";

const town = buildTown();
const collides = makeCollider(town);

/**
 * Flood-fills the walkable space from the spawn point on a fine grid,
 * using the same collision test as the game.
 */
function reachableFromSpawn(step = 0.5) {
  const cols = Math.ceil(WORLD_W / step);
  const rows = Math.ceil(WORLD_D / step);
  const seen = new Uint8Array(cols * rows);
  const start = [Math.round(town.spawn.x / step), Math.round(town.spawn.z / step)];
  const queue = [start];
  seen[start[1] * cols + start[0]] = 1;
  while (queue.length) {
    const [c, r] = queue.pop()!;
    for (const [dc, dr] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || seen[nr * cols + nc]) continue;
      if (collides(nc * step, nr * step, WALK_RADIUS)) continue;
      seen[nr * cols + nc] = 1;
      queue.push([nc, nr]);
    }
  }
  return (x: number, z: number) => {
    // Any reachable grid point within one step counts.
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const c = Math.round(x / step) + dc;
        const r = Math.round(z / step) + dr;
        if (c >= 0 && r >= 0 && c < cols && r < rows && seen[r * cols + c]) return true;
      }
    }
    return false;
  };
}

describe("town layout", () => {
  it("has one ground tile per map cell", () => {
    expect(town.ground).toHaveLength(COLS * ROWS);
  });

  it("starts the visitor somewhere free", () => {
    expect(collides(town.spawn.x, town.spawn.z, WALK_RADIUS)).toBe(false);
  });

  it("has a place for every section, in the suggested order", () => {
    expect(new Set(PLACE_ORDER)).toEqual(new Set(Object.keys(PLACE_INFO)));
    expect(town.places.map((p) => p.id).sort()).toEqual([...PLACE_ORDER].sort());
  });

  it("gives every place a door, and every service exactly one stall and one door", () => {
    for (const id of PLACE_ORDER) {
      expect(town.doors.some((d) => d.place === id && !d.service), `door for ${id}`).toBe(true);
    }
    for (const id of SERVICE_ORDER) {
      expect(town.structures.filter((s) => s.kind === "stall" && s.service === id), `stall for ${id}`).toHaveLength(1);
      expect(town.doors.filter((d) => d.service === id), `door for ${id}`).toHaveLength(1);
    }
  });

  it("keeps every door clear of buildings and water", () => {
    for (const d of town.doors) {
      expect(collides(d.x, d.z, WALK_RADIUS), `door ${d.place}/${d.service ?? "-"}`).toBe(false);
    }
  });

  it("lets the visitor walk from the start to every door", () => {
    const canReach = reachableFromSpawn();
    for (const d of town.doors) {
      expect(canReach(d.x, d.z), `door ${d.place}/${d.service ?? "-"}`).toBe(true);
    }
  });

  it("names the area around each place after it", () => {
    expect(areaAt(town, 30, 26.5)).toBe("Erudit HQ");
    expect(areaAt(town, 88, 28.5)).toBe("The Workshop");
    expect(areaAt(town, 30, 72.5)).toBe("The Market");
    expect(areaAt(town, 82, 72)).toBe("Newsstand Park");
    expect(areaAt(town, town.spawn.x, town.spawn.z)).toBe("Town Square");
  });
});

describe("placing the visitor at a place (links from the website)", () => {
  it("finds the main door of every place, and each stall's own door", () => {
    for (const id of PLACE_ORDER) expect(doorFor(town, id).service).toBeUndefined();
    for (const id of SERVICE_ORDER) expect(doorFor(town, "market", id).service).toBe(id);
  });

  it("falls back to the main door for a service the place doesn't have", () => {
    expect(doorFor(town, "hq", "cloud")).toEqual(doorFor(town, "hq"));
  });

  it("faces the visitor towards the building", () => {
    const facing = (id: (typeof PLACE_ORDER)[number]) => {
      const d = doorFor(town, id);
      return facingAt(town, d.x, d.z);
    };
    // HQ, the Workshop and the Newsstand have their doors on the south side: face north.
    for (const id of ["hq", "workshop", "news"] as const) expect(Math.abs(facing(id)), id).toBeLessThan(0.01);
    // The Phone Box's door faces east, so the visitor looks west at it.
    expect(facing("phone")).toBeCloseTo(-Math.PI / 2, 2);
    // Stalls on the west side of the aisle are to the visitor's west, and the other way round.
    const stall = (s: (typeof SERVICE_ORDER)[number]) => {
      const d = doorFor(town, "market", s);
      return facingAt(town, d.x, d.z);
    };
    expect(stall("websites")).toBeCloseTo(-Math.PI / 2, 2);
    expect(stall("cloud")).toBeCloseTo(Math.PI / 2, 2);
  });
});
