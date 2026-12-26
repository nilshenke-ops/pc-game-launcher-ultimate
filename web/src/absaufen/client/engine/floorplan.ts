// What gives each hall its own floor plan: partitions, curved corners, belts, discs, steam and the two showpieces
// (the fountain of the promenade and the glass dome of the vault). Where they stand comes from shared/halls.ts.
import type { Block, Push } from "../../shared/level";
import type { Kit } from "./kit";

export const FEATURE_PROCS: Record<string, (k: Kit) => void> = {
  x_fountain(k) {
    k.cyl(1.45, 1.55, 0.5, 0, 0.25, 0, "#FFF3DC", "matte", 24).ring(1.45, 0.1, 0, 0.52, 0, "#FF6B57").cyl(1.3, 1.3, 0.06, 0, 0.5, 0, "#5BD0FF", "glow", 24);
    k.cyl(0.18, 0.26, 1.1, 0, 1.05, 0, "#FFC53A", "brass", 12).cyl(0.75, 0.35, 0.2, 0, 1.65, 0, "#FFF3DC", "matte", 20).cyl(0.66, 0.66, 0.04, 0, 1.76, 0, "#5BD0FF", "glow", 20).cyl(0.1, 0.14, 0.6, 0, 2.05, 0, "#FFC53A", "brass", 10);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, x = Math.sin(a) * 1.5, z = Math.cos(a) * 1.5; k.ball(0.17, x, 0.62, z, "#18A999", "matte", 1, 0.8, 1.2).ball(0.05, x * 1.08, 0.72, z * 1.08, "#10202B"); }
  },
  x_dome(k) { // the brass cage of the dome; the glass and the whale come with the hall
    k.cyl(1.95, 2.05, 0.7, 0, 0.35, 0, "#0F6A7E", "matte", 28).ring(1.97, 0.09, 0, 0.72, 0, "#FFC53A", "brass");
    for (let i = 0; i < 8; i++) k.ring(1.85, 0.045, 0, 0.72, 0, "#FFC53A", "brass", 0, (i / 8) * Math.PI, 0, Math.PI);
    k.ring(1.3, 0.05, 0, 2.04, 0, "#FFC53A", "brass").ball(0.22, 0, 2.66, 0, "#FFC53A", "brass");
  },
};

