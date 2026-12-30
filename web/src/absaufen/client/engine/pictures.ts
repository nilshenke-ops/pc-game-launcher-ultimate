// The pictures on the reels of the shell machines: simple shapes, drawn in code, a set of its own for every hall.
type G = CanvasRenderingContext2D;
const CO = "#F2694B", GO = "#E0A526", SE = "#1F9E93", PI = "#D9568F", BL = "#3D7CC9", VI = "#7D55B8", INK = "#17303C", ST = "#7E8E99", GR = "#5FA046";
const poly = (g: G, p: number[]) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }, dot = (g: G, x: number, y: number, r: number, c?: string) => { if (c) g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const line = (g: G, w: number, p: number[], c?: string) => { if (c) g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }, ring = (g: G, x: number, y: number, r: number, w: number, a = 0, b = 7) => { g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
const star = (g: G, n: number, inner: number, r = 1) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, q = (i % 2 ? inner : 1) * r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); };
/** Each picture fills about −1 … 1 in both directions. */
const DRAW: Record<string, (g: G) => void> = {
  shell(g) { g.fillStyle = CO; g.beginPath(); g.moveTo(0, 0.8); for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 + i / 12); g.lineTo(Math.cos(a) * 0.95, Math.sin(a) * 0.9 + 0.1); } g.closePath(); g.fill(); for (const x of [-0.6, -0.3, 0, 0.3, 0.6]) line(g, 0.07, [0, 0.7, x, -0.6 + Math.abs(x) * 0.3], "#FFE3D3"); g.fillStyle = CO; g.fillRect(-0.3, 0.65, 0.6, 0.22); },
  fish(g) { g.fillStyle = BL; g.beginPath(); g.ellipse(-0.15, 0, 0.72, 0.5, 0, 0, 7); g.fill(); poly(g, [0.4, 0, 0.95, -0.5, 0.95, 0.5]); line(g, 0.09, [-0.05, -0.42, 0.05, 0, -0.05, 0.42], "#CFE4FF"); dot(g, -0.5, -0.12, 0.13, "#fff"); dot(g, -0.52, -0.12, 0.06, INK); },
  starfish(g) { g.fillStyle = GO; star(g, 5, 0.5); for (const [x, y] of [[-0.2, 0], [0.2, 0], [0, 0.22]]) dot(g, x, y, 0.07, INK); },
  ball(g) { dot(g, 0, 0, 0.85, "#fff"); for (let i = 0; i < 3; i++) { g.fillStyle = [CO, BL, GO][i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 0.85, i * 2.094, i * 2.094 + 1.05); g.fill(); } dot(g, 0, 0, 0.16, "#fff"); },
  umbrella(g) { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#FFF4DC" : PI; g.beginPath(); g.moveTo(0, -0.85); g.arc(0, 0, 0.9, Math.PI * (1 + i / 4), Math.PI * (1 + (i + 1) / 4)); g.fill(); } line(g, 0.1, [0, 0, 0, 0.7], INK); ring(g, 0.16, 0.7, 0.16, 0.1, 0, Math.PI); },
  crab(g) { g.fillStyle = CO; g.beginPath(); g.ellipse(0, 0.2, 0.62, 0.45, 0, 0, 7); g.fill(); g.strokeStyle = CO; for (const s of [-1, 1]) { line(g, 0.1, [s * 0.5, 0.4, s * 0.85, 0.75]); line(g, 0.12, [s * 0.5, 0, s * 0.75, -0.3]); dot(g, s * 0.75, -0.5, 0.24, CO); g.fillStyle = "#fff"; poly(g, [s * 0.75, -0.5, s * 0.65, -0.85, s * 0.9, -0.85]); dot(g, s * 0.2, -0.1, 0.14, "#fff"); dot(g, s * 0.2, -0.1, 0.07, INK); } },
  anchor(g) { g.strokeStyle = INK; line(g, 0.18, [0, -0.45, 0, 0.8]); line(g, 0.16, [-0.4, -0.2, 0.4, -0.2]); ring(g, 0, -0.65, 0.2, 0.13); ring(g, 0, 0.1, 0.7, 0.18, 0.25, Math.PI - 0.25); },
  bell(g) { g.fillStyle = GO; g.beginPath(); g.moveTo(-0.75, 0.5); g.quadraticCurveTo(-0.5, 0.2, -0.5, -0.2); g.arc(0, -0.2, 0.5, Math.PI, 0); g.quadraticCurveTo(0.5, 0.2, 0.75, 0.5); g.closePath(); g.fill(); dot(g, 0, 0.68, 0.18, "#A8701A"); dot(g, 0, -0.78, 0.12, "#A8701A"); },
  pearl(g) { dot(g, 0, 0, 0.75, "#C9D6EA"); dot(g, -0.06, -0.08, 0.62, "#E9F0FA"); dot(g, -0.25, -0.28, 0.2, "#fff"); },
  nut(g) { g.fillStyle = ST; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos((i * Math.PI) / 3) * 0.9, Math.sin((i * Math.PI) / 3) * 0.9); g.closePath(); g.fill(); dot(g, 0, 0, 0.42, "#FFF8EA"); g.strokeStyle = "#53636E"; ring(g, 0, 0, 0.46, 0.08); },
  bolt(g) { g.fillStyle = GO; poly(g, [0.15, -0.95, -0.6, 0.15, -0.05, 0.15, -0.2, 0.95, 0.6, -0.2, 0.05, -0.2]); },
  gear(g) { g.fillStyle = CO; for (let i = 0; i < 8; i++) { g.save(); g.rotate((i * Math.PI) / 4); g.fillRect(-0.17, -0.95, 0.34, 0.5); g.restore(); } dot(g, 0, 0, 0.7, CO); dot(g, 0, 0, 0.28, "#FFF8EA"); },
  lantern(g) { g.fillStyle = INK; g.fillRect(-0.4, 0.55, 0.8, 0.22); g.fillRect(-0.32, -0.6, 0.64, 0.18); g.fillStyle = "#FFC94A"; g.fillRect(-0.32, -0.42, 0.64, 0.97); g.strokeStyle = INK; ring(g, 0, -0.62, 0.25, 0.09, Math.PI, 0); line(g, 0.07, [0, -0.42, 0, 0.55]); dot(g, 0, 0.1, 0.16, "#fff"); },
  drop(g) { g.fillStyle = BL; g.beginPath(); g.moveTo(0, -0.95); g.quadraticCurveTo(0.7, 0, 0.6, 0.35); g.arc(0, 0.3, 0.6, 0.1, Math.PI - 0.1); g.quadraticCurveTo(-0.7, 0, 0, -0.95); g.fill(); dot(g, -0.2, 0.35, 0.15, "#BFE0FF"); },
  key(g) { g.strokeStyle = GO; ring(g, -0.45, 0, 0.36, 0.18); line(g, 0.18, [-0.1, 0, 0.9, 0]); line(g, 0.16, [0.6, 0, 0.6, 0.35]); line(g, 0.16, [0.85, 0, 0.85, 0.3]); },
  gem(g) { g.fillStyle = SE; poly(g, [-0.5, -0.65, 0.5, -0.65, 0.9, -0.2, 0, 0.85, -0.9, -0.2]); g.fillStyle = "#7FE3D6"; poly(g, [-0.3, -0.2, 0.3, -0.2, 0, 0.75]); g.fillStyle = "#C9FFF6"; poly(g, [-0.42, -0.58, 0, -0.58, -0.3, -0.24, -0.75, -0.24]); },
  note(g) { g.strokeStyle = VI; line(g, 0.12, [-0.35, 0.5, -0.35, -0.7, 0.55, -0.85, 0.55, 0.35]); line(g, 0.2, [-0.35, -0.55, 0.55, -0.7]); g.fillStyle = VI; for (const [x, y] of [[-0.53, 0.55], [0.37, 0.4]]) { g.beginPath(); g.ellipse(x, y, 0.26, 0.19, -0.3, 0, 7); g.fill(); } },
  heart(g) { g.fillStyle = PI; g.beginPath(); g.moveTo(0, 0.85); g.bezierCurveTo(-1.4, -0.1, -0.7, -1.1, 0, -0.45); g.bezierCurveTo(0.7, -1.1, 1.4, -0.1, 0, 0.85); g.fill(); },
  clover(g) { for (const [x, y] of [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.3], [0.36, 0.3]]) dot(g, x, y, 0.38, GR); line(g, 0.12, [0, 0.1, 0.25, 0.9], "#3E7A2C"); },
  fan(g) { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? "#FFD9E6" : VI; g.beginPath(); g.moveTo(0, 0.7); g.arc(0, 0.7, 1.5, Math.PI * (1.2 + i * 0.12), Math.PI * (1.2 + (i + 1) * 0.12)); g.fill(); } dot(g, 0, 0.7, 0.12, GO); },
  star(g) { g.fillStyle = GO; star(g, 5, 0.42); },
  crown(g) { g.fillStyle = GO; poly(g, [-0.85, 0.6, -0.9, -0.5, -0.4, 0, 0, -0.8, 0.4, 0, 0.9, -0.5, 0.85, 0.6]); for (const [x, c] of [[-0.45, CO], [0, SE], [0.45, PI]] as const) dot(g, x, 0.38, 0.12, c); },
  trident(g) { g.strokeStyle = SE; line(g, 0.15, [0, 0.95, 0, -0.9]); line(g, 0.15, [-0.55, -0.8, -0.55, -0.2, 0, 0.1, 0.55, -0.2, 0.55, -0.8]); g.fillStyle = SE; for (const x of [-0.55, 0, 0.55]) poly(g, [x - 0.2, -0.65, x, -1, x + 0.2, -0.65]); },
  chest(g) { g.fillStyle = "#9A5E2C"; g.fillRect(-0.85, -0.1, 1.7, 0.8); g.beginPath(); g.ellipse(0, -0.1, 0.85, 0.55, 0, Math.PI, 0); g.fill(); g.fillStyle = GO; g.fillRect(-0.85, -0.16, 1.7, 0.14); g.fillRect(-0.14, -0.22, 0.28, 0.4); for (const x of [-0.65, 0.53]) g.fillRect(x, -0.45, 0.12, 1.15); },
  joker(g) { g.fillStyle = "#FF8A1F"; star(g, 12, 0.78); dot(g, 0, 0, 0.62, "#FFE27A"); for (const s of [-1, 1]) { dot(g, s * 0.24, -0.12, 0.13, "#fff"); dot(g, s * 0.24, -0.1, 0.07, INK); } g.strokeStyle = INK; ring(g, 0, 0.05, 0.32, 0.09, 0.3, Math.PI - 0.3); },
};
/** Common ones first, rare ones last, the joker at the end. */
export const PICTURES: readonly string[][] = [
  ["shell", "fish", "starfish", "ball", "umbrella", "crab", "anchor", "bell", "pearl", "joker"],
  ["nut", "drop", "gear", "bolt", "lantern", "key", "anchor", "bell", "gem", "joker"],
  ["note", "heart", "clover", "fan", "umbrella", "star", "bell", "key", "crown", "joker"],
  ["shell", "starfish", "drop", "pearl", "key", "gem", "trident", "chest", "crown", "joker"],
];
export function picture(g: G, name: string, x: number, y: number, r: number) { g.save(); g.translate(x, y); g.scale(r, r); g.lineCap = g.lineJoin = "round"; DRAW[name](g); g.restore(); }
