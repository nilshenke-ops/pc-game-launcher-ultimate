// Moving scenery outside of the tables: the floating harbour (boat, seesaw, goods on the shelf, evening sky),
// the last coin, Frau Muräne in her boat when the ship goes down, and the pictures of the four endings.
import * as THREE from "three";
import { ITEMS, TIMING } from "../../shared/balance";
import { FINALE_Y, HARBOUR } from "../../shared/level";
import type { GameState } from "../../shared/protocol";
import { merge, primitive, type Assets } from "./assets";
import type { Fx } from "./fx";
import type { SolidMaterial } from "./materials";
import { clamp01, ease } from "./tableview";

export type StageKind = "run" | "lobby" | "harbour";
interface Spot { x: number; y: number; z: number }
const V = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const glowing = (color: string) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const COIN = { x: 0, y: FINALE_Y, z: -2 };

export class Stage {
  root = new THREE.Group();
  /** How far the boat has left the harbour, in metres. Figures on board and the camera move with it. */
  ride = 0; rock = 0; /** up and down on the waves */ bob = 0;
  /** The till: how far the crank is turned (0–1), and the spin after a sale. The press: 1 = the stamp has just come down. */
  crank = 0; sold = 0; press = 0; crankAt = new THREE.Vector3(HARBOUR.crank.x, HARBOUR.crank.y, HARBOUR.crank.z);
  private handle: THREE.Group | null = null; private stamp: THREE.Mesh | null = null; private fish: THREE.Mesh[] = [];
  private kind: StageKind = "lobby";
  private goods: THREE.Mesh[] = []; private boat: THREE.Mesh | null = null; private plank: THREE.Mesh | null = null; private steamer: THREE.Mesh | null = null;
  private coin: THREE.Mesh | null = null; private office: THREE.Group | null = null; private ending: THREE.Group | null = null; private endingKey = "";
  private own: { dispose(): void }[] = []; private auras = new Map<string, THREE.Mesh>();
  private auraGeo = new THREE.RingGeometry(0.93, 1, 48).rotateX(-Math.PI / 2); private poolGeo = new THREE.CircleGeometry(0.93, 48).rotateX(-Math.PI / 2); private wallGeo = new THREE.CylinderGeometry(0.99, 0.93, 1, 48, 1, true).translate(0, 0.5, 0);
  private poolMat = { mic: glowing("#FF7AC8"), figure: glowing("#2FE3C8") };
  private auraMat = { mic: new THREE.MeshBasicMaterial({ color: "#FFD98A", transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }), figure: new THREE.MeshBasicMaterial({ color: "#7FE3D8", transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }) };
  constructor(private assets: Assets, private mat: SolidMaterial, private fx: Fx) {}