/** A partition as its box says; glass comes back as a second set of parts for the clear material. */
export function drawBlock(k: Kit, clear: Kit, b: Block) {
  const w = b.x1 - b.x0, d = b.z1 - b.z0, h = b.y1 - b.y0, x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2, y = b.y0, along = w > d, len = along ? w : d;
  const at = (i: number, n: number) => -len / 2 + ((i + 0.5) / n) * len, P = (p: number): [number, number] => (along ? [x + p, z] : [x, z + p]);
  if (b.look === "glass") {
    clear.box(w, h - 0.3, d * 0.4, x, y + 0.15 + (h - 0.3) / 2, z, "#BFF4FF");
    k.box(w, 0.16, d, x, y + 0.08, z, "#0F6A7E").box(w, 0.09, d * 0.8, x, y + h - 0.05, z, "#FFC53A", "brass");
    for (let i = 0; i <= Math.ceil(len / 1.6); i++) { const [px, pz] = P(-len / 2 + (i / Math.ceil(len / 1.6)) * len); k.box(0.1, h, 0.1, px, y + h / 2, pz, "#FFC53A", "brass").ball(0.1, px, y + h + 0.04, pz, "#FFC53A", "brass", 1, 1, 1, 8); }
    return;
  }
  if (b.look === "pipes") { // a wall of pipes and gauges, low enough to see over into the hall
    const inner = x < 0 ? 1 : -1, face = x + (inner * w) / 2;
    k.box(w * 0.5, h, len, x, y + h / 2, z, "#35566B");
    for (const [ph, r, c] of [[0.35, 0.17, "#C8642D"], [0.85, 0.1, "#FFD23F"], [1.3, 0.21, "#18A999"], [1.85, 0.12, "#D9486A"], [2.35, 0.18, "#C8642D"]] as const) k.cyl(r, r, len, face, y + ph, z, c, "brass", 12, Math.PI / 2);
    for (let i = 0; i <= 4; i++) { const pz = b.z0 + (i / 4) * len; k.box(w, h + 0.1, 0.16, x, y + h / 2, pz, "#FFC53A", "brass").ball(0.17, x, y + h + 0.22, pz, "#FFF3B0", "glow"); }
    for (let i = 0; i < 4; i++) { const pz = b.z0 + ((i + 0.5) / 4) * len, gy = y + (i % 2 ? 1.62 : 1.1); k.cyl(0.26, 0.26, 0.06, face + inner * 0.2, gy, pz, "#FFF8EA", "matte", 16, 0, 0, Math.PI / 2).ring(0.26, 0.045, face + inner * 0.23, gy, pz, "#FFC53A", "brass", 0, Math.PI / 2).box(0.02, 0.2, 0.03, face + inner * 0.25, gy + 0.07, pz, "#D9486A", "matte", i - 1.5); }
    return;
  }
  if (b.look === "velvet") {
    k.box(w, h - 0.1, d, x, y + (h - 0.1) / 2, z, "#7B2D8E").box(w + 0.06, 0.14, d + 0.14, x, y + h, z, "#FFCB52", "brass");
    for (let i = 0; i < Math.floor(len / 0.5); i++) { const [px, pz] = P(at(i, Math.floor(len / 0.5))); for (const s of [-1, 1]) k.ball(0.06, px + (along ? 0 : (s * w) / 2), y + h * 0.55, pz + (along ? (s * d) / 2 : 0), "#FFCB52", "brass", 1, 1, 1, 6); }
    return;
  }
  k.box(w, h, d, x, y + h / 2, z, "#3C5566").box(w + 0.08, 0.12, d + 0.14, x, y + h, z, "#FF7A2F").box(w + 0.02, 0.1, d + 0.06, x, y + 0.05, z, "#27323C");
  k.cyl(0.11, 0.11, len, x, y + h + 0.14, z, "#FFD23F", "brass", 10, along ? 0 : Math.PI / 2, 0, along ? Math.PI / 2 : 0);
  for (let i = 0; i < Math.max(1, Math.floor(len / 0.9)); i++) { const [px, pz] = P(at(i, Math.max(1, Math.floor(len / 0.9)))); for (const s of [-1, 1]) { const gx = px + (along ? 0 : s * (w / 2 + 0.02)), gz = pz + (along ? s * (d / 2 + 0.02) : 0); k.cyl(0.2, 0.2, 0.05, gx, y + h * 0.62, gz, "#FFF8EA", "matte", 14, along ? Math.PI / 2 : 0, 0, along ? 0 : Math.PI / 2).ring(0.2, 0.035, gx, y + h * 0.62, gz, "#FFC53A", "brass", 0, along ? 0 : Math.PI / 2); } }
}

/** One moving part of a belt or disc, around its middle. A belt is redrawn shifted, a disc turns. */
export function drawPush(k: Kit, p: Push) {
  const w = p.x1 - p.x0, d = p.z1 - p.z0;
  if (p.spin) {
    const r = w / 2;
    k.cyl(r, r, 0.05, 0, 0.03, 0, "#5B2A86", "matte", 36).ring(r, 0.08, 0, 0.07, 0, "#FFCB52", "brass");
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.box(0.34, 0.03, r * 0.62, Math.sin(a) * r * 0.6, 0.07, Math.cos(a) * r * 0.6, ["#FF4FA3", "#FFE066", "#5BD0FF"][i % 3], "glow", 0, a); }
    k.cyl(r * 0.22, r * 0.22, 0.04, 0, 0.075, 0, "#FFCB52", "brass", 20);
    return;
  }
  const alongX = !!p.vx, len = alongX ? w : d, wide = alongX ? d : w, s = Math.sign(alongX ? p.vx : p.vz);
  for (let i = 0; i < Math.floor(len / 0.8) - 1; i++) for (const side of [-1, 1]) {
    const u = -len / 2 + 0.4 + i * 0.8, v = side * wide * 0.17;
    k.box(0.14, 0.02, wide * 0.42, alongX ? u - s * Math.abs(v) * 0.5 : v, 0.075, alongX ? v : u - s * Math.abs(v) * 0.5, "#FFD23F", "matte", 0, alongX ? side * s * 0.62 : Math.PI / 2 - side * s * 0.62);
  }
}
