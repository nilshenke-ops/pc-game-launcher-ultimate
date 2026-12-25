import * as THREE from "three";
import { expect, it } from "vitest";
import { PLANTS } from "../data/plants";
import { Field, Flora } from "../render/flora";
import { world } from "./kit";
it("zeigt nach schnellem Hin und Her wieder alle Bäume", () => {
  const s = world(), d = PLANTS.find((p) => p.id === "schwammbaum")!, f = new Field(s.geo, d, new THREE.Group(), 430, false, 48), all = () => { do f.update(-30, 620, 40); while (!f.ok); return f.stock; };
  const n = all(); expect(n).toBeGreaterThan(10); f.update(500, 100, 40); f.update(480, 90, 40); expect(all()).toBe(n);
});
it("übernimmt beim Wechsel des Spielstands die Pflanzen des neuen", () => {
  const s = world(), d = PLANTS.find((p) => p.id === "schwammbaum")!, f = new Field(s.geo, d, new THREE.Group(), 430, false, 48); f.hidden = { has: () => true }; f.update(-30, 620, 1e9); expect(f.stock).toBe(0); f.hidden = undefined; f.reset(); f.update(-30, 620, 1e9); expect(f.stock).toBeGreaterThan(10);
});
it("baut alle Pflanzen in jeder Qualitätsstufe", () => {
  const s = world(); for (const q of [0, 1, 2, 3]) { const f = new Flora(s.geo, q, new THREE.MeshStandardMaterial()); let n = 0; f.group.traverse((o) => { const p = (o as THREE.Mesh).geometry?.getAttribute("position"); if (!p) return; n++; for (let i = 0; i < p.array.length; i++) if (!Number.isFinite(p.array[i])) throw new Error(`Stufe ${q}: ungültiger Punkt`); }); expect(n).toBeGreaterThan(20); }
});