  private mesh(name: string, x = 0, y = 0, z = 0, rot = 0, scale = 1, parent: THREE.Object3D = this.root) {
    const m = new THREE.Mesh(this.assets.geometry(name), this.mat);
    m.position.set(x, y, z); m.rotation.y = rot; m.scale.setScalar(scale); m.castShadow = true; parent.add(m);
    return m;
  }
  setLevel(kind: StageKind) {
    this.clear(); this.kind = kind;
    if (kind !== "harbour") return;
    const b = HARBOUR.boat, w = HARBOUR.seesaw;
    this.boat = this.mesh("boat", (b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2);
    this.mesh("seesaw_base", w.x, 0, w.z); this.plank = this.mesh("seesaw_plank", w.x, 0.38, w.z);
    this.mesh("shop_crate", HARBOUR.crate.x, 0, HARBOUR.crate.z);
    for (let i = 0; i < HARBOUR.shelf.length; i++) { const m = this.mesh("i_grate"); m.visible = false; this.goods.push(m); }
    const under = new THREE.Mesh(new THREE.PlaneGeometry(HARBOUR.half.x * 2, HARBOUR.half.z * 2), new THREE.MeshBasicMaterial({ color: "#2A1509" })); // dark between the planks
    under.rotation.x = -Math.PI / 2; under.position.y = -0.09; this.root.add(under); this.own.push(under.geometry, under.material);
    this.sky(); this.buildSteamer(); this.buildToys();
  }
  /** Evening over the sea: a dome that is warm at the horizon and night blue above. */
  private sky() {
    const g = new THREE.SphereGeometry(70, 24, 14), p = g.getAttribute("position"), c = new Float32Array(p.count * 3);
    const low = new THREE.Color("#F0946A"), mid = new THREE.Color("#7A5B78"), top = new THREE.Color("#16354F"), sea = new THREE.Color("#1B4A55"), q = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 70; if (h < 0) q.lerpColors(low, sea, Math.min(1, -h * 12)); else if (h < 0.3) q.lerpColors(low, mid, h / 0.3); else q.lerpColors(mid, top, Math.min(1, (h - 0.3) / 0.4)); c.set([q.r, q.g, q.b], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }), dome = new THREE.Mesh(g, m);
    dome.renderOrder = -2; dome.frustumCulled = false; this.root.add(dome); this.own.push(g, m);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(4.6, 32), new THREE.MeshBasicMaterial({ color: "#FFD49A", fog: false, depthWrite: false }));
    sun.position.set(-44, 3.4, 44); sun.lookAt(0, 3, 0); sun.renderOrder = -1; this.root.add(sun); this.own.push(sun.geometry, sun.material as THREE.Material);
  }
  private buildToys() {
    const one = (parts: THREE.BufferGeometry[]) => { const m = new THREE.Mesh(merge(parts.map((geo) => ({ geo, matrix: ID }))), this.mat); m.castShadow = true; this.own.push(m.geometry); for (const g of parts) g.dispose(); return m; };
    const h = (this.handle = new THREE.Group()); h.position.copy(this.crankAt); h.add(one([primitive(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12).rotateZ(Math.PI / 2), "#FFC53A", "brass"), primitive(new THREE.BoxGeometry(0.05, 0.36, 0.07).translate(0.08, 0.16, 0), "#FFC53A", "brass"), primitive(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 12).rotateZ(Math.PI / 2).translate(0.18, 0.32, 0), "#F2543D", "matte")])); this.root.add(h);
    const st = (this.stamp = one([primitive(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 14).translate(0, 0.45, 0), "#CFD8DC", "brass"), primitive(new THREE.CylinderGeometry(0.5, 0.5, 0.16, 26), "#F2543D", "matte"), primitive(new THREE.CylinderGeometry(0.42, 0.46, 0.1, 26).translate(0, -0.12, 0), "#FFF1D6", "matte")])); st.position.set(HARBOUR.seat.x, 2.98, HARBOUR.seat.z); this.root.add(st);
    const body = new THREE.SphereGeometry(0.2, 12, 8).scale(1, 0.8, 1.9), tail = new THREE.ConeGeometry(0.18, 0.3, 8).rotateX(Math.PI / 2).translate(0, 0, -0.46), fin = new THREE.BoxGeometry(0.75, 0.03, 0.22).translate(0, 0.04, 0.05), geo = merge([body, tail, fin].map((g) => ({ geo: primitive(g, "#FF8FB3", "matte"), matrix: ID })));
    this.own.push(geo); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(geo, this.mat); f.visible = false; this.fish.push(f); this.root.add(f); }
  }
  private updateToys(dt: number, t: number, time: number) {
    this.sold = Math.max(0, this.sold - dt * 0.9); this.press = Math.max(0, this.press - dt * 1.1);
    if (this.handle) this.handle.rotation.x = -(this.crank * 2 + ease(1 - this.sold) * 2) * Math.PI * 2;
    if (this.stamp) { const k = this.press, down = k > 0.86 ? (1 - k) / 0.14 : k > 0.5 ? 1 : k / 0.5; this.stamp.position.y = 2.98 - down * 0.5; }
    this.fish.forEach((f, i) => { // flying fish race with the boat
      const p = (time * 0.62 + i * 0.27) % 1, side = i % 2 ? 1 : -1; f.visible = t > 0.8; if (!f.visible) return;
      f.position.set(10.2 + side * (3.6 + (i >> 1) * 1.1), -0.5 + Math.sin(p * Math.PI) * 1.9, 9.5 + this.ride + p * 5 - (i >> 1) * 1.4); f.rotation.set(-(0.5 - p) * 1.7, 0, Math.sin(time * 9 + i) * 0.2);
      if (p < dt * 0.7 || p > 1 - dt * 0.7) this.fx.splash(f.position.clone().setY(-0.1), 5);
    });
  }
  /** The next ship, seen from the pier. */
  private buildSteamer() {
    const parts: THREE.BufferGeometry[] = [], box = (w: number, h: number, d: number, x: number, y: number, color: string, kind: Parameters<typeof primitive>[2] = "matte", z = 0) => parts.push(primitive(new THREE.BoxGeometry(w, h, d).translate(x, y, z), color, kind));
    box(26, 4, 5, 0, 1, "#14303A"); box(25.6, 0.5, 5.1, 0, 3, "#F2694B"); box(17, 1.8, 4, 0, 4.1, "#F6E7C8"); box(11, 1.5, 3.4, 0, 5.7, "#F6E7C8");
    for (const x of [-3, 2.4]) parts.push(primitive(new THREE.CylinderGeometry(0.8, 0.9, 3.4, 16).translate(x, 8, 0), "#D9A441", "matte"), primitive(new THREE.CylinderGeometry(0.84, 0.84, 0.7, 16).translate(x, 9.6, 0), "#10202B", "matte"));
    for (let i = 0; i < 13; i++) { box(0.6, 0.6, 0.1, -9 + i * 1.5, 1.6, "#FFD98A", "glow", -2.52); if (i > 1 && i < 11) box(0.7, 0.7, 0.1, -9 + i * 1.5, 4.1, "#FFD98A", "glow", -2.02); }
    this.steamer = new THREE.Mesh(merge(parts.map((geo) => ({ geo, matrix: ID }))), this.mat); this.steamer.position.set(9, -0.6, 36); this.root.add(this.steamer); this.own.push(this.steamer.geometry); for (const g of parts) g.dispose();
  }

  /** Goods wait on the shelf, lie in the crate at the till, or are gone. */
  private shelf(s: GameState, time: number) {
    let inCart = 0;
    this.goods.forEach((m, i) => {
      const o = s.offers[i], at = HARBOUR.shelf[i];
      m.visible = !!o && o.state !== "sold"; if (!o) return;
      if (m.userData.id !== o.id) { m.userData.id = o.id; m.geometry = this.assets.geometry(`i_${o.id}`); m.geometry.computeBoundingSphere(); }
      const size = m.geometry.boundingSphere!.radius, k = Math.min(1, 0.42 / size);
      if (o.state === "cart") { const n = inCart++; m.scale.setScalar(k * 0.7); m.position.set(HARBOUR.crate.x - 0.24 + (n % 3) * 0.24, 0.1 + Math.floor(n / 3) * 0.2, HARBOUR.crate.z); m.rotation.y = n; }
      else { m.scale.setScalar(k); m.position.set(at.x, at.y, at.z); m.rotation.y = Math.sin(time * 0.8 + i) * 0.35; }
    });
  }

  update(s: GameState | null, now: number, dt: number, time: number, people: Spot[], pos: (pid: string) => Spot | null) {
    this.rock = Math.sin(time * 1.1) * 0.02;
    if (this.kind === "harbour" && s) {
      this.shelf(s, time);
      const start = s.departAt ? s.departAt - TIMING.ride : Infinity, t = Math.max(0, now - start);
      const w = Math.min(1, t / 2); this.ride = t > 0 ? 19.5 * ease(Math.min(1, t / (TIMING.ride + 1))) + t * 0.02 : 0; this.bob = w * (Math.sin(time * 1.9) * 0.16 + Math.sin(time * 3.1) * 0.06); this.updateToys(dt, t, time);
      if (this.boat) { this.boat.position.z = (HARBOUR.boat.z0 + HARBOUR.boat.z1) / 2 + this.ride; this.boat.position.y = Math.sin(time * 1.3) * 0.03 * (1 - w) + this.bob; this.boat.rotation.x = this.rock + w * Math.sin(time * 1.9 + 1) * 0.035; this.boat.rotation.z = w * Math.sin(time * 1.4) * 0.03; if (t > 0 && Math.random() < dt * 24) this.fx.splash(V.set(this.boat.position.x + (Math.random() - 0.5) * 3, -0.1, this.boat.position.z - 1.4).clone(), 2); }
      if (this.plank) {
        const w = HARBOUR.seesaw; let load = 0;
        for (const p of people) if (Math.abs(p.z - w.z) < 0.7 && Math.abs(p.x - w.x) < w.half + 0.2 && p.y < 1.4) load += p.x - w.x;
        this.plank.rotation.z += (Math.max(-0.19, Math.min(0.19, -load * 0.2)) - this.plank.rotation.z) * Math.min(1, dt * 7);
      }
      if (this.steamer && Math.random() < dt * 3) this.fx.puff(V.set(this.steamer.position.x + (Math.random() < 0.5 ? -3 : 2.4), 9.6, 36).clone(), 1.6, 2.4, "#8C98A0");
    } else this.ride = this.bob = 0;
    this.updateCoin(s, now, dt, time);
    this.updateSinking(s, now, dt, time);
    this.updateEnding(s, dt, time);
    this.updateAuras(s, time, pos);
  }

  /** Nobody knows the result while it flies, not even this page: the coin hangs in the air until the server has thrown it. */
  private updateCoin(s: GameState | null, now: number, dt: number, time: number) {
    const c = s?.phase === "coin" ? s.coin : undefined, wait = s?.phase === "finale";
    if (!c && !wait) { if (this.coin) this.coin.visible = false; return; }
    this.coin ??= this.mesh("big_coin"); this.coin.visible = true;
    const m = this.coin;
    if (!c) { m.position.set(COIN.x, COIN.y + 1.9 + Math.sin(time * 1.2) * 0.08, COIN.z); m.quaternion.setFromEuler(E.set(Math.PI / 2, 0, time * 0.7)); m.userData = {}; return; }
    const t = now - c.at, fly = TIMING.coin;
    if (c.result === undefined) {
      // fast at first, then slower and slower: the last two seconds are slow motion
      const k = Math.min(1, t / fly), turns = 13 * (1 - (1 - k) ** 2.3);
      m.position.set(COIN.x, COIN.y + 0.6 + 2.5 * Math.sin(Math.min(1, k * 1.12) * Math.PI * 0.62), COIN.z); m.rotation.set(turns * Math.PI * 2, 0, 0); m.userData = { a: turns * Math.PI * 2, y: m.position.y, at: now };
      if (k > 0.3 && Math.random() < dt * 9) this.fx.burst(m.position.clone(), 1, "#FFD98A", 1.2);
    } else {
      const d = m.userData as { a?: number; y?: number; at?: number }, q = clamp01((now - (d.at ?? now)) / 0.55), side = c.result ? 0 : Math.PI, from = d.a ?? 0;
      const to = Math.ceil((from - side) / (Math.PI * 2)) * Math.PI * 2 + side;
      m.position.y = (d.y ?? COIN.y + 2) + (COIN.y + 1.0 - (d.y ?? COIN.y + 2)) * q * q; m.rotation.set(from + (to - from) * ease(q) + (q >= 1 ? 0.62 * ease(clamp01((now - d.at! - 0.55) * 2)) : 0), 0, 0);
      if (q >= 1 && !(m.userData as { done?: boolean }).done) { (m.userData as { done?: boolean }).done = true; if (c.result) this.fx.coins(V.set(COIN.x, COIN.y + 2.6, COIN.z).clone(), 60); else this.fx.splash(V.set(COIN.x, COIN.y + 0.4, COIN.z).clone(), 50); }
    }
  }
  /** Where the camera looks during the special scenes, or null. */
  shot(s: GameState | null, now: number, time: number): { at: THREE.Vector3; from: THREE.Vector3 } | null {
    if (s?.phase === "coin" && this.coin) { const k = clamp01((now - (s.coin?.at ?? now)) / TIMING.coin), y = this.coin.position.y; return { at: new THREE.Vector3(COIN.x, y, COIN.z), from: new THREE.Vector3(COIN.x + Math.sin(time * 0.2) * 1.4, COIN.y + 1.1 + k * 1.5 + (s.coin?.result !== undefined ? 1.2 : 0), COIN.z + 5.6 - k * 1.7) }; }
    if (s?.phase === "sinking" && this.office) return { at: new THREE.Vector3(0.2, this.office.position.y + 1.0, -1), from: new THREE.Vector3(Math.sin(time * 0.3) * 0.5, this.office.position.y + 2.1, 5.6) };
    return null;
  }
  /** Water level of the scene while the ship goes down. */
  static flood(s: GameState | null, now: number) { return s?.phase === "sinking" ? FINALE_Y + 0.5 + 0.7 * clamp01((now - (s.phaseUntil - TIMING.sinking)) / TIMING.sinking) : null; }
  private updateSinking(s: GameState | null, now: number, dt: number, time: number) {
    const w = Stage.flood(s, now);
    if (w === null) { if (this.office) this.office.visible = false; return; }
    if (!this.office) { this.office = new THREE.Group(); this.mesh("boat", 0, 0, 0, 0, 1.15, this.office); this.mesh("office", 0, 0.05, 0.1, 0, 0.78, this.office); for (const [n, x, z] of [["crate", -4.3, 0.8], ["ball", 3.9, 1.3], ["bottle", -2.6, 2.2], ["i_figure", 4.6, -1.5]] as const) this.mesh(n, x, -0.25, z, x, 1, this.office); this.root.add(this.office); }
    const k = clamp01((now - (s!.phaseUntil - TIMING.sinking)) / TIMING.sinking);
    this.office.visible = true; this.office.position.set(-2.6 + 3.6 * ease(k), w - 0.12, -1.2); this.office.rotation.set(Math.sin(time * 1.5) * 0.035, 0, Math.sin(time * 1.1) * 0.05);
    this.office.children.forEach((c, i) => { if (i > 1) { c.rotation.z = Math.sin(time * 1.3 + i) * 0.4; c.position.y = -0.2 + Math.sin(time * 1.7 + i) * 0.06; } });
    if (Math.random() < dt * 14) this.fx.bubble(V.set((Math.random() - 0.5) * 10, w, (Math.random() - 0.5) * 5 + 1).clone());
  }

  private updateEnding(s: GameState | null, dt: number, time: number) {
    const key = s?.phase === "result" ? s.ending ?? "" : "";
    if (key !== this.endingKey) {
      this.endingKey = key; this.ending?.removeFromParent(); this.ending = null;
      if (key && key !== "sunk") {
        const g = this.ending = new THREE.Group(), z = 6.5; g.position.set(0, FINALE_Y, z);
        if (key === "saved") { this.mesh("boat", 0, 0.05, 0.2, Math.PI, 1.1, g); this.mesh("harbour_lamp", -3.4, 0, 0.4, 0, 1, g); this.mesh("harbour_lamp", 3.4, 0, 0.4, 0, 1, g); this.mesh("parasol", 1.1, 0.3, 0.3, 0, 0.7, g); }
        if (key === "rich") { this.mesh("boat", 0, -0.12, 0.3, Math.PI, 1.1, g); for (const [x, y, zz, r] of [[-0.9, 0.35, 0.2, 0.3], [0.5, 0.35, 0.4, 1.4], [-3.2, 0, 0.1, 0.2], [3.2, 0, 0.1, 2], [-2.6, 0, -1.4, 1], [2.7, 0, -1.4, 0.4]]) this.mesh("gold_bars", x, y, zz, r, 1, g); }
        if (key === "secret") { const c = this.mesh("big_coin", 0, 2.4, 0.6, 0, 1.5, g); c.rotation.set(Math.PI / 2, 0, Math.PI); c.name = "halo"; for (const x of [-3.4, 3.4]) { this.mesh("giant_shell", x, 0, 0.4, Math.PI, 1, g); this.mesh("gold_bars", x * 0.7, 0, -0.4, x, 1, g); } }
        this.root.add(g);
      }
    }
    if (!this.ending) return;
    const halo = this.ending.getObjectByName("halo"); if (halo) halo.rotation.z = time * 0.4;
    if (key !== "saved" && Math.random() < dt * (key === "secret" ? 5 : 1.6)) this.fx.coins(V.set((Math.random() - 0.5) * 6, FINALE_Y + 4.4, 5 + Math.random() * 2).clone(), 3);
  }

  private updateAuras(s: GameState | null, time: number, pos: (pid: string) => Spot | null) {
    const list = s?.auras ?? [];
    for (const [k, m] of this.auras) if (!list.some((a) => a.pid + a.kind === k)) { m.removeFromParent(); this.auras.delete(k); }
    for (const a of list) {
      let m = this.auras.get(a.pid + a.kind);
      if (!m) { m = new THREE.Mesh(this.auraGeo, this.auraMat[a.kind]); m.renderOrder = 4; this.auras.set(a.pid + a.kind, m); this.root.add(m); const w = new THREE.Mesh(this.wallGeo, this.poolMat[a.kind]); w.scale.y = 0.16; m.add(new THREE.Mesh(this.poolGeo, this.poolMat[a.kind]), w); }
      const p = a.at ?? pos(a.pid); m.visible = !!p; if (!p) continue;
      m.position.set(p.x, p.y + 0.06, p.z); m.scale.setScalar(a.kind === "mic" ? ITEMS.micRange - 0.2 + Math.sin(time * 10.47) * 0.2 : ITEMS.figureRange + Math.sin(time * 2) * 0.08); m.quaternion.setFromAxisAngle(UP, time * 0.4);
      this.poolMat[a.kind].opacity = a.kind === "mic" ? 0.1 + 0.3 * Math.max(0, Math.sin(time * 10.47)) : 0.2 + 0.05 * Math.sin(time * 2); if (a.kind === "mic") this.poolMat.mic.color.setHSL((time * 0.12) % 1, 0.9, 0.6);
      if (a.kind === "mic" && Math.random() < 0.05) this.fx.burst(V.set(p.x, p.y + 1.9, p.z).clone(), 1, "#FFD98A", 1.6);
    }
  }

  private clear() {
    for (const o of this.own) o.dispose(); this.own = [];
    for (const m of this.auras.values()) m.removeFromParent(); this.auras.clear();
    this.root.clear(); this.goods = []; this.boat = this.plank = this.steamer = this.coin = null; this.office = this.ending = null; this.endingKey = ""; this.ride = this.bob = 0; this.handle = this.stamp = null; this.fish = [];
  }
  dispose() { this.clear(); this.auraGeo.dispose(); this.poolGeo.dispose(); this.wallGeo.dispose(); this.poolMat.mic.dispose(); this.poolMat.figure.dispose(); this.auraMat.mic.dispose(); this.auraMat.figure.dispose(); this.root.removeFromParent(); }
}
const E = new THREE.Euler(), ID = new THREE.Matrix4();
