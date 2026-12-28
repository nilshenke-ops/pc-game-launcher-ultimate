// The passengers in the picture: small round sea folk with big eyes. All parts of all guests of a hall are one batch,
// so a full hall costs a single draw call.
import * as THREE from "three";
import { T } from "../i18n";
import { hallY, type Level } from "../../shared/level";
import { escape, guestAt, guestsOf, type Guest, type Place, type Species } from "../../shared/guests";
import { at, merge, primitive, type Part } from "./assets";

const TINTS = ["#E8604C", "#F2A93B", "#3BA7A0", "#7A5CC8", "#E77FB0", "#4C8FE0", "#7DB84A", "#F4D35E"];
type Kind = Parameters<typeof primitive>[2];
const ball = (r: number, x: number, y: number, z: number, c: string, sx = 1, sy = 1, sz = 1, kind: Kind = "matte", fine = 12): Part => ({ geo: primitive(new THREE.SphereGeometry(r, fine, Math.round(fine * 0.75)), c, kind), matrix: at(x, y, z, 0, sx, sy, sz) });
const turn = (x: number, y: number, z: number, rx: number, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
const tube = (r0: number, r1: number, h: number, m: THREE.Matrix4, c: string, kind: Kind = "matte", n = 12): Part => ({ geo: primitive(new THREE.CylinderGeometry(r0, r1, h, n), c, kind), matrix: m });
const box = (w: number, h: number, d: number, m: THREE.Matrix4, c: string): Part => ({ geo: primitive(new THREE.BoxGeometry(w, h, d), c), matrix: m });
const eyes = (x: number, y: number, z: number, r: number): Part[] => [-1, 1].map((s) => ball(r, s * x, y, z, "#FFFFFF", 1, 1.12, 0.8));

/** Where the loose parts of a body sit. Everything looks towards -z, like the crew. */
interface Build { body(t: string): Part[]; arm(t: string): Part[]; foot(t: string): Part[]; eye: [x: number, y: number, z: number, r: number]; shoulder: [x: number, y: number, z: number]; hip: [x: number, z: number]; mouth: [y: number, z: number, r: number]; head: [y: number, z: number]; tall: number }
const BUILD: Record<Species, Build> = {
  fish: {
    body: (t) => [ball(0.4, 0, 0.78, 0, t, 1, 1.35, 0.92), ball(0.36, 0, 0.7, -0.1, "#FFF0D2", 0.86, 1.2, 0.8), ball(0.3, 0, 0.95, 0.36, t, 0.18, 1.1, 0.8), ball(0.3, 0, 1.36, 0.02, t, 0.16, 0.7, 1), ball(0.1, 0, 0.93, -0.4, "#F08A7A", 1.9, 0.9, 0.7), ...eyes(0.2, 1.18, -0.24, 0.16),
      ...[-1, 1].map((s): Part => ({ geo: primitive(new THREE.ConeGeometry(0.09, 0.15, 5), "#1E3040"), matrix: turn(s * 0.08, 0.6, -0.38, 0, 0, s * -Math.PI / 2) })), ball(0.05, 0, 0.6, -0.4, "#F4D35E")],
    arm: (t) => [ball(0.15, 0, -0.14, 0, t, 0.42, 1.25, 0.9)], foot: () => [ball(0.13, 0, 0.07, -0.05, "#1E3040", 0.9, 0.6, 1.4), tube(0.055, 0.055, 0.24, at(0, 0.2, 0), "#F2A93B")],
    eye: [0.2, 1.18, -0.36, 0.08], shoulder: [0.38, 0.86, -0.02], hip: [0.17, 0.02], mouth: [0.9, -0.42, 0.09], head: [1.32, -0.02], tall: 1.45,
  },
  crab: {
    body: (t) => [ball(0.44, 0, 0.62, 0, t, 1.15, 0.78, 0.86), ball(0.36, 0, 0.5, -0.12, "#FFE3C2", 1.1, 0.66, 0.8), ...[-1, 1].flatMap((s) => [tube(0.045, 0.06, 0.28, turn(s * 0.18, 0.99, -0.12, 0, 0, s * -0.16), t), ...[0, 1].map((k) => tube(0.035, 0.05, 0.42, turn(s * 0.5, 0.3, 0.05 + k * 0.17, 0, 0, s * 0.55), t))]), ...eyes(0.21, 1.2, -0.14, 0.17)],
    arm: (t) => [tube(0.06, 0.06, 0.26, at(0, -0.1, 0), t), ball(0.19, 0, -0.32, -0.06, t, 0.75, 1, 0.95), ball(0.12, 0.02, -0.5, -0.12, t, 0.6, 1.1, 0.7), ball(0.09, -0.04, -0.47, 0.08, "#FFE3C2", 0.6, 1.1, 0.7)],
    foot: (t) => [ball(0.12, 0, 0.08, -0.04, t, 0.9, 0.7, 1.3), tube(0.05, 0.05, 0.26, at(0, 0.22, 0), t)],
    eye: [0.21, 1.2, -0.27, 0.085], shoulder: [0.5, 0.74, -0.12], hip: [0.2, 0], mouth: [0.72, -0.36, 0.09], head: [0.98, 0.02], tall: 1.35,
  },
  gull: {
    body: (t) => [ball(0.38, 0, 0.72, 0.02, "#FBFBF7", 1, 1.25, 0.95), ball(0.29, 0, 1.2, -0.05, "#FBFBF7", 1, 1, 1), ball(0.3, 0, 0.62, 0.4, "#8CA3B5", 0.7, 0.35, 1), { geo: primitive(new THREE.ConeGeometry(0.11, 0.36, 8), "#F59A23"), matrix: turn(0, 1.14, -0.46, -Math.PI / 2, 0, 0, 1.15, 1, 0.75) },
      tube(0.27, 0.31, 0.12, at(0, 0.98, -0.02), t), ...eyes(0.15, 1.31, -0.24, 0.13)],
    arm: () => [ball(0.17, 0, -0.2, 0.03, "#8CA3B5", 0.35, 1.5, 0.95), ball(0.1, 0, -0.42, 0.05, "#2C3E50", 0.35, 1.1, 0.8)], foot: () => [ball(0.13, 0, 0.04, -0.08, "#F59A23", 1, 0.3, 1.3), tube(0.035, 0.035, 0.3, at(0, 0.2, 0), "#F59A23")],
    eye: [0.15, 1.31, -0.34, 0.065], shoulder: [0.36, 0.94, 0.02], hip: [0.14, 0.02], mouth: [1.02, -0.37, 0.07], head: [1.42, -0.03], tall: 1.5,
  },
  salt: {
    body: (t) => [ball(0.4, 0, 0.72, 0, t, 1.02, 1.1, 0.9), ...[0.58, 0.76].map((y) => ({ geo: primitive(new THREE.TorusGeometry(0.375, 0.035, 6, 18), "#FFF5E0"), matrix: turn(0, y, 0, Math.PI / 2, 0, 0, 1.02, 0.92, 1) })), ball(0.3, 0, 1.24, -0.02, "#F2B48C", 1, 1, 0.95), ball(0.29, 0, 1.06, -0.13, "#F7F4EC", 1.05, 0.95, 0.8), ball(0.1, 0, 1.2, -0.33, "#E5735E", 1.1, 1, 1),
      ...[-1, 1].flatMap((s) => [ball(0.09, s * 0.09, 1.09, -0.33, "#F7F4EC", 1.5, 0.6, 0.7), ball(0.07, s * 0.3, 1.24, 0, "#F2B48C"), box(0.17, 0.05, 0.05, turn(s * 0.13, 1.49, -0.24, 0, 0, s * -0.22), "#F7F4EC")]), ...eyes(0.13, 1.34, -0.23, 0.115)],
    arm: (t) => [tube(0.1, 0.085, 0.34, at(0, -0.15, 0), t), ball(0.105, 0, -0.37, 0, "#F2B48C")], foot: () => [ball(0.14, 0, 0.08, -0.06, "#33241C", 0.9, 0.65, 1.4), tube(0.1, 0.1, 0.24, at(0, 0.24, 0), "#2E4A6B")],
    eye: [0.13, 1.34, -0.315, 0.06], shoulder: [0.4, 0.94, 0], hip: [0.17, 0], mouth: [1.02, -0.36, 0.07], head: [1.46, 0], tall: 1.6,
  },
  seal: {
    body: () => [ball(0.42, 0, 0.72, 0.02, "#6C7F92", 1, 1.4, 0.95), ball(0.31, 0, 1.3, -0.04, "#6C7F92", 1, 0.95, 1), ball(0.37, 0, 0.72, -0.09, "#F4F0E6", 0.8, 1.2, 0.86), ...[-1, 1].flatMap((s) => [ball(0.11, s * 0.08, 1.19, -0.3, "#E8EDF1", 1.1, 0.85, 0.9), box(0.24, 0.012, 0.012, turn(s * 0.26, 1.2, -0.34, 0, s * 0.3, s * 0.15), "#22303A"), box(0.24, 0.012, 0.012, turn(s * 0.26, 1.15, -0.34, 0, s * 0.3, s * -0.1), "#22303A")]), ball(0.065, 0, 1.27, -0.39, "#22303A"), ball(0.4, 0, 0.12, 0.35, "#6C7F92", 0.9, 0.22, 0.8), ...eyes(0.15, 1.42, -0.22, 0.12)],
    arm: () => [ball(0.16, 0, -0.2, 0, "#5C6E80", 0.45, 1.6, 0.85)], foot: () => [ball(0.13, 0, 0.05, -0.12, "#5C6E80", 1.2, 0.4, 1.4)],
    eye: [0.15, 1.42, -0.315, 0.062], shoulder: [0.4, 0.98, -0.02], hip: [0.18, 0], mouth: [1.08, -0.35, 0.07], head: [1.52, -0.02], tall: 1.7,
  },
};
/** Hats the guests come with. Index 0 is a bare head. */
const HAT: Part[][] = [[],
  [tube(0.2, 0.24, 0.15, at(0, 0.06, 0), "#FFFFFF"), ball(0.21, 0, 0.12, 0, "#FFFFFF", 1.15, 0.45, 1.15), tube(0.245, 0.245, 0.05, at(0, 0, 0), "#24507A")],
  [tube(0.3, 0.3, 0.035, at(0, 0, 0), "#262B45"), tube(0.21, 0.19, 0.3, at(0, 0.16, 0), "#262B45"), tube(0.215, 0.205, 0.07, at(0, 0.05, 0), "#E8604C")],
  [tube(0.38, 0.38, 0.03, at(0, 0, 0), "#EBC25E"), ball(0.21, 0, 0.02, 0, "#EBC25E", 1, 0.85, 1), tube(0.215, 0.22, 0.06, at(0, 0.04, 0), "#3BA7A0")],
  [tube(0.15, 0.2, 0.23, at(0, 0.09, 0), "#C8354A"), tube(0.01, 0.01, 0.1, at(0, 0.24, 0), "#F4D35E"), ball(0.035, 0.09, 0.2, 0, "#F4D35E")],
  [tube(0.24, 0.24, 0.09, at(0, 0.02, 0), "#1E2A44"), ball(0.23, 0, 0.06, 0, "#1E2A44", 1.05, 0.6, 1.05), { geo: primitive(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 14, 1, false, Math.PI / 2, Math.PI), "#10182A"), matrix: at(0, -0.01, -0.13) }, ball(0.05, 0, 0.08, -0.23, "#F4C542", 1, 1, 0.5, "brass")],
  [ball(0.09, 0.11, 0.03, 0, "#E8604C", 1.1, 0.8, 0.5), ball(0.09, -0.11, 0.03, 0, "#E8604C", 1.1, 0.8, 0.5), ball(0.05, 0, 0.03, 0, "#F4D35E")],
];
/** The hat of a guest on somebody's head. */
export const stolenHat = (n: number) => merge(HAT[n].length ? HAT[n] : HAT[1]);

