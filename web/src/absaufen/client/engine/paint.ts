// Everything flat in the halls is painted here with the canvas: carpets, wallpaper, skies, neon signs. No image files, so
// a hall costs nothing to download. Every hall has its own palette of clear colours.
import * as THREE from "three";
import { slanted } from "./slant";

export interface HallLook {
  carpet: [string, string, string, string]; wall: [string, string, string]; trim: string; post: string; rail: string;
  sky: [string, string]; ground: string; light: number; sun: string; sunPower: number; fog: string; neon: string; neon2: string;
}
export const LOOKS_OF: HallLook[] = [
  { carpet: ["#0E8C8C", "#FF6B57", "#FFD166", "#FFF3DC"], wall: ["#FFF1DA", "#FFB7A0", "#18A999"], trim: "#FF6B57", post: "#FFF8EA", rail: "#FFD166", sky: ["#FFE3C2", "#FFB58F"], ground: "#4FA7A2", light: 2.1, sun: "#FFD9A0", sunPower: 1.7, fog: "#F7B99A", neon: "#FF5E7A", neon2: "#3FF0D0" },
  { carpet: ["#1F4E79", "#FF7A2F", "#FFD23F", "#8FC1E8"], wall: ["#2C5F8E", "#3F7DB3", "#FF7A2F"], trim: "#FFD23F", post: "#D94F2B", rail: "#FFD23F", sky: ["#FFF3E2", "#FF9A5C"], ground: "#5A7391", light: 2.35, sun: "#FFB27A", sunPower: 1.5, fog: "#2B4C6E", neon: "#FF8A1F", neon2: "#5BD0FF" },
  { carpet: ["#6A2C91", "#E0407B", "#FFCB52", "#F9E7FF"], wall: ["#7B2D8E", "#A13C9E", "#FFCB52"], trim: "#FFCB52", post: "#FFF0D0", rail: "#FFCB52", sky: ["#FFE0F4", "#C77DFF"], ground: "#7E5A98", light: 2.1, sun: "#FFE2A8", sunPower: 1.6, fog: "#5A2A78", neon: "#FF4FA3", neon2: "#FFE066" },
  { carpet: ["#0B4F6C", "#FFC53A", "#25D0D0", "#CFFFF6"], wall: ["#0F6A7E", "#1590A0", "#FFC53A"], trim: "#FFC53A", post: "#FFD36B", rail: "#8CFFF0", sky: ["#FFF6E6", "#4FA7D8"], ground: "#4E8C94", light: 2.15, sun: "#BFF3FF", sunPower: 1.4, fog: "#0E5568", neon: "#3FF0E0", neon2: "#FF7FC0" },
];

type G = CanvasRenderingContext2D;
/** A painted picture; `repeat` in tiles. */
export function paint(w: number, h: number, draw: (g: G) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; slanted(t);
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const TAU = Math.PI * 2;
const dot = (g: G, x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
/** Draws the same thing at all four seams, so that the tile has none. */
const wrap = (g: G, s: number, x: number, y: number, r: number, f: () => void) => { for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) if (x + dx > -r && x + dx < s + r && y + dy > -r && y + dy < s + r) { g.save(); g.translate(x + dx, y + dy); f(); g.restore(); } };
function fish(g: G, r: number, body: string, fin: string, turn: number) {
  g.rotate(turn); g.fillStyle = fin; g.beginPath(); g.moveTo(-r * 0.75, 0); g.lineTo(-r * 1.5, -r * 0.7); g.quadraticCurveTo(-r * 1.2, 0, -r * 1.5, r * 0.7); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-r * 0.2, -r * 0.5); g.quadraticCurveTo(r * 0.1, -r * 1.15, r * 0.45, -r * 0.45); g.fill();
  g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, r, r * 0.6, 0, 0, TAU); g.fill();
  g.strokeStyle = fin; g.lineWidth = r * 0.12; for (const k of [-0.25, 0.1]) { g.beginPath(); g.arc(k * r - r * 0.5, 0, r * 0.6, -0.7, 0.7); g.stroke(); }
  dot(g, r * 0.55, -r * 0.12, r * 0.17, "#fff"); dot(g, r * 0.6, -r * 0.12, r * 0.09, "#10202B");
}
function chip(g: G, r: number, a: string, b: string) {
  dot(g, 0, 0, r, a); g.strokeStyle = b; g.lineWidth = r * 0.24; g.setLineDash([(r * 0.88 * TAU) / 12, (r * 0.88 * TAU) / 12]); g.beginPath(); g.arc(0, 0, r * 0.88, 0, TAU); g.stroke(); g.setLineDash([]);
  dot(g, 0, 0, r * 0.62, b); dot(g, 0, 0, r * 0.52, a); g.fillStyle = b; g.save(); g.rotate(Math.PI / 4); g.fillRect(-r * 0.22, -r * 0.22, r * 0.44, r * 0.44); g.restore();
}
function gear(g: G, r: number, c: string, hole: string, n = 10) {
  g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * TAU, k = i % 4 < 2 ? r : r * 0.8; g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } g.closePath(); g.fill(); dot(g, 0, 0, r * 0.52, hole); dot(g, 0, 0, r * 0.24, c);
}
function star(g: G, r: number, c: string, n = 5, inner = 0.45) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU - Math.PI / 2, k = i % 2 ? r * inner : r; g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } g.closePath(); g.fill(); }
function shell(g: G, r: number, a: string, b: string) { g.fillStyle = a; g.beginPath(); g.moveTo(0, r * 0.8); for (let i = 0; i <= 10; i++) { const w = Math.PI + (i / 10) * Math.PI, k = r * (i % 2 ? 1.02 : 0.9); g.lineTo(Math.cos(w) * k, Math.sin(w) * k + r * 0.1); } g.closePath(); g.fill(); g.strokeStyle = b; g.lineWidth = r * 0.08; for (let i = 1; i < 6; i++) { const w = Math.PI + (i / 6) * Math.PI; g.beginPath(); g.moveTo(0, r * 0.7); g.lineTo(Math.cos(w) * r * 0.8, Math.sin(w) * r * 0.8 + r * 0.1); g.stroke(); } }

