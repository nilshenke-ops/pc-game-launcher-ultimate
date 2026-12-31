// What changes in the town: marks over the boards with work, beds for everybody on board, lost things, names over the doors.
import { merge, type Assets } from "./assets";
import * as THREE from "three";
import { BEDS, bedStands, boardOf, CITY_HOUSES, LANDMARKS } from "../../shared/city";
import { HIDES, running } from "../../shared/errands";
import type { GameState } from "../../shared/protocol";
import { T } from "../i18n";
import { CARTS, cartAt, moverAt, WALKS } from "../../shared/traffic";
import { FAR, proc } from "./kit";
import { TextSprite } from "./materials";

export class Town {
  private root: THREE.Object3D;
  private marks: THREE.Mesh[][]; private beds: THREE.Mesh[]; private lost: THREE.Mesh[]; private names: TextSprite[]; private carts: THREE.Mesh[]; private sails: THREE.Mesh; private folk: THREE.Mesh[]; private limbs: THREE.Mesh[][]; private pace: number[] = WALKS.map(() => 0);
  private forms = new Map<THREE.Mesh, [near: THREE.BufferGeometry, far: THREE.BufferGeometry]>();
  constructor(make: (name: string) => THREE.Mesh, root: THREE.Object3D, private rich: boolean) {
    this.root = root;
    this.marks = CITY_HOUSES.map((h) => [1, 2, 3].map((n) => { const m = make(`jobmark${n}`), b = boardOf(h); m.position.set(b.x, 1.75, b.z); m.visible = false; return m; }));
    const mill = LANDMARKS.find((l) => l.id === "windmill")!; this.sails = make("sails"); this.sails.position.set(mill.x, mill.h - 1.9, mill.z + mill.w * 0.5);
    this.carts = CARTS.map(() => make("buggy")); this.folk = WALKS.map((_, i) => make(`walkbody${i}`));
    // legs at the hips, arms at the shoulders: left, right, left, right
    this.limbs = this.folk.map((body, i) => ([["walkleg", 0.16, 0.42], ["walkleg", -0.16, 0.42], [`walkarm${i}`, 0.33, 1.12], [`walkarm${i}`, -0.33, 1.12]] as const).map(([n, x, y]) => { const m = make(n); m.position.set(x, y, 0); body.add(m); return m; }));
    this.carts.forEach((m) => this.forms.set(m, [m.geometry, proc("buggy", FAR)])); this.folk.forEach((m, i) => this.forms.set(m, [m.geometry, proc(`walker${i}`, FAR)]));
    this.beds = BEDS.map((b) => { const m = make("bed"); m.position.set(b.x, 0.03, b.z); return m; });
    this.lost = HIDES.map((h) => { const m = make("lost"); m.position.set(h.x, 0, h.z); m.visible = false; return m; });
    this.names = CITY_HOUSES.map((h) => { const t = new TextSprite({ size: 0.34, back: "#FFF2DC", color: "#17303C", border: h.roof }); t.set(T.city.places[h.id]); t.position.set((h.x0 + h.x1) / 2, 2.98, h.z1 + 1.35); this.root.add(t); return t; });
  }
  /** The fine carts from Blender, with their wheels and somebody at the helm. */
  dress(assets: Assets) {
    if (!assets.has("v_cart")) return; const at = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
    this.cart = merge([{ geo: assets.geometry("v_cart") }, ...[-0.66, 0.66].flatMap((x) => [-0.8, 0.8].map((z) => ({ geo: assets.geometry("v_wheel"), matrix: at(x, 0.31, z) }))), { geo: proc("cart_driver", 0), matrix: at(0.3, 0.3, 0.2) }]); for (const m of this.carts) this.forms.set(m, [this.cart, this.cart]);
  }
  private cart: THREE.BufferGeometry | null = null;
  update(s: GameState, time: number, dt: number, now: number, me: { x: number; z: number } | null) {
    this.sails.rotation.z = -now * 0.55;
    this.carts.forEach((m, i) => { const c = cartAt(i, now); m.position.set(c.x, Math.abs(Math.sin(now * 9 + i)) * 0.025, c.z); m.rotation.set(0, c.yaw, Math.sin(now * 5 + i * 2) * 0.018); });
    this.folk.forEach((m, i) => { // they walk; whoever stops looks at somebody close by
      const w = moverAt(WALKS[i], now, WALKS[i].offset), step = now * 7 + i * 1.7, near = me && Math.hypot(me.x - w.x, me.z - w.z) < 1.8; let yaw = w.yaw; if (near && !w.go) yaw = Math.atan2(me!.x - w.x, me!.z - w.z);
      const go = (this.pace[i] += (w.go - this.pace[i]) * Math.min(1, dt * 5)), l = this.limbs[i], sw = Math.sin(step), hello = near && !w.go ? 1 : 0; m.position.set(w.x, Math.abs(Math.cos(step)) * 0.045 * go, w.z);
      l[0].rotation.x = -sw * 0.62 * go; l[1].rotation.x = sw * 0.62 * go; l[2].rotation.x = sw * 0.5 * go; l[3].rotation.x = -sw * 0.5 * go; l[2].rotation.z = 0.2 + Math.sin(now * 1.7 + i) * 0.02; l[3].rotation.z += ((hello ? -2.5 + Math.sin(now * 10) * 0.35 : -0.2 - Math.sin(now * 1.7 + i) * 0.02) - l[3].rotation.z) * Math.min(1, dt * 9); /* whoever stops beside you waves */ let turn = yaw - m.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); m.rotation.set(w.go ? 0.05 : Math.sin(now * 1.6 + i) * 0.03, m.rotation.y + turn * Math.min(1, dt * 7), Math.sin(step) * 0.05 * go);
    });
    const e = s.errand, job = running(e), crew = s.players.length;
    if (me) for (const [m, [near, far]] of this.forms) { const close = Math.hypot(m.position.x - me.x, m.position.z - me.z) < (this.rich ? 20 : 9); m.geometry = close ? near : far; m.castShadow = close; for (const c of m.children) c.visible = close; }
    CITY_HOUSES.forEach((h, i) => { const o = e?.state === "open" ? e.offers.find((x) => x.shop === h.id) : undefined; this.marks[i].forEach((m, n) => { m.visible = o?.stars === n + 1; if (m.visible) { m.rotation.y += dt * 1.6; m.position.y = 1.72 + Math.sin(time * 2.4 + i) * 0.08; } }); });
    this.beds.forEach((m, i) => { m.visible = bedStands(i, crew); });
    this.lost.forEach((m, i) => { m.visible = e?.state === "run" && job?.work === "find" && e.left.includes(i); if (m.visible) m.rotation.y = time * 1.2 + i; });
  }
  /** Everybody who is on the move in the streets, for the shadows on the ground. */
  shadows(put: (x: number, y: number, z: number, size: number, long: number) => void) { for (const m of this.folk) put(m.position.x, m.position.y, m.position.z, 1.05, 1.05); for (const m of this.carts) { const side = Math.abs(Math.sin(m.rotation.y)) > 0.7; put(m.position.x, 0, m.position.z, side ? 3.6 : 2.2, side ? 2.2 : 3.6); } }
  dispose() { this.cart?.dispose(); for (const t of this.names) t.dispose(); }
}
