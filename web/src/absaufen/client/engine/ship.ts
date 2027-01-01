// Builds the visible ship from the shared level description: the four halls (see hall.ts), the captain's hall, the harbour and
// the locker room. Only the place you are in is drawn; what never moves is merged with the lamp light baked into the vertices.
import { SPORT_STILLS } from "./sport";
import { WOOD_STILLS } from "./explore";
import { LAND_STILLS, type Scene } from "./lands";
import { EDGE_PARTS } from "./city";
import { CAROUSEL } from "../../shared/rides";
import * as THREE from "three";
import type { ChoreId } from "../../shared/balance";
import type { GameState } from "../../shared/protocol";
import { ROOMS, CITY, CITY_DECOR, CITY_HOUSES, FLATS, LANDMARKS, cityHouse } from "../../shared/city";
import { hasProc, FAR, proc } from "./kit";
import { LIFE_ZONES, LIVED, lifeZone } from "./zones";
import { STILLS } from "./fair";
import { FINALE_Y, GALLERY, GROTTO, HALL_X, HALL_Z, HALLS, HARBOUR, HOUSES, hallOf, hallY, type Level } from "../../shared/level";
import { at, bakeLamps, merge, type Assets, type Part } from "./assets";
import { Hall, type Lamp } from "./hall";
import { NEAR_SIZE, U, glass, type SolidMaterial } from "./materials";

export const CHORE_MODEL: Record<ChoreId, string> = { bottles: "bottle_crate", leak: "leak_pipe", crabfeed: "feed_trough", porthole: "porthole", coal: "job_coal", glasses: "job_glasses", pipes: "job_pipes", freight: "job_freight", safe: "safe" };
const LAMPS: Record<string, [number, string, number, number, number]> = { // lamp height, colour, power, range, halo size
  lamp_red: [2.55, "#FF9A62", 1.15, 8.5, 1.5], lamp_warm: [2.6, "#FFD08A", 1.3, 9, 1.7], chandelier: [2.75, "#FFDCA0", 1.6, 10, 2.6],
  lamp_deep: [2.5, "#7FE3E8", 1.5, 9.5, 1.9], coral_lamp: [1.15, "#FF8FA8", 0.75, 4.6, 0.9], glow_jelly: [1.75, "#8FE6FF", 0.7, 4.4, 1.1], harbour_lamp: [2.9, "#FFCB84", 1.5, 9, 1.6],
};
/** Which hall a height belongs to; 4 = the captain's hall. */
export const deckOf = (y: number) => (y > FINALE_Y - 2 ? HALLS : hallOf(y));
export const floorOf = (deck: number) => (deck >= HALLS ? FINALE_Y : hallY(deck));

/** Name of a block that always stands in the same place. */
const keyOf = (parts: readonly { name: string; x: number; z: number }[]) => `${parts.length}:${parts[0]?.name}:${parts[0]?.x}:${parts[0]?.z}`;
export class Ship {
  root = new THREE.Group();
  lamps: Lamp[] = [];
  private groups: { group: THREE.Group }[] = [];
  private geos: THREE.BufferGeometry[] = [];
  private glass = glass();
  private halo: THREE.InstancedMesh | null = null;
  private haloMat: THREE.MeshBasicMaterial;

  /** Some models were not there yet: build again once they are. */
  incomplete = false;

  private halls = new Map<number, Hall>();
  private shown = -1;
  private nears = new Map<number, THREE.DataTexture>();

