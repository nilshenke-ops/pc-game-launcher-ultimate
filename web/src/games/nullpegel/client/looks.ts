// Everything that makes a map look like itself: light, sky, wall paint, signs, lamps and big landmarks.
// The playable layout lives in sim/map.ts – nothing in here has collision.
import * as THREE from "three";
import type { MapId } from "../sim/map";

type V3 = [number, number, number];
export interface Look {
  sun: V3; sunColor: number; sunPower: number; hemi: [number, number, number]; exposure: number;
  sky: { top: V3; mid: V3; hor: V3; glow: V3 }; fog: [number, number, number];
  wall: V3; containers: V3[];
  /** GLSL: which wall areas are brick, and the colour of the painted band. */
  brick: string; paint: string;
  /** Text, x, z, direction it faces. */
  signs: [string, number, number, number][]; lamps: [number, number, number][]; gauges: [number, number][];
  bollards: { x: number; z0: number; z1: number; step: number }; lighthouse: [number, number]; turbines: [number, number][];
  /** Menu camera: position, target and where the two figures stand. */
  menu: { cam: V3; at: V3; a: [number, number, number]; b: [number, number, number] };
}
const E = Math.PI / 2, S = Math.PI;
export const LOOKS: Record<MapId, Look> = {
  // evening after rain
  siel: {
    sun: [-100, 38, -32], sunColor: 0xffb37a, sunPower: 3.0, hemi: [0x9db4c4, 0x2b3236, 1.35], exposure: 1.05,
    sky: { top: [0.22, 0.33, 0.43], mid: [0.62, 0.62, 0.62], hor: [0.95, 0.66, 0.45], glow: [1, 0.62, 0.32] }, fog: [0x8f9ba3, 45, 330],
    wall: [150, 154, 152], containers: [[150, 52, 36], [20, 92, 100], [196, 160, 70]],
    brick: "(vWp.x > 36.5 && vWp.x < 46.5 && vWp.z > 48.0 && vWp.z < 88.5) || (vWp.x > 27.5 && vWp.x < 48.5 && vWp.z > 29.5 && vWp.z < 40.5)",
    paint: "vWp.z < 35.0 ? (vWp.x < 29.0 ? vec3(0.020, 0.125, 0.145) : vWp.x > 49.0 ? vec3(0.27, 0.060, 0.030) : vec3(0.10, 0.13, 0.14)) : vWp.z > 87.0 ? vec3(0.25, 0.085, 0.04) : vWp.x < 28.0 ? vec3(0.05, 0.16, 0.15) : vec3(0.10, 0.12, 0.12)",
    signs: [["PUMPENHALLE A", 9, 12, 0], ["TROCKENDOCK B", 56, 12, 0], ["SCHLEUSENHAUS", 35, 32, 0], ["KAIMAUER", 2, 60, E], ["SPÜLKANAL", 66, 82, E], ["GASSE", 38, 76, E], ["UNTERFÜHRUNG", 54, 45, 0], ["PIER", 28, 39, S]],
    lamps: [[9, 12, 0], [56, 12, 0], [35, 32, 0], [2, 50, E], [2, 75, E], [66, 60, E], [38, 58, E], [32, 2, 0], [48, 2, 0], [30, 88, 0]],
    gauges: [[66, 60], [66, 74]], bollards: { x: 10.4, z0: 44, z1: 84, step: 8 }, lighthouse: [-24, 70], turbines: [[-60, 20], [-80, 60], [-70, 110], [130, 40], [140, 90]],
    menu: { cam: [7.4, 1.72, 41.4], at: [9.4, 1.2, 46.4], a: [8.3, 45.2, -0.35], b: [9.7, 46.3, 0.3] },
  },
  // clear, cold morning with sea haze
  werft: {
    sun: [78, 44, 46], sunColor: 0xffd9a8, sunPower: 3.3, hemi: [0xb4cfe6, 0x343b42, 1.3], exposure: 1.05,
    sky: { top: [0.17, 0.36, 0.60], mid: [0.56, 0.72, 0.83], hor: [0.93, 0.83, 0.72], glow: [1, 0.8, 0.55] }, fog: [0xa9bccb, 38, 280],
    wall: [158, 160, 156], containers: [[38, 78, 122], [168, 84, 34], [120, 126, 124]],
    brick: "(vWp.x > 36.5 && vWp.x < 71.5 && vWp.z > 47.9 && vWp.z < 87.9) || (vWp.x > 29.5 && vWp.x < 54.5 && vWp.z > 11.5 && vWp.z < 42.1)",
    paint: "vWp.z < 42.5 ? (vWp.x < 30.0 ? vec3(0.030, 0.095, 0.20) : vWp.x > 54.0 ? vec3(0.30, 0.125, 0.020) : vec3(0.12, 0.13, 0.13)) : vWp.z > 87.5 ? vec3(0.25, 0.085, 0.04) : vWp.x < 36.0 ? vec3(0.07, 0.13, 0.17) : vec3(0.14, 0.12, 0.09)",
    signs: [["SCHIFFBAUHALLE A", 8, 12, 0], ["KRANHOF B", 60, 12, 0], ["HELLING", 37, 14, 0], ["DOCKKAI", 4, 62, E], ["KESSELGASSE", 40, 74, E], ["SEGELHAUS", 54, 54, 0], ["FLUTRINNE", 71, 76, E], ["WERFTLEITUNG", 33, 3, 0]],
    lamps: [[8, 12, 0], [60, 12, 0], [37, 14, 0], [20, 42, 0], [4, 56, E], [40, 54, E], [54, 54, 0], [71, 58, E], [48, 3, 0], [24, 88, 0]],
    gauges: [[71, 54], [71, 68]], bollards: { x: 12.4, z0: 52, z1: 78, step: 6 }, lighthouse: [118, 74], turbines: [[-60, 10], [-90, 60], [-70, 120], [30, -90], [120, -40]],
    menu: { cam: [6.4, 1.75, 50.2], at: [10.6, 1.25, 55.6], a: [8.9, 54.3, -0.4], b: [10.5, 55.2, 0.25] },
  },
};

