// The console of a table: number pad, the red button under its flap, three big buttons, a bright screen and the brass
// plate with the odds. What can be pressed and where comes from shared/spots.ts; here it only gets a body.
import { chestFactor, fieldPays, laneFactor, towerPays } from "../../shared/ways";
import * as THREE from "three";
import { slanted } from "./slant";
import { BOILER, COLORS, minesFactor, type GameId } from "../../shared/balance";
import { deskAt, LEAN } from "../../shared/level";
import type { Desk, TableState } from "../../shared/protocol";
import { ALL, BIG, bigs, CRANK, FIELDS, FLAG, FUSE, KEYS, PANEL, POKER_LEVER, PUMP, stakeOf, VALVE, wayOf, type Purse } from "../../shared/spots";
import { factor, fmt, gameName, money, odds, T, wayName } from "../i18n";
import { merge, primitive, type Part } from "./assets";
import { PAL } from "./materials";
import { Board, GOLD, label, TEXT, type ViewCtx } from "./tableview";

const PX = 800, W = PANEL.w * 2, H = PANEL.len, NK = 24, TILT = Math.atan2(-PANEL.back, PANEL.rise);
const INK = "#1B2A30", TONES = ["#2FB886", "#3E9BE0", "#F0745A"];
/** Order of the parts in the button mesh: keys, the red one, three big ones. */
const RED_AT = KEYS.length, BIG_AT = RED_AT + 1;
export const keyIndex = (id: string) => { const k = KEYS.findIndex((x) => x.id === id); return k >= 0 ? k : id === "dall" ? RED_AT : /^a[123]$/.test(id) ? BIG_AT + Number(id[1]) - 1 : -1; };

function rounded(w: number, h: number, r: number) {
  const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  return s;
}
/** All buttons of a console in one mesh; every vertex knows its button, so each one can go down on its own. */
function buttons(): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], id: number[] = [];
  const put = (shape: THREE.Shape, u: number, v: number, n: number, tall: number) => {
    const b = 0.007, g = new THREE.ExtrudeGeometry(shape, { depth: tall, bevelEnabled: true, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 }), p = g.getAttribute("position"), m = g.getAttribute("normal");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + u, y = p.getY(i) + v, nz = m.getZ(i), ny = m.getY(i), shade = nz > 0.9 ? 1 : 0.62 + 0.28 * Math.max(0, nz) + 0.12 * ny;
      pos.push(x, y, p.getZ(i)); uv.push((x + PANEL.w) / W, y / H); col.push(shade, shade, shade); id.push(n);
    }
    g.dispose();
  };
  KEYS.forEach((k, i) => put(rounded(k.w, k.h, 0.014), k.u, k.v, i, 0.02));
  const c = new THREE.Shape(); c.absarc(0, 0, ALL.r * 0.86, 0, Math.PI * 2); put(c, ALL.u, ALL.v, RED_AT, 0.034);
  BIG.v.forEach((v, i) => put(rounded(BIG.w, BIG.h, 0.024), BIG.u, v, BIG_AT + i, 0.03));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("aKey", new THREE.Float32BufferAttribute(id, 1));
  return g;
}
const at = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
const box = (w: number, h: number, d: number, color: string, m: THREE.Matrix4, kind: "matte" | "brass" | "glow" = "matte"): Part => ({ geo: primitive(new THREE.BoxGeometry(w, h, d), color, kind), matrix: m });
const rod = (r: number, h: number, color: string, m: THREE.Matrix4, kind: "matte" | "brass" | "glow" = "matte", n = 14): Part => ({ geo: primitive(new THREE.CylinderGeometry(r, r, h, n), color, kind), matrix: m });
const ball = (r: number, color: string, m: THREE.Matrix4, kind: "matte" | "brass" | "glow" = "matte"): Part => ({ geo: primitive(new THREE.SphereGeometry(r, 16, 12), color, kind), matrix: m });
const torus = (r: number, t: number, color: string, m: THREE.Matrix4, kind: "matte" | "brass" = "matte"): Part => ({ geo: primitive(new THREE.TorusGeometry(r, t, 8, 26), color, kind), matrix: m });