  /** "run" = the ship, the others are single places on one floor */
  constructor(private assets: Assets, public level: Level, private kind: "run" | "lobby" | "harbour", private mat: SolidMaterial, haloTex: THREE.Texture, private rich: boolean, start = 0) {
    this.collectLamps();
    this.haloMat = new THREE.MeshBasicMaterial({ map: haloTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false });
    if (kind === "lobby") this.buildLobby(); else if (kind === "harbour") this.buildHarbour(); else { this.buildCaptain(); this.show(Math.min(start, HALLS)); }
    if (kind !== "run") { this.near(0); this.buildHalos(this.lamps); }
  }
  private near(deck: number) { let t = this.nears.get(deck); if (!t) { t = nearMap(this.level, this.kind === "run" ? floorOf(deck) : 0); this.nears.set(deck, t); } U.uNear.value = t; U.uFloor.value = this.kind === "run" ? floorOf(deck) : 0; U.uGallery.value = this.kind === "run" && deck < HALLS ? GALLERY : 99; }
  /** Puts a hall together; done while the lift is moving, so that nobody has to wait for it. */
  prepare(deck: number): Hall | null {
    if (this.kind !== "run" || deck < 0 || deck >= HALLS) return null;
    let h = this.halls.get(deck);
    if (!h) {
      if (this.halls.size > 1) for (const [k, old] of this.halls) if (k !== this.shown) { old.dispose(); this.halls.delete(k); break; }
      h = new Hall(this.assets, this.level, deck, this.mat, this.glass, this.rich); h.root.visible = false; this.halls.set(deck, h); this.root.add(h.root); this.incomplete ||= h.incomplete;
    }
    return h;
  }
  get hall() { return this.halls.get(this.shown) ?? null; }
  private show(deck: number) {
    if (deck === this.shown) return;
    const h = this.prepare(deck); this.shown = deck;
    for (const [k, x] of this.halls) x.root.visible = k === deck;
    for (const g of this.groups) g.group.visible = deck === HALLS;
    this.near(deck); this.buildHalos(h ? h.lamps : this.lamps);
  }

  private collectLamps() {
    const add = (x: number, y: number, z: number, color: string, power: number, range: number, halo: number, deck: number) =>
      this.lamps.push({ x, y, z, color: new THREE.Color(color), power, range, halo, deck });
    for (const d of this.level.decor) {
      const l = LAMPS[d.model];
      if (l && (this.kind !== "run" || d.y >= FINALE_Y)) add(d.x, d.y + l[0], d.z, l[1], l[2], l[3], l[4], 0);
    }
    if (this.kind === "harbour") {
      for (const h of [...HOUSES, ...CITY_HOUSES]) add((h.x0 + h.x1) / 2, h.h - 0.9, (h.z0 + h.z1) / 2 + 0.4, "#FFC982", 1.25, 6, 1.1, 0);
      { const h = cityHouse("hotel"); for (const s of [-5.6, 3]) add(s, h.h - 0.8, h.z0 + 6.2, "#FFC982", 1.25, 6.5, 0.8, 0); for (const r of ROOMS) add(r.door, h.h - 0.9, h.z0 + 2.3, "#FFD08E", 1.1, 4.2, 0.6, 0); } for (const x of [-33, 0, 33]) { add(x, 12, -26, "#F2A07A", 0.55, 40, 0, 0); add(x, 12, -66, "#FFB07A", 0.7, 38, 0, 0); } add(CAROUSEL.x, 3.4, CAROUSEL.z, "#FFD08A", 1.3, 9, 0, 0); add(0, 5.5, -51, "#FFC27A", 1, 9, 0, 0);
      const l = HARBOUR.lighthouse; add(l.x, 10.4, l.z, "#FFE2A8", 1.4, 9, 5, 0);
      for (const [x, z] of [[-3.5, 1], [3.5, 1], [-12.5, 9], [12.5, 9], [-9.3, -7.4], [9.8, -7.4]]) add(x, 2.8, z, "#FFB878", 0.7, 5, 0, 0);
      add(0, 11, 0, "#F2A07A", 0.6, 36, 0, 0); return;
    }
    if (this.kind === "run") { add(0, FINALE_Y + 5.5, 1, "#FFD9A0", 1.3, 17, 0, 0); add(0, FINALE_Y + 3, -5.5, "#FFC98A", 1, 9, 0, 0); add(6, FINALE_Y + 1.5, 2, "#7FF6E4", 0.8, 7, 0, 0); }
  }