/** The carpet of a hall, one tile of 8 m. `calm` = the quieter version for the gallery. */
export function carpet(hall: number, calm = false): THREE.CanvasTexture {
  const [a, b, c, d] = LOOKS_OF[hall].carpet, s = 1024;
  return paint(s, s, (g) => {
    g.fillStyle = calm ? b : a; g.fillRect(0, 0, s, s);
    if (hall === 0) {
      if (calm) { g.fillStyle = d; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) { g.save(); g.translate(x * 128 + 64, y * 128 + 64); g.rotate(Math.PI / 4); g.fillRect(-40, -40, 80, 80); g.restore(); } return; }
      g.lineWidth = 58; for (const [i, col] of [b, c, d].entries()) { g.strokeStyle = col; g.lineWidth = [58, 26, 12][i]; for (let k = -1; k < 5; k++) { g.beginPath(); for (let x = -20; x <= s + 20; x += 16) g.lineTo(x, k * 256 + 128 + Math.sin((x / s) * TAU * 2) * 74 + [0, 46, 74][i]); g.stroke(); } }
      for (const [x, y, r, t] of [[190, 40, 62, 0.3], [700, 60, 56, 3.4], [448, 306, 66, -0.4], [950, 300, 54, 2.8], [180, 556, 58, 0.2], [704, 560, 66, 3.5], [440, 812, 58, -0.2], [960, 820, 62, 2.9]]) wrap(g, s, x, y, 110, () => fish(g, r, c, b, t));
      for (const [x, y] of [[448, 52], [960, 44], [190, 306], [704, 296], [440, 560], [956, 556], [190, 816], [700, 806]]) wrap(g, s, x, y, 60, () => chip(g, 46, b, d));
    } else if (hall === 1) {
      const n = 4, k = s / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? a : calm ? "#2F6CA3" : "#28639A"; g.fillRect(x * k, y * k, k, k); g.strokeStyle = "rgba(255,255,255,.16)"; g.lineWidth = 5; g.strokeRect(x * k + 7, y * k + 7, k - 14, k - 14); for (const u of [22, k - 22]) for (const v of [22, k - 22]) dot(g, x * k + u, y * k + v, 7, d); }
      if (calm) { g.fillStyle = "rgba(8,22,40,.5)"; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if ((x + y) % 2) g.fillRect(x * 32 + 5, y * 32 + 9, 22, 13); return; }
      for (const [x, y, r, col] of [[256, 256, 150, b], [768, 768, 150, c], [768, 256, 84, d], [256, 768, 84, d]] as [number, number, number, string][]) wrap(g, s, x, y, 160, () => gear(g, r, col, a, r > 100 ? 12 : 8));
      g.save(); g.beginPath(); g.rect(0, 490, s, 44); g.clip(); for (let x = -60; x < s + 60; x += 64) { g.fillStyle = c; g.beginPath(); g.moveTo(x, 534); g.lineTo(x + 32, 534); g.lineTo(x + 76, 490); g.lineTo(x + 44, 490); g.fill(); } g.restore();
    } else if (hall === 2) {
      const n = 4, k = s / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = calm ? ((x + y) % 2 ? "#C2356B" : b) : (x + y) % 2 ? a : d; g.fillRect(x * k, y * k, k, k); g.save(); g.translate(x * k + k / 2, y * k + k / 2); if ((x + y) % 2) star(g, 74, c, 8, 0.5); else if (!calm) { g.rotate(Math.PI / 4); g.fillStyle = b; g.fillRect(-40, -40, 80, 80); dot(g, 0, 0, 18, c); } g.restore(); }
      g.strokeStyle = c; g.lineWidth = 6; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * k, 0); g.lineTo(i * k, s); g.moveTo(0, i * k); g.lineTo(s, i * k); g.stroke(); }
    } else {
      const r = 74, w = r * 1.732; g.lineWidth = 9; for (let y = -1; y < 10; y++) for (let x = -1; x < 9; x++) { const cx = (x + (y % 2 ? 0.5 : 0)) * (s / 8), cy = y * (s / 9.2); g.strokeStyle = (x * 3 + y) % 4 ? "#137C93" : c; g.fillStyle = (x + y * 2) % 5 === 0 ? "#0E6C86" : a; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(cx + Math.sin((i / 6) * TAU) * (w / 2 - 4), cy + Math.cos((i / 6) * TAU) * (r - 6)); g.closePath(); g.fill(); g.stroke(); }
      if (!calm) for (const [x, y, t] of [[128, 110, 0], [640, 220, 1], [384, 446, 1], [900, 560, 0], [128, 780, 1], [640, 890, 0]]) wrap(g, s, x, y, 80, () => { if (t) shell(g, 62, "#FF7FA5", "#fff"); else { dot(g, 0, 0, 54, b); dot(g, 0, 0, 43, "#FFE08A"); g.save(); g.scale(0.62, 0.62); g.rotate(Math.PI / 4); g.fillStyle = b; g.fillRect(-20, -20, 40, 40); g.restore(); } });
    }
    // the pattern stays in the background: tables and people have to stand out against the floor
    if (!calm) { g.globalAlpha = 0.68; g.fillStyle = a; g.fillRect(0, 0, s, s); g.globalAlpha = 1; }
    // woven shading keeps big colours from looking like plastic
    g.globalAlpha = 0.05; g.fillStyle = "#000"; for (let y = 0; y < s; y += 6) g.fillRect(0, y, s, 2); g.globalAlpha = 1;
  }, [1 / 8, 1 / 8]);
}
/** The runner from the lift into the hall, 4 m wide. */
export function runner(hall: number): THREE.CanvasTexture {
  const [, b, c, d] = LOOKS_OF[hall].carpet;
  return paint(512, 512, (g) => {
    g.fillStyle = b; g.fillRect(0, 0, 512, 512); g.fillStyle = c; g.fillRect(14, 0, 26, 512); g.fillRect(472, 0, 26, 512); g.fillStyle = d; g.fillRect(48, 0, 8, 512); g.fillRect(456, 0, 8, 512);
    for (const y of [0, 256, 512]) { g.save(); g.translate(256, y); [() => chip(g, 78, d, b), () => gear(g, 84, c, b, 12), () => star(g, 90, c, 8, 0.55), () => shell(g, 80, d, b)][hall](); g.restore(); }
    for (const x of [148, 364]) { g.save(); g.translate(x, 128); g.rotate(Math.PI / 4); g.fillStyle = d; g.fillRect(-20, -20, 40, 40); g.restore(); g.save(); g.translate(x, 384); g.rotate(Math.PI / 4); g.fillStyle = d; g.fillRect(-20, -20, 40, 40); g.restore(); }
  }, [1, 1 / 4]);
}
/** The wall of a hall: one tile is 8 m wide and as high as the wall. */
export function wallpaper(hall: number): THREE.CanvasTexture {
  const [a, b, c] = LOOKS_OF[hall].wall, [, , y2, d] = LOOKS_OF[hall].carpet;
  return paint(1024, 1024, (g) => { // 0 = ceiling, 1024 = floor; 11 m high, so 93 px per metre
    g.fillStyle = a; g.fillRect(0, 0, 1024, 1024);
    const foot = 1024 - 100, gal = 1024 - 392;
    if (hall === 0) {
      g.fillStyle = b; for (let x = 0; x < 1024; x += 128) g.fillRect(x, 0, 64, foot);
      for (const [y, h] of [[gal - 330, 300], [gal + 70, 240]]) for (const x of [256, 768]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 110, y + h); g.lineTo(x - 110, y + 90); g.arc(x, y + 90, 110, Math.PI, 0); g.lineTo(x + 110, y + h); g.fill(); const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, "#7A6FD0"); s.addColorStop(0.55, "#FF9E7A"); s.addColorStop(1, "#FFD98A"); g.fillStyle = s; g.beginPath(); g.moveTo(x - 92, y + h - 14); g.lineTo(x - 92, y + 92); g.arc(x, y + 92, 92, Math.PI, 0); g.lineTo(x + 92, y + h - 14); g.fill(); g.strokeStyle = "#FFF8EA"; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h - 14); g.moveTo(x - 92, y + 120); g.lineTo(x + 92, y + 120); g.stroke(); }
    } else if (hall === 1) {
      for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? b : a; g.fillRect(x * 256, y * 128, 256, 128); g.strokeStyle = "rgba(8,24,44,.5)"; g.lineWidth = 5; g.strokeRect(x * 256, y * 128, 256, 128); for (let k = 0; k < 5; k++) for (const v of [14, 114]) dot(g, x * 256 + 20 + k * 54, y * 128 + v, 6, "#A9D2F2"); }
      for (const [y, h, col] of [[120, 44, c], [180, 20, y2], [gal + 60, 34, c]] as [number, number, string][]) { g.fillStyle = col; g.fillRect(0, y, 1024, h); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(0, y + h * 0.18, 1024, h * 0.16); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, y + h * 0.75, 1024, h * 0.25); for (const x of [60, 572]) { g.fillStyle = "#FFE08A"; g.fillRect(x, y - 8, 34, h + 16); } }
      for (const x of [300, 812]) { g.save(); g.translate(x, 330); gear(g, 96, "#7FB6E0", b, 12); g.restore(); g.save(); g.translate(x + 128, 392); gear(g, 58, c, b, 9); g.restore(); }
    } else if (hall === 2) {
      for (let y = 0; y < 9; y++) for (let x = 0; x < 8; x++) { g.save(); g.translate(x * 128 + (y % 2 ? 64 : 0), y * 112 + 40); g.fillStyle = b; g.beginPath(); g.moveTo(0, -50); g.quadraticCurveTo(46, -8, 0, 50); g.quadraticCurveTo(-46, -8, 0, -50); g.fill(); star(g, 15, c, 5); g.restore(); }
      for (const x of [0, 512, 1024]) { g.fillStyle = "#FFF0D0"; g.fillRect(x - 30, 0, 60, foot); g.fillStyle = c; g.fillRect(x - 30, 0, 8, foot); g.fillRect(x + 22, 0, 8, foot); }
      for (const x of [256, 768]) for (const y of [gal - 300, gal + 80]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y + 110, 96, 122, 0, 0, TAU); g.fill(); const s = g.createLinearGradient(x - 80, y, x + 80, y + 220); s.addColorStop(0, "#FFF2FF"); s.addColorStop(0.5, "#D9A8F0"); s.addColorStop(1, "#8E5BC0"); g.fillStyle = s; g.beginPath(); g.ellipse(x, y + 110, 80, 106, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 10; g.beginPath(); g.moveTo(x - 40, y + 150); g.lineTo(x + 30, y + 50); g.stroke(); }
    } else {
      for (let y = 0; y < 14; y++) for (let x = 0; x < 6; x++) { g.fillStyle = ["#FFC53A", "#FFD768", "#F2A91F"][(x + y * 2) % 3]; const w = 1024 / 6; g.beginPath(); g.roundRect(x * w + (y % 2 ? w / 2 : 0) - (y % 2 && x === 5 ? 1024 : 0) + 4, y * 66 + 4, w - 8, 58, 10); g.fill(); if (y % 2 && x === 5) { g.beginPath(); g.roundRect(1024 - w / 2 + 4, y * 66 + 4, w - 8, 58, 10); g.fill(); } }
      g.fillStyle = a; for (const x of [0, 512, 1024]) g.fillRect(x - 64, 0, 128, 1024); g.fillStyle = "#25D0D0"; for (const x of [0, 512, 1024]) { g.fillRect(x - 64, 0, 10, 1024); g.fillRect(x + 54, 0, 10, 1024); for (let y = 60; y < 900; y += 150) { g.save(); g.translate(x, y); shell(g, 40, "#FF7FA5", "#fff"); g.restore(); } }
    }
    // skirting, a band at the height of the gallery and a frieze
    g.fillStyle = c; g.fillRect(0, foot, 1024, 100); g.fillStyle = y2; g.fillRect(0, foot, 1024, 12); g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(0, 1004, 1024, 20);
    for (let x = 32; x < 1024; x += 64) { g.save(); g.translate(x, foot + 58); g.rotate(Math.PI / 4); g.fillStyle = d; g.fillRect(-12, -12, 24, 24); g.restore(); }
    g.fillStyle = c; g.fillRect(0, 0, 1024, 46); g.fillStyle = y2; g.fillRect(0, 46, 1024, 9); for (let x = 32; x < 1024; x += 64) dot(g, x, 23, 13, d);
  }, [1 / 8, 1 / 11]);
}
/** What is above: u runs across the vault, v along the hall. */
export function heaven(hall: number): THREE.CanvasTexture {
  return paint(2048, 1024, (g) => {
    const w = 2048, h = 1024, s = g.createLinearGradient(0, 0, w, 0), stop = (l: [number, string][]) => l.forEach(([k, c]) => s.addColorStop(k, c));
    if (hall === 0) {
      stop([[0, "#FFD48A"], [0.18, "#FF9F7C"], [0.4, "#E47AA0"], [0.6, "#9A7BD8"], [0.82, "#6F8FE8"], [1, "#8FC7F2"]]); g.fillStyle = s; g.fillRect(0, 0, w, h);
      const sun = g.createRadialGradient(150, 500, 20, 150, 500, 420); sun.addColorStop(0, "#FFFBE0"); sun.addColorStop(0.2, "rgba(255,240,180,.9)"); sun.addColorStop(1, "rgba(255,220,150,0)"); g.fillStyle = sun; g.fillRect(0, 0, 700, h);
      for (let i = 0; i < 26; i++) { const x = (i * 397) % w, y = (i * 211) % h, r = 26 + ((i * 53) % 40); g.fillStyle = i % 3 ? "rgba(255,240,225,.85)" : "rgba(255,205,190,.85)"; for (const [dx, dy, k] of [[0, 0, 1], [0.9, 0.2, 0.75], [-0.9, 0.25, 0.7], [0.3, -0.5, 0.75]]) { g.beginPath(); g.ellipse(x + dx * r * 0.6, y + dy * r * 1.6, r * k * 0.55, r * k * 1.5, 0, 0, TAU); g.fill(); } }
      g.strokeStyle = "#FFF8EA"; for (let i = 0; i <= 12; i++) { g.lineWidth = i % 3 ? 9 : 20; g.beginPath(); g.moveTo((i / 12) * w, 0); g.lineTo((i / 12) * w, h); g.stroke(); } for (let i = 0; i <= 8; i++) { g.lineWidth = i % 2 ? 7 : 22; g.beginPath(); g.moveTo(0, (i / 8) * h); g.lineTo(w, (i / 8) * h); g.stroke(); }
    } else if (hall === 1) {
      stop([[0, "#24507A"], [0.5, "#17324F"], [1, "#24507A"]]); g.fillStyle = s; g.fillRect(0, 0, w, h);
      for (let i = 0; i <= 10; i++) { g.fillStyle = "#FF7A2F"; g.fillRect((i / 10) * w - 10, 0, 20, h); } for (let i = 0; i <= 6; i++) { g.fillStyle = "#3F7DB3"; g.fillRect(0, (i / 6) * h - 13, w, 26); for (let k = 0; k < 40; k++) dot(g, k * 51.2 + 25, (i / 6) * h, 5, "#CFE4FF"); }
      for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) { const cx = ((x + 0.5) / 5) * w, cy = ((y + 0.5) / 6) * h; g.fillStyle = "#FFE9B0"; g.fillRect(cx - 60, cy - 16, 120, 32); g.save(); g.globalAlpha = 0.25; g.fillRect(cx - 90, cy - 40, 180, 80); g.restore(); }
    } else if (hall === 2) {
      stop([[0, "#8E3AA8"], [0.5, "#35145A"], [1, "#8E3AA8"]]); g.fillStyle = s; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 200; i++) { g.save(); g.translate((i * 397) % w, (i * 227) % h); g.scale(0.5, 1); star(g, 5 + (i % 5) * 4, i % 4 ? "#FFE9A8" : "#FF8FC8", 4, 0.3); g.restore(); }
      g.fillStyle = "#FFCB52"; for (let i = 0; i <= 8; i++) g.fillRect((i / 8) * w - 8, 0, 16, h); for (let i = 0; i <= 4; i++) g.fillRect(0, (i / 4) * h - 9, w, 18);
    } else {
      stop([[0, "#0E6C86"], [0.5, "#38C6D8"], [1, "#0E6C86"]]); g.fillStyle = s; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = "lighter"; g.strokeStyle = "rgba(180,255,250,.28)"; g.lineWidth = 12; for (let i = 0; i < 26; i++) { g.beginPath(); for (let k = 0; k <= 40; k++) g.lineTo((k / 40) * w, ((i / 26) * h + Math.sin(k * 0.7 + i * 1.9) * 30 + Math.sin(k * 0.31 + i) * 34)); g.stroke(); } g.globalCompositeOperation = "source-over";
      g.fillStyle = "#FFC53A"; for (let i = 0; i <= 8; i++) g.fillRect((i / 8) * w - 9, 0, 18, h); for (let i = 0; i <= 6; i++) g.fillRect(0, (i / 6) * h - 9, w, 18);
    }
  });
}
/** Glowing tubes on nothing: a line of text and a little picture beside it. */
export function neon(text: string, hall: number, icon: "palm" | "gear" | "star" | "shell" | "cup" | "none" = "none"): { tex: THREE.CanvasTexture; ratio: number } {
  const L = LOOKS_OF[hall], font = "150px AbsaufenDisplay, AbsaufenText, sans-serif", probe = document.createElement("canvas").getContext("2d")!; probe.font = font;
  const pic = icon === "none" ? 0 : 230, w = Math.ceil(probe.measureText(text).width) + 120 + pic, h = 260;
  const tex = paint(w, h, (g) => {
    g.fillStyle = "rgba(18,10,38,.86)"; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 60); g.fill(); g.strokeStyle = L.neon2; g.lineWidth = 7; g.stroke();
    g.lineJoin = g.lineCap = "round"; g.font = font; g.textBaseline = "middle";
    const tube = (col: string, f: () => void) => { for (const [k, a, b] of [[30, 0.16, 30], [18, 0.4, 14], [10, 1, 0]]) { g.save(); g.globalAlpha = a; g.shadowColor = col; g.shadowBlur = b; g.strokeStyle = col; g.lineWidth = k; f(); g.restore(); } g.save(); g.strokeStyle = "#fff"; g.lineWidth = 3.5; f(); g.restore(); };
    tube(L.neon, () => g.strokeText(text, 60 + pic, h / 2 + 8));
    if (icon !== "none") tube(L.neon2, () => { g.save(); g.translate(145, 130); g.beginPath();
      if (icon === "palm") { g.moveTo(10, 95); g.quadraticCurveTo(-14, 30, 0, -20); for (const a of [-2.9, -2.2, -1.2, -0.4, 0.2]) { g.moveTo(0, -20); g.quadraticCurveTo(Math.cos(a) * 60, -20 + Math.sin(a) * 80, Math.cos(a) * 86, -20 + Math.sin(a) * 34 + 26); } }
      else if (icon === "gear") { for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, k = i % 4 < 2 ? 88 : 68; g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } g.moveTo(32, 0); g.arc(0, 0, 32, 0, TAU); }
      else if (icon === "star") { for (let i = 0; i <= 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, k = i % 2 ? 40 : 92; g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } }
      else if (icon === "shell") { g.arc(0, 20, 84, Math.PI, 0); g.lineTo(0, 88); g.closePath(); for (const x of [-46, 0, 46]) { g.moveTo(0, 84); g.lineTo(x, -40); } }
      else { g.moveTo(-60, -50); g.lineTo(-40, 80); g.lineTo(40, 80); g.lineTo(60, -50); g.closePath(); g.moveTo(10, -50); g.lineTo(34, -98); for (const [x, y] of [[-16, 10], [14, 36], [6, -14]]) { g.moveTo(x + 9, y); g.arc(x, y, 9, 0, TAU); } }
      g.stroke(); g.restore(); });
  });
  tex.generateMipmaps = true;
  return { tex, ratio: w / h };
}