/** A colour of its own for every game, so the consoles are easy to tell apart. */
export const DESK_COLOR: Record<GameId, string> = {
  boiler: "#C8473A", cannon: "#2C7FA8", slots: "#B8408C", crabs: "#E07B3A", allin: "#C8473A", dice: "#6B4FB0", chests: "#9A6A2C", blackjack: "#1F8A6D", roulette: "#A33A5C", helm: "#2467A8",
  baccarat: "#8C3FA0", poker: "#2A6FB5", crossing: "#1E93A6", keno: "#D0608A", tower: "#5B54B8", plinko: "#2AA7C4", depth: "#23589A", craps: "#C25A34", mines: "#4E7A3A",
};
const PLATE = { w: 0.46, h: 0.58, px: 640, y: 0.53 };
function body(game: GameId, vip = false): THREE.BufferGeometry {
  const c = vip ? "#D9A62E" : DESK_COLOR[game], dark = `#${new THREE.Color(c).multiplyScalar(0.45).getHexString()}`, [cx, cz] = deskAt(game), top = PANEL.y + PANEL.rise * H, back = PANEL.front - PANEL.back * H;
  const mid = [0, PANEL.y + PANEL.rise * H / 2, PANEL.front - PANEL.back * H / 2];
  const l: Part[] = [
    box(W + 0.02, 0.1, 0.46, dark, at(0, 0.05, 0.01)), box(W - 0.12, 0.84, 0.36, c, at(0, 0.48, 0)), box(W - 0.02, 0.07, 0.42, PAL.brass, at(0, 0.9, 0.02), "brass"),
    box(W, 0.05, H + 0.02, dark, at(0, mid[1] - 0.034, mid[2] - 0.016, TILT + Math.PI / 2)), box(W + 0.05, 0.05, 0.035, PAL.brass, at(0, PANEL.y - 0.012, PANEL.front + 0.012), "brass"),
    ...[-1, 1].map((s) => box(0.03, 0.05, H + 0.03, PAL.brass, at(s * (PANEL.w + 0.008), mid[1] - 0.012, mid[2] - 0.006, TILT + Math.PI / 2), "brass")),
    box(W + 0.04, 0.56, 0.05, dark, at(0, top + 0.25, back - 0.075, -0.16)), ...[-1, 1].map((s) => rod(0.03, 0.6, PAL.brass, at(s * (PANEL.w + 0.03), top + 0.24, back - 0.07, -0.16), "brass")),
    ...[-1, 1].map((s) => ball(0.055, "#FFE2A0", at(s * (PANEL.w + 0.03), top + 0.57, back - 0.12), "glow")), torus(ALL.r * 1.05, 0.008, PAL.brass, at(ALL.u, PANEL.y + ALL.v * PANEL.rise, PANEL.front - ALL.v * PANEL.back, TILT), "brass"),
  ];
  for (const p of l) p.matrix!.premultiply(at(cx, 0, cz));
  return merge(l);
}
/** The brass plate with the odds is screwed to the front of the console: nothing to walk through, and no field of the table behind it. */
export const plateAt = (game: GameId): [number, number, number] => { const [cx, cz] = deskAt(game); return [cx, PLATE.y, cz + 0.235]; };
/** The word on the brass plate: name, one sentence, all chances. */
function plate(g: CanvasRenderingContext2D, w: number, h: number, game: GameId, way = 0) {
  const r = g.createLinearGradient(0, 0, w, h); r.addColorStop(0, "#F3D58A"); r.addColorStop(0.45, "#D9AE55"); r.addColorStop(0.6, "#F0CF80"); r.addColorStop(1, "#C79A44");
  g.fillStyle = r; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 34); g.fill(); g.strokeStyle = "#7A5520"; g.lineWidth = 8; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 24); g.stroke();
  g.fillStyle = "#8A6428"; for (const [x, y] of [[40, 40], [w - 40, 40], [40, h - 40], [w - 40, h - 40]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  const ink = "#3A2508", max = w - 92; let px = 68; g.textBaseline = "middle"; g.textAlign = "center"; g.fillStyle = ink;
  do { g.font = `${px}px AbsaufenDisplay, serif`; px -= 3; } while (g.measureText(gameName(game)).width > max - 40 && px > 24);
  g.fillText(gameName(game), w / 2, 82);
  let y = 140; y = wrap(g, T.games[game][1], w / 2, y, 36, max, ink) + 14; if (wayName(game, way)) { g.fillStyle = "#8A2E1E"; g.beginPath(); g.roundRect(w / 2 - 170, y - 2, 340, 56, 28); g.fill(); label(g, wayName(game, way), w / 2, y + 26, 38, "#FFF3D0", 310); y += 74; }
  g.fillStyle = "rgba(90,60,16,.45)"; g.fillRect(60, y - 8, w - 120, 4); y += 24;
  const lines = odds(game, way); let size = 42;
  const tall = (s: number) => { g.font = TEXT(s); return lines.reduce((n, t) => n + rows(g, t, max).length * s * 1.24 + s * 0.35, 0); };
  while (size > 15 && y + tall(size) > h - 44) size--;
  for (const t of lines) y = wrap(g, t, w / 2, y, size, max, ink) + size * 0.35;
}
/** Breaks a text into lines; writing without spaces is broken between any two signs. */
export function rows(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = /[\u3040-\u30ff\u4e00-\u9fff]/.test(text) ? [...text] : text.split(/(?<= )/), out: string[] = [""];
  for (const w of words) { const n = out[out.length - 1] + w; if (g.measureText(n.trim()).width > max && out[out.length - 1]) out.push(w); else out[out.length - 1] = n; }
  return out.map((x) => x.trim());
}
function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, max: number, color: string): number {
  g.font = TEXT(px); const l = rows(g, text, max); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = color;
  l.forEach((t, i) => g.fillText(t, x, y + (i + 0.5) * px * 1.24)); return y + l.length * px * 1.24;
}