  /** The town looks the same every evening: put together once, kept for the next visit. */
  private static town = new Map<string, THREE.BufferGeometry>();
  /** Builds the shapes of the town one by one while somebody is still in the lobby or in a round, so that the first visit does not have to wait. */
  static warm(idle: () => boolean) {
    const names = ["c_streets", "c_garlands", ...LIVED.map((i) => `c_life${i}`), ...LANDMARKS.map((l) => `l_${l.id}`), "c_park", "c_grove", "c_clock", ...EDGE_PARTS.map((_, i) => `c_edge${i}`), ...FLATS.map((_, i) => `c_flats${i}`), ...CITY_HOUSES.flatMap((h) => [`c_${h.id}`, `ci_${h.id}`])]; let i = 0;
    const next = () => { if (i >= names.length || !idle()) return; proc(names[i++], 0); window.setTimeout(next, 250); };
    window.setTimeout(next, 3000);
  }
  private kept(name: string, far = false) {
    const key = far ? `${name} far` : name; let geo = Ship.town.get(key);
    if (!geo) { geo = merge([{ geo: proc(name, far ? FAR : 0), matrix: at(0, 0, 0) }]); bakeLamps(geo, this.lamps); geo.computeBoundingSphere(); Ship.town.set(key, geo); }
    const group = new THREE.Group(), mesh = new THREE.Mesh(geo, this.mat); mesh.receiveShadow = true; group.add(mesh); this.groups.push({ group }); this.root.add(group); return group;
  }
  /** With `keep` the finished block stays in memory: the crew comes back to the harbour after every round. */
  private chunk(parts: { name: string; m: THREE.Matrix4 }[], keep = "") {
    if (keep && Ship.town.has(`${keep} solid`)) { const group = new THREE.Group(), a = Ship.town.get(`${keep} solid`)!, b = Ship.town.get(`${keep} clear`); const mesh = new THREE.Mesh(a, this.mat); mesh.receiveShadow = true; group.add(mesh); if (b) { const q = new THREE.Mesh(b, this.glass); q.renderOrder = 3; group.add(q); } this.groups.push({ group }); this.root.add(group); return group; }
    let whole = true;
    const solids: Part[] = [], clear: Part[] = [];
    for (const { name, m } of parts) {
      if (!hasProc(name) && !this.assets.has(name)) { this.incomplete = true; whole = false; continue; } // comes with the rooms of the later sections
      const g = hasProc(name) ? proc(name, 0) : this.assets.geometry(name, "without");
      if (g.index) solids.push({ geo: g, matrix: m });
      if (hasProc(name)) continue; const c = this.assets.geometry(name, "only");
      if (c.index) clear.push({ geo: c, matrix: m });
    }
    const group = new THREE.Group();
    if (solids.length) {
      const geo = merge(solids);
      bakeLamps(geo, this.lamps);
      const mesh = new THREE.Mesh(geo, this.mat);
      mesh.receiveShadow = true;
      if (keep && whole) Ship.town.set(`${keep} solid`, geo); else this.geos.push(geo); group.add(mesh);
    }
    if (clear.length) {
      const geo = merge(clear);
      const mesh = new THREE.Mesh(geo, this.glass);
      mesh.renderOrder = 3;
      if (keep && whole && solids.length) Ship.town.set(`${keep} clear`, geo); else this.geos.push(geo); group.add(mesh);
    }
    this.groups.push({ group });
    this.root.add(group); return group;
  }

  /** Muräne's grotto, high above the last hall: her desk, the safe, the scales and two crabs who help. */
  private buildCaptain() {
    const y = FINALE_Y, d = GROTTO.desk, parts = [{ name: "g_cave", m: at(0, y, 0) }, { name: "office", m: at(d.x, y, d.z, 0, 0.9) }, { name: "crab", m: at(-5.1, y, -2.6, 0.7, 1.7) }, { name: "crab", m: at(5.1, y, -2.6, -0.7, 1.7) }, { name: "giant_shell", m: at(3.6, y, -7.4, Math.PI, 0.9) }];
    for (const d of this.level.decor) if (d.y === y) parts.push({ name: d.model, m: at(d.x, y, d.z, d.rot) });
    this.chunk(parts);
  }