const STD = new Map<string, THREE.MeshStandardMaterial>();
const std = (color: number, roughness = 0.6, metalness = 0.2, extra: THREE.MeshStandardMaterialParameters = {}) => { const k = `${color}/${roughness}/${metalness}/${extra.side ?? 0}`; let m = STD.get(k); if (!m) STD.set(k, m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra })); return m; };
const put = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const B = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);

/** Hull on keel blocks in the dry dock. Bow at z0 (north), 20 m long, 8 m wide – matches the „H" cells of the map. */
export function shipHull(cx: number, z0: number, floor: number) {
  const g = new THREE.Group(), L = 20, H = 4.2 - floor - 0.7, y0 = floor + 0.7;
  // half width along the length (0 = bow) and up the side (0 = keel)
  const half = (u: number, v: number) => { const len = Math.min(1, Math.pow(u * 3.4 + 0.02, 0.62)), stern = u > 0.86 ? 1 - (u - 0.86) * 1.1 : 1; return 3.96 * len * stern * Math.min(1, 0.34 + Math.pow(v, 0.55) * 0.68); };
  const NU = 44, NV = 14, strip = (v0: number, v1: number, m: THREE.Material) => {
    const pos: number[] = [], idx: number[] = [];
    for (const s of [-1, 1]) { const base = pos.length / 3; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const u = i / NU, v = v0 + (v1 - v0) * j / NV; pos.push(cx + s * half(u, v), y0 + v * H, z0 + 0.15 + u * (L - 0.3)); }
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = base + i * (NV + 1) + j, b = a + NV + 1; if (s > 0) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); geo.setIndex(idx); geo.computeVertexNormals(); const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o);
  };
  strip(0, 0.46, std(0x8c2f22, 0.75, 0.1, { side: THREE.DoubleSide })); strip(0.46, 0.5, std(0xe6e2d6, 0.6, 0.1, { side: THREE.DoubleSide })); strip(0.5, 1, std(0x1d3f5c, 0.5, 0.25, { side: THREE.DoubleSide }));
  // transom, deck, rail
  const shape = new THREE.Shape(); for (let j = 0; j <= 12; j++) shape.lineTo(half(1, j / 12), y0 + (j / 12) * H); for (let j = 12; j >= 0; j--) shape.lineTo(-half(1, j / 12), y0 + (j / 12) * H); put(g, new THREE.ShapeGeometry(shape), std(0x1d3f5c, 0.5, 0.25, { side: THREE.DoubleSide }), cx, 0, z0 + L - 0.15);
  const deck = new THREE.Shape(); for (let i = 0; i <= NU; i++) deck.lineTo(half(i / NU, 1), -(z0 + 0.15 + (i / NU) * (L - 0.3))); for (let i = NU; i >= 0; i--) deck.lineTo(-half(i / NU, 1), -(z0 + 0.15 + (i / NU) * (L - 0.3))); put(g, new THREE.ShapeGeometry(deck), std(0x7a5a3a, 0.85, 0), cx, 4.18, 0, -Math.PI / 2);
  for (const v of [0.62, 0.8]) for (let i = 2; i < 18; i++) for (const s of [-1, 1]) if (i % 3) { const u = i / 19; put(g, new THREE.TorusGeometry(0.17, 0.035, 8, 20), std(0xc9a13a, 0.35, 0.8), cx + s * (half(u, v) + 0.01), y0 + v * H, z0 + 0.15 + u * (L - 0.3), 0, Math.PI / 2); }
  // wheelhouse, funnel, mast, hatch
  const white = std(0xe9e6dc, 0.55, 0.05), glass = std(0x203844, 0.12, 0.5), rust = std(0xb1442c, 0.6, 0.2), steel = std(0x5a656b, 0.45, 0.7);
  put(g, B(5, 2.3, 4.4), white, cx, 5.35, z0 + 15.2); put(g, B(4.2, 1.9, 3.2), white, cx, 7.4, z0 + 14.9); put(g, B(4.3, 0.75, 3.3), glass, cx, 7.65, z0 + 14.9); put(g, B(4.8, 0.14, 3.9), std(0x1d3f5c), cx, 8.42, z0 + 14.9);
  put(g, new THREE.CylinderGeometry(0.62, 0.72, 2.6, 24), rust, cx, 7.7, z0 + 18.1); put(g, new THREE.CylinderGeometry(0.65, 0.65, 0.4, 24), std(0x1c2226), cx, 9.0, z0 + 18.1); put(g, new THREE.CylinderGeometry(0.07, 0.11, 6, 10), white, cx, 11.2, z0 + 14.9); put(g, B(2.4, 0.08, 0.08), white, cx, 12.6, z0 + 14.9);
  put(g, B(3.4, 0.7, 4.4), steel, cx, 4.5, z0 + 8.4); for (const s of [-1, 1]) put(g, new THREE.CylinderGeometry(0.09, 0.12, 4.4, 10), std(0xc9a13a), cx + s * 0.9, 6.3, z0 + 5.2, 0, 0, s * 0.22);
  // keel blocks and shores
  for (let i = 1; i < 10; i++) put(g, B(1.5, 0.75, 0.5), std(0x6b4e34, 0.9, 0), cx, floor + 0.36, z0 + i * 2);
  for (let i = 2; i < 10; i += 2) for (const s of [-1, 1]) { const o = put(g, new THREE.CylinderGeometry(0.1, 0.1, 5.4, 10), std(0x8a6a48, 0.9, 0), cx + s * 5.9, floor + 2, z0 + i * 2, 0, 0, s * 1.02); o.rotation.order = "ZYX"; }
  return g;
}
/** Scaffolding beside the hull (stands in the dock, out of reach). */
export function scaffold(x: number, z0: number, len: number, floor: number, top: number) {
  const g = new THREE.Group(), pole = std(0x8b979d, 0.4, 0.8), plank = std(0x9a7650, 0.9, 0), geoP = new THREE.CylinderGeometry(0.035, 0.035, top - floor + 1.1, 8);
  for (let z = 0; z <= len; z += 2.5) for (const s of [-0.45, 0.45]) put(g, geoP, pole, x + s, (top + floor + 1.1) / 2, z0 + z);
  for (let y = floor + 1.9; y <= top + 0.01; y += 1.9) { put(g, B(0.95, 0.06, len + 0.4), plank, x, y, z0 + len / 2); for (const s of [-0.45, 0.45]) put(g, B(0.04, 0.04, len), pole, x + s, y + 1, z0 + len / 2); }
  return g;
}
/** Portal crane over the yard. The legs stand on the wall tops, the beams span above the players. */
export function portalCrane(x0: number, x1: number, z: number, base: number) {
  const g = new THREE.Group(), y = std(0xd9a21e, 0.5, 0.35), d = std(0x2a3338, 0.5, 0.5), h = 7, W = x1 - x0, cx = (x0 + x1) / 2;
  for (const x of [x0, x1]) { for (const s of [-1.8, 1.8]) { put(g, B(0.55, h, 0.55), y, x, base + h / 2, z + s); put(g, B(0.9, 0.5, 1.2), d, x, base + 0.25, z + s); } put(g, B(0.4, 0.4, 4), y, x, base + h * 0.5, z); put(g, B(0.3, 0.3, 4.9), y, x, base + h * 0.75, z, 0.8); }
  for (const s of [-1.2, 1.2]) { put(g, B(W + 5, 0.9, 0.45), y, cx, base + h + 0.4, z + s); put(g, B(W + 5, 0.12, 0.7), d, cx, base + h + 0.9, z + s); } for (let x = x0 - 2; x <= x1 + 2; x += 2.6) put(g, B(0.2, 0.2, 2.4), y, x, base + h + 0.4, z);
  const trolley = new THREE.Group(); trolley.name = "trolley"; trolley.position.set(cx, base + h, z); g.add(trolley);
  put(trolley, B(2.2, 0.8, 2.9), d, 0, 1.2, 0); put(trolley, B(1.5, 1.5, 1.5), std(0xe9e6dc, 0.5), 1.7, -0.9, 0); put(trolley, B(1.52, 0.7, 1.52), std(0x203844, 0.1, 0.5), 1.7, -0.75, 0);
  for (const s of [-0.5, 0.5]) put(trolley, new THREE.CylinderGeometry(0.025, 0.025, 5, 6), d, s * 0.6, -1.6, 0); put(trolley, B(1.4, 0.35, 0.5), y, 0, -4.2, 0); put(trolley, new THREE.TorusGeometry(0.28, 0.07, 8, 18, 4.6), d, 0, -4.75, 0);
  return g;
}
/** Brick chimney with two white bands. */
export function chimney(h: number) {
  const g = new THREE.Group(), br = std(0x7a3a28, 0.9, 0), wh = std(0xe2dccd, 0.8, 0), r = (y: number) => 2 - y / h * 0.9;
  put(g, new THREE.CylinderGeometry(r(h), 2, h, 28), br, 0, h / 2, 0); for (const y of [h * 0.8, h * 0.9]) put(g, new THREE.CylinderGeometry(r(y + 0.8) + 0.05, r(y - 0.8) + 0.05, 1.6, 28), wh, 0, y, 0); put(g, new THREE.CylinderGeometry(1.35, 1.2, 0.8, 28), br, 0, h, 0); return g;
}
/** Bow frames of the next ship: ribs that rise above the slipway walls, so the middle has its own skyline. */
export function ribs(cx: number, z0: number, n: number) {
  const g = new THREE.Group(), m = std(0xa0522d, 0.7, 0.4), k = std(0x5a656b, 0.5, 0.6);
  for (let i = 0; i < n; i++) { const r = 5.2 - i * 0.55; const t = put(g, new THREE.TorusGeometry(r, 0.16, 8, 30, Math.PI), m, cx, 5.6, z0 + i * 1.7); t.scale.y = 1.15; }
  put(g, B(0.3, 0.3, n * 1.7), k, cx, 5.6 + 5.2 * 1.15 - 0.3, z0 + (n - 1) * 0.85, 0.36); return g;
}
/** Steel boiler lying on a wall top. */
export function boiler(len: number) {
  const g = new THREE.Group(), m = std(0x4b5a55, 0.5, 0.6), b = std(0x2a3338, 0.5, 0.6); put(g, new THREE.CylinderGeometry(1.25, 1.25, len, 28), m, 0, 1.45, 0, Math.PI / 2);
  for (let i = 0; i <= 4; i++) put(g, new THREE.TorusGeometry(1.27, 0.06, 8, 32), b, 0, 1.45, -len / 2 + i * len / 4); for (const s of [-1, 1]) { put(g, new THREE.SphereGeometry(1.25, 24, 12), m, 0, 1.45, s * len / 2).scale.z = 0.35; put(g, B(2, 0.7, 0.5), b, 0, 0.3, s * len * 0.3); }
  put(g, new THREE.CylinderGeometry(0.35, 0.35, 1.1, 18), b, 0, 3.0, len * 0.2); return g;
}
