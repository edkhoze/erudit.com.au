// The visitor: a small blocky figure with swinging arms and legs.
// Built from boxes with a lighter top and darker sides, so it matches the
// unlit, flat-shaded town without needing any lights.
import * as THREE from "three";
import { shadowTexture } from "./textures";

const SCALE = 1.75;

// Face order for BoxGeometry: +x, -x, +y, -y, +z, -z. Local -z is the front.
const SHADES = [0.82, 0.74, 1, 0.5, 0.66, 0.9];

type Disposable = { dispose(): void };

export interface Character {
  root: THREE.Group;
  /** speed: 0..1 of full walking speed. */
  animate(dt: number, speed: number, heading: number): void;
}

export function createCharacter(track: <T extends Disposable>(d: T) => T): Character {
  const materials = new Map<string, THREE.MeshBasicMaterial[]>();
  const shaded = (hex: string) => {
    let m = materials.get(hex);
    if (!m) {
      const base = new THREE.Color(hex);
      m = SHADES.map((s) => track(new THREE.MeshBasicMaterial({ color: base.clone().multiplyScalar(s) })));
      materials.set(hex, m);
    }
    return m;
  };
  const box = (w: number, h: number, d: number, hex: string, x: number, y: number, z: number) => {
    const g = track(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(g, shaded(hex));
    mesh.position.set(x, y, z);
    return mesh;
  };

  const JACKET = "#ffc83d";
  const TROUSERS = "#2c3650";
  const SKIN = "#e2ad84";
  const HAIR = "#6b4426";
  const PACK = "#2fb3c4";
  const SHOES = "#1b1c20";

  const root = new THREE.Group();

  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.3, 2.3)),
    track(new THREE.MeshBasicMaterial({ map: track(shadowTexture()), transparent: true, depthWrite: false })),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  const body = new THREE.Group();
  body.scale.setScalar(SCALE);
  root.add(body);

  // Legs hinge at the hip.
  const leg = (side: number) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.21, 0.82, 0);
    hip.add(box(0.32, 0.72, 0.36, TROUSERS, 0, -0.36, 0));
    hip.add(box(0.34, 0.14, 0.48, SHOES, 0, -0.75, -0.06));
    body.add(hip);
    return hip;
  };
  const legL = leg(-1);
  const legR = leg(1);

  // Torso
  const torso = new THREE.Group();
  torso.position.y = 0.82;
  body.add(torso);
  torso.add(box(1.02, 0.84, 0.66, JACKET, 0, 0.42, 0));
  torso.add(box(0.36, 0.2, 0.06, "#f7f3ea", 0, 0.74, -0.34)); // shirt collar
  torso.add(box(0.06, 0.6, 0.04, "#d99f1f", 0, 0.36, -0.34)); // zip
  // Teal backpack: easy to spot from above and behind.
  torso.add(box(0.74, 0.7, 0.34, PACK, 0, 0.46, 0.48));
  torso.add(box(0.6, 0.12, 0.3, "#1f7f8c", 0, 0.84, 0.46));
  torso.add(box(0.12, 0.12, 0.7, PACK, -0.3, 0.86, 0.06)); // straps over the shoulders
  torso.add(box(0.12, 0.12, 0.7, PACK, 0.3, 0.86, 0.06));

  // Arms hinge at the shoulder.
  const arm = (side: number) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.62, 0.78, 0);
    shoulder.add(box(0.26, 0.68, 0.3, JACKET, 0, -0.32, 0));
    shoulder.add(box(0.22, 0.16, 0.24, SKIN, 0, -0.73, 0));
    torso.add(shoulder);
    return shoulder;
  };
  const armL = arm(-1);
  const armR = arm(1);

  // Head
  const head = new THREE.Group();
  head.position.y = 0.86;
  torso.add(head);
  head.add(box(0.6, 0.56, 0.56, SKIN, 0, 0.3, 0));
  head.add(box(0.64, 0.16, 0.6, HAIR, 0, 0.62, 0.03));
  head.add(box(0.64, 0.36, 0.14, HAIR, 0, 0.44, 0.25));
  head.add(box(0.64, 0.1, 0.16, HAIR, 0, 0.58, -0.25)); // fringe
  head.add(box(0.1, 0.1, 0.04, "#1b1c20", -0.14, 0.32, -0.29)); // eyes
  head.add(box(0.1, 0.1, 0.04, "#1b1c20", 0.14, 0.32, -0.29));

  let phase = 0;
  let facing = 0;
  let idle = 0;

  return {
    root,
    animate(dt, speed, heading) {
      // Turn smoothly towards the walking direction.
      const diff = Math.atan2(Math.sin(heading - facing), Math.cos(heading - facing));
      facing += diff * Math.min(1, dt * 14);
      body.rotation.y = -facing;

      phase += dt * (4 + speed * 7) * (speed > 0.05 ? 1 : 0);
      idle += dt;
      const swing = Math.sin(phase) * 0.75 * speed;
      legL.rotation.x = swing;
      legR.rotation.x = -swing;
      armL.rotation.x = -swing * 0.9;
      armR.rotation.x = swing * 0.9;
      const bob = speed > 0.05 ? Math.abs(Math.sin(phase)) * 0.07 * speed : Math.sin(idle * 2) * 0.015;
      torso.position.y = 0.82 + bob;
      head.rotation.x = speed > 0.05 ? 0 : Math.sin(idle * 0.8) * 0.04;
    },
  };
}