const PARTS = ["body", "armL", "armR", "footL", "footR", "eyes", "mouth", "hat", "cup"] as const;
interface Actor { g: Guest; ids: number[]; mood: "" | "cheer" | "laugh" | "scared" | "cross"; until: number; face: THREE.Vector3 | null; ox: number; oz: number; x: number; y: number; z: number; yaw: number; seen: boolean; bald: boolean; home: { way: [number, number][]; i: number } | null; flee: { way: [number, number][]; i: number; gone: number } | null; loose: boolean; talk: number; fall: number; spin: number; away?: boolean; run?: number; stay?: number }
/** A guest somebody has picked up or thrown: the place comes from the server. */
export interface LooseGuest { x: number; y: number; z: number; held: string; mine: boolean }
const RUN = 3.4;

export class Guests {
  /** Is one of the guests on this seat? */
  sitsAt(x: number, z: number, y: number) { return this.actors.some((a) => a.seen && Math.hypot(a.x - x, a.z - z) < 0.45 && Math.abs(a.y - y) < 0.6); }
  root = new THREE.Group();
  private batch: THREE.BatchedMesh; private geo = new Map<string, number>(); private actors: Actor[] = []; private key = ""; private free: number[] = []; private made: THREE.BufferGeometry[] = [];
  private m = new THREE.Matrix4(); private b = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private p = new THREE.Vector3(); private s = new THREE.Vector3(); private place: Place = { x: 0, y: 0, z: 0, yaw: 0, act: "watch", step: 0 };
  private bubbles: { sprite: THREE.Sprite; g: CanvasRenderingContext2D; who: string; until: number }[] = [];
  constructor(mat: THREE.Material, private voice: (kind: Species, at: { x: number; y: number; z: number }) => void) {
    const add = (name: string, parts: Part[]) => { const g = merge(parts); this.made.push(g); for (const p of parts) p.geo.dispose(); return [name, g] as const; };
    const list = [...(Object.keys(BUILD) as Species[]).flatMap((k) => TINTS.flatMap((t, i) => {
      const b = BUILD[k], one = i > 0 && k === "seal"; return one ? [] : [add(`body-${k}-${i}`, b.body(t)), add(`arm-${k}-${i}`, b.arm(t)), add(`foot-${k}-${i}`, b.foot(t))];
    })), ...(Object.keys(BUILD) as Species[]).map((k) => { const [x, , , r] = BUILD[k].eye; return add(`eyes-${k}`, [-1, 1].flatMap((s) => [ball(r, s * x, 0, 0, "#111A22", 1, 1.15, 0.5), ball(r * 0.36, s * x + r * 0.3, r * 0.45, -r * 0.4, "#FFFFFF", 1, 1, 0.6)])); }),
      ...HAT.slice(1).map((h, i) => add(`hat-${i + 1}`, h)), add("mouth", [ball(1, 0, 0, 0, "#8E2F3E", 1, 1, 0.4)]), add("cup", [tube(0.055, 0.045, 0.15, at(0, 0, 0), "#FFD36B"), ball(0.055, 0, 0.08, 0, "#FFFFFF", 1, 0.5, 1), tube(0.008, 0.008, 0.16, turn(0.02, 0.12, 0, 0, 0, -0.3), "#E8604C")])];
    const verts = list.reduce((n, [, g]) => n + g.getAttribute("position").count, 0), idx = list.reduce((n, [, g]) => n + g.index!.count, 0);
    this.batch = new THREE.BatchedMesh(24 * PARTS.length, verts, idx, mat); this.batch.sortObjects = false; this.batch.perObjectFrustumCulled = true; this.batch.castShadow = true; this.batch.frustumCulled = false;
    for (const [n, g] of list) this.geo.set(n, this.batch.addGeometry(g));
    for (let i = 0; i < 24 * PARTS.length; i++) { const id = this.batch.addInstance(0); this.batch.setVisibleAt(id, false); this.free.push(id); }
    this.root.add(this.batch);
    for (let i = 0; i < 2; i++) { const c = document.createElement("canvas"); c.width = 512; c.height = 176; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); sprite.scale.set(1.75, 0.6, 1); sprite.visible = false; this.root.add(sprite); this.bubbles.push({ sprite, g: c.getContext("2d")!, who: "", until: 0 }); }
  }
  setMaterial(m: THREE.Material) { this.batch.material = m; }
  /** Fill the hall somebody has just entered. */
  private enter(level: Level, hall: number, seed: number, most: number) {
    for (const a of this.actors) for (const id of a.ids) if (id >= 0) { this.batch.setVisibleAt(id, false); this.free.push(id); }
    const all = guestsOf(level, hall, seed), staff = all.filter((g) => g.staff), list = [...staff, ...all.filter((g) => !g.staff).slice(0, most)];
    this.actors = list.map((g) => {
      const tint = g.kind === "seal" ? 0 : g.tint, names = [`body-${g.kind}-${tint}`, `arm-${g.kind}-${tint}`, `arm-${g.kind}-${tint}`, `foot-${g.kind}-${tint}`, `foot-${g.kind}-${tint}`, `eyes-${g.kind}`, "mouth", g.hat ? `hat-${g.hat}` : "", "cup"];
      const ids = names.map((n) => { if (!n) return -1; const id = this.free.pop()!; this.batch.setGeometryIdAt(id, this.geo.get(n)!); return id; });
      return { g, ids, mood: "", until: 0, face: null, ox: 0, oz: 0, x: 0, y: 0, z: 0, yaw: 0, seen: false, bald: false, home: null, flee: null, loose: false, talk: 0, fall: 0, spin: 0 };
    });
  }
  /** Everybody near looks over and shows what they think of it. */
  react(mood: "cheer" | "laugh" | "scared", where: THREE.Vector3 | null, far: number, time: number, seconds: number) {
    for (const a of this.actors) { if (a.loose || (where && Math.hypot(a.x - where.x, a.z - where.z) + Math.abs(a.y - where.y) * 0.5 > far)) continue; a.mood = mood; a.until = time + seconds + Math.random() * 0.8; a.face = where ? where.clone() : null; }
  }
  /** A big win: those nearby come running to the table, stand around it and go back to their evening. */
  rush(level: Level, x: number, y: number, z: number, time: number, seconds: number) {
    const near = this.actors.filter((a) => !a.g.staff && !a.loose && !a.flee && a.seen && Math.abs(a.y - y) < 1.5 && Math.hypot(a.x - x, a.z - z) < 15).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).slice(0, 6);
    near.forEach((a, i) => { const k = (i % 2 ? 1 : -1) * (0.45 + Math.floor(i / 2) * 0.5); a.home = { way: escape(level, a.x, a.y, a.z, x + Math.sin(k) * 3.1, z + Math.cos(k) * 3.1), i: 1 }; a.stay = time + seconds; a.face = new THREE.Vector3(x, y, z); a.mood = "cheer"; a.until = time + seconds; });
  }
  /** One of them complains: bubbles, and below what they mean. */
  say(id: string, line: number, time: number) {
    const a = this.actors.find((x) => x.g.id === id); if (!a) return; a.mood = "cross"; a.until = time + 2.6; a.talk = time + 1.4; this.voice(a.g.kind, a);
    const b = this.bubbles.find((x) => x.who === id) ?? this.bubbles.reduce((x, y) => (x.until < y.until ? x : y)), g = b.g, text = T.guests.lines[line % T.guests.lines.length]; b.who = id; b.until = time + 2.8;
    g.clearRect(0, 0, 512, 176); g.fillStyle = "#FFF7E3"; g.strokeStyle = "#17303C"; g.lineWidth = 8; g.beginPath(); g.roundRect(8, 8, 496, 128, 40); g.moveTo(230, 134); g.lineTo(256, 170); g.lineTo(282, 134); g.fill(); g.stroke(); g.fillRect(234, 122, 44, 16);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2F7F79"; g.font = "800 44px AbsaufenDisplay, AbsaufenText, sans-serif"; g.fillText(["Blubb blubb!", "Gluck-gluck?!", "Blorp! Blub!", "Mblubb…"][line % 4], 256, 48, 460);
    g.fillStyle = "#17303C"; g.font = "700 34px AbsaufenText, AbsaufenNames, sans-serif"; g.fillText(text, 256, 98, 470); (b.sprite.material.map as THREE.Texture).needsUpdate = true;
  }
  private hunt: { at: () => { x: number; y: number; z: number } | null; from: number; until: number } | null = null;
  /** The two at the door run to somebody who overdid it. */
  chase(at: () => { x: number; y: number; z: number } | null, time: number, seconds: number) { this.hunt = { at, from: time, until: time + seconds }; }
  has(id: string) { return this.actors.some((a) => a.g.id === id); }
  /** Who stands where, for looking at and picking up. */
  each(f: (id: string, x: number, y: number, z: number, hat: boolean, staff: string | undefined) => void) { for (const a of this.actors) if (!a.loose && a.seen && !a.flee) f(a.g.id, a.x + a.ox, a.y, a.z + a.oz, a.g.hat > 0 && !a.bald, a.g.staff); }
  /** `panic` = the last seconds before the ship sinks; `wet` = water over the floor of this hall. */
  update(level: Level, hall: number, seed: number, now: number, time: number, dt: number, o: { most: number; loose: Map<string, LooseGuest>; robbed: string[]; people: { x: number; y: number; z: number }[]; panic: boolean; wet: number; camera: THREE.Camera; busy: Record<string, number>; calm: boolean; /** the floor between the own eyes and the table: nobody blocks the view there */ clear?: { y: number; left: number; right: number; back: number; front: number } | null }) {
    const key = `${seed}-${hall}-${o.most}-${level.tables.length}`; if (key !== this.key) { this.key = key; this.enter(level, hall, seed, o.most); }
    const base = hallY(hall);
    for (const a of this.actors) {
      const g = a.g, B = BUILD[g.kind], loose = o.loose.get(g.id), P = guestAt(g, now, this.place); a.bald = o.robbed.includes(g.id);
      let act = P.act, step = P.step, pace = 1;
      if (loose) { a.loose = true; a.home = null; a.x = loose.x; a.y = loose.y - 0.2; a.z = loose.z; a.spin += dt * (loose.held ? 0 : 5); a.fall = loose.held ? 0.35 : Math.min(1, a.fall + dt * 6); a.mood = "scared"; a.until = time + 0.4; act = "look"; }
      else {
        if (a.loose) { a.loose = false; a.fall = 1; a.home = { way: escape(level, a.x, a.y, a.z, P.x, P.z), i: 1 }; if (Math.abs(a.y - P.y) > 2.5) a.home = null; }
        a.fall = Math.max(0, a.fall - dt * 1.6); if (a.fall < 0.05) a.spin = 0;
        const high = a.y > base + 2.5, run = !g.staff && ((o.panic && ((a.g.tint * 37) % 10) / 10 < 0.92) || (!high && o.wet > 0.55)); 
        if (run) a.stay = 0; if (run && !a.flee && a.seen) a.flee = { way: escape(level, a.x, a.y, a.z, high ? a.x : (g.tint % 2 ? 0.7 : -0.7), high ? a.z : 11.2), i: 1, gone: 0 };
        if (!run) a.flee = null;
        const prey = g.staff === "guard" && this.hunt && time < this.hunt.until + 0.7 ? this.hunt.at() : null;
        if (prey && Math.abs(prey.y - a.y) < 2.5) { // straight at them, there in time, one from each side
          const side = g.stops[0].x < 0 ? -0.75 : 0.75, dx = prey.x + side - a.x, dz = prey.z + 0.2 - a.z, d = Math.hypot(dx, dz), k = Math.min(1, dt / Math.max(dt, this.hunt!.until - 0.25 - time));
          if (d > 0.3) { a.x += dx * k; a.z += dz * k; act = "walk"; step = a.run = (a.run ?? 0) + d * k; pace = 2.4; a.yaw = Math.atan2(-dx, -dz); } else { a.mood = "cross"; a.until = time + 0.4; a.yaw = Math.atan2(-(prey.x - a.x), -(prey.z - a.z)); }
          a.away = true;
        } else if (a.away) { a.away = false; a.home = { way: escape(level, a.x, a.y, a.z, P.x, P.z), i: 1 }; }
        const f = prey ? null : a.flee ?? a.home;
        if (f) {
          const to = f.way[f.i]; pace = 2.4;
          if (!to) { if (a.flee) { a.flee.gone = Math.min(1, a.flee.gone + dt * 1.5); if (high) a.flee.gone = 0; act = "look"; } else a.home = null; }
          else { const dx = to[0] - a.x, dz = to[1] - a.z, d = Math.hypot(dx, dz), go = RUN * dt; if (d <= go) { a.x = to[0]; a.z = to[1]; f.i++; } else { a.x += (dx / d) * go; a.z += (dz / d) * go; } a.yaw = Math.atan2(-dx, -dz); a.y += (Math.round((a.y - base) / 4.2) * 4.2 + base - a.y) * Math.min(1, dt * 8); act = "walk"; step = time * RUN; }
          if (a.home && !a.flee && f.i >= f.way.length) { a.home = null; }
        } else if (!prey && a.stay) { // at the table of the winner
          a.yaw = a.face ? Math.atan2(-(a.face.x - a.x), -(a.face.z - a.z)) : a.yaw; act = "look";
          if (time > a.stay) { a.stay = 0; a.home = { way: escape(level, a.x, a.y, a.z, P.x, P.z), i: 1 }; }
        } else if (!prey) {
          const back = a.seen ? Math.min(1, dt * 6) : 1; if (Math.hypot(P.x - a.x, P.z - a.z) > 4) { a.x = P.x; a.y = P.y; a.z = P.z; }
          a.x += (P.x - a.x) * back; a.y += (P.y - a.y) * back; a.z += (P.z - a.z) * back;
          let to = P.yaw; if (act !== "walk" && act !== "sit" && time < a.until && a.face) to = Math.atan2(-(a.face.x - a.x), -(a.face.z - a.z));
          let d = (to - a.yaw) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; a.yaw += a.seen ? d * Math.min(1, dt * 8) : d;
        }
      }
      a.seen = true;
      // Somebody pushes through: they step aside a little.
      let px = 0, pz = 0, gaze: { x: number; y: number; z: number } | null = null, close = 6;
      for (const q of o.people) { const dx = a.x - q.x, dz = a.z - q.z, d = Math.hypot(dx, dz); if (Math.abs(q.y - a.y) > 1.6) continue; if (act === "sit" && !loose && d < 0.5) { px += Math.cos(a.yaw) * 1.1; pz += Math.sin(a.yaw) * -1.1; } /* the seat is taken: they get up and stand beside it */ else if (d < 0.85 && !loose && act !== "sit" && act !== "drink") { px += (dx / (d || 1)) * (0.85 - d); pz += (dz / (d || 1)) * (0.85 - d); } if (d < close) { close = d; gaze = q; } }
      const c = o.clear, wide = c && !loose && act !== "sit" && Math.abs(c.y - a.y) < 1.6 && a.z > c.back && a.z < c.front && a.x > c.left && a.x < c.right;
      if (wide) px = a.x - c.left < c.right - a.x ? c.left - a.x : c.right - a.x;
      const soft = Math.min(1, dt * (wide || Math.abs(a.ox) > 0.85 ? 4 : 10)); a.ox += (px - a.ox) * soft; a.oz += (pz - a.oz) * soft;
      // never between a player and the table, not even while stepping aside
      if (!(wide && a.x + a.ox > c!.left + 0.15 && a.x + a.ox < c!.right - 0.15)) this.draw(a, B, act, step, pace, time, gaze, o, P.table);
    }
    for (const b of this.bubbles) { const a = this.actors.find((x) => x.g.id === b.who); b.sprite.visible = !!a && time < b.until; if (a) b.sprite.position.set(a.x, a.y + BUILD[a.g.kind].tall * a.g.size + 0.62, a.z); }
  }
  private draw(a: Actor, B: Build, act: Place["act"], step: number, pace: number, time: number, gaze: { x: number; y: number; z: number } | null, o: { camera: THREE.Camera; busy: Record<string, number>; calm: boolean }, table?: string) {
    const g = a.g, b = this.batch, ph = g.tint * 1.7 + g.size * 40, t = time + ph, mood = time < a.until ? a.mood : "", near = Math.hypot(a.x - o.camera.position.x, a.z - o.camera.position.z), sit = act === "sit" || act === "drink", walk = act === "walk";
    const k = o.calm ? 0.45 : 1, w = step * 4.6 * (pace > 1 ? 0.62 : 1); let bob = Math.sin(t * 2.1) * 0.012, lean = 0, roll = 0, yaw = 0, sq = 1 + Math.sin(t * 2.1) * 0.015, al = 0.16, ar = 0.16, fl = 0, fr = 0, armF = 0, open = 0;
    if (walk) { bob = Math.abs(Math.sin(w)) * 0.06 * pace; roll = Math.sin(w) * 0.09 * k; fl = Math.sin(w) * 0.16; fr = -fl; lean = pace > 1 ? 0.2 : 0.05; if (pace > 1) { al = ar = 2.5; armF = Math.sin(t * 18) * 0.3; open = 0.8; } }
    else if (act === "dance") { const d = t * 5.4; bob = Math.abs(Math.sin(d)) * 0.11 * k; roll = Math.sin(d) * 0.16 * k; yaw = Math.sin(d * 0.5) * 0.5 * k; al = 1.5 + Math.sin(d) * 1.1; ar = 1.5 - Math.sin(d) * 1.1; fl = Math.max(0, Math.sin(d)) * 0.08; }
    else if (act === "play") { armF = 0.9 + Math.max(0, Math.sin(t * 1.3)) * 0.5; ar = 0.05; lean = 0.08; }
    else if (act === "drink" || act === "serve") { armF = 0.95 + Math.max(0, Math.sin(t * 0.9)) * 0.7; ar = 0; roll = Math.sin(t * 1.1) * 0.04; }
    else if (act === "guard") { al = ar = 0.45; yaw = Math.sin(t * 0.5) * 0.45; }
    else if (act === "watch") { lean = 0.06 + (table && o.busy[table] ? 0.1 : 0); bob += table && o.busy[table] ? Math.abs(Math.sin(t * 6)) * 0.03 : 0; yaw = Math.sin(t * 0.6) * 0.14; }
    if (mood === "cheer") { const d = Math.abs(Math.sin(t * 7)); bob += sit ? d * 0.04 : d * 0.3 * k; al = ar = 2.6 + Math.sin(t * 14) * 0.25; armF = 0; open = 0.9; sq = 1 + (d - 0.5) * 0.1; }
    else if (mood === "laugh") { bob += Math.abs(Math.sin(t * 11)) * 0.035; lean = -0.16; al = 0.3; ar = 0.35; armF = 1.5; open = 0.6 + Math.sin(t * 22) * 0.3; }
    else if (mood === "scared") { al = ar = 2.3 + Math.sin(t * 20) * 0.45; open = 1; roll += Math.sin(t * 16) * 0.08; }
    else if (mood === "cross") { al = ar = 0.9; roll += Math.sin(t * 15) * 0.05; bob += Math.abs(Math.sin(t * 9)) * 0.05; open = time < a.talk ? 0.5 + Math.sin(t * 24) * 0.4 : 0; }
    const size = g.size * (a.flee ? Math.max(0.001, 1 - a.flee.gone) : 1);
    this.e.set(-lean - a.fall * 1.35, a.yaw + yaw + a.spin * 0.6, roll, "YXZ"); this.b.compose(this.p.set(a.x + a.ox, a.y + bob * size + a.fall * 0.22, a.z + a.oz), this.q.setFromEuler(this.e), this.s.set(size * (2 - sq), size * sq, size * (2 - sq)));
    const put = (i: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, sx = 1, sy = 1, sz = 1) => { const id = a.ids[i]; if (id < 0) return; this.m.compose(this.p.set(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz, "XYZ")), this.s.set(sx, sy, sz)).premultiply(this.b); b.setMatrixAt(id, this.m); b.setVisibleAt(id, true); };
    const hide = (i: number) => { if (a.ids[i] >= 0) b.setVisibleAt(a.ids[i], false); };
    put(0, 0, 0, 0, 0, 0, 0);
    const [sx, sy, sz] = B.shoulder; put(1, -sx, sy, sz, armF && mood === "laugh" ? 0 : walk && pace <= 1 ? Math.sin(w) * 0.5 : 0, 0, -al, -1, 1, 1); put(2, sx, sy, sz, armF ? armF : walk ? -Math.sin(w) * 0.5 : 0, 0, ar);
    if (near < 26) {
      const [hx, hz] = B.hip; if (sit) { put(3, -hx, 0.02, hz - 0.3, 0.9, 0, 0); put(4, hx, 0.02, hz - 0.3, 0.9, 0, 0); } else { put(3, -hx, Math.max(0, fl) * 0.7, hz - fl, fl * 1.4, 0, 0); put(4, hx, Math.max(0, fr) * 0.7, hz - fr, fr * 1.4, 0, 0); }
    } else { hide(3); hide(4); }
    // big eyes that follow whoever is close, and now and then a blink
    let ex = Math.sin(t * 0.7) * 0.3, ey = Math.sin(t * 0.43) * 0.2; if (gaze) { const dx = gaze.x - a.x, dz = gaze.z - a.z, c = Math.cos(a.yaw + yaw), s = Math.sin(a.yaw + yaw), rx = dx * c - dz * s, rz = dx * s + dz * c, d = Math.hypot(rx, rz) || 1; if (rz < 0.3 * d) { ex = Math.max(-1, Math.min(1, (rx / d) * 1.3)); ey = Math.max(-1, Math.min(1, (gaze.y + 1.55 - (a.y + B.eye[1] * size)) / d)); } }
    const r = B.eye[3], blink = (t * 0.37) % 1 < 0.035 ? 0.12 : 1; put(5, ex * r * 0.75, B.eye[1] + ey * r * 0.7, B.eye[2] + 0.015, 0, 0, 0, 1, blink, 1);
    if (open > 0.02 && near < 20) put(6, 0, B.mouth[0], B.mouth[1], 0, 0, 0, B.mouth[2], B.mouth[2] * Math.max(0.1, open), B.mouth[2]); else hide(6);
    if (a.bald) hide(7); else put(7, 0, B.head[0] + (mood === "cheer" ? Math.abs(Math.sin(t * 7)) * 0.12 : 0), B.head[1], 0.05, 0, g.kind === "salt" ? 0 : 0.08);
    if ((act === "drink" || act === "serve") && !mood && near < 20) { const f = 0.4; put(8, sx, sy - Math.cos(armF) * f, sz - Math.sin(armF) * f - 0.06, 0, 0, 0); } else hide(8);
  }
  dispose() { this.root.removeFromParent(); this.batch.dispose(); for (const g of this.made) g.dispose(); for (const b of this.bubbles) { b.sprite.material.map!.dispose(); b.sprite.material.dispose(); } }
}