interface Gear { mesh: THREE.Object3D; move(k: number, turns: number): void }
/** The things a hand can use that the models of the tables do not have yet. */
function gearOf(c: ViewCtx, game: GameId): Record<string, Gear> {
  const mesh = (key: string, parts: () => Part[], x: number, y: number, z: number) => { const m = new THREE.Mesh(c.sheets.shared(`gear:${key}`, () => merge(parts())), c.mat); m.position.set(x, y, z); m.castShadow = true; return m; };
  const lever = (key: string, p: { x: number; y: number; z: number }, color: string): Gear => {
    const foot = mesh("foot", () => [rod(0.09, 0.05, PAL.brass, at(0, 0, 0), "brass"), rod(0.035, 1, "#6A5136", at(0, -0.5, 0))], p.x, p.y - 0.28, p.z);
    const arm = mesh(key, () => [rod(0.022, 0.46, PAL.brass, at(0, 0.23, 0), "brass"), ball(0.075, color, at(0, 0.48, 0))], 0, 0, 0); foot.add(arm);
    return { mesh: foot, move: (k) => { arm.rotation.x = -0.35 + k * 1.5; } };
  };
  const out: Record<string, Gear> = {};
  if (game === "boiler") {
    const m = mesh("valve", () => [torus(0.2, 0.032, "#FF5A43", at(0, 0, 0)), ...[0, 1, 2, 3].map((i) => rod(0.018, 0.38, "#FF5A43", at(0, 0, 0, 0, 0, (i * Math.PI) / 4))), ball(0.055, PAL.brass, at(0, 0, 0.02), "brass"), rod(0.03, 0.3, PAL.brass, at(0, 0, -0.15, Math.PI / 2), "brass")], VALVE.x, VALVE.y, VALVE.z);
    out.valve = { mesh: m, move: (k, n) => { m.rotation.z = -(n + k) * 2.2; m.scale.setScalar(1 + k * 0.08); } };
  }
  if (game === "cannon") {
    out.go = lever("fuse", FUSE, "#FF5A43");
    FIELDS.cannon!.forEach((f, i) => { const m = mesh(`pedal${i}`, () => [box(0.5, 0.05, 0.3, ["#F2694B", "#2F9E97", "#FFF6E0"][i], at(0, 0, 0)), box(0.52, 0.05, 0.03, PAL.brass, at(0, -0.01, 0.15), "brass"), rod(0.015, 0.5, PAL.brass, at(0, -0.02, -0.15, 0, 0, Math.PI / 2), "brass")], f.x, f.y - 0.04, f.z); out[`f${i}`] = { mesh: m, move: (k) => { m.rotation.x = 0.22 - k * 0.3; } }; });
  }
  if (game === "poker") out.go = out.draw = lever("swap", POKER_LEVER, "#3E9BE0");
  if (game === "crabs") {
    const m = mesh("flag", () => [rod(0.018, 0.62, "#6A5136", at(0, 0.05, 0)), ...[0, 1, 2, 3].flatMap((x) => [0, 1, 2].map((y) => box(0.07, 0.07, 0.008, (x + y) % 2 ? "#FFF6E0" : INK, at(0.05 + x * 0.07, 0.18 + y * 0.07, 0))))], FLAG.x, FLAG.y - 0.16, FLAG.z);
    out.go = { mesh: m, move: (k) => { m.rotation.z = -k * 1.5; } };
    FIELDS.crabs!.forEach((f, i) => { const b = mesh("bowl", () => [rod(0.1, 0.05, PAL.brass, at(0, 0, 0), "brass"), ...[0, 1, 2, 3, 4].map((n) => ball(0.032, "#FFB36B", at(Math.cos(n * 1.3) * 0.045, 0.035, Math.sin(n * 1.3) * 0.045)))], f.x, f.y - 0.02, f.z); out[`f${i}`] = { mesh: b, move: (k) => { b.position.y = f.y - 0.02 + k * 0.07; b.rotation.z = -k * 0.7; } }; });
  }
  if (game === "plinko") {
    const base = mesh("pump", () => [rod(0.13, 0.05, INK, at(0, -0.4, 0)), rod(0.075, 0.42, "#3E9BE0", at(0, -0.18, 0)), rod(0.082, 0.03, PAL.brass, at(0, 0.03, 0), "brass"), rod(0.035, 0.7, "#6A5136", at(0, -0.7, 0))], PUMP.x, PUMP.y, PUMP.z), h = mesh("pumpgrip", () => [rod(0.016, 0.3, PAL.brass, at(0, 0.05, 0), "brass"), rod(0.028, 0.3, "#F0745A", at(0, 0.2, 0, 0, 0, Math.PI / 2))], 0, 0, 0); base.add(h);
    out.pump = { mesh: base, move: (k) => { h.position.y = -k * 0.17; } };
  }
  if (game === "depth") {
    const m = mesh("crank", () => [rod(0.1, 0.06, PAL.brass, at(0, 0, 0, Math.PI / 2), "brass"), box(0.05, 0.3, 0.03, "#6A5136", at(0, 0.12, 0.05)), rod(0.03, 0.12, "#F0745A", at(0, 0.25, 0.11, Math.PI / 2))], CRANK.x, CRANK.y, CRANK.z), post = mesh("crankpost", () => [rod(0.04, 1.2, "#6A5136", at(0, 0, 0))], 0, -0.6, -0.05); void post;
    const g = new THREE.Group(); g.position.copy(m.position); m.position.set(0, 0, 0); g.add(m, post); out.crank = { mesh: g, move: (k, n) => { m.rotation.z = n * 1.2 + k * 1.2; } };
  }
  return out;
}