  private buildLobby() {
    const parts = [{ name: "floor_locker_room", m: at(0, 0, 0) }, { name: "ceiling", m: at(0, 0, 0, 0, 1, 1, 0.64) }, { name: "ceiling_beams", m: at(0, 0, 0, 0, 1, 1, 0.63) }];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) parts.push({ name: "hull_panel", m: at(-4 + i * 4, 0, side * 5.05, side < 0 ? 0 : Math.PI) });
      for (let i = 0; i < 3; i++) parts.push({ name: "hull_panel", m: at(side * 6.05, 0, -3.35 + i * 3.35, side < 0 ? Math.PI / 2 : -Math.PI / 2, 3.35 / 4) });
    }
    for (const d of this.level.decor) parts.push({ name: d.model, m: at(d.x, 0, d.z, d.rot) });
    this.chunk(parts);
  }

  /** Warm circles under the lamps. */
  private pools() {
    const at = [...this.level.decor.filter((d) => d.model === "harbour_lamp").map((d) => [d.x, d.z, 6.4]), ...[...HOUSES, ...CITY_HOUSES].map((h) => [(h.x0 + h.x1) / 2, h.z1 + 1.1, h.door + 2.4])];
    const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mesh = this.pool = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: this.haloMat.map, color: "#FF9A48", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.5 }), at.length), m = new THREE.Matrix4();
    at.forEach(([x, z, r], i) => mesh.setMatrixAt(i, m.makeScale(r, 1, r).setPosition(x, 0.055, z))); mesh.renderOrder = 3; mesh.frustumCulled = false; this.geos.push(geo); this.root.add(mesh);
  }
  private pool: THREE.InstancedMesh | null = null;
  /** furniture of the streets */ private small: { group: THREE.Object3D; x0: number; x1: number; z0: number; z1: number }[] = [];
  /** the houses in town, each once with every flower and once for the distance */ private fronts: { group: THREE.Object3D; far: THREE.Object3D; x0: number; x1: number; z0: number; z1: number }[] = [];
  /** the insides of the houses in town */ private rooms: { group: THREE.Object3D; x: number; z: number; wide: number; /** only drawn from so close */ close?: number }[] = [];
  private buildHarbour() {
    const hx = CITY.x, hz = HARBOUR.half.z, b = HARBOUR.boat;
    const parts = ["q_ground", "q_roofway", "q_fishstall", "q_canstall", "q_boats", "q_dressing", "q_residents", "q_fishing"].map((name) => ({ name, m: at(0, 0, 0) }));
    const far = CITY_DECOR.length, own = this.level.decor.length - far;
    for (const d of this.level.decor.slice(0, own)) parts.push({ name: d.model, m: at(d.x, d.y, d.z, d.rot) });
    // the floating edge along the water, open where the boat lies
    const left = b.x0 + hx, right = hx - b.x1;
    for (let i = 0; i < 11; i++) if (i !== 9) /* the way out to the wrecks */ parts.push({ name: "pontoon", m: at(-hx + (i + 0.5) * (left / 11), 0, hz + 0.1, 0, left / 11 / 4) });
    for (let i = 0; i < 7; i++) parts.push({ name: "pontoon", m: at(b.x1 + (i + 0.5) * (right / 7), 0, hz + 0.1, 0, right / 7 / 4) });
    parts.push({ name: "fair_staff", m: at(0, 0, 0) }); this.chunk(parts); this.addPark(); this.addRooms(); this.addSport(); this.addWood(); this.addLands();
    // the town around it in parts of its own, so that what is behind you is not drawn
    for (const h of HOUSES) this.fronts.push({ group: this.kept(`q_${h.id}`), far: this.kept(`q_${h.id}`, true), x0: h.x0, x1: h.x1, z0: h.z0, z1: h.z1 });
    this.kept("c_streets").children[0].renderOrder = 1.5; this.kept("c_garlands"); this.pools();
    LIVED.forEach((i) => { const [x0, x1, z0, z1] = LIFE_ZONES[i]; this.fronts.push({ group: this.kept(`c_life${i}`), far: this.kept(`c_life${i}`, true), x0, x1, z0, z1 }); }); EDGE_PARTS.forEach(({ x0, x1, z0, z1 }, i) => this.fronts.push({ group: this.kept(`c_edge${i}`), far: this.kept(`c_edge${i}`, true), x0, x1, z0, z1 }));
    for (const l of LANDMARKS) this.fronts.push({ group: this.kept(`l_${l.id}`), far: this.kept(`l_${l.id}`, true), x0: l.x - l.w / 2, x1: l.x + l.w / 2, z0: l.z - l.d / 2, z1: l.z + l.d / 2 });
    this.fronts.push({ group: this.kept("c_park"), far: this.kept("c_park", true), x0: -44, x1: 42, z0: -2, z1: 13 }, { group: this.kept("c_grove"), far: this.kept("c_grove", true), x0: -35, x1: 35, z0: -76, z1: -55 }, ...FLATS.map(([x0, x1, z0, z1], i) => ({ group: this.kept(`c_flats${i}`), far: this.kept(`c_flats${i}`, true), x0, x1, z0, z1 })), { group: this.kept("c_clock"), far: this.kept("c_clock", true), x0: -1.3, x1: 1.3, z0: -47, z1: -44 });
    for (const h of CITY_HOUSES) { this.fronts.push({ group: this.kept(`c_${h.id}`), far: this.kept(`c_${h.id}`, true), x0: h.x0, x1: h.x1, z0: h.z0, z1: h.z1 }); this.rooms.push({ group: this.kept(`ci_${h.id}`), x: (h.x0 + h.x1) / 2, z: h.z1, wide: (h.x1 - h.x0) / 2 }); }
    // benches, tables and lamps street by street, so that what lies behind you or far away is not drawn; a lamp is seen from everywhere
    const things = this.level.decor.slice(own);
    LIFE_ZONES.forEach(([x0, x1, z0, z1], i) => { for (const lamps of [true, false]) { const here = things.filter((d) => lifeZone(d.x, d.z) === i && (d.model === "harbour_lamp") === lamps); if (!here.length) continue; const g = this.chunk(here.map((d) => ({ name: d.model, m: at(d.x, d.y, d.z, d.rot) }))); if (!lamps) this.small.push({ group: g, x0, x1, z0, z1 }); } });
  }

  /** Puts up what stands still; trees twice, with all their leaves and as simple shapes. */
  /** Many of the same kind, trees above all: one model in memory, drawn in many places. Copied into one big block each, the harbour took seconds to put up. */
  private forest(parts: { name: string; m: THREE.Matrix4 }[], _keep = "") { void _keep;
    const group = new THREE.Group(), kinds = new Map<string, THREE.Matrix4[]>(); for (const { name, m } of parts) { const l = kinds.get(name); if (l) l.push(m); else kinds.set(name, [m]); }
    for (const [name, at] of kinds) {
      if (!this.assets.has(name)) { this.incomplete = true; continue; } const from = this.assets.geometry(name, "without"), geo = new THREE.BufferGeometry(); geo.setIndex(from.index); for (const [k, a] of Object.entries(from.attributes)) geo.setAttribute(k, a);
      const light = new Uint8Array(at.length * 4), v = new THREE.Vector3(); at.forEach((m, i) => { v.setFromMatrixPosition(m); const c = [0, 0, 0]; for (const l of this.lamps) { const d = Math.hypot(l.x - v.x, l.y - v.y - 2.6, l.z - v.z), f = d > l.range ? 0 : l.power * 0.5 * (1 - d / l.range) ** 2; c[0] += l.color.r * f; c[1] += l.color.g * f; c[2] += l.color.b * f; } for (let k = 0; k < 3; k++) light[i * 4 + k] = Math.min(255, c[k] * 128); light[i * 4 + 3] = 255; });
      geo.setAttribute("aLamp", new THREE.InstancedBufferAttribute(light, 4, true)); const mesh = new THREE.InstancedMesh(geo, this.mat, at.length); at.forEach((m, i) => mesh.setMatrixAt(i, m)); mesh.receiveShadow = true; mesh.computeBoundingSphere(); this.geos.push(geo); this.woods.push(mesh); group.add(mesh);
    }
    this.groups.push({ group }); this.root.add(group); return group;
  }
  private woods: THREE.InstancedMesh[] = [];
  private stand(list: readonly Scene[]) {
    for (const { far, near, parts, outside } of list) { const make = (tail: string) => (near ? this.forest : this.chunk).call(this, parts.map((p) => ({ name: p.name + tail, m: at(p.x, p.y ?? 0, p.z, p.rot ?? 0, p.size ?? 1) })), keyOf(parts)), g = make(""), b = new THREE.Box3().setFromObject(g); this.grand.push({ group: g, far, outside, ...(near ? { near, simple: make("_f") } : {}), x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }); }
  }
  private hasLands = false;
  /** The castle, the beach, the farm and the lake. */
  addLands() { if (this.kind !== "harbour" || this.hasLands || !this.assets.has("l_castle") || !this.assets.has("w_oak0_f")) return; this.hasLands = true; this.stand(LAND_STILLS); }
  private hasWood = false;
  /** The wood and the mountain, from a file of their own. */
  addWood() {
    if (this.kind !== "harbour" || this.hasWood || !this.assets.has("w_gate")) return; this.hasWood = true;
    this.stand(WOOD_STILLS);
  }
  private hasSport = false;
  /** The sports ground, from a file of its own. */
  addSport() {
    if (this.kind !== "harbour" || this.hasSport || !this.assets.has("s_gate") || !this.assets.has("p_balloons")) return; this.hasSport = true;
    SPORT_STILLS.forEach(({ far, parts }) => { const g = this.chunk(parts.map((p) => ({ name: p.name, m: at(p.x, 0, p.z, p.rot ?? 0, p.size ?? 1) })), keyOf(parts)), b = new THREE.Box3().setFromObject(g); this.grand.push({ group: g, far, x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }); });
  }
  private hasRooms = false;
  /** The rooms of all the houses, from a file of their own. */
  addRooms() {
    if (this.kind !== "harbour" || this.hasRooms || !this.assets.has("i_shop")) return; this.hasRooms = true;
    for (const h of [...HOUSES, ...CITY_HOUSES]) this.rooms.push({ group: this.chunk([{ name: `i_${h.id}`, m: at(0, 0, 0) }], `i_${h.id}`), x: (h.x0 + h.x1) / 2, z: h.z1, wide: (h.x1 - h.x0) / 2, close: this.rich ? 9 : 6 });
  }
  private hasPark = false; private grand: { group: THREE.Object3D; far: number; /** the country around the map: only from high up or far out */ outside?: boolean; /** the simple shapes, and from where on they are shown */ near?: number; simple?: THREE.Object3D; x0: number; x1: number; z0: number; z1: number }[] = [];
  /** What stands still of the fair and the park, as soon as its models are there. */
  addPark() {
    if (this.kind !== "harbour" || this.hasPark || !this.assets.has("p_gate")) return; this.hasPark = true;
    STILLS.forEach(({ far, parts }) => { const g = this.chunk(parts.map((p) => ({ name: p.name, m: at(p.x, 0, p.z, p.rot ?? 0, p.size ?? 1) })), keyOf(parts)); if (!far) return; const b = new THREE.Box3().setFromObject(g); this.grand.push({ group: g, far, x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }); });
  }

  private buildHalos(lamps: Lamp[]) {
    this.halo?.geometry.dispose(); this.halo?.dispose(); this.halo?.removeFromParent(); this.halo = null;
    const list = this.lit = lamps.filter((l) => l.halo > 0);
    if (!list.length) return;
    this.halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), this.haloMat, list.length);
    this.halo.frustumCulled = false; this.halo.renderOrder = 5;
    list.forEach((l, i) => this.halo!.setColorAt(i, l.color));
    this.root.add(this.halo);
  }
  private lit: Lamp[] = [];
  private hm = new THREE.Matrix4(); private hs = new THREE.Vector3(); private hp = new THREE.Vector3();
  /** Shows the place you are in and turns the lamp halos to the camera. */
  update(cam: THREE.Camera, time: number, dt: number, s: GameState | null) {
    if (this.kind === "run") { this.show(deckOf(cam.position.y - 1.2)); this.hall?.update(time, dt, s); }
    for (const f of this.fronts) { const c = cam.position, d = Math.hypot(Math.max(0, f.x0 - c.x, c.x - f.x1), Math.max(0, f.z0 - c.z, c.z - f.z1)); f.group.visible = d < (this.rich ? 24 : 11); f.group.children[0].renderOrder = f.far.children[0].renderOrder = 0.1 + d * 0.01; /* near ones first: what they hide need not be painted */ f.far.visible = !f.group.visible && (this.rich || c.z < -13 || f.z1 > -40); }
    for (const f of this.small) { const c = cam.position; f.group.visible = Math.hypot(Math.max(0, f.x0 - c.x, c.x - f.x1), Math.max(0, f.z0 - c.z, c.z - f.z1)) < (this.rich ? 26 : 16); }
    for (const f of this.grand) { const c = cam.position, d = Math.hypot(Math.max(0, f.x0 - c.x, c.x - f.x1), Math.max(0, f.z0 - c.z, c.z - f.z1)), high = Math.max(0, c.y - 3), on = d < f.far * (this.rich ? 0.85 : 0.42) * Math.min(f.far < 80 ? 1.5 : 9, 1 + high * (this.rich ? 0.13 : 0.06)) && (!f.outside || c.y > 5 || d < 30), close = !f.simple || d < f.near! * (this.rich ? 1 : 0.35); f.group.visible = on && close; if (f.simple) f.simple.visible = on && !close; } // the higher one stands, the more one sees
    if (this.pool) (this.pool.material as THREE.MeshBasicMaterial).opacity = s?.slept ? 0.08 : 0.5; // hardly to be seen in the morning
    for (const r of this.rooms) r.group.visible = Math.max(0, Math.abs(cam.position.x - r.x) - r.wide) < (r.close ?? 15) && cam.position.z > r.z - 9.5 && cam.position.z < r.z + (r.close ?? 20); // they open to the south
    if (!this.halo) return;
    let i = 0;
    for (const l of this.lit) {
      this.hm.compose(this.hp.set(l.x, l.y, l.z), cam.quaternion, this.hs.setScalar(l.halo * (0.25 + 0.75 * U.uLamp.value)));
      this.halo.setMatrixAt(i++, this.hm);
    }
    this.halo.instanceMatrix.needsUpdate = true;
    this.haloMat.opacity = 0.5 * Math.min(1, U.uLamp.value + 0.05);
  }
  /** The lamp that lights the people around this point. */
  nearestLamp(x: number, z: number): Lamp | null {
    let best: Lamp | null = null, d = 1e9;
    for (const l of this.lit) if (l.halo > 1) { const q = (l.x - x) ** 2 + (l.z - z) ** 2; if (q < d) { d = q; best = l; } }
    return best;
  }
  dispose() {
    for (const g of this.geos) g.dispose(); for (const m of this.woods) m.dispose();
    for (const h of this.halls.values()) h.dispose(); for (const t of this.nears.values()) t.dispose();
    this.glass.dispose(); this.haloMat.dispose(); (this.pool?.material as THREE.Material | undefined)?.dispose(); this.pool?.dispose();
    this.halo?.geometry.dispose(); this.halo?.dispose();
    this.root.removeFromParent();
  }
}

