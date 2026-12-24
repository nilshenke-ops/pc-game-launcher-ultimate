// Builds the visible ship from the shared level description. Everything that never moves is merged
// into a few chunks per deck (one draw call each) with the lamp light baked into the vertices.
import * as THREE from "three";
import type { ChoreId } from "../../shared/balance";
import { DECK_HEIGHT, DECK_X, FINALE_Y, HARBOUR, STAIR_Z, type Level } from "../../shared/level";
import { at, bakeLamps, merge, type Assets, type Part } from "./assets";
import { NEAR_SIZE, U, glass, type SolidMaterial } from "./materials";

export interface Lamp { x: number; y: number; z: number; color: THREE.Color; power: number; range: number; halo: number; deck: number }
export const CHORE_MODEL: Record<ChoreId, string> = { bottles: "bottle_crate", leak: "leak_pipe", crabfeed: "feed_trough", porthole: "porthole", coal: "job_coal", glasses: "job_glasses", pipes: "job_pipes", freight: "job_freight", safe: "safe" };
const LAMPS: Record<string, [number, string, number, number, number]> = { // lamp height, colour, power, range, halo size
  lamp_red: [2.55, "#FF9A62", 1.15, 8.5, 1.5], lamp_warm: [2.6, "#FFD08A", 1.3, 9, 1.7], chandelier: [2.75, "#FFDCA0", 1.6, 10, 2.6],
  lamp_deep: [2.5, "#7FE3E8", 1.5, 9.5, 1.9], coral_lamp: [1.15, "#FF8FA8", 0.75, 4.6, 0.9], glow_jelly: [1.75, "#8FE6FF", 0.7, 4.4, 1.1], harbour_lamp: [2.9, "#FFCB84", 1.5, 9, 1.6],
};
export const deckOf = (y: number) => (y > 12 ? 3 : Math.max(0, Math.min(2, Math.floor((y + 0.6) / DECK_HEIGHT))));

export class Ship {
  root = new THREE.Group();
  lamps: Lamp[] = [];
  private groups: { deck: number; gallery: boolean; group: THREE.Group }[] = [];
  private geos: THREE.BufferGeometry[] = [];
  private glass = glass();
  private near: THREE.DataTexture;
  private halo: THREE.InstancedMesh | null = null;
  private haloMat: THREE.MeshBasicMaterial;

  /** Some models were not there yet: build again once they are. */
  incomplete = false;

  /** "run" = the ship, the others are single places on one floor */
  constructor(private assets: Assets, public level: Level, private kind: "run" | "lobby" | "harbour", private mat: SolidMaterial, haloTex: THREE.Texture) {
    this.near = nearMap(level);
    U.uNear.value = this.near;
    this.collectLamps();
    if (kind === "lobby") this.buildLobby(); else if (kind === "harbour") this.buildHarbour(); else { for (let d = 0; d < 3; d++) this.buildDeck(d); this.buildHall(); }
    this.haloMat = new THREE.MeshBasicMaterial({ map: haloTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false });
    this.buildHalos();
  }

  private collectLamps() {
    const add = (x: number, y: number, z: number, color: string, power: number, range: number, halo: number, deck: number) =>
      this.lamps.push({ x, y, z, color: new THREE.Color(color), power, range, halo, deck });
    for (const d of this.level.decor) {
      const l = LAMPS[d.model];
      if (l) add(d.x, d.y + l[0], d.z, l[1], l[2], l[3], l[4], deckOf(d.y));
    }
    for (const t of this.level.tables) add(t.x, t.y + 3.1, t.z + 0.6, "#FFC982", 1.1, 4.6, 0, t.deck); // every table is an island of light
    if (this.kind === "harbour") { const h = HARBOUR; for (const p of [h.office, h.till, h.wardrobe, h.press, { x: -4.4, z: -6.4 }, { x: 11.6, z: h.board.z }]) add(p.x, 2.9, p.z + 0.6, "#FFC982", 1.0, 4.8, 0, 0); add(0, 9, 0, "#F2A07A", 0.55, 26, 0, 0); return; }
    if (this.kind !== "run") return;
    const wall = ["#FFC982", "#FF9A62", "#FFD9A8", "#7FE3E8"][this.level.section];
    for (let deck = 0; deck < 3; deck++) {
      const y = deck * DECK_HEIGHT;
      for (const x of [-15, 0, 15]) for (const z of [-9.6, 9.6]) add(x, y + 2.55, z, deck ? wall : "#FF9A62", 0.9, 6.5, 1.1, deck);
      for (const x of [-6, 6]) for (const z of [-2.6, 2.6]) add(x, y + 2.5, z, this.level.section === 3 ? "#9FE8E8" : "#FFD9A0", 0.4, 3.4, 0.5, deck);
    }
    add(0, FINALE_Y + 6, 0, "#FFD9A0", 1.4, 16, 0, 3);
  }

