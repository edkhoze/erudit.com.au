// The game engine: a small town drawn in 3D and filmed from straight above
// with a perspective camera, so buildings lean away from the centre of the
// screen. Rendered at low resolution and scaled up without smoothing.
import * as THREE from "three";
import {
  areaAt,
  buildTown,
  groundSolid,
  PLACE_INFO,
  SERVICE_INFO,
  WORLD_D,
  WORLD_W,
  type PlaceId,
  type ServiceId,
  type Structure,
  type Town,
} from "./map";
import * as T from "./textures";
import { createCharacter } from "./character";

export interface NearDoor {
  place: PlaceId;
  service?: ServiceId;
}

export interface HudState {
  near: NearDoor | null;
  area: string;
  target: PlaceId | null;
  distance: number;
}

export interface Game {
  readonly town: Town;
  destroy(): void;
  setPaused(paused: boolean): void;
  setStick(x: number, y: number): void;
  setTarget(id: PlaceId | null): void;
  setVisited(ids: PlaceId[]): void;
  action(): void;
  getPlayer(): { x: number; z: number; heading: number };
}

interface Options {
  /** CSS font family for the floating signs. */
  font: string;
  onHud(state: HudState): void;
  onEnter(door: NearDoor): void;
}

const WALK = { speed: 12, accel: 12, radius: 1 };
const PIXEL_SCALE = 2;
const VIEW_UNITS = 34; // world units visible across the shorter side of the screen
const TILT = 0.18; // camera sits a little south of the visitor, so faces and fronts show
const DOOR_RADIUS = 3.2;
const MARKER_Y = 8.5;

type Disposable = { dispose(): void };

// ---------- geometry helpers ----------

class MeshBuilder {
  pos: number[] = [];
  uv: number[] = [];
  col: number[] = [];
  idx: number[] = [];

  quad(p: number[][], uv: number[][], shade: number) {
    const base = this.pos.length / 3;
    for (let i = 0; i < 4; i++) {
      this.pos.push(p[i][0], p[i][1], p[i][2]);
      this.uv.push(uv[i][0], uv[i][1]);
      this.col.push(shade, shade, shade);
    }
    this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  tri(p: number[][], uv: number[][], shade: number) {
    const base = this.pos.length / 3;
    for (let i = 0; i < 3; i++) {
      this.pos.push(p[i][0], p[i][1], p[i][2]);
      this.uv.push(uv[i][0], uv[i][1]);
      this.col.push(shade, shade, shade);
    }
    this.idx.push(base, base + 1, base + 2);
  }

  /** Four walls of a box. Repeats the texture every tw x th units, or fits it to each face. */
  walls(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, tw = 0, th = 0) {
    const fit = tw === 0;
    const u = (len: number) => (fit ? 1 : len / tw);
    const v0 = fit ? 0 : y0 / th;
    const v1 = fit ? 1 : y1 / th;
    const wx = u(x1 - x0);
    const wz = u(z1 - z0);
    this.quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[0, v0], [wx, v0], [wx, v1], [0, v1]], 0.95); // south
    this.quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [[0, v0], [wx, v0], [wx, v1], [0, v1]], 0.68); // north
    this.quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[0, v0], [wz, v0], [wz, v1], [0, v1]], 0.8); // west
    this.quad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [[0, v0], [wz, v0], [wz, v1], [0, v1]], 0.86); // east
  }

  /** Horizontal top. Fitted (0..1) unless a repeat size is given. */
  top(x0: number, z0: number, x1: number, z1: number, y: number, tw = 0) {
    const uv =
      tw === 0
        ? [[0, 0], [1, 0], [1, 1], [0, 1]]
        : [[x0 / tw, -z1 / tw], [x1 / tw, -z1 / tw], [x1 / tw, -z0 / tw], [x0 / tw, -z0 / tw]];
    this.quad([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], uv, 1);
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    return g;
  }
}

function arrowShape(pointUp: boolean) {
  // Block arrow, 3 units wide; points towards +y (or -y).
  const s = pointUp ? 1 : -1;
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.5 * s);
  shape.lineTo(1.5, 0);
  shape.lineTo(0.6, 0);
  shape.lineTo(0.6, -1.4 * s);
  shape.lineTo(-0.6, -1.4 * s);
  shape.lineTo(-0.6, 0);
  shape.lineTo(-1.5, 0);
  shape.closePath();
  return shape;
}