/** 1 = touching furniture or a wall, 0 = more than 1.2 m away: r = floor, g = gallery, b = distance to the outer walls (0 at 9 m). */
function nearMap(level: Level, y: number): THREE.DataTexture {
  const W = 252, H = 192, data = new Uint8Array(W * H * 4), far = 1.44, d2 = [new Float32Array(W * H).fill(far), new Float32Array(W * H).fill(far)];
  for (const w of level.walls) {
    const c = Math.abs(w.y0 - y) < 1.2 ? 0 : Math.abs(w.y0 - y - GALLERY) < 0.6 ? 1 : -1; if (c < 0 || w.y1 - w.y0 <= 1.05) continue;
    const at = (v: number, size: number, n: number) => ((v / size + 0.5) * n) | 0, i0 = Math.max(0, at(w.x0 - 1.3, NEAR_SIZE.x, W)), i1 = Math.min(W - 1, at(w.x1 + 1.3, NEAR_SIZE.x, W)), j0 = Math.max(0, at(w.z0 - 1.3, NEAR_SIZE.z, H)), j1 = Math.min(H - 1, at(w.z1 + 1.3, NEAR_SIZE.z, H));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = ((i + 0.5) / W - 0.5) * NEAR_SIZE.x, z = ((j + 0.5) / H - 0.5) * NEAR_SIZE.z, dx = x < w.x0 ? w.x0 - x : x > w.x1 ? x - w.x1 : 0, dz = z < w.z0 ? w.z0 - z : z > w.z1 ? z - w.z1 : 0, d = dx * dx + dz * dz, k = j * W + i;
      if (d < d2[c][k]) d2[c][k] = d;
    }
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, x = ((i + 0.5) / W - 0.5) * NEAR_SIZE.x, z = ((j + 0.5) / H - 0.5) * NEAR_SIZE.z;
    for (const c of [0, 1]) data[k * 4 + c] = Math.round((1 - Math.sqrt(d2[c][k]) / 1.2) * 255);
    data[k * 4 + 2] = Math.round(255 * Math.max(0, Math.min(1, 1 - Math.min(HALL_X - Math.abs(x), HALL_Z - Math.abs(z)) / 9)));
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}
