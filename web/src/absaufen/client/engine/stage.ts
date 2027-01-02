// Moving scenery outside of the tables: the floating harbour (boat, seesaw, goods on the shelf, evening sky),
// the last coin, Frau Muräne in her boat when the ship goes down, and the pictures of the four endings.
import { Spice } from "./spice";
import { Garage } from "./wheels";
import { Fair } from "./fair";
import { Flock } from "./birds";
import { Wrecks } from "./wrecks";
import * as THREE from "three";
import { Town } from "./town";
import { ITEMS, TIMING } from "../../shared/balance";
import { FINALE_Y, GROTTO, HARBOUR } from "../../shared/level";
import type { GameState } from "../../shared/protocol";
import { merge, primitive, type Assets } from "./assets";
import type { Fx } from "./fx";
import { SEA, SEA_SKY, U, type SolidMaterial, TextSprite } from "./materials";
import { clamp01, ease } from "./tableview";
import { proc } from "./kit";
import { fmt, T } from "../i18n";

export type StageKind = "run" | "lobby" | "harbour";
interface Spot { x: number; y: number; z: number }
const V = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const glowing = (color: string) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const B = { x: (HARBOUR.boat.x0 + HARBOUR.boat.x1) / 2, z: (HARBOUR.boat.z0 + HARBOUR.boat.z1) / 2 };
const COIN = { x: 0, y: FINALE_Y, z: -1 };