export class DeskView {
  private keys: THREE.Mesh; private mat: THREE.MeshBasicMaterial; private press = new Float32Array(NK); private want = new Float32Array(NK); private hotAt = { value: -1 };
  private tex: THREE.CanvasTexture; private g: CanvasRenderingContext2D; private face = "";
  private screen = new Board(W, W * 0.54, 480, 260); private plate: THREE.Mesh; private lid: THREE.Mesh; private gear: Record<string, Gear>;
  private pulse = new Map<string, number>(); private turns = new Map<string, number>(); private group = new THREE.Group();
  private open = 0; private big = 0; private history: { text: string; good: boolean }[] = []; private was = "idle"; private shownAt = 0;
  /** what the hand holds right now: a lever that is half pulled */
  grip: { id: string; k: number } | null = null;
  /** the brass plate is being read */ reading = false;
  constructor(private c: ViewCtx, private game: GameId, root: THREE.Group, private vip = false) {
    const [cx, cz] = deskAt(game), top = PANEL.y + PANEL.rise * H, back = PANEL.front - PANEL.back * H, s = c.sheets;
    const solid = new THREE.Mesh(s.shared(`desk:${game}:${vip}`, () => body(game, vip)), c.mat); solid.castShadow = solid.receiveShadow = true;
    // the console stays upright, also at a table that is tipped toward the player
    const upright = new THREE.Group();
    if (LEAN[game]) { const at = root.position; upright.matrixAutoUpdate = false; upright.matrix.copy(root.matrix).invert().multiply(new THREE.Matrix4().makeTranslation(at.x, at.y, at.z)); }
    upright.add(solid, this.group); root.add(upright);
    const cv = document.createElement("canvas"); cv.width = Math.round(W * PX); cv.height = Math.round(H * PX); this.g = cv.getContext("2d")!; this.tex = new THREE.CanvasTexture(cv); this.tex.colorSpace = THREE.SRGBColorSpace; slanted(this.tex);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, vertexColors: true, toneMapped: false });
    this.mat.onBeforeCompile = (o) => {
      o.uniforms.uPress = { value: this.press }; o.uniforms.uHot = this.hotAt;
      o.vertexShader = `attribute float aKey; uniform float uPress[${NK}]; uniform float uHot; varying float vHot; varying float vDim;\n${o.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\n int k = int(aKey + 0.5); float d = uPress[k]; vHot = abs(aKey - uHot) < 0.5 ? 1.0 : 0.0; vDim = step(0.55, d) * step(d, 0.65); transformed.z -= d > 1.5 ? 0.08 : d * 0.026 - vHot * (1.0 - min(1.0, d)) * 0.01;");
      o.fragmentShader = `varying float vHot; varying float vDim;\n${o.fragmentShader}`.replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), 0.1 * vHot) * (1.0 - 0.55 * vDim);");
    };
    this.mat.customProgramCacheKey = () => "desk";
    this.keys = new THREE.Mesh(s.shared("desk:keys", buttons), this.mat); this.keys.position.set(cx, PANEL.y, cz + PANEL.front); this.keys.rotation.x = TILT; this.keys.frustumCulled = true;
    this.lid = new THREE.Mesh(s.shared("desk:lid", () => { const g = new THREE.CylinderGeometry(ALL.r * 1.04, ALL.r * 1.08, 0.05, 20, 1); g.rotateX(Math.PI / 2); g.translate(0, -ALL.r, 0.028); return g; }), s.glass());
    this.lid.position.set(ALL.u, ALL.v + ALL.r, 0.02); this.keys.add(this.lid); this.lid.renderOrder = 3;
    this.screen.mesh.position.set(cx, top + 0.262, cz + back - 0.047); this.screen.mesh.rotation.x = -0.16;
    this.plate = new THREE.Mesh(s.shared("desk:plate", () => new THREE.PlaneGeometry(PLATE.w, PLATE.h)), s.material(`plate:${game}`, PLATE.px, Math.round((PLATE.px * PLATE.h) / PLATE.w), (g, w, h) => plate(g, w, h, game)));
    this.plate.material = (this.plate.material as THREE.Material).clone(); // each plate comes forward on its own
    this.gear = gearOf(c, game); for (const x of new Set(Object.values(this.gear))) root.add(x.mesh);
    this.group.add(this.keys, this.screen.mesh, this.plate);
  }
  /** Somebody pressed it, here or anywhere else. */
  private way = -1;
  /** Another way, another plate: it always shows the chances of the game that is set. */
  private paper(way: number) { if (way === this.way) return; this.way = way; const m = this.plate.material as THREE.MeshBasicMaterial; m.map = this.c.sheets.material(`plate:${this.game}:${way}`, PLATE.px, Math.round((PLATE.px * PLATE.h) / PLATE.w), (g, w, h) => plate(g, w, h, this.game, way)).map; m.needsUpdate = true; }
  hit(id: string) {
    const k = keyIndex(id); if (k >= 0) this.press[k] = Math.max(this.press[k], 1);
    this.pulse.set(id, 1); this.turns.set(id, (this.turns.get(id) ?? 0) + 1);
  }
  private moved(id: string) { return Math.max(this.pulse.get(id) ?? 0, this.grip?.id === id ? this.grip.k : 0); }
  tick(t: TableState, d: Desk, p: Purse, now: number, dt: number, far: number, hot: string, eye: THREE.PerspectiveCamera) {
    this.group.visible = far < 26; this.keys.visible = far < 13; this.plate.visible = far < 16;
    for (const [k, v] of this.pulse) { const n = v - dt * 4.5; if (n <= 0) this.pulse.delete(k); else this.pulse.set(k, n); }
    for (const [id, g] of Object.entries(this.gear)) if (id !== "crank" && (id !== "go" || !this.gear.draw || t.state !== "running") && (id !== "draw" || t.state === "running")) g.move(this.moved(id), this.turns.get(id) ?? 0);
    if (this.gear.crank) this.gear.crank.move(this.moved("up") - this.moved("down"), (this.turns.get("up") ?? 0) - (this.turns.get("down") ?? 0));
    if (this.gear.pump) this.gear.pump.move(this.moved("pump"), 0);
    this.record(t); this.paper(wayOf(t, d));
    if (this.keys.visible) {
      const open = !t.used && (t.state === "idle" || (t.state === "betting" && t.game !== "allin")), b = bigs(t, d);
      this.want.fill(open ? 0 : 0.6); this.want[RED_AT] = open ? 0 : 0.6; for (let i = 0; i < 3; i++) this.want[BIG_AT + i] = b.some((x) => x.id === `a${i + 1}`) ? 0 : 2;
      for (let i = 0; i < NK; i++) { const w = this.want[i]; if (w === 2 || this.press[i] > 1.5) this.press[i] = w; else this.press[i] += (w - this.press[i]) * Math.min(1, dt * 13); if (w === 0.6 && Math.abs(this.press[i] - 0.6) < 0.05) this.press[i] = 0.6; }
      this.hotAt.value = keyIndex(hot);
      this.open += ((d.flap && open ? 1 : 0) - this.open) * Math.min(1, dt * 12); this.lid.rotation.x = -this.open * 2.1;
      const face = b.map((x) => x.id + x.label + (x.m ?? "")).join() + (d.all ? "!" : "");
      if (face !== this.face) { this.face = face; this.paint(b, !!d.all); }
    }
    this.show(t, d, p, now);
    this.lookAtPlate(dt, eye);
  }
  private folded = 1; private fold = new THREE.Vector3(); private rest = new THREE.Vector3(); private near = new THREE.Vector3(); private turn = new THREE.Quaternion(); private lean = new THREE.Quaternion();
  /** Whoever looks at the rules gets them right before their eyes, as large as the picture allows: on every screen. */
  private lookAtPlate(dt: number, eye: THREE.PerspectiveCamera) {
    const a = plateAt(this.game); this.group.updateWorldMatrix(true, false);
    this.group.localToWorld(this.rest.set(a[0], a[1], a[2])); eye.getWorldPosition(this.near);
    const away = this.near.distanceTo(this.rest), to = this.rest.sub(this.near).normalize(), angle = to.angleTo(eye.getWorldDirection(this.near));
    this.reading = this.plate.visible && away < 3.4 && angle < (this.big > 0.5 ? 0.3 : 0.17);
    this.big += ((this.reading ? 1 : 0) - this.big) * Math.min(1, dt * 8); if (this.big < 0.002) this.big = 0;
    const m = this.plate.material as THREE.Material; m.depthTest = this.big < 0.05; this.plate.renderOrder = this.big < 0.05 ? 0 : 20;
    // a plate that would stick out of the picture folds up small, towards the table
    this.group.localToWorld(this.fold.set(a[0], a[1], a[2])).applyMatrix4(eye.matrixWorldInverse);
    const half = -this.fold.z * Math.tan((eye.fov * Math.PI) / 360) * eye.aspect, mid = half > 0.3 ? Math.abs(this.fold.x) / half : 0, wide = half > 0.3 ? PLATE.w / 2 / half : 0;
    const room = wide && mid + wide > 0.98 && mid - wide < 1 ? Math.max(0.3, Math.min(1, (0.98 - (mid - wide)) / (2 * wide))) : 1;
    this.folded += (room - this.folded) * Math.min(1, dt * 8);
    const k = this.folded + (1 - this.folded) * this.big; this.plate.scale.setScalar(k);
    this.plate.position.set(a[0] - ((1 - k) * PLATE.w) / 2, a[1], a[2]); this.plate.quaternion.setFromEuler(new THREE.Euler(-0.14, 0, 0));
    if (!this.big) return;
    const tan = Math.tan((eye.fov * Math.PI) / 360), dist = Math.max(PLATE.h / (1.34 * tan), PLATE.w / (1.34 * tan * eye.aspect));
    eye.getWorldPosition(this.near).addScaledVector(eye.getWorldDirection(this.rest), dist).addScaledVector(this.rest.set(0, 1, 0).applyQuaternion(eye.getWorldQuaternion(this.lean)), -tan * dist * 0.13); // below the display at the top
    this.group.worldToLocal(this.near); this.turn.copy(this.group.getWorldQuaternion(this.lean).invert()).multiply(eye.getWorldQuaternion(this.lean));
    this.plate.position.lerp(this.near, this.big); this.plate.quaternion.slerp(this.turn, this.big);
  }
  private paint(b: ReturnType<typeof bigs>, all: boolean) {
    const g = this.g, cw = this.g.canvas.width, ch = this.g.canvas.height, X = (u: number) => (u + PANEL.w) * PX, Y = (v: number) => ch - v * PX;
    g.fillStyle = "#20343A"; g.fillRect(0, 0, cw, ch);
    const field = (u: number, v: number, w: number, h: number, color: string) => { g.fillStyle = color; g.fillRect(X(u - w) - 3, Y(v + h) - 3, w * 2 * PX + 6, h * 2 * PX + 6); };
    const words: Record<string, string> = { dc: "C", dup: "+", dmin: T.desk.min, dq: "¼", dh: "½", dmax: T.desk.max };
    for (const k of KEYS) {
      const num = /^d\d$/.test(k.id), text = num ? k.id[1] : words[k.id];
      field(k.u, k.v, k.w, k.h, num ? "#FFF6E0" : k.id === "dc" ? "#F0745A" : k.id === "dup" ? "#8FD8CF" : "#FFCF6A"); label(g, text, X(k.u), Y(k.v), text.length > 2 ? 27 : 44, INK, k.w * 2 * PX - 10);
    }
    field(ALL.u, ALL.v, ALL.r, ALL.r, all ? "#FFE27A" : "#E8392E"); label(g, T.desk.all, X(ALL.u), Y(ALL.v), 30, all ? "#B0201A" : "#FFF6E0", ALL.r * 1.5 * PX);
    for (const x of b) {
      const v = BIG.v[Number(x.id[1]) - 1], y = Y(v); field(BIG.u, v, BIG.w, BIG.h, TONES[x.tone]);
      const text = x.label.startsWith("way:") ? wayName(this.game, Number(x.label.split(":")[2])) : T.desk[x.label] ?? x.label, max = BIG.w * 2 * PX - 22, sub = x.m === undefined ? "" : x.label === "mines" ? String(x.m) : `×${factor(x.m)}`;
      let px = sub ? 38 : 46; g.font = TEXT(px); while (px > 24 && g.measureText(text).width > max) { px -= 2; g.font = TEXT(px); }
      label(g, text, X(BIG.u), sub ? y - 17 : y, px, "#0E2024", max); if (sub) label(g, sub, X(BIG.u), y + 22, 34, "#0E2024", max);
    }
    this.tex.needsUpdate = true;
  }
  /** Remembers the last results of this table. */
  private record(t: TableState) {
    if (t.state === "show" && this.was !== "show") {
      const paid = t.bets.reduce((n, b) => n + (b.paid ?? 0), 0), put = t.bets.reduce((n, b) => n + b.amount, 0);
      const text = t.game === "roulette" ? String(t.result ?? "") : t.multiplier ? `×${factor(t.multiplier)}` : put ? `×${factor(Math.round((paid / put) * 100) / 100)}` : "";
      if (text) this.history = [...this.history, { text, good: paid > put }].slice(-6);
    }
    this.was = t.state;
  }
  private show(t: TableState, d: Desk, p: Purse, now: number) {
    if (now - this.shownAt < 0.12 && t.state === "running") return; this.shownAt = now;
    const stake = stakeOf(d, p), put = t.bets.reduce((n, b) => n + b.amount, 0), paid = t.bets.reduce((n, b) => n + (b.paid ?? 0), 0), left = Math.max(1, Math.ceil(t.until - now)), f = t.state === "running" ? this.chance(t, now) : 0;
    const hist = this.history.map((h) => h.text).join(), key = [t.state, t.flooded, t.used, stake, d.all, p.low, p.cap, t.limit, t.boosts, wayOf(t, d), put, paid, t.state === "betting" ? left : 0, f.toFixed(2), hist, t.bets.map((b) => `${b.pid}${b.amount}${b.pick}`).join(), T.desk.stake].join("|");
    this.screen.show(key, (g, w, h) => {
      const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, "#0C3A44"); r.addColorStop(1, "#07222A"); g.fillStyle = r; g.beginPath(); g.roundRect(0, 0, w, h, 26); g.fill();
      if (t.flooded) return label(g, T.desk.wet, w / 2, h / 2, 60, "#8FD8CF", w - 40);
      if (t.used) { g.font = TEXT(38); rows(g, T.table.usedUp, w - 50).forEach((x, i, a) => label(g, x, w / 2, h / 2 + (i - (a.length - 1) / 2) * 46, 38, "#FF9C85", w - 40)); return; }
      const people = () => { const m = new Map<string, number>(); for (const b of t.bets) m.set(b.pid, (m.get(b.pid) ?? 0) + (t.state === "show" ? (b.paid ?? 0) - b.amount : b.amount)); let x = 26; g.textBaseline = "middle"; for (const [pid, n] of m) { g.fillStyle = COLORS[this.c.color(pid)]; g.beginPath(); g.arc(x, h - 34, 13, 0, 7); g.fill(); g.font = TEXT(30); g.textAlign = "left"; g.fillStyle = PAL.cream; const s = `${n > 0 && t.state === "show" ? "+" : ""}${money(n)}`; g.fillText(s, x + 20, h - 32); x += 46 + g.measureText(s).width; } };
      const past = () => { let x = w - 22; g.textAlign = "right"; g.textBaseline = "middle"; g.font = TEXT(32); for (const e of [...this.history].reverse()) { g.fillStyle = e.good ? "#7FE6B4" : "#9DBDBF"; g.fillText(e.text, x, h - 26); x -= g.measureText(e.text).width + 16; if (x < 70) break; } };
      if (t.state === "idle" || t.state === "betting") {
        const sum = t.state === "betting", n = sum ? put : stake;
        label(g, d.all && !sum ? T.desk.all : [this.vip ? T.ways.line.vip : T.desk.stake, wayName(this.game, wayOf(t, d))].filter(Boolean).join(" · "), w / 2, 40, 38, d.all && !sum ? "#FF8C78" : this.vip ? "#FFE27A" : "#8FD8CF", w * 0.72); label(g, money(n), w / 2, 118, 104, GOLD, w - 40);
        if (sum) { g.fillStyle = "#F0745A"; g.beginPath(); g.arc(w - 48, 44, 34, 0, 7); g.fill(); label(g, String(left), w - 48, 44, 44, "#FFF6E0"); label(g, `+${money(stake)}`, w / 2, 182, 32, "#8FD8CF", w - 60); people(); }
        else { label(g, fmt(T.desk.range, { a: money(p.low), b: t.limit ? money(t.limit) : "∞" }) + (t.boosts ? ` ${"⚡".repeat(t.boosts)}` : ""), w / 2, this.history.length ? h - 72 : h - 44, 42, t.boosts ? "#FFE27A" : "#CFEDE6", w - 40); past(); }
        return;
      }
      if (t.state === "show") {
        const n = paid - put; label(g, n > 0 ? `+${money(n)}` : money(n), w / 2, h / 2 - 22, 120, n > 0 ? "#7FE6B4" : n < 0 ? "#FF8C78" : PAL.cream, w - 40); people(); return;
      }
      label(g, `${T.desk.stake} ${money(put)}`, w / 2, 36, 34, "#8FD8CF", w - 40);
      if (f) { label(g, money(Math.floor(put * f)), w / 2, 122, 104, GOLD, w - 40); label(g, `${T.desk.possible} ×${factor(f)}`, w / 2, h - 34, 32, PAL.cream, w - 40); } else { label(g, "…", w / 2, 116, 100, GOLD); people(); }
    });
  }
  /** What the running game pays if it goes well now. */
  private chance(t: TableState, now: number): number {
    const n = t.opened ?? t.open?.length ?? 0;
    switch (t.game) {
      case "boiler": return Math.floor(Math.min(BOILER.cap, Math.exp(BOILER.growth * Math.max(0, now - t.startedAt))) * 100) / 100;
      case "crossing": return laneFactor(t.way ?? 0, Math.max(1, n)); case "tower": return towerPays(t.way ?? 0, Math.max(1, n)); case "mines": return minesFactor(t.mineCount ?? 1, Math.max(1, n)); case "chests": return chestFactor(t.way ?? 0, Math.max(1, n));
      case "crabs": case "cannon": case "dice": case "baccarat": { const b = t.bets; if (!b.length) return 0; const sum = b.reduce((x, y) => x + y.amount, 0); return Math.max(...b.map((x) => (b.filter((y) => y.pick === x.pick).reduce((s, y) => s + y.amount, 0) * (fieldPays(t.game, x.pick) || 1)) / sum)); }
      default: return 0;
    }
  }
  dispose() { this.screen.dispose(); this.tex.dispose(); this.mat.dispose(); }
}
