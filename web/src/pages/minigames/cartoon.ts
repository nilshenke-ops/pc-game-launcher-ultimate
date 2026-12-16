// Shared flat-cartoon drawing for the arcade games: thick outlines, round ninja with headband and crown, themed backgrounds.
import blueUrl from "./ninja/blue.png";
import redUrl from "./ninja/red.png";
import greenUrl from "./ninja/green.png";
import yellowUrl from "./ninja/yellow.png";
import crateUrl from "./ninja/crate.png";
import scallopUrl from "./ninja/scallop.png";
import planetUrl from "./ninja/planet.png";
const worldUrls = { crate: crateUrl, scallop: scallopUrl, planet: planetUrl };
const world: Record<string, HTMLImageElement> = {};
/** Blender-rendered world pieces (crate, scalloped wall edge, planet); null until loaded. */
function piece(k: keyof typeof worldUrls): HTMLImageElement | null {
  if (typeof Image === "undefined") return null;
  let im = world[k]; if (!im) { im = new Image(); im.src = worldUrls[k]; world[k] = im; }
  return im.complete && im.naturalWidth > 0 ? im : null;
}
export const NINJA = ["#38bdf8", "#f87171", "#4ade80", "#facc15"];
/** Sprite sheets rendered in Blender: 6 run frames of 192 px each, one sheet per colour (blue, red, green, yellow). */
export const NINJA_SHEETS = [blueUrl, redUrl, greenUrl, yellowUrl];
export const NINJA_FRAMES = 6;
const sprites: (HTMLImageElement | null)[] = [null, null, null, null];
function sprite(i: number): HTMLImageElement | null {
  if (i < 0 || typeof Image === "undefined") return null;
  let im = sprites[i]; if (!im) { im = new Image(); im.src = NINJA_SHEETS[i]; sprites[i] = im; }
  return im.complete && im.naturalWidth > 0 ? im : null;
}
const K = 5.4 / 43.6; // canvas units per sprite pixel (body radius 5.4 units)
export const NINJA_NAMES = ["Blau", "Rot", "Grün", "Gelb"];
export function ninja(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, dir: 1 | -1, scale = 1, spin = 0, ghost = false, frame = 0) {
  const im = sprite(NINJA.indexOf(color));
  if (im) { // 3D sprite (Blender render); the body centre sits at pixel (111, 100) of its frame
    ctx.save(); ctx.translate(x, y); ctx.scale(scale * dir, scale); ctx.rotate(spin * dir); if (ghost) ctx.globalAlpha = 0.35;
    ctx.drawImage(im, (frame % NINJA_FRAMES) * 192, 0, 192, 192, -111.3 * K, -100.4 * K, 192 * K, 192 * K); ctx.restore(); return;
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(spin); if (ghost) ctx.globalAlpha = 0.35;
  ctx.lineJoin = "round"; ctx.lineWidth = 1.1; ctx.strokeStyle = "#0b0b12";
  // crown spikes (opposite to the facing side)
  ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.moveTo(-dir * 3, -3); ctx.lineTo(-dir * 7.2, -6.5); ctx.lineTo(-dir * 5.6, -2.5); ctx.lineTo(-dir * 8, 0); ctx.lineTo(-dir * 4, 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  // feet and hands
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(dir * 1.5, 5.6, 2.8, 1.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-dir * 3.6, 4.6, 1.5, 2.6, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // body
  ctx.fillStyle = "#1f2937"; ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // headband with tails
  ctx.fillStyle = color; ctx.beginPath(); ctx.rect(-5.2, -1.9, 10.4, 2.6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-dir * 5, -0.8); ctx.lineTo(-dir * 9.6, 1.8); ctx.lineTo(-dir * 8.6, -0.2); ctx.lineTo(-dir * 10, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
  // eyes
  ctx.fillStyle = "#fff"; for (const ex of [dir * 0.2, dir * 3.2]) { ctx.beginPath(); ctx.ellipse(ex, 2.4, 1.3, 1.6, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#000"; for (const ex of [dir * 0.7, dir * 3.7]) { ctx.beginPath(); ctx.arc(ex, 2.6, 0.7, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
export type Theme = "desert" | "forest" | "space";
export const THEMES: Record<Theme, { sky: string; far: string; near: string; cloud: string; wall: string; edge: string; edgeDark: string }> = {
  desert: { sky: "#fdf6a8", far: "#f8e58a", near: "#fcd96b", cloud: "#fffde6", wall: "#a4553d", edge: "#fbb825", edgeDark: "#f08a24" },
  space: { sky: "#6db6ff", far: "#7cc0ff", near: "#8accff", cloud: "#a6dbff", wall: "#4b5679", edge: "#8c8fcf", edgeDark: "#3b3a72" },
  forest: { sky: "#dcf7c0", far: "#c4ecA0", near: "#b3e38a", cloud: "#f6ffe6", wall: "#a4553d", edge: "#5ccf3f", edgeDark: "#3fa52c" },
};
export function cartoonSky(ctx: CanvasRenderingContext2D, w: number, h: number, theme: Theme, off: number) {
  const T = THEMES[theme];
  ctx.fillStyle = T.sky; ctx.fillRect(0, 0, w, h);
  if (theme === "space") { // planets and comets drifting down, like in the original
    const pl = piece("planet"); ctx.save();
    if (pl) { ctx.globalAlpha = 0.28; for (let i = 0; i < 3; i++) { const y = ((i * 120 + off * 0.22) % 360) - 90, sz = 46 + (i % 2) * 22; ctx.drawImage(pl, w * (i % 2 ? 0.62 : 0.12) - sz / 2, y - sz / 2, sz * 1.6, sz * 1.6); } }
    ctx.globalAlpha = 0.16; ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) { const x = (i * 29 + 8) % w, y = ((i * 57 + off * 0.5) % 230) - 30; ctx.lineWidth = 3 + (i % 3); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14, y + 26); ctx.stroke(); }
    ctx.globalAlpha = 0.22; ctx.fillStyle = "#ffffff"; for (let i = 0; i < 7; i++) { const x = (i * 41 + 13) % w, y = ((i * 43 + off * 0.35) % 190) - 10; ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3) * 0.7, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore(); return;
  }
  ctx.fillStyle = T.far;
  for (let i = -1; i < 4; i++) { const y = ((i * 70 + off * 0.18) % 280) - 40; ctx.beginPath(); ctx.moveTo(w * 0.1, y + 40); ctx.lineTo(w * 0.5, y - 10); ctx.lineTo(w * 0.9, y + 40); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = T.near; for (let i = -1; i < 3; i++) { const y = ((i * 95 + off * 0.3) % 285) - 60; ctx.beginPath(); ctx.arc(w * (i % 2 ? 0.75 : 0.35), y + 40, 34, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = T.cloud;
  for (let i = -1; i < 4; i++) { const y = ((i * 62 + off * 0.5) % 248) - 30, x = 12 + ((i * 37) % 60); ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.arc(x + 8, y - 3, 8, 0, Math.PI * 2); ctx.arc(x + 15, y, 6, 0, Math.PI * 2); ctx.rect(x - 4, y, 24, 7); ctx.fill(); }
}
/** One wall block with outline and a scalloped coloured edge on its inner side. */
export function wallBlock(ctx: CanvasRenderingContext2D, side: 0 | 1, w: number, y: number, h: number, thick: number, theme: Theme) {
  const T = THEMES[theme], x0 = side === 0 ? 0 : w - thick;
  ctx.fillStyle = T.wall; ctx.fillRect(x0, y, thick, h);
  if (theme === "space") {
    const sc = piece("scallop");
    if (sc) { ctx.save(); ctx.beginPath(); ctx.rect(x0, y, thick, h); ctx.clip(); ctx.translate(side === 0 ? thick : w - thick, 0); if (side === 1) ctx.scale(-1, 1); for (let yy = Math.floor(y / 10) * 10 - 10; yy < y + h + 10; yy += 10) ctx.drawImage(sc, -5, yy, 5, 10); ctx.restore(); }
    ctx.strokeStyle = "#0b0b12"; ctx.lineWidth = 1.2; ctx.strokeRect(side === 0 ? -2 : w - thick, y, thick + 2, h); return;
  }
  const edge = 3.4, ex = side === 0 ? thick - edge : w - thick;
  ctx.fillStyle = T.edge; ctx.fillRect(ex, y, edge, h);
  ctx.fillStyle = T.edgeDark; for (let yy = y; yy < y + h; yy += 3.2) { ctx.beginPath(); ctx.arc(side === 0 ? thick - edge : w - thick + edge, yy + 1.6, 1.7, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = "#0b0b12"; ctx.lineWidth = 1.2;
  ctx.beginPath(); const ix = side === 0 ? thick : w - thick; ctx.moveTo(ix, y); ctx.lineTo(ix, y + h); ctx.stroke();
}
export function crate(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const im = piece("crate");
  if (im) { ctx.drawImage(im, 6, 6, 244, 244, x, y, w, h); return; }
  ctx.fillStyle = "#a4553d"; ctx.fillRect(x, y, w, h); ctx.strokeStyle = "#0b0b12"; ctx.lineWidth = 1.2; ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = "#7c3f2c"; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x + 2.4, y + h - 2.4); ctx.lineTo(x + w - 2.4, y + 2.4); ctx.moveTo(x + 2.4, y + 2.4); ctx.lineTo(x + 2.4, y + h - 2.4); ctx.lineTo(x + w - 2.4, y + h - 2.4); ctx.stroke();
}