export class Stage {
  root = new THREE.Group();
  /** How far the boat has left the harbour, in metres. Figures on board and the camera move with it. */
  ride = 0; rock = 0; /** up and down on the waves */ bob = 0;
  /** The till: how far the crank is turned (0–1), and the spin after a sale. The press: 1 = the stamp has just come down. */
  crank = 0; sold = 0; press = 0; touched = [0, 0, 0, 0]; private moving: THREE.Object3D[] = []; private tags: TextSprite[] = []; crankAt = new THREE.Vector3(HARBOUR.crank.x, HARBOUR.crank.y, HARBOUR.crank.z);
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
  setLevel(kind: StageKind, rich = true) {
    this.clear(); this.kind = kind; this.spice = new Spice(this.assets, this.mat, this.root, this.fx, kind);
    if (kind !== "harbour") return;
    const b = HARBOUR.boat, w = HARBOUR.seesaw;
    this.boat = this.mesh("boat", (b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2);
    this.mesh("seesaw_base", w.x, 0, w.z); this.plank = this.mesh("seesaw_plank", w.x, 0.38, w.z);
    this.mesh("shop_crate", HARBOUR.crate.x, 0, HARBOUR.crate.z);
    for (let i = 0; i < HARBOUR.shelf.length; i++) { const m = this.mesh("i_grate"); m.visible = false; this.goods.push(m); }
    const under = new THREE.Mesh(new THREE.PlaneGeometry(HARBOUR.half.x * 2, HARBOUR.half.z - HARBOUR.north), new THREE.MeshBasicMaterial({ color: "#2A1509" })); // dark between the planks
    under.rotation.x = -Math.PI / 2; under.position.set(0, -0.09, (HARBOUR.half.z + HARBOUR.north) / 2); this.root.add(under); this.own.push(under.geometry, under.material);
    this.sky(); this.buildSteamer(); this.buildToys(); const make = (name: string) => { const m = new THREE.Mesh(proc(name, 0), this.mat); m.castShadow = true; this.root.add(m); return m; }; this.town = new Town(make, this.root, rich); this.wrecks = new Wrecks(make, this.root); this.rich = rich; this.addPark();
  }
  /** the shops for friends, the cards, the wheel */ spice: Spice | null = null;
  private rich = true; private flock: Flock | null = null; garage: Garage | null = null;
  /** The rides and the gulls have a file of their own that may arrive later than everything else. */
  strike(n: number, now: number) { this.fair?.strike(n, now); }
  addPark() { if (this.kind !== "harbour" || this.fair || !this.assets.has("p_gate")) return; this.fair = new Fair(this.assets, this.mat, this.root, this.rich); this.fair.sound = (n, x, y, z) => this.onSound(n, x, y, z); this.flock = new Flock(this.assets, this.mat, this.root, this.rich); this.garage = new Garage(this.assets, this.mat, this.root); this.town?.dress(this.assets); }
  /** Evening over the sea: warm at the horizon, night above, thin clouds and the last of the sun. */
  /** 0 = evening, 1 = the morning after a night in the hotel */ dawn = { value: 0 }; town: Town | null = null; private wrecks: Wrecks | null = null; private fair: Fair | null = null; onSound: (name: string, x: number, y: number, z: number) => void = () => undefined;
  private sky() {
    const g = new THREE.SphereGeometry(60, 32, 18), m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime: U.uTime, uDawn: this.dawn },
      vertexShader: "varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0); }",
      fragmentShader: /* glsl */ `uniform float uTime, uDawn; varying vec3 vD;
        ${SEA_SKY}
        void main() {
          vec3 d = normalize(vD); vec3 c = seaSky(d); float h = max(d.y, 0.0), a = atan(d.x, d.z);
          float band = sin(a * 5.0 + sin(h * 34.0 + a * 2.0) * 1.3 + uTime * 0.01) * 0.5 + sin(a * 11.0 - h * 60.0 + 1.7) * 0.3 + sin(h * 95.0 + sin(a * 7.0) * 2.2) * 0.45;
          float cloud = smoothstep(0.35, 1.05, band) * smoothstep(0.02, 0.09, h) * (1.0 - smoothstep(0.24, 0.5, h));
          c = mix(c, mix(vec3(1.0, 0.56, 0.36), vec3(0.42, 0.25, 0.38), smoothstep(0.05, 0.32, h)), cloud * 0.6);
          vec2 q = vec2(a * 46.0, d.y * 60.0), id = floor(q); float r = fract(sin(dot(id, vec2(12.99, 78.23))) * 43758.5);
          c += step(0.965, r) * smoothstep(0.3, 0.0, length(fract(q) - 0.5)) * smoothstep(0.34, 0.6, h) * (0.6 + 0.4 * sin(uTime * 2.0 + r * 90.0));
          vec3 day = mix(vec3(0.98, 0.78, 0.6), vec3(0.32, 0.62, 0.86), smoothstep(0.0, 0.3, h)); day = mix(day, vec3(0.1, 0.32, 0.62), smoothstep(0.3, 1.0, h)); day = mix(day, vec3(1.0, 0.95, 0.9), cloud * 0.75);
          c = mix(c, day, uDawn);
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }), dome = new THREE.Mesh(g, m);
    dome.renderOrder = -2; dome.frustumCulled = false; this.root.add(dome); this.own.push(g, m);
  }
  private buildToys() {
    const one = (parts: THREE.BufferGeometry[]) => { const m = new THREE.Mesh(merge(parts.map((geo) => ({ geo, matrix: ID }))), this.mat); m.castShadow = true; this.own.push(m.geometry); for (const g of parts) g.dispose(); return m; };
    const h = (this.handle = new THREE.Group()); h.position.copy(this.crankAt); h.add(one([primitive(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12).rotateZ(Math.PI / 2), "#FFC53A", "brass"), primitive(new THREE.BoxGeometry(0.05, 0.36, 0.07).translate(0.08, 0.16, 0), "#FFC53A", "brass"), primitive(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 12).rotateZ(Math.PI / 2).translate(0.18, 0.32, 0), "#F2543D", "matte")])); this.root.add(h);
    const st = (this.stamp = one([primitive(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 14).translate(0, 0.45, 0), "#CFD8DC", "brass"), primitive(new THREE.CylinderGeometry(0.5, 0.5, 0.16, 26), "#F2543D", "matte"), primitive(new THREE.CylinderGeometry(0.42, 0.46, 0.1, 26).translate(0, -0.12, 0), "#FFF1D6", "matte")])); st.position.set(HARBOUR.seat.x, 2.98, HARBOUR.seat.z); this.root.add(st);
    const P = (g: THREE.BufferGeometry, c: string, k: "matte" | "brass" = "matte") => primitive(g, c, k), cyl = (rt: number, rb: number, h: number, y: number) => new THREE.CylinderGeometry(rt, rb, h, 14).translate(0, y, 0);
    const things = [
      [P(cyl(0.16, 0.16, 0.08, 0.04), "#17303C"), P(cyl(0.05, 0.05, 0.2, 0.18), "#8A5232"), P(new THREE.SphereGeometry(0.09, 14, 10).translate(0, 0.32, 0), "#FF6B57")],
      [P(cyl(0.2, 0.2, 0.03, 0.02), "#8A5232"), P(new THREE.SphereGeometry(0.16, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.04, 0), "#FFC53A", "brass"), P(cyl(0.025, 0.025, 0.07, 0.22), "#CFD8DC", "brass")],
      [P(cyl(0.24, 0.24, 0.03, 0.02), "#17303C"), P(cyl(0.15, 0.14, 0.28, 0.17), "#3D6FB5"), P(cyl(0.155, 0.152, 0.06, 0.08), "#FFC53A", "brass"), P(new THREE.BoxGeometry(0.03, 0.22, 0.03).translate(0.13, 0.42, 0), "#FF6B57")],
      [P(new THREE.TorusGeometry(0.2, 0.035, 8, 22), "#FF6B57"), P(new THREE.BoxGeometry(0.4, 0.04, 0.04), "#FFC53A", "brass"), P(new THREE.BoxGeometry(0.04, 0.4, 0.04), "#FFC53A", "brass")],
    ];
    this.moving = things.map((parts, i) => { const m = one(parts), at = HARBOUR.touch[i]; m.visible = i !== 2; /* the hat stand is part of the room now */ m.position.set(at.x, i === 3 ? 1.25 : 0.95, at.z); this.root.add(m); return m; });
    this.tags = HARBOUR.shelf.map((at) => { const t = new TextSprite({ size: 0.13, back: "#FFF2DC", color: "#17303C", border: "#8A5232" }); t.position.set(at.x, at.y - 0.13, at.z + 0.42); t.visible = false; this.root.add(t); return t; });
    for (let i = 0; i < 4; i++) { const f = this.mesh("flying_fish"); f.castShadow = false; f.visible = false; this.fish.push(f); }
  }
  private updateToys(dt: number, t: number, time: number) {
    this.sold = Math.max(0, this.sold - dt * 0.9); this.press = Math.max(0, this.press - dt * 1.1);
    if (this.handle) this.handle.rotation.x = -(this.crank * 2 + ease(1 - this.sold) * 2) * Math.PI * 2;
    this.moving.forEach((m, i) => { const k = (this.touched[i] = Math.max(0, this.touched[i] - dt * 1.4)), y = i === 3 ? 1.25 : 0.95;
      if (i === 0) m.position.y = y - Math.sin(k * Math.PI) * 0.16; else if (i === 1) m.scale.y = 1 - Math.sin(k * Math.PI * 3) * 0.3 * k; else if (i === 2) m.rotation.y = k * k * Math.PI * 6; else m.rotation.z = k * Math.PI * 3; });
    if (this.stamp) { const k = this.press, down = k > 0.86 ? (1 - k) / 0.14 : k > 0.5 ? 1 : k / 0.5; this.stamp.position.y = 2.98 - down * 0.5; }
    this.fish.forEach((f, i) => { // flying fish race with the boat
      const p = (time * 0.62 + i * 0.27) % 1, side = i % 2 ? 1 : -1; f.visible = t > 0.8; if (!f.visible) return;
      f.position.set(B.x + side * (3.3 + (i >> 1) * 1.3), -0.7 + Math.sin(p * Math.PI) * 1.7, B.z + 0.6 + this.ride + p * 5.5 - (i >> 1) * 1.4); f.rotation.set(-(0.5 - p) * 1.5, 0, Math.sin(time * 9 + i) * 0.25);
      if (p < dt * 0.7 || p > 1 - dt * 0.7) this.fx.splash(f.position.clone().setY(-0.1), 5);
    });
  }
  /** The next ship, seen from the pier: she already leans a little. */
  private buildSteamer() { const p = HARBOUR.steamer, m = (this.steamer = this.mesh("steamer", p.x, -0.42, p.z)); m.castShadow = false; m.rotation.z = 0.022; }

  /** Goods wait on the shelf, lie in the crate at the till, or are gone. */
  private shelf(s: GameState, time: number) {
    let inCart = 0;
    this.goods.forEach((m, i) => {
      const o = s.offers[i], at = HARBOUR.shelf[i];
      m.visible = !!o && o.state !== "sold"; const tag = this.tags[i];
      if (tag) { tag.visible = m.visible && o?.state !== "cart"; if (o && tag.userData.price !== o.price) { tag.userData.price = o.price; tag.set(`◎ ${o.price}`); } }
      if (!o) return;
      if (m.userData.id !== o.id) { m.userData.id = o.id; m.geometry = this.assets.geometry(`i_${o.id}`); m.geometry.computeBoundingSphere(); }
      const size = m.geometry.boundingSphere!.radius, k = Math.min(1, 0.42 / size);
      if (o.state === "cart") { const n = inCart++; m.scale.setScalar(k * 0.7); m.position.set(HARBOUR.crate.x - 0.24 + (n % 3) * 0.24, 0.1 + Math.floor(n / 3) * 0.2, HARBOUR.crate.z); m.rotation.y = n; }
      else { m.scale.setScalar(k); m.position.set(at.x, at.y, at.z); m.rotation.y = Math.sin(time * 0.8 + i) * 0.35; }
    });
  }

  update(s: GameState | null, now: number, dt: number, time: number, people: Spot[], pos: (pid: string) => Spot | null, tempo = 1) {
    this.rock = Math.sin(time * 1.1) * 0.02;
    if (this.kind === "harbour" && s) {
      this.town?.update(s, time, dt, now, people[0] ?? null); this.wrecks?.update(s, now, tempo); this.fair?.update(now, people[0] ?? null); this.fair?.record(s.explore?.lukas); this.flock?.update(time, dt, people); this.dawn.value += ((s.slept ? 1 : 0) - this.dawn.value) * Math.min(1, dt * 1.5);
      this.success(s);
      this.shelf(s, time);
      const start = s.departAt ? s.departAt - TIMING.ride : Infinity, t = Math.max(0, now - start);
      const w = Math.min(1, t / 2); this.ride = t > 0 ? 23.4 * ease(Math.min(1, t / (TIMING.ride + 1))) + t * 0.02 : 0; this.bob = w * (Math.sin(time * 1.9) * 0.16 + Math.sin(time * 3.1) * 0.06); this.updateToys(dt, t, time);
      if (this.boat) { this.boat.position.z = (HARBOUR.boat.z0 + HARBOUR.boat.z1) / 2 + this.ride; this.boat.position.y = Math.sin(time * 1.3) * 0.03 * (1 - w) + this.bob; this.boat.rotation.x = -w * (0.03 + Math.sin(time * 1.9 + 1) * 0.025); this.boat.rotation.z = this.rock + w * Math.sin(time * 1.4) * 0.03; if (t > 0 && Math.random() < dt * 26) { const bow = Math.random() < 0.6, side = Math.random() < 0.5 ? 1 : -1; this.fx.splash(V.set(this.boat.position.x + (bow ? side * 1.1 : 0.82), -0.2, this.boat.position.z + (bow ? 2.6 : -2.9)).clone(), 2); } SEA.uBoat.value.set(this.boat.position.x, this.boat.position.z, t > 0 ? w : 0); }
      if (this.plank) {
        const w = HARBOUR.seesaw; let load = 0;
        for (const p of people) if (Math.abs(p.z - w.z) < 0.7 && Math.abs(p.x - w.x) < w.half + 0.2 && p.y < 1.4) load += p.x - w.x;
        this.plank.rotation.z += (Math.max(-0.19, Math.min(0.19, -load * 0.2)) - this.plank.rotation.z) * Math.min(1, dt * 7);
      }
      if (this.steamer) { this.steamer.position.y = -0.42 + Math.sin(time * 0.5) * 0.12; if (Math.random() < dt * 3) this.fx.puff(V.set(this.steamer.position.x + [-8.8, -3.6, 1.6][Math.floor(Math.random() * 3)], 14, this.steamer.position.z).clone(), 1.8, 2.6, "#8C98A0"); }
    } else this.ride = this.bob = 0;
    this.updateGrotto(s, now, dt, time);
    this.updateCoin(s, now, dt, time);
    this.updateSinking(s, now, dt, time);
    this.updateEnding(s, dt, time, people);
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
  shot(s: GameState | null, now: number, time: number, aspect = 1.6): { at: THREE.Vector3; from: THREE.Vector3 } | null {
    const wheel = this.spice?.shot(s, now, aspect); if (wheel) return wheel;
    if (s?.phase === "coin" && this.coin) { const k = clamp01((now - (s.coin?.at ?? now)) / TIMING.coin), y = this.coin.position.y; return { at: new THREE.Vector3(COIN.x, y, COIN.z), from: new THREE.Vector3(COIN.x + Math.sin(time * 0.2) * 1.4, COIN.y + 1.1 + k * 1.5 + (s.coin?.result !== undefined ? 1.2 : 0), COIN.z + 5.6 - k * 1.7) }; }
    if (s?.phase === "sinking" && this.office) { const w = Stage.flood(s, now)!; return { at: new THREE.Vector3(0, w - 0.8, 0.8), from: new THREE.Vector3(Math.sin(time * 0.3) * 0.6, w + 2.8, 7.6) }; } // the crew in the water, the trapdoor, and behind them the desk
    return null;
  }
  /** Water level of the scene while the ship goes down. */
  static flood(s: GameState | null, now: number) { return s?.phase === "sinking" ? FINALE_Y + 0.5 + 0.7 * clamp01((now - (s.phaseUntil - TIMING.sinking)) / TIMING.sinking) : null; }
  private updateSinking(s: GameState | null, now: number, dt: number, time: number) {
    const w = Stage.flood(s, now);
    if (w === null) { if (this.office) this.office.visible = false; return; }
    if (!this.office) { this.office = new THREE.Group(); for (const [n, x, z] of [["crate", -4.3, 0.8], ["ball", 3.9, 1.3], ["bottle", -2.6, 2.2], ["i_figure", 4.6, -1.5]] as const) this.mesh(n, x, -0.25, z, x, 1, this.office); this.root.add(this.office); }
    this.office.visible = true; this.office.position.set(0, w - 0.12, 0); this.office.rotation.set(Math.sin(time * 1.5) * 0.035, 0, Math.sin(time * 1.1) * 0.05);
    this.office.children.forEach((c, i) => { if (i >= 0) { c.rotation.z = Math.sin(time * 1.3 + i) * 0.4; c.position.y = -0.2 + Math.sin(time * 1.7 + i) * 0.06; } });
    if (Math.random() < dt * 14) this.fx.bubble(V.set((Math.random() - 0.5) * 10, w, (Math.random() - 0.5) * 5 + 1).clone());
  }

  private updateEnding(s: GameState | null, dt: number, time: number, people: Spot[]) {
    const key = s?.phase === "result" ? s.ending ?? "" : "";
    if (key !== this.endingKey) {
      this.endingKey = key; this.ending?.removeFromParent(); this.ending = null;
      if (key && key !== "sunk") {
        const g = this.ending = new THREE.Group(), z = 7.4; g.position.set(0, FINALE_Y, z);
        if (key === "saved") { this.mesh("boat", 0, 0.5, 0.2, Math.PI / 2, 1, g); this.mesh("harbour_lamp", -3.4, 0, 0.4, 0, 1, g); this.mesh("harbour_lamp", 3.4, 0, 0.4, 0, 1, g); this.mesh("parasol", 1.1, 0.3, 0.3, 0, 0.7, g); }
        if (key === "rich") { this.mesh("boat", 0, 0.32, 0.3, Math.PI / 2, 1, g); for (const [x, y, zz, r] of [[-0.9, 0.35, 0.2, 0.3], [0.5, 0.35, 0.4, 1.4], [-3.2, 0, 0.1, 0.2], [3.2, 0, 0.1, 2], [-2.6, 0, -1.4, 1], [2.7, 0, -1.4, 0.4]]) this.mesh("gold_bars", x, y, zz, r, 1, g); }
        if (key === "secret") { const c = this.mesh("big_coin", 0, 2.4, 0.6, 0, 1.5, g); c.rotation.set(Math.PI / 2, 0, Math.PI); c.name = "halo"; for (const x of [-3.4, 3.4]) { this.mesh("giant_shell", x, 0, 0.4, Math.PI, 1, g); this.mesh("gold_bars", x * 0.7, 0, -0.4, x, 1, g); } }
        this.root.add(g);
      }
    }
    // whoever goes exploring sets something off: coins by the gold, spray by the boat, bubbles under water
    if (key) for (const p of people) if (p.z > 5.6 && Math.abs(p.x) < 4.5 && Math.random() < dt * 3) {
      if (key === "sunk") this.fx.bubble(V.set(p.x, p.y + 1.6, p.z).clone()); else if (key === "saved") this.fx.splash(V.set(p.x, p.y + 0.1, p.z + 0.5).clone(), 4); else this.fx.coins(V.set(p.x, p.y + 2.6, p.z).clone(), 4);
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

  private scales: { group: THREE.Group; beam: THREE.Mesh; pans: THREE.Group[]; chips: THREE.Mesh; plates: THREE.Group; hatch: THREE.Group; flaps: THREE.Object3D[]; tilt: number } | null = null;
  /** The scales weigh the till against the bill, the floor carries the two buttons of the last decision, and a trapdoor waits. */
  private updateGrotto(s: GameState | null, now: number, dt: number, time: number) {
    const on = s && (s.phase === "payday" || s.phase === "finale" || s.phase === "coin" || s.phase === "result" || s.phase === "sinking");
    if (!on) { if (this.scales) this.scales.group.visible = false; return; }
    const g = (this.scales ??= this.buildScales());
    g.group.visible = !(s.last && !s.paidAt && s.phase === "payday"); // the wheel stands in front of it
    const money = s.phase === "payday" && s.paidAt && s.lastBill ? s.lastBill.surplus + (s.lastBill.paid ? s.lastBill.amount : 0) : s.money;
    const bill = s.phase === "payday" && s.paidAt && s.lastBill ? s.lastBill.amount : s.bill;
    // the pans settle as the hands go to the lever: at first they only tremble
    const crew = Math.max(1, s.players.filter((p) => !p.asleep).length), sure = s.phase !== "payday" || s.paidAt ? 1 : 0.15 + 0.85 * Math.min(1, s.levers.length / crew);
    const want = Math.max(-1, Math.min(1, (money - bill) / Math.max(1, bill) * 2.5 + (money >= bill ? 0.25 : -0.25))) * 0.2 * sure;
    g.tilt += (want - g.tilt) * Math.min(1, dt * 2.2);
    const a = g.tilt + Math.sin(time * 3.1) * 0.012 * (1.2 - sure);
    g.beam.rotation.z = a;
    g.pans.forEach((p, i) => { const x = i ? 2.6 : -2.6; p.position.set(x * Math.cos(a), x * Math.sin(a), 0); });
    const fill = Math.max(0, Math.min(1.6, money / Math.max(1, bill)));
    g.chips.visible = fill > 0.01; g.chips.scale.set(0.45 + 0.4 * Math.min(1, fill), Math.max(0.12, fill * 0.8), 0.45 + 0.4 * Math.min(1, fill));
    g.plates.visible = s.phase === "finale";
    if (s.phase === "payday" && s.paidAt && s.lastBill?.paid) { // confetti, and the lady at the desk is fuming
      if (Math.random() < dt * 30) this.fx.burst(V.set((Math.random() - 0.5) * 9, FINALE_Y + 4.5, (Math.random() - 0.5) * 7).clone(), 6, ["#FF6B57", "#FFC53A", "#18A999", "#C9A2FF", "#FFF2DC"][Math.floor(Math.random() * 5)], 1.2);
      if (Math.random() < dt * 5) this.fx.burst(V.set(GROTTO.desk.x + (Math.random() - 0.5) * 0.7, FINALE_Y + 2.5, GROTTO.desk.z).clone(), 2, "#FF4A3A", 0.6);
    }
    const open = s.phase === "sinking" ? clamp01((now - (s.phaseUntil - TIMING.sinking)) / 0.35) : 0;
    g.hatch.visible = s.phase === "sinking" || s.phase === "payday";
    g.flaps.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * open * 1.7; });
  }
  private buildScales() {
    const y = FINALE_Y, at = GROTTO.scales, group = new THREE.Group(); this.root.add(group);
    const part = (name: string, x: number, py: number, z: number, parent: THREE.Object3D) => { const m = new THREE.Mesh(proc(name, 0), this.mat); m.position.set(x, py, z); m.castShadow = true; parent.add(m); return m; };
    const beam = part("g_beam", at.x, y + 3.45, at.z, group), arm = new THREE.Group(); arm.position.set(at.x, y + 3.45, at.z); group.add(arm);
    const pans = [new THREE.Group(), new THREE.Group()];
    for (const p of pans) { arm.add(p); part("g_pan", 0, 0, 0, p); }
    part("g_weight", 0, -1.83, 0, pans[1]);
    const stack: { geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }[] = [], colors = ["#FF6B57", "#FFC53A", "#18A999", "#3E9BE0", "#FFF2DC"];
    for (let i = 0; i < 130; i++) { const a = i * 2.39996, r = 0.78 * Math.sqrt(i / 130), h = (1 - r) * 0.95; stack.push({ geo: primitive(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 10), colors[i % 5], "matte"), matrix: new THREE.Matrix4().makeRotationFromEuler(E.set(Math.sin(i) * 0.3, 0, Math.cos(i * 1.7) * 0.3)).setPosition(Math.cos(a) * r, 0.04 + h * (((i * 7) % 10) / 10), Math.sin(a) * r) }); }
    const chips = new THREE.Mesh(merge(stack), this.mat); chips.position.y = -1.84; chips.castShadow = true; pans[0].add(chips);
    for (const p of stack) p.geo.dispose(); this.own.push(chips.geometry);
    // the two buttons on the floor, each with a board behind it
    const plates = new THREE.Group(); group.add(plates);
    for (const p of GROTTO.plates) {
      const color = p.coin ? "#F2543D" : "#18A999";
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(GROTTO.plate, GROTTO.plate + 0.12, 0.1, 36), new THREE.MeshBasicMaterial({ color })); disc.position.set(p.x, y + 0.05, p.z);
      const c = document.createElement("canvas"); c.width = 640; c.height = 240; const g = c.getContext("2d")!;
      g.fillStyle = color; g.fillRect(0, 0, 640, 240); g.strokeStyle = "#FFF2DC"; g.lineWidth = 14; g.strokeRect(14, 14, 612, 212); g.fillStyle = "#FFF2DC"; g.textAlign = "center"; g.textBaseline = "middle";
      const text = p.coin ? T.phases.finaleCoin : T.phases.finalePay; let size = 96;
      do g.font = `${size}px AbsaufenDisplay, serif`; while (g.measureText(text).width > 560 && (size -= 4) > 30); g.fillText(text, 320, 124);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const board = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.86), new THREE.MeshBasicMaterial({ map: tex })); board.position.set(p.x * 1.12, y + 2.35, p.z - 1.3);
      plates.add(disc, board); this.own.push(disc.geometry, disc.material, board.geometry, board.material, tex);
    }
    // a trapdoor in front of the lever: two flaps over a dark hole
    const hatch = new THREE.Group(); hatch.position.set(0, y + 0.012, 2.4); group.add(hatch);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#0B1A26" })); hatch.add(hole); this.own.push(hole.geometry, hole.material);
    const flaps = [-1, 1].map((side) => { const pivot = new THREE.Group(); pivot.position.set(side * 2.1, 0.02, 0); const door = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.07, 2.6), new THREE.MeshBasicMaterial({ color: "#6B4A2E" })); door.position.x = -side * 1.05; pivot.add(door); hatch.add(pivot); this.own.push(door.geometry, door.material); return pivot; });
    return { group, beam, pans, chips, plates, hatch, flaps, tilt: 0 };
  }

  private cheered = 0;
  /** The quarter shows that the crew is getting on: bunting and the newspaper with their names, later a red carpet. */
  private success(state: GameState) {
    const tier = !state.day ? 0 : state.day.round >= 4 ? 2 : 1;
    if (tier <= this.cheered) return;
    for (let i = this.cheered + 1; i <= tier; i++) { const m = new THREE.Mesh(proc(i === 1 ? "q_cheer" : "q_fame", 0), this.mat); m.castShadow = true; this.root.add(m); }
    if (!this.cheered) this.newspaper(state.players.map((p) => p.name).join(", "));
    this.cheered = tier;
  }
  private newspaper(names: string) {
    const c = document.createElement("canvas"); c.width = 640; c.height = 420; const g = c.getContext("2d")!;
    g.fillStyle = "#FBF1D8"; g.fillRect(0, 0, 640, 420); g.fillStyle = "#17303C"; g.textAlign = "center"; g.textBaseline = "middle";
    const fit = (text: string, size: number, y: number) => { do g.font = `${size}px AbsaufenDisplay, serif`; while (g.measureText(text).width > 590 && (size -= 3) > 18); g.fillText(text, 320, y); };
    fit(T.quarter.paper, 76, 62); g.fillRect(30, 112, 580, 5); g.fillRect(30, 124, 580, 2);
    fit(fmt(T.quarter.head, { names }), 52, 180);
    g.fillStyle = "#8E8494"; for (let col = 0; col < 3; col++) for (let row = 0; row < 8; row++) g.fillRect(36 + col * 196, 236 + row * 20, row === 7 ? 110 : 176, 8);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.25), new THREE.MeshBasicMaterial({ map: tex })), post = new THREE.Mesh(new THREE.BoxGeometry(2.06, 1.4, 0.1), new THREE.MeshBasicMaterial({ color: "#5A3522" }));
    sheet.position.set(-1.6, 1.55, 1.66); post.position.set(-1.6, 1.55, 1.6); this.root.add(post, sheet);
    for (const x of [-2.4, -0.8]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), post.material); leg.position.set(x, 0.45, 1.6); this.root.add(leg); this.own.push(leg.geometry); }
    this.own.push(tex, sheet.geometry, sheet.material, post.geometry, post.material);
  }

  private clear() { this.town?.dispose(); this.town = null; this.wrecks?.dispose(); this.wrecks = null; this.fair?.dispose(); this.fair = null; this.flock?.dispose(); this.flock = null; this.garage?.dispose(); this.garage = null; for (const t of this.tags) t.dispose(); this.tags = [];
    this.spice?.dispose(); this.spice = null; this.cheered = 0; this.scales = null;
    for (const o of this.own) o.dispose(); this.own = [];
    for (const m of this.auras.values()) m.removeFromParent(); this.auras.clear();
    this.root.clear(); this.goods = []; this.boat = this.plank = this.steamer = this.coin = null; this.office = this.ending = null; this.endingKey = ""; this.ride = this.bob = 0; this.handle = this.stamp = null; this.fish = [];
  }
  dispose() { this.clear(); this.auraGeo.dispose(); this.poolGeo.dispose(); this.wallGeo.dispose(); this.poolMat.mic.dispose(); this.poolMat.figure.dispose(); this.auraMat.mic.dispose(); this.auraMat.figure.dispose(); this.root.removeFromParent(); }
}
const E = new THREE.Euler(), ID = new THREE.Matrix4();