// ---------- the world ----------

function buildWorld(town: Town, scene: THREE.Scene, track: <T extends Disposable>(d: T) => T) {
  const mat = (opts: THREE.MeshBasicMaterialParameters) =>
    track(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...opts }));
  const add = (mb: MeshBuilder, material: THREE.Material) => {
    if (mb.pos.length === 0) return;
    scene.add(new THREE.Mesh(track(mb.build()), material));
  };

  // Sea around the island, then the island itself.
  const waterTex = track(T.waterTexture());
  waterTex.repeat.set(80, 80);
  const sea = new THREE.Mesh(track(new THREE.PlaneGeometry(640, 640)), track(new THREE.MeshBasicMaterial({ map: waterTex })));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(WORLD_W / 2, -0.05, WORLD_D / 2);
  scene.add(sea);

  const ground = new THREE.Mesh(
    track(new THREE.PlaneGeometry(WORLD_W, WORLD_D)),
    track(new THREE.MeshBasicMaterial({ map: track(T.groundTexture(town)) })),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(WORLD_W / 2, 0, WORLD_D / 2);
  scene.add(ground);

  // Shared wall materials, one mesh per material for all structures.
  const wallTex = (w: T.WallTex) => {
    track(w.tex);
    return w;
  };
  const office = wallTex(T.officeWall());
  const corrugated = wallTex(T.corrugatedWall());
  const timber = wallTex(T.timberWall());
  const kiosk = wallTex(T.kioskWall());
  const phonebox = wallTex(T.phoneboxWall());
  const stone = wallTex(T.stoneWall());
  const hedge = wallTex(T.hedgeWall());
  const crate = wallTex(T.crateWall());
  const weather = wallTex(T.weatherboardWall());

  const mbOffice = new MeshBuilder();
  const mbCorr = new MeshBuilder();
  const mbTimber = new MeshBuilder();
  const mbKiosk = new MeshBuilder();
  const mbPhone = new MeshBuilder();
  const mbHedge = new MeshBuilder();
  const mbCrate = new MeshBuilder();
  const mbMetal = new MeshBuilder();
  const mbGlaze = new MeshBuilder();
  const mbTile = new MeshBuilder();
  const mbStone = new MeshBuilder();

  const one = (mb: MeshBuilder, material: THREE.Material) => add(mb, material);

  for (const s of town.structures) {
    const { x0, z0, x1, z1, h } = s;
    switch (s.kind) {
      case "office": {
        mbOffice.walls(x0, z0, x1, z1, 0, h, office.w, office.h);
        const roof = new MeshBuilder();
        roof.top(x0, z0, x1, z1, h);
        one(roof, mat({ map: track(T.officeRoof(s.label ?? "", x1 - x0, z1 - z0)) }));
        // Glass doors under a canopy.
        const cx = (x0 + x1) / 2;
        const door = new MeshBuilder();
        door.quad([[cx - 3, 0, z1 + 0.04], [cx + 3, 0, z1 + 0.04], [cx + 3, 3.2, z1 + 0.04], [cx - 3, 3.2, z1 + 0.04]], [[0, 0], [1, 0], [1, 1], [0, 1]], 1);
        one(door, mat({ map: track(T.glassDoorTexture()) }));
        mbStone.walls(cx - 4.5, z1, cx + 4.5, z1 + 2.2, 3.6, 4.0, stone.w, stone.h);
        mbStone.top(cx - 4.5, z1, cx + 4.5, z1 + 2.2, 4.0, 3);
        break;
      }
      case "warehouse": {
        mbCorr.walls(x0, z0, x1, z1, 0, h, corrugated.w, corrugated.h);
        // Saw-tooth roof; the glazing faces south, as it would in Australia.
        const teeth = 4;
        const depth = (z1 - z0) / teeth;
        const rise = 2;
        for (let i = 0; i < teeth; i++) {
          const za = z0 + i * depth;
          const zb = za + depth;
          const slope = Math.hypot(depth, rise);
          mbMetal.quad([[x0, h, za], [x1, h, za], [x1, h + rise, zb], [x0, h + rise, zb]], [[0, 0], [(x1 - x0) / 3, 0], [(x1 - x0) / 3, slope / 3], [0, slope / 3]], 0.92);
          mbGlaze.quad([[x0, h, zb], [x1, h, zb], [x1, h + rise, zb], [x0, h + rise, zb]], [[0, 0], [(x1 - x0) / 4, 0], [(x1 - x0) / 4, 1], [0, 1]], 1);
          for (const x of [x0, x1]) {
            mbCorr.tri([[x, h, za], [x, h, zb], [x, h + rise, zb]], [[0, h / 3], [depth / 3, h / 3], [depth / 3, (h + rise) / 3]], x === x0 ? 0.8 : 0.86);
          }
        }
        const cx = (x0 + x1) / 2;
        const door = new MeshBuilder();
        door.quad([[cx - 4.5, 0, z1 + 0.04], [cx + 4.5, 0, z1 + 0.04], [cx + 4.5, 4.6, z1 + 0.04], [cx - 4.5, 4.6, z1 + 0.04]], [[0, 0], [1, 0], [1, 1], [0, 1]], 1);
        one(door, mat({ map: track(T.rollerDoorTexture()) }));
        break;
      }
      case "stall": {
        const info = SERVICE_INFO[s.service ?? "websites"];
        mbTimber.walls(x0, z0, x1, z1, 0, h, timber.w, timber.h);
        mbTimber.top(x0, z0, x1, z1, h, timber.w);
        // Goods on the counter in the service colour.
        const goods = new MeshBuilder();
        const gx = s.front === "e" ? x1 - 1.2 : x0 + 0.4;
        for (let i = 0; i < 3; i++) {
          const gz = z0 + 0.8 + i * 1.6;
          goods.walls(gx, gz, gx + 0.8, gz + 0.8, h, h + 0.6);
          goods.top(gx, gz, gx + 0.8, gz + 0.8, h + 0.6);
        }
        one(goods, mat({ color: info.color }));
        // Awning: high at the back, low over the counter, overhanging the aisle.
        const over = 1.8;
        const back = 4.6;
        const low = 3.9;
        const awning = new MeshBuilder();
        if (s.front === "e") {
          awning.quad([[x0 - 0.3, back, z1 + 0.3], [x1 + over, low, z1 + 0.3], [x1 + over, low, z0 - 0.3], [x0 - 0.3, back, z0 - 0.3]], [[0, 0], [1, 0], [1, 1], [0, 1]], 1);
        } else {
          awning.quad([[x0 - over, low, z1 + 0.3], [x1 + 0.3, back, z1 + 0.3], [x1 + 0.3, back, z0 - 0.3], [x0 - over, low, z0 - 0.3]], [[0, 0], [1, 0], [1, 1], [0, 1]], 1);
        }
        one(awning, mat({ map: track(T.awningTexture(info.color, info.short)) }));
        // Posts at the front corners.
        const px = s.front === "e" ? x1 + over - 0.4 : x0 - over + 0.1;
        for (const pz of [z0 - 0.1, z1 - 0.2]) {
          mbTimber.walls(px, pz, px + 0.3, pz + 0.3, 0, low, timber.w, timber.h);
        }
        break;
      }
      case "kiosk": {
        mbKiosk.walls(x0, z0, x1, z1, 0, h, kiosk.w, kiosk.h);
        const roof = new MeshBuilder();
        roof.walls(x0 - 0.6, z0 - 0.6, x1 + 0.6, z1 + 0.6, h, h + 0.4);
        roof.top(x0 - 0.6, z0 - 0.6, x1 + 0.6, z1 + 0.6, h + 0.4);
        one(roof, mat({ map: track(T.kioskRoof(s.label ?? "NEWS")) }));
        break;
      }
      case "phonebox": {
        mbPhone.walls(x0, z0, x1, z1, 0, h);
        const roof = new MeshBuilder();
        roof.walls(x0 - 0.15, z0 - 0.15, x1 + 0.15, z1 + 0.15, h, h + 0.35);
        roof.top(x0 - 0.15, z0 - 0.15, x1 + 0.15, z1 + 0.15, h + 0.35);
        one(roof, mat({ map: track(T.phoneboxRoof()) }));
        break;
      }
      case "house": {
        const walls = new MeshBuilder();
        walls.walls(x0, z0, x1, z1, 0, h, weather.w, weather.h);
        // Gable ends (ridge runs east-west).
        const ridge = 2.6;
        const zm = (z0 + z1) / 2;
        const v = (y: number) => y / weather.h;
        const du = (z1 - z0) / weather.w;
        walls.tri([[x0, h, z0], [x0, h, z1], [x0, h + ridge, zm]], [[0, v(h)], [du, v(h)], [du / 2, v(h + ridge)]], 0.8);
        walls.tri([[x1, h, z1], [x1, h, z0], [x1, h + ridge, zm]], [[0, v(h)], [du, v(h)], [du / 2, v(h + ridge)]], 0.86);
        one(walls, mat({ map: weather.tex, color: s.color ?? "#ffffff" }));
        const o = 0.6;
        const slope = Math.hypot(zm - z0 + o, ridge + 0.4) / 3;
        const ru = (x1 - x0 + 2 * o) / 3;
        mbTile.quad([[x0 - o, h - 0.4, z0 - o], [x1 + o, h - 0.4, z0 - o], [x1 + o, h + ridge, zm], [x0 - o, h + ridge, zm]], [[0, 0], [ru, 0], [ru, slope], [0, slope]], 0.78);
        mbTile.quad([[x0 - o, h - 0.4, z1 + o], [x1 + o, h - 0.4, z1 + o], [x1 + o, h + ridge, zm], [x0 - o, h + ridge, zm]], [[0, 0], [ru, 0], [ru, slope], [0, slope]], 1);
        // Front door
        const door = new MeshBuilder();
        const fx = s.front === "w" ? x0 - 0.04 : x1 + 0.04;
        door.quad([[fx, 0, zm + 0.8], [fx, 0, zm - 0.8], [fx, 2.8, zm - 0.8], [fx, 2.8, zm + 0.8]], [[0, 0], [1, 0], [1, 1], [0, 1]], 0.9);
        one(door, mat({ map: track(T.frontDoorTexture()) }));
        break;
      }
      case "fountain": {
        const cx = (x0 + x1) / 2;
        const cz = (z0 + z1) / 2;
        const r = (x1 - x0) / 2;
        const geo = track(new THREE.CylinderGeometry(r, r, h, 24, 1));
        const side = new THREE.Mesh(geo, [
          track(new THREE.MeshBasicMaterial({ color: "#a39c8f" })),
          track(new THREE.MeshBasicMaterial({ map: track(T.fountainTop()) })),
          track(new THREE.MeshBasicMaterial({ color: "#a39c8f" })),
        ]);
        side.position.set(cx, h / 2, cz);
        scene.add(side);
        const spout = new THREE.Mesh(track(new THREE.CylinderGeometry(0.5, 0.8, 2.6, 10)), track(new THREE.MeshBasicMaterial({ color: "#d9d3c4" })));
        spout.position.set(cx, 1.3, cz);
        scene.add(spout);
        break;
      }
      case "crate":
        mbCrate.walls(x0, z0, x1, z1, 0, h);
        mbCrate.top(x0, z0, x1, z1, h);
        break;
      case "hedge":
        mbHedge.walls(x0, z0, x1, z1, 0, h, hedge.w, hedge.h);
        mbHedge.top(x0, z0, x1, z1, h, hedge.w);
        break;
    }
  }

  add(mbOffice, mat({ map: office.tex }));
  add(mbCorr, mat({ map: corrugated.tex }));
  add(mbTimber, mat({ map: timber.tex }));
  add(mbKiosk, mat({ map: kiosk.tex }));
  add(mbPhone, mat({ map: phonebox.tex }));
  add(mbHedge, mat({ map: hedge.tex }));
  add(mbCrate, mat({ map: crate.tex }));
  add(mbMetal, mat({ map: track(T.metalRoof()) }));
  add(mbGlaze, mat({ map: track(T.glazingTexture()) }));
  add(mbTile, mat({ map: track(T.tileRoof()) }));
  add(mbStone, mat({ map: stone.tex }));

  // Trees: a trunk and a round canopy above head height.
  const canopyMat = track(new THREE.MeshBasicMaterial({ map: track(T.treeTexture()), transparent: true, alphaTest: 0.5 }));
  const canopyGeo = track(new THREE.PlaneGeometry(1, 1));
  const trunkGeo = track(new THREE.BoxGeometry(0.5, 5.6, 0.5));
  const trunkMat = track(new THREE.MeshBasicMaterial({ color: "#5b3d26" }));
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, town.trees.length);
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, town.trees.length);
  const m = new THREE.Matrix4();
  town.trees.forEach((t, i) => {
    const s = t.r * 2;
    m.makeRotationX(-Math.PI / 2).premultiply(new THREE.Matrix4().makeScale(s, 1, s)).setPosition(t.x, 5.6, t.z);
    canopies.setMatrixAt(i, m);
    m.makeTranslation(t.x, 2.8, t.z);
    trunks.setMatrixAt(i, m);
  });
  scene.add(trunks, canopies);
}

