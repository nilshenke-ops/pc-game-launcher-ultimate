// Writing in the world: what gauges measure and what signs say. A few boards near the player, drawn only when something changes.
import * as THREE from "three";
import { BUILD } from "../data/buildings";
import type { Sim } from "../sim/sim";
import { DEG, type Ent } from "../sim/types";
const W = 256, H = 160, MAX = 24, FAR = 45;
interface Board { m: THREE.Mesh; x: CanvasRenderingContext2D; tex: THREE.CanvasTexture; key: string }
export class Gauges {
  group = new THREE.Group(); private boards: Board[] = []; private t = 1; private geo = new THREE.PlaneGeometry(1, 1);
  constructor(scene: THREE.Scene) { scene.add(this.group); }
  private board(i: number): Board {
    let b = this.boards[i]; if (b) return b; const c = document.createElement("canvas"); c.width = W; c.height = H; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    b = { m: new THREE.Mesh(this.geo, new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: "#ffffff", emissiveIntensity: 0.22, roughness: 0.6 })), x: c.getContext("2d")!, tex, key: "" }; this.group.add(b.m); this.boards[i] = b; return b;
  }
  update(sim: Sim, cam: THREE.PerspectiveCamera, dt: number) {
    this.t += dt; if (this.t < 0.4) return; this.t = 0; const p = cam.position, l: { e: Ent; d: number }[] = []; for (const e of sim.lists.boards) { const d = Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z); if (d < FAR) l.push({ e, d }); } l.sort((a, b) => a.d - b.d); let n = 0;
    for (const { e } of l) { if (n >= MAX) break; const sign = BUILD[e.def].kind === "sign", a = e.rot * DEG, front = (p.x - e.x) * Math.sin(a) + (p.z - e.z) * Math.cos(a) > 0, b = this.board(n++), z = sign ? 0.09 : 0.075, y = sign ? 1.75 : 1.08; b.m.visible = true; b.m.position.set(e.x + Math.sin(a) * (front ? z : -z), e.y + y, e.z + Math.cos(a) * (front ? z : -z)); b.m.rotation.y = a + (front ? 0 : Math.PI); b.m.scale.set(sign ? 2.62 : 0.9, sign ? 0.92 : 0.56, 1);
      if (sign) this.text(b, e.text ?? ""); else this.dial(b, sim, e); }
    for (let i = n; i < this.boards.length; i++) this.boards[i].m.visible = false;
  }
  private text(b: Board, s: string) {
    const key = `s${s}`; if (b.key === key) return; b.key = key; const x = b.x; x.fillStyle = "#efe4cf"; x.fillRect(0, 0, W, H); x.fillStyle = "#0e3b43"; x.textAlign = "center"; x.textBaseline = "middle"; const words = s.split(/\s+/), k = W / H / (2.62 / 0.92); let size = 64, rows: string[] = [];
    for (; size > 18; size -= 4) { x.font = `700 ${size}px 'Atkinson Hyperlegible', sans-serif`; rows = [""]; for (const w of words) { const q = rows[rows.length - 1] ? `${rows[rows.length - 1]} ${w}` : w; if (x.measureText(q).width * k > W - 24 && rows[rows.length - 1]) rows.push(w); else rows[rows.length - 1] = q; } if (rows.length * size * 1.1 < H - 14 && rows.every((r) => x.measureText(r).width * k <= W - 20)) break; }
    x.save(); x.translate(W / 2, H / 2); x.scale(k, 1); rows.forEach((r, i) => x.fillText(r, 0, (i - (rows.length - 1) / 2) * size * 1.1)); x.restore(); b.tex.needsUpdate = true;
  }
  private dial(b: Board, sim: Sim, e: Ent) {
    const g = sim.gauges.get(e.id), { rate, max } = sim.gauge(e.id), f = max ? Math.min(1, rate / max) : 0, on = !!g?.line, liquid = on && BUILD[g!.line!.def].kind === "pipe", key = `g${on}${Math.round(rate)}|${g?.hist.length}|${g?.hist[g.hist.length - 1]}`; if (b.key === key) return; b.key = key; const x = b.x;
    x.fillStyle = "#0b2c33"; x.fillRect(0, 0, W, H); x.textBaseline = "alphabetic"; x.textAlign = "left"; x.fillStyle = "#efe4cf"; x.font = "700 60px 'Atkinson Hyperlegible', sans-serif"; const s = on ? String(Math.round(rate)) : "–"; x.fillText(s, 14, 62); const w = x.measureText(s).width; x.font = "700 24px 'Atkinson Hyperlegible', sans-serif"; x.fillStyle = "#d8c9a6"; x.fillText(liquid ? "l/min" : "/min", 22 + w, 60); x.textAlign = "right"; x.fillText(`${Math.round(f * 100)} %`, W - 14, 32);
    x.fillStyle = "#1c4a53"; x.fillRect(14, 74, W - 28, 12); x.fillStyle = f > 0.97 ? "#e8705a" : "#7be0c3"; x.fillRect(14, 74, (W - 28) * f, 12);
    const h = g?.hist ?? [], m = Math.max(1, max, ...h); x.strokeStyle = "#7be0c3"; x.lineWidth = 3; x.beginPath(); h.forEach((v, i) => { const px = 14 + ((W - 28) * (i + 72 - h.length)) / 71, py = H - 10 - (v / m) * 52; if (i) x.lineTo(px, py); else x.moveTo(px, py); }); x.stroke(); b.tex.needsUpdate = true;
  }
  dispose() { for (const b of this.boards) { b.tex.dispose(); (b.m.material as THREE.Material).dispose(); } this.geo.dispose(); this.group.removeFromParent(); }
}