  private chunk(deck: number, gallery: boolean, parts: { name: string; m: THREE.Matrix4 }[]) {
    const solids: Part[] = [], clear: Part[] = [];
    for (const { name, m } of parts) {
      if (!this.assets.has(name)) { this.incomplete = true; continue; } // comes with the rooms of the later sections
      const g = this.assets.geometry(name, "without");
      if (g.index) solids.push({ geo: g, matrix: m });
      const c = this.assets.geometry(name, "only");
      if (c.index) clear.push({ geo: c, matrix: m });
    }
    const group = new THREE.Group();
    if (solids.length) {
      const geo = merge(solids);
      bakeLamps(geo, this.lamps.filter((l) => l.deck === deck));
      const mesh = new THREE.Mesh(geo, this.mat);
      mesh.receiveShadow = true;
      this.geos.push(geo); group.add(mesh);
    }
    if (clear.length) {
      const geo = merge(clear);
      const mesh = new THREE.Mesh(geo, this.glass);
      mesh.renderOrder = 3;
      this.geos.push(geo); group.add(mesh);
    }
    this.groups.push({ deck, gallery, group });
    this.root.add(group);
  }

  private buildDeck(deck: number) {
    const L = this.level, y = deck * DECK_HEIGHT;
    for (const m of L.modules.filter((x) => x.deck === deck)) {
      const parts = [{ name: m.floor, m: at(m.x, y, 0) }, { name: "ceiling", m: at(m.x, y, 0) }, { name: "ceiling_beams", m: at(m.x, y, 0) }];
      for (const d of L.decor) if (d.y === y && Math.abs(d.x - m.x) <= 6) parts.push({ name: d.model, m: at(d.x, y, d.z, d.rot) });
      for (const t of L.tables) if (t.deck === deck && Math.abs(t.x - m.x) < 6) parts.push({ name: `table_${t.game}`, m: at(t.x, y, t.z) });
      if (m.x > -12) {
        for (let k = 0; k < 5; k++) parts.push({ name: "partition", m: at(m.x - 6, y, -7.5 + k) });
        for (let k = 0; k < 4; k++) parts.push({ name: "partition", m: at(m.x - 6, y, 3.6 + k * 1.0) });
        parts.push({ name: "doorframe", m: at(m.x - 6, y, 0) });
      }
      this.chunk(deck, false, parts);
    }
    // galleries: hull with portholes, deck planks, stairs, railings
    const inside = (x: number, z: number) => L.platforms.some((p) => Math.abs(p.y - y) < 0.01 && x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1);
    for (const side of [-1, 1]) for (let third = 0; third < 3; third++) {
      const parts: { name: string; m: THREE.Matrix4 }[] = [];
      const x0 = -DECK_X + third * 12;
      for (let i = 0; i < 12; i++) for (let k = 0; k < 3; k++) {
        const x = x0 + i + 0.5, z = side * (8.5 + k);
        if (inside(x, z)) parts.push({ name: "deck_tile", m: at(x, y, z, 0, 1.04, 1, 1.04) });
        if (deck === 2) parts.push({ name: "deck_tile", m: at(x, y + DECK_HEIGHT + 0.1, z, 0, 1.04, 1, 1.04) });
      }
      for (let i = 0; i < 3; i++) parts.push({ name: "hull_panel", m: at(x0 + 2 + i * 4, y, side * (STAIR_Z + 0.05), side < 0 ? 0 : Math.PI) });
      if (third !== 1) for (let i = 0; i < 3; i++) // bow and stern
        parts.push({ name: "hull_panel", m: at(third ? DECK_X + 0.05 : -DECK_X - 0.05, y, side * (1.835 + i * 3.67), third ? -Math.PI / 2 : Math.PI / 2, 3.67 / 4) });
      for (const r of L.ramps) if (r.y0 === y && r.z0 * side > 0 - 0.01 && Math.sign(r.z0 + r.z1) === side && r.x0 >= x0 && r.x0 < x0 + 12) parts.push({ name: "stair", m: at(r.x0, y, (r.z0 + r.z1) / 2) });
      for (const w of L.walls) if (Math.abs(w.y0 - y) < 0.01 && Math.abs(w.y1 - y - 1) < 0.01 && Math.sign(w.z0 + w.z1) === side && w.x0 >= x0 - 0.3 && w.x0 < x0 + 11.7) {
        if (w.x1 - w.x0 > 1) for (let x = w.x0 + 1; x < w.x1; x += 2) parts.push({ name: "railing", m: at(x, y, (w.z0 + w.z1) / 2) });
        else parts.push({ name: "railing", m: at((w.x0 + w.x1) / 2, y, (w.z0 + w.z1) / 2, Math.PI / 2, 1.45) });
      }
      for (const lx of [-15, 0, 15]) if (lx >= x0 && lx < x0 + 12 && !(L.doors && side > 0 && !lx)) parts.push({ name: deck ? "lamp_warm" : "lamp_red", m: at(lx, y, side * 9.6, 0, 0.8, 1, 0.8) });
      const s = L.secret; // the walls of the hidden room; its loose panel moves and is drawn elsewhere
      if (s && s.deck === deck && side > 0 && third === (s.side > 0 ? 2 : 0)) {
        for (const [x, w] of [[13.95, 1.7], [17.2, 1.6]]) for (const o of [-0.25, 0.25]) parts.push({ name: "partition", m: at((x + o * w) * s.side, y, 8.12, Math.PI / 2, 1, 1, w / 2) });
        for (let i = 0; i < 3; i++) parts.push({ name: "partition", m: at(13.1 * s.side, y, 8.55 + i * 0.98) });
      }
      this.chunk(deck, true, parts);
    }
  }

