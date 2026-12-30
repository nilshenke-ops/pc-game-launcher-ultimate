// The wreck course: what it looks like, and moving it by the clock of the server.
import * as THREE from "three";
import type { GameState } from "../../shared/protocol";
import { beamAt, DRUM, poseAt, WRECK, WRECK_COINS, WRECK_PARTS, type Pose } from "../../shared/wreck";
import { T } from "../i18n";
import type { Kit } from "./kit";
import { TextSprite } from "./materials";
import { CORAL, DARK, GOLD, INK, LIGHT, SEA, tone, W, WOOD } from "./quarter";

const RUST = "#A8583A", STEEL = "#7C8794", HULL = "#27497A", PLANK = ["#A9744A", "#97643D", "#B98355", "#8A5A36"];
/** A deck of planks whose top lies at y = 0. */
const deck = (k: Kit, hx: number, hz: number, n = 6, c = PLANK) => { for (let i = 0; i < n; i++) k.box(hx * 2, 0.09, (hz * 2) / n - 0.03, 0, -0.045, -hz + (i + 0.5) * ((hz * 2) / n), c[(i * 3) % 4]); };
const barrel = (k: Kit, x: number, y: number, z: number, c: string, lie = true) => { const r = lie ? Math.PI / 2 : 0; k.cyl(0.34, 0.34, 1.1, x, y, z, c, "matte", 16, 0, 0, r); for (const s of [-0.34, 0.34]) k.cyl(0.36, 0.36, 0.06, lie ? x + s : x, lie ? y : y + s, z, INK, "matte", 16, 0, 0, r); };
const flag = (k: Kit, x: number, y: number, z: number, c: string) => { k.cyl(0.035, 0.045, 2.6, x, y + 1.3, z, DARK, "matte", 8).box(0.72, 0.42, 0.03, x + 0.38, y + 2.3, z, c).ball(0.07, x, y + 2.62, z, GOLD, "brass"); };
const lamp = (k: Kit, x: number, y: number, z: number) => { k.cyl(0.05, 0.06, 1.7, x, y + 0.85, z, INK, "matte", 8).cyl(0.15, 0.12, 0.26, x, y + 1.82, z, LIGHT, "glow", 10).cyl(0.03, 0.2, 0.14, x, y + 2.02, z, INK, "matte", 10); };
/** Everything that stands still, in one piece. */
function still(k: Kit) {
  const P = WRECK_PARTS, at = (i: number) => k.to(P[i].x, P[i].y, P[i].z);
  at(0); deck(k, P[0].hx, P[0].hz, 8); for (const x of [-3.3, -1.1, 1.1, 3.3]) for (const z of [-1.5, 1.5]) k.cyl(0.15, 0.17, 2, x, -0.95, z, WOOD, "matte", 10); lamp(k, -3.2, 0, -1.4); lamp(k, 1.3, 0, -1.4); k.ring(0.34, 0.09, -3.25, 0.9, -1.28, CORAL, "matte", 0);
  at(2); k.cyl(0.78, 0.7, 1.6, 0, -0.85, 0, CORAL, "matte", 20).cyl(0.8, 0.8, 0.12, 0, -0.06, 0, W, "matte", 20).ring(0.74, 0.05, 0, -0.5, 0, W);
  at(4); // the stern of a sunken cutter
  deck(k, 1.9, 1.6, 7); k.box(3.9, 0.5, 0.16, 0, -0.32, 1.62, HULL).box(3.9, 0.5, 0.16, 0, -0.32, -1.62, HULL).box(0.16, 0.5, 3.3, -1.92, -0.32, 0, HULL).box(3.3, 1.2, 2.6, 0, -1.1, 0, tone(HULL, 0.7)).box(3.95, 0.1, 0.18, 0, -0.1, 1.63, W).box(3.95, 0.1, 0.18, 0, -0.1, -1.63, W); flag(k, 1.6, 0, -1.4, SEA); barrel(k, 1.2, 0.36, 1.2, "#C58A50");
  at(9); deck(k, 1.7, 1.6, 7, ["#8C97A3", "#7C8794", "#98A2AD", "#6F7A87"]); k.box(3.2, 1.5, 3, 0, -0.85, 0, RUST); for (let i = 0; i < 6; i++) k.box(0.12, 1.4, 3.06, -1.4 + i * 0.56, -0.85, 0, tone(RUST, 0.8)); flag(k, 1.45, 0, -1.4, SEA);
  k.box(0.14, 5.6, 0.14, -1.2, 1.9, 4.9, STEEL).box(0.14, 5.6, 0.14, 1.2, 1.9, 4.9, STEEL).box(2.6, 0.18, 0.2, 0, 4.7, 4.9, GOLD).box(2.6, 0.12, 0.16, 0, 0.6, 4.9, STEEL); // rails of the hoist
  k.to(); // the crane: two legs and a boom from which the hooks swing
  for (const x of [-26, -16.6]) { k.box(0.42, 11.4, 0.42, x, 4.6, 38.4, GOLD); for (let i = 0; i < 6; i++) k.box(0.5, 0.36, 0.5, x, 0.4 + i * 1.8, 38.4, INK); k.box(0.3, 0.3, 3.4, x, 10, 37, GOLD); } k.box(10.4, 0.5, 0.42, -21.3, 10.1, 35.8, GOLD); for (let i = 0; i < 9; i++) k.box(0.1, 0.52, 0.46, -25.8 + i * 1.12, 10.1, 35.8, INK, "matte", 0, 0, 0.6); k.soft(1.7, 1.5, 1.6, -26, 8, 38.2, CORAL, 0.08).box(1.2, 0.7, 0.08, -26, 8.2, 37.38, LIGHT, "glow");
  const post = (x: number, z: number, top: number, r: number, c: string) => { k.cyl(r, r * 1.15, top + 1.6, x, top / 2 - 0.85, z, c, "matte", 14); for (let i = 0; i < 3; i++) k.cyl(r * 1.16, r * 1.16, 0.14, x, top - 1 - i * 1.4, z, tone(c, 0.7), "matte", 14); };
  post(-14.6, 36, 4.2, 0.6, RUST); at(13); deck(k, 1.2, 1.2, 5); k.box(2.5, 0.16, 2.5, 0, -0.16, 0, STEEL); flag(k, 1, 0, -1, SEA); k.to();
  for (const i of [14, 15, 16]) { post(P[i].x, P[i].z + 1.3, 4.1, 0.24, STEEL); k.to(P[i].x, P[i].y, P[i].z); k.box(1.7, 0.14, 0.14, 0, -0.16, 0.95, STEEL).box(1.7, 0.14, 0.14, 0, -0.16, -0.95, STEEL).cyl(0.16, 0.16, 0.5, 0, -0.5, 1.3, CORAL, "matte", 12); k.to(); }
  post(-2.6, 36, 4.1, 1.5, HULL); k.to(-2.6, 4.3, 36); k.box(4, 0.2, 4, 0, -0.1, 0, "#6F7A87"); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) k.box(0.76, 0.012, 0.76, -1.6 + i * 0.8, 0.002, -1.6 + j * 0.8, "#7F8A97"); k.box(4.1, 0.14, 0.1, 0, -0.06, 2.02, GOLD).box(4.1, 0.14, 0.1, 0, -0.06, -2.02, GOLD).cyl(0.3, 0.36, 0.5, 0, 0.2, 0, GOLD, "brass", 18); k.cyl(0.66, 0.66, 0.03, WRECK.plate.x + 2.6, 0.02, WRECK.plate.z - 36, INK, "matte", 24); k.to();
  post(5.6, 36, 4.1, 0.9, CORAL); k.to(5.6, 4.3, 36); deck(k, 1.5, 1.5, 6); k.box(3.1, 0.16, 3.1, 0, -0.17, 0, W); flag(k, -1.3, 0, 1.3, GOLD); // the bell in its frame
  for (const x of [0.2, 1.2]) k.box(0.1, 2.1, 0.1, x, 1.05, 1, DARK); k.box(1.2, 0.12, 0.16, 0.7, 2.1, 1, DARK).cyl(0.08, 0.34, 0.5, 0.7, 1.72, 1, GOLD, "brass", 18).ball(0.08, 0.7, 1.44, 1, INK); k.to();
  const s = WRECK.slide, len = Math.hypot(s.z1 - s.z0, s.y1 - s.y0), a = Math.atan2(s.y1 - s.y0, s.z1 - s.z0), mx = (s.x0 + s.x1) / 2, mz = (s.z0 + s.z1) / 2, my = (s.y0 + s.y1) / 2; // the slide home
  k.box(1.4, 0.08, len, mx, my - 0.05, mz, SEA, "matte", -a); for (const x of [s.x0, s.x1]) k.box(0.1, 0.4, len, x, my + 0.12, mz, W, "matte", -a); for (const t of [0.3, 0.62, 0.92]) k.cyl(0.1, 0.12, s.y1 * t + 1.6, mx, (s.y1 * t) / 2 - 0.85, s.z0 + (s.z1 - s.z0) * t, WOOD, "matte", 10);
}
export const WRECK_PROCS: Record<string, (k: Kit) => void> = {
  w_still: still,
  w_raft(k) { deck(k, 1.05, 0.95, 6); for (const z of [-0.62, 0.62]) for (const x of [-0.5, 0.55]) barrel(k, x, -0.42, z, z > 0 ? CORAL : SEA); k.box(0.1, 0.05, 1.9, -0.8, -0.01, 0, DARK).box(0.1, 0.05, 1.9, 0.8, -0.01, 0, DARK); },
  w_rotten(k) { for (let i = 0; i < 4; i++) k.box(1.5, 0.08, 0.33, 0, -0.04, -0.56 + i * 0.375, ["#8B7A5E", "#7A6A50", "#9A8A6C"][i % 3], "matte", 0, (i % 2 ? 1 : -1) * 0.025); k.box(0.12, 0.012, 1.3, 0.18, 0.004, 0.02, "#4F4434", "matte", 0, 0.5).box(0.1, 0.012, 0.8, -0.35, 0.004, -0.2, "#4F4434", "matte", 0, -0.7).box(0.14, 0.1, 1.5, -0.55, -0.12, 0, DARK).box(0.14, 0.1, 1.5, 0.55, -0.12, 0, DARK); },
  w_lift(k) { deck(k, 1.05, 1.05, 5, ["#C9B04A", "#BDA23C", "#D6BF5E", "#B09434"]); k.box(2.2, 0.14, 2.2, 0, -0.16, 0, STEEL).box(2.3, 0.1, 0.1, 0, -0.06, 1.06, INK).box(0.18, 0.5, 0.18, -1.15, 0.05, 0.3, STEEL).box(0.18, 0.5, 0.18, 1.15, 0.05, 0.3, STEEL); },
  w_hook(k) { deck(k, 0.95, 0.85, 5); k.box(2, 0.12, 0.12, 0, -0.14, 0.7, INK).box(2, 0.12, 0.12, 0, -0.14, -0.7, INK); for (const x of [-0.9, 0.9]) for (const z of [-0.8, 0.8]) k.cyl(0.025, 0.025, 3.1, x / 2, 1.42, z / 2, STEEL, "brass", 6, z > 0 ? -0.27 : 0.27, 0, x > 0 ? 0.31 : -0.31); k.cyl(0.03, 0.03, 2.9, 0, 4.3, 0, STEEL, "brass", 6).ring(0.16, 0.05, 0, 2.9, 0, CORAL, "matte", 0); },
  w_hatch(k) { for (const s of [-1, 1]) k.box(0.74, 0.07, 1.66, s * 0.375, -0.035, 0, s > 0 ? "#B9C2CB" : "#A7B1BB").box(0.5, 0.02, 0.08, s * 0.375, 0.005, 0.5, GOLD).box(0.5, 0.02, 0.08, s * 0.375, 0.005, -0.5, GOLD); },
  w_bridge(k) { deck(k, 0.8, 0.8, 4, ["#C9B04A", "#BDA23C", "#D6BF5E", "#B09434"]); k.box(1.64, 0.1, 0.1, 0, -0.1, 0.78, INK).box(1.64, 0.1, 0.1, 0, -0.1, -0.78, INK); },
  w_beam(k) { for (let i = 0; i < 10; i++) k.box(0.4, 0.22, 0.24, -1.8 + i * 0.4, 0, 0, i % 2 ? CORAL : W); for (const s of [-1, 1]) k.ball(0.18, s * 2, 0, 0, INK); },
  w_plate(k) { k.cyl(0.56, 0.58, 0.07, 0, 0.035, 0, CORAL, "matte", 28).cyl(0.36, 0.36, 0.02, 0, 0.08, 0, GOLD, "brass", 24); },
  w_coin(k) { k.cyl(0.24, 0.24, 0.06, 0, 0, 0, GOLD, "brass", 24, Math.PI / 2).cyl(0.17, 0.17, 0.075, 0, 0, 0, "#E8A21F", "brass", 20, Math.PI / 2).box(0.05, 0.2, 0.09, 0, 0, 0, "#FFE9A8", "brass"); },
};
const AT: Pose = { x: 0, y: 0, z: 0, on: true };
export class Wrecks {
  private parts: (THREE.Mesh | null)[]; private coins: THREE.Mesh[]; private beam: THREE.Mesh; private plate: THREE.Mesh; private sign: TextSprite;
  constructor(make: (name: string) => THREE.Mesh, root: THREE.Object3D) {
    make("w_still").castShadow = false; this.parts = WRECK_PARTS.map((p) => (p.kind === "still" || p.kind === "drum" ? null : make(`w_${p.kind}`)));
    this.coins = WRECK_COINS.map((c) => { const m = make("w_coin"); m.position.set(c.x, c.y, c.z); return m; }); this.beam = make("w_beam"); this.beam.position.set(WRECK_PARTS[DRUM].x, WRECK_PARTS[DRUM].y + 0.22, WRECK_PARTS[DRUM].z);
    this.plate = make("w_plate"); this.plate.position.set(WRECK.plate.x, WRECK_PARTS[DRUM].y, WRECK.plate.z);
    this.sign = new TextSprite({ size: 0.42, back: "#FFF2DC", color: "#17303C", border: SEA }); this.sign.set(T.wreck.title); this.sign.position.set(5.6, 2.3, 20.9); root.add(this.sign);
  }
  update(s: GameState, now: number, tempo: number) {
    const w = s.wreck; if (!w) return;
    this.parts.forEach((m, i) => {
      if (!m) return; const p = WRECK_PARTS[i]; poseAt(i, now, w, tempo, AT); m.position.set(AT.x, AT.y, AT.z); m.visible = AT.on || p.kind === "hatch"; m.rotation.set(0, 0, 0);
      if (p.kind === "raft") m.rotation.set(Math.sin(now * 1.3 + i) * 0.02, 0, Math.sin(now * 1.7 + i) * 0.025); else if (p.kind === "hook") m.rotation.z = (AT.x - p.x) * -0.05;
      else if (p.kind === "rotten") { const f = w.fell[i], d = f === undefined ? -1 : now - f; if (d > 0 && d < WRECK.holds) m.rotation.z = Math.sin(now * 60) * 0.03 * (d / WRECK.holds + 0.3); else if (d > WRECK.holds && AT.on) m.rotation.z = (d - WRECK.holds) * 1.2; }
      else if (p.kind === "hatch") { const u = (now * tempo + (p.phase ?? 0)) % p.period!, left = p.on! - u; m.rotation.x = AT.on ? (left < 0.7 ? Math.sin(now * 40) * 0.03 : 0) : Math.min(1.35, -left * 9, (p.period! - u) * 9); } // it rattles before it opens
    });
    this.beam.rotation.y = -beamAt(now, tempo); this.plate.position.y = WRECK_PARTS[DRUM].y - (w.bridge > now + WRECK.bridge - 0.7 ? 0.05 : 0);
    this.coins.forEach((m, i) => { m.visible = !w.coins.includes(i); if (m.visible) { m.rotation.y = now * 2.4 + i; m.position.y = WRECK_COINS[i].y + Math.sin(now * 2 + i) * 0.07; } });
  }
  dispose() { this.sign.dispose(); }
}
