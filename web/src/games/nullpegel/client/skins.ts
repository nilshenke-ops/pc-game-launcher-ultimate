// Weapon finishes: generated patterns with wear (0..1) and a per-item random offset, so every piece looks slightly different.
import * as THREE from "three";
import { fbm } from "./textures";

export type Tier = "Einfach" | "Solide" | "Selten" | "Edel" | "Legendär";
export interface SkinDef { id: number; name: string; en: string; tier: Tier; xp: number; animated?: boolean }
export const TIER_COLOR: Record<Tier, string> = { Einfach: "#9aa7ad", Solide: "#4fa3c7", Selten: "#7b6cf0", Edel: "#d34fd0", Legendär: "#f2c230" };
export const TIER_EN: Record<Tier, string> = { Einfach: "Plain", Solide: "Solid", Selten: "Rare", Edel: "Noble", Legendär: "Legendary" };
export const SKINS: SkinDef[] = [
  { id: 1, name: "Treibholz", en: "Driftwood", tier: "Einfach", xp: 0 },
  { id: 2, name: "Signalflagge", en: "Signal flag", tier: "Einfach", xp: 0 },
  { id: 3, name: "Seekarte", en: "Sea chart", tier: "Solide", xp: 300 },
  { id: 4, name: "Rostblüte", en: "Rust bloom", tier: "Solide", xp: 600 },
  { id: 5, name: "Sturmwarnung", en: "Storm warning", tier: "Solide", xp: 900 },
  { id: 6, name: "Delfter Kachel", en: "Delft tile", tier: "Selten", xp: 1400 },
  { id: 7, name: "Perlmutt", en: "Mother of pearl", tier: "Selten", xp: 2000 },
  { id: 8, name: "Ölfilm", en: "Oil slick", tier: "Edel", xp: 2800 },
  { id: 9, name: "Bernstein", en: "Amber", tier: "Edel", xp: 3600 },
  { id: 10, name: "Teer und Gold", en: "Tar and gold", tier: "Edel", xp: 4600 },
  { id: 11, name: "Quallenlicht", en: "Jellyfish glow", tier: "Legendär", xp: 6000, animated: true },
  { id: 12, name: "Nordlicht", en: "Northern lights", tier: "Legendär", xp: 8000, animated: true },
];
export const KNIVES = [{ id: 0, name: "Austernmesser", en: "Oyster knife", xp: 0 }, { id: 1, name: "Austernmesser – Messing", en: "Oyster knife – brass", xp: 1500 }, { id: 2, name: "Austernmesser – Nordlicht", en: "Oyster knife – aurora", xp: 5000 }];
export const GLOVES = [{ id: 0, name: "Arbeitshandschuh", en: "Work glove", xp: 0 }, { id: 1, name: "Lederhandschuh", en: "Leather glove", xp: 1000 }, { id: 2, name: "Taucherhandschuh", en: "Diver glove", xp: 3000 }];