  private buildHall() {
    const y = FINALE_Y, parts = [{ name: "floor_captain_hall", m: at(0, y, 0) }, { name: "dome", m: at(0, y, 0) }];
    for (let s = 0; s < 4; s++) for (let i = 0; i < 5; i++) {
      const m = new THREE.Matrix4().makeRotationY((s * Math.PI) / 2).multiply(at(-7.2 + i * 3.6, 0, -9.05, 0, 0.9));
      m.elements[13] += y;
      parts.push({ name: "hull_panel", m });
    }
    for (const d of this.level.decor) if (d.y === y) parts.push({ name: d.model, m: at(d.x, y, d.z, d.rot) });
    this.chunk(3, false, parts);
  }

  private buildLobby() {
    const parts = [{ name: "floor_locker_room", m: at(0, 0, 0) }, { name: "ceiling", m: at(0, 0, 0, 0, 1, 1, 0.64) }, { name: "ceiling_beams", m: at(0, 0, 0, 0, 1, 1, 0.63) }];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) parts.push({ name: "hull_panel", m: at(-4 + i * 4, 0, side * 5.05, side < 0 ? 0 : Math.PI) });
      for (let i = 0; i < 3; i++) parts.push({ name: "hull_panel", m: at(side * 6.05, 0, -3.35 + i * 3.35, side < 0 ? Math.PI / 2 : -Math.PI / 2, 3.35 / 4) });
    }
    for (const d of this.level.decor) parts.push({ name: d.model, m: at(d.x, 0, d.z, d.rot) });
    this.chunk(0, false, parts);
  }

  private buildHarbour() {
    const { x: hx, z: hz } = HARBOUR.half, b = HARBOUR.boat, parts = [{ name: "floor_harbour", m: at(0, 0, 0) }];
    for (const d of this.level.decor) parts.push({ name: d.model, m: at(d.x, 0, d.z, d.rot) });
    // the floating edge, open where the boat lies
    for (let i = 0; i < 7; i++) { const x = -hx + 2 + i * 4; parts.push({ name: "pontoon", m: at(x, 0, -hz - 0.1, Math.PI) }); if (x + 2 <= b.x0 + 0.1 || x - 2 >= b.x1 - 0.1) parts.push({ name: "pontoon", m: at(x, 0, hz + 0.1) }); }
    for (let i = 0; i < 4; i++) { const z = -hz + 2.25 + i * 4.5; parts.push({ name: "pontoon", m: at(-hx - 0.1, 0, z, -Math.PI / 2, 1.12) }, { name: "pontoon", m: at(hx + 0.1, 0, z, Math.PI / 2, 1.12) }); }
    this.chunk(0, false, parts);
  }

  private buildHalos() {
    const list = this.lamps.filter((l) => l.halo > 0);
    if (!list.length) return;
    this.halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), this.haloMat, list.length);
    this.halo.frustumCulled = false; this.halo.renderOrder = 5;
    list.forEach((l, i) => this.halo!.setColorAt(i, l.color));
    this.root.add(this.halo);
  }
  private hm = new THREE.Matrix4(); private hs = new THREE.Vector3(); private hp = new THREE.Vector3();
  /** Shows only what can be seen from this height and turns the lamp halos to the camera. */
  update(cam: THREE.Camera, level: number) {
    const deck = this.kind !== "run" ? 0 : deckOf(cam.position.y - 1.2);
    const stairs = Math.abs(cam.position.z) > 5.4; // the other decks can only be seen from the stairwells
    for (const g of this.groups) g.group.visible = deck === 3 ? g.deck === 3 : g.deck === deck || (stairs && g.gallery && Math.abs(g.deck - deck) === 1);
    if (!this.halo) return;
    let i = 0;
    for (const l of this.lamps) {
      if (l.halo <= 0) continue;
      const s = Math.abs(l.deck - deck) <= 0 ? l.halo * (0.25 + 0.75 * U.uLamp.value) * level : 0;
      this.hm.compose(this.hp.set(l.x, l.y, l.z), cam.quaternion, this.hs.setScalar(s));
      this.halo.setMatrixAt(i++, this.hm);
    }
    this.halo.instanceMatrix.needsUpdate = true;
    this.haloMat.opacity = 0.55 * Math.min(1, U.uLamp.value + 0.05);
  }
  /** The lamp that lights the people around this point. */
  nearestLamp(x: number, y: number, z: number): Lamp | null {
    const deck = this.kind !== "run" ? 0 : deckOf(y);
    let best: Lamp | null = null, d = 1e9;
    for (const l of this.lamps) if (l.deck === deck && l.halo > 1) { const q = (l.x - x) ** 2 + (l.z - z) ** 2; if (q < d) { d = q; best = l; } }
    return best;
  }
  dispose() {
    for (const g of this.geos) g.dispose();
    this.glass.dispose(); this.near.dispose(); this.haloMat.dispose();
    this.halo?.geometry.dispose(); this.halo?.dispose();
    this.root.removeFromParent();
  }
}

/** 1 = touching furniture or a wall, 0 = more than 1.2 m away; one channel per deck. */
function nearMap(level: Level): THREE.DataTexture {
  const W = 228, H = 144, data = new Uint8Array(W * H * 4);
  const boxes: Level["walls"][] = [[], [], [], []];
  for (const w of level.walls) { if (w.y1 - w.y0 > 1.05) boxes[deckOf(w.y0)].push(w); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = ((i + 0.5) / W - 0.5) * NEAR_SIZE.x, z = ((j + 0.5) / H - 0.5) * NEAR_SIZE.z;
    for (let c = 0; c < 4; c++) {
      let best = 1.44;
      for (const b of boxes[c]) {
        const dx = x < b.x0 ? b.x0 - x : x > b.x1 ? x - b.x1 : 0, dz = z < b.z0 ? b.z0 - z : z > b.z1 ? z - b.z1 : 0;
        const d = dx * dx + dz * dz;
        if (d < best) best = d;
      }
      data[(j * W + i) * 4 + c] = Math.round((1 - Math.sqrt(best) / 1.2) * 255);
    }
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