// ---------- the game ----------

export function createGame(container: HTMLElement, opts: Options): Game {
  const town = buildTown();
  const font = opts.font.trim() || "monospace";
  const disposables: Disposable[] = [];
  const track = <D extends Disposable>(d: D) => {
    disposables.push(d);
    return d;
  };

  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x1f5f7e);
  const canvas = renderer.domElement;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  canvas.style.imageRendering = "pixelated";
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 1, 600);
  camera.up.set(0, 0, -1); // north is up on screen

  buildWorld(town, scene, track);

  // ----- door pads -----
  const pads = town.doors.map((d) => {
    const color = d.service ? SERVICE_INFO[d.service].color : PLACE_INFO[d.place].color;
    const size = d.service ? 2.6 : 3.4;
    const mesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(size, size)),
      track(new THREE.MeshBasicMaterial({ map: track(T.padTexture(color)), transparent: true, depthWrite: false })),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(d.x, 0.06, d.z);
    scene.add(mesh);
    return mesh;
  });

  // ----- floating markers: a sign and a bouncing arrow over each place -----
  const markerArrowGeo = track(new THREE.ShapeGeometry(arrowShape(false)));
  const markers = town.places.map((p) => {
    const info = PLACE_INFO[p.id];
    const group = new THREE.Group();
    group.position.set(p.x, MARKER_Y, p.z);
    group.renderOrder = 10;

    const sign = T.signTexture();
    track(sign.tex);
    const signMat = track(new THREE.MeshBasicMaterial({ map: sign.tex, transparent: true, depthTest: false, depthWrite: false }));
    const signW = 11;
    const signMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(signW, (signW * T.SIGN_TEX.h) / T.SIGN_TEX.w)), signMat);
    signMesh.rotation.x = -Math.PI / 2;
    signMesh.position.z = -6.2;
    signMesh.renderOrder = 10;

    const arrow = new THREE.Group();
    const outlineMat = track(new THREE.MeshBasicMaterial({ color: "#14161b", transparent: true, depthTest: false, depthWrite: false }));
    const fillMat = track(new THREE.MeshBasicMaterial({ color: info.color, transparent: true, depthTest: false, depthWrite: false }));
    const outline = new THREE.Mesh(markerArrowGeo, outlineMat);
    outline.scale.setScalar(1.22);
    outline.position.set(0.12, -0.02, 0.05);
    const fill = new THREE.Mesh(markerArrowGeo, fillMat);
    outline.renderOrder = 10;
    fill.renderOrder = 11;
    outline.rotation.x = fill.rotation.x = -Math.PI / 2;
    arrow.add(outline, fill);
    arrow.position.z = -1.6;

    group.add(signMesh, arrow);
    scene.add(group);
    return { id: p.id, info, group, sign, signMat, arrow, mats: [fillMat, outlineMat], visited: false };
  });

  const drawSigns = () => {
    for (const mk of markers) {
      T.drawSign(mk.sign.ctx, T.SIGN_TEX.w, T.SIGN_TEX.h, mk.info.section, mk.info.name, mk.info.color, font, mk.visited);
      mk.sign.tex.needsUpdate = true;
    }
  };
  drawSigns();
  document.fonts?.load(`20px ${font}`).then(drawSigns, () => {});

  // ----- guide arrow at the visitor's feet, pointing to the next place -----
  const guide = new THREE.Group();
  const guideMat = track(new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthTest: false, depthWrite: false }));
  const guideOutlineMat = track(new THREE.MeshBasicMaterial({ color: "#14161b", transparent: true, opacity: 0.6, depthTest: false, depthWrite: false }));
  const guideGeo = track(new THREE.ShapeGeometry(arrowShape(true)));
  const guideOutline = new THREE.Mesh(guideGeo, guideOutlineMat);
  const guideFill = new THREE.Mesh(guideGeo, guideMat);
  guideOutline.scale.setScalar(1.25);
  guideOutline.renderOrder = 5;
  guideFill.renderOrder = 6;
  guideOutline.rotation.x = guideFill.rotation.x = -Math.PI / 2;
  const guideArm = new THREE.Group();
  guideArm.add(guideOutline, guideFill);
  guideArm.scale.setScalar(0.8);
  guide.add(guideArm);
  guide.position.y = 0.2;
  scene.add(guide);

  // ----- the visitor -----
  const hero = createCharacter(track);
  scene.add(hero.root);

  const player = { x: town.spawn.x, z: town.spawn.z, heading: town.spawn.heading, vx: 0, vz: 0 };
  let paused = true;
  let target: PlaceId | null = "hq";
  const stick = { x: 0, y: 0 };
  const keys = new Set<string>();
  const cam = { x: player.x, z: player.z - 6 };

  // ----- sizing -----
  const resize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(Math.ceil(w / PIXEL_SCALE), Math.ceil(h / PIXEL_SCALE), false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // ----- input -----
  const MOVE_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"]);
  const onKeyDown = (e: KeyboardEvent) => {
    if (paused) return;
    if (MOVE_KEYS.has(e.code)) {
      e.preventDefault();
      keys.add(e.code);
    }
    if ((e.code === "KeyE" || e.code === "Enter" || e.code === "Space") && !e.repeat) {
      e.preventDefault();
      action();
    }
  };
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
  const onBlur = () => keys.clear();
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  const down = (...codes: string[]) => codes.some((c) => keys.has(c));

  // ----- collisions -----
  const solids = town.structures.filter((s) => s.kind !== "fountain");
  const round = town.structures
    .filter((s) => s.kind === "fountain")
    .map((s) => ({ x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2, r: (s.x1 - s.x0) / 2 }))
    .concat(town.trees.map((t) => ({ x: t.x, z: t.z, r: 0.45 })));

  const hitsBox = (s: Structure, x: number, z: number, r: number) => {
    const cx = Math.max(s.x0, Math.min(x, s.x1));
    const cz = Math.max(s.z0, Math.min(z, s.z1));
    return (x - cx) ** 2 + (z - cz) ** 2 < r * r;
  };
  const collides = (x: number, z: number, r: number) => {
    if (groundSolid(town, x, z)) return true;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      if (groundSolid(town, x + Math.cos(a) * r, z + Math.sin(a) * r)) return true;
    }
    for (const s of solids) if (hitsBox(s, x, z, r)) return true;
    for (const c of round) if ((x - c.x) ** 2 + (z - c.z) ** 2 < (r + c.r) ** 2) return true;
    return false;
  };

  // ----- doors -----
  const nearDoor = (): NearDoor | null => {
    let best: NearDoor | null = null;
    let bestD = DOOR_RADIUS;
    for (const d of town.doors) {
      const dist = Math.hypot(d.x - player.x, d.z - player.z);
      if (dist < bestD) {
        bestD = dist;
        best = { place: d.place, service: d.service };
      }
    }
    return best;
  };

  function action() {
    if (paused) return;
    const door = nearDoor();
    if (!door) return;
    keys.clear();
    player.vx = player.vz = 0;
    opts.onEnter(door);
  }

  // ----- update -----
  const update = (dt: number) => {
    let mx = 0;
    let mz = 0;
    if (Math.hypot(stick.x, stick.y) > 0.12) {
      mx = stick.x;
      mz = stick.y;
    } else {
      if (down("ArrowUp", "KeyW")) mz -= 1;
      if (down("ArrowDown", "KeyS")) mz += 1;
      if (down("ArrowLeft", "KeyA")) mx -= 1;
      if (down("ArrowRight", "KeyD")) mx += 1;
    }
    const len = Math.hypot(mx, mz);
    const k = len > 0 ? Math.min(1, len) / len : 0;
    const tx = mx * k * WALK.speed;
    const tz = mz * k * WALK.speed;
    const blend = Math.min(1, dt * WALK.accel);
    player.vx += (tx - player.vx) * blend;
    player.vz += (tz - player.vz) * blend;
    if (len > 0) player.heading = Math.atan2(mx, -mz);

    const dx = player.vx * dt;
    const dz = player.vz * dt;
    if (!collides(player.x + dx, player.z, WALK.radius)) player.x += dx;
    else player.vx = 0;
    if (!collides(player.x, player.z + dz, WALK.radius)) player.z += dz;
    else player.vz = 0;
  };

  // ----- HUD (throttled) -----
  let lastHud = "";
  const targetPlace = () => (target ? town.places.find((p) => p.id === target) : undefined);
  const pushHud = () => {
    const t = targetPlace();
    const state: HudState = {
      near: nearDoor(),
      area: areaAt(town, player.x, player.z),
      target,
      distance: t ? Math.round(Math.hypot(t.x - player.x, t.z - player.z)) : 0,
    };
    const key = JSON.stringify(state);
    if (key !== lastHud) {
      lastHud = key;
      opts.onHud(state);
    }
  };

  // ----- loop -----
  let raf = 0;
  let last = performance.now();
  let time = 0;
  let hudTimer = 0;
  const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    // Fixed small steps keep real-time speed on slow devices.
    const dt = Math.min(0.5, (now - last) / 1000);
    last = now;
    time += dt;

    if (!paused) {
      for (let left = dt; left > 1e-4; left -= 1 / 60) update(Math.min(1 / 60, left));
    }

    const speed = Math.min(1, Math.hypot(player.vx, player.vz) / WALK.speed);
    hero.root.position.set(player.x, 0, player.z);
    hero.animate(dt, paused ? 0 : speed, player.heading);

    // Camera: follow with a little look-ahead, stay over the island.
    // Portrait phones get a closer view so the visitor is not tiny.
    const viewUnits = camera.aspect < 1 ? VIEW_UNITS * 0.78 : VIEW_UNITS;
    const camH = viewUnits / Math.min(1, camera.aspect) / (2 * halfTan);
    const halfZ = camH * halfTan;
    const halfX = halfZ * camera.aspect;
    const follow = 1 - Math.pow(0.002, dt);
    cam.x += (player.x + player.vx * 0.35 - cam.x) * follow;
    cam.z += (player.z + player.vz * 0.35 - cam.z) * follow;
    const margin = 6;
    const clamp = (v: number, half: number, size: number) =>
      half * 2 > size + margin * 2 ? size / 2 : Math.max(half - margin, Math.min(size - half + margin, v));
    const cx = clamp(cam.x, halfX, WORLD_W);
    const cz = clamp(cam.z, halfZ, WORLD_D);
    camera.position.set(cx, camH, cz + camH * TILT);
    camera.lookAt(cx, 0, cz);

    // Pads pulse.
    const pulse = 0.9 + Math.sin(time * 4) * 0.1;
    pads.forEach((p) => p.scale.setScalar(pulse));

    // Markers bounce; the current target bounces most; fade when close.
    for (const mk of markers) {
      const isTarget = mk.id === target;
      const d = Math.hypot(mk.group.position.x - player.x, mk.group.position.z - player.z);
      const near = THREE.MathUtils.clamp((d - 4) / 8, 0.15, 1);
      mk.arrow.visible = !mk.visited;
      mk.arrow.position.z = -1.6 + Math.sin(time * (isTarget ? 5 : 3)) * (isTarget ? 0.9 : 0.4);
      mk.arrow.scale.setScalar(isTarget ? 1.35 : 1);
      mk.mats.forEach((m) => (m.opacity = near));
      mk.signMat.opacity = near * (mk.visited ? 0.7 : 1);
    }

    // Guide arrow circles the visitor, pointing at the target.
    const t = targetPlace();
    const gd = t ? Math.hypot(t.x - player.x, t.z - player.z) : 0;
    guide.visible = !!t && gd > 7 && !paused;
    if (t) {
      const bearing = Math.atan2(t.x - player.x, -(t.z - player.z));
      guide.position.set(player.x, 0.2, player.z);
      guide.rotation.y = -bearing;
      guideArm.position.z = -(3.4 + Math.sin(time * 5) * 0.35);
      guideMat.color.set(PLACE_INFO[t.id].color);
    }

    renderer.render(scene, camera);

    hudTimer += dt;
    if (hudTimer > 0.1) {
      hudTimer = 0;
      pushHud();
    }
  };
  raf = requestAnimationFrame(frame);
  pushHud();

  return {
    town,
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      canvas.remove();
    },
    setPaused(p) {
      paused = p;
      keys.clear();
      if (p) stick.x = stick.y = 0;
      last = performance.now();
    },
    setStick(x, y) {
      stick.x = x;
      stick.y = y;
    },
    setTarget(id) {
      target = id;
      pushHud();
    },
    setVisited(ids) {
      let changed = false;
      for (const mk of markers) {
        const v = ids.includes(mk.id);
        if (v !== mk.visited) {
          mk.visited = v;
          changed = true;
        }
      }
      if (changed) drawSigns();
    },
    action,
    getPlayer() {
      return { x: player.x, z: player.z, heading: player.heading };
    },
  };
}