const animated: { mat: THREE.MeshStandardMaterial; kind: number; seed: number }[] = [];
/** Call every frame: animated skins (Nordlicht shifts, Quallenlicht pulses). */
export function tickSkins(t: number) {
  for (const a of animated) {
    if (a.kind === 12 && a.mat.map) { a.mat.map.offset.x = (t * 0.05 + a.seed) % 1; a.mat.emissiveIntensity = 0.7 + Math.sin(t * 1.3) * 0.25; }
    if (a.kind === 11) a.mat.emissiveIntensity = 0.6 + Math.sin(t * 2.4 + a.seed * 6) * 0.45;
  }
}
const texCache = new Map<string, THREE.CanvasTexture>();
function pattern(id: number, wear: number, seed: number) {
  const key = `${id}:${Math.round(wear * 10)}:${Math.round(seed * 8)}`; if (texCache.has(key)) return texCache.get(key)!;
  const S = 256, c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d")!;
  const n = fbm(S, 4, 4, 100 + id * 3 + Math.round(seed * 8)), wearN = fbm(S, 8, 3, 200 + Math.round(seed * 8));
  const img = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = j * S + i, u = i / S, v = j / S, h = n[k]; let r = 0, g = 0, b = 0;
    switch (id) {
      case 1: { const s = Math.sin(u * 60 + h * 14) * 0.5 + 0.5; r = 120 + s * 50; g = 98 + s * 40; b = 74 + s * 30; break; } // driftwood
      case 2: { const band = Math.floor((u + v) * 6) % 4; [r, g, b] = [[242, 194, 48], [26, 64, 140], [230, 230, 225], [190, 40, 34]][band]; break; } // signal flag
      case 3: { const iso = Math.abs(((h * 12) % 1) - 0.5) < 0.05; [r, g, b] = iso ? [40, 80, 110] : [222, 214, 186]; if (h < 0.42) [r, g, b] = iso ? [20, 60, 90] : [150, 196, 210]; break; } // sea chart
      case 4: { const bloom = h > 0.55; [r, g, b] = bloom ? [168 + h * 60, 72, 34] : [60, 66, 70]; break; } // rust bloom
      case 5: { const s = (Math.floor(u * 10 + v * 10) % 2) === 0; [r, g, b] = s ? [20, 22, 24] : [242, 194, 48]; break; } // storm warning stripes
      case 6: { const cx = (u * 6) % 1 - 0.5, cy = (v * 6) % 1 - 0.5, d = Math.hypot(cx, cy), petal = Math.abs(Math.sin(Math.atan2(cy, cx) * 4)) * 0.3; [r, g, b] = d < 0.12 + petal * 0.3 || Math.abs(cx) > 0.47 || Math.abs(cy) > 0.47 ? [34, 72, 160] : [236, 238, 240]; break; } // delft tile
      case 7: { const s = Math.sin(h * 30 + u * 8) * 0.5 + 0.5; r = 210 + s * 40; g = 205 + Math.sin(h * 20) * 40; b = 220 + s * 30; break; } // mother of pearl
      case 8: { const s = h * 9 + u * 2; r = 128 + Math.sin(s) * 120; g = 128 + Math.sin(s + 2.1) * 120; b = 128 + Math.sin(s + 4.2) * 120; r *= 0.55; g *= 0.55; b *= 0.6; break; } // oil slick
      case 9: { const s = h; r = 230 * (0.6 + s * 0.4); g = 140 * (0.5 + s * 0.5); b = 30 + s * 20; break; } // amber
      case 10: { const gold = Math.abs(((h * 6) % 1) - 0.5) < 0.06; [r, g, b] = gold ? [212, 170, 60] : [18, 18, 20]; break; } // tar and gold
      case 11: { const s = Math.max(0, Math.sin(h * 18) - 0.6) * 2.5; r = 10 + s * 60; g = 20 + s * 200; b = 50 + s * 220; break; } // jellyfish
      case 12: { const s = Math.sin(v * 9 + h * 6); r = 20 + Math.max(0, s) * 60; g = 60 + Math.max(0, s) * 190; b = 70 + Math.max(0, -s) * 150; break; } // aurora
    }
    // wear: edges/raised noise show bare steel
    if (wearN[k] < wear * 0.55) { r = 95 + h * 30; g = 100 + h * 30; b = 105 + h * 30; }
    const p = k * 4; img.data[p] = r; img.data[p + 1] = g; img.data[p + 2] = b; img.data[p + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.offset.set(seed, seed * 0.7); texCache.set(key, t); return t;
}
export function skinMaterial(id: number, seed = 0.37, wear = 0.18): THREE.MeshStandardMaterial {
  const def = SKINS.find((s) => s.id === id); const map = pattern(id, wear, seed % 1);
  const metal = id === 10 || id === 7 || id === 8 ? 0.7 : 0.3, rough = id === 9 ? 0.15 : id === 8 || id === 7 ? 0.22 : 0.5;
  const m = new THREE.MeshStandardMaterial({ map, metalness: metal, roughness: rough });
  if (id === 9) { m.transparent = true; m.opacity = 0.92; m.emissive = new THREE.Color(0x5a2a00); m.emissiveIntensity = 0.4; }
  if (def?.animated) { m.emissive = new THREE.Color(id === 11 ? 0x40c8ff : 0x30ffa0); m.emissiveMap = map; m.emissiveIntensity = 0.8; animated.push({ mat: m, kind: id, seed: seed % 1 }); if (animated.length > 60) animated.shift(); }
  return m;
}

// ---------- progression (only by playing; stored locally) ----------
export interface Profile { xp: number; equipped: Record<string, number>; knife: number; glove: number; seeds: Record<string, number> }
const KEY = "nullpegel.profile.v1";
export function loadProfile(): Profile { try { const p = JSON.parse(localStorage.getItem(KEY) ?? "{}"); return { xp: p.xp ?? 0, equipped: p.equipped ?? {}, knife: p.knife ?? 0, glove: p.glove ?? 0, seeds: p.seeds ?? {} }; } catch { return { xp: 0, equipped: {}, knife: 0, glove: 0, seeds: {} }; } }
export function saveProfile(p: Profile) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage full or blocked */ } }
export const unlocked = (p: Profile, xp: number) => p.xp >= xp;
