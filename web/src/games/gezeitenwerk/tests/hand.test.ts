import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { BUILDINGS } from "../data/buildings";
import { ITEMS } from "../data/items";
import { Hand, HAND_MAX } from "../render/hand";
import { outline } from "../ui/icons";
const o = { swing: 0, bob: 0, step: 0, under: false, yaw: 0, pitch: 0, size: 1, side: 0, calm: false };
const hold = (id: string, aspect: number, p: Partial<typeof o> = {}) => { const h = new Hand(new THREE.Scene(), new THREE.PerspectiveCamera(55, aspect, 0.01, 10)); for (let i = 0; i < 60; i++) h.update(id, 0.05, { ...o, ...p }); return h; };
describe("Hand mit Werkzeug", () => {
  it("nimmt in jedem Bildformat höchstens den erlaubten Teil der Breite ein", () => {
    for (const id of ["bauer", "farbspritze", "handpickel", "harpunenseil", "laterne", "echolot", "klangstab"]) for (const a of [0.5, 1.33, 1.78, 2.16, 2.4]) { const h = hold(id, a); expect(h.id).toBe(id); expect(h.width, `${id} ${a}`).toBeGreaterThan(0.02); expect(h.width, `${id} ${a}`).toBeLessThanOrEqual(HAND_MAX); }
  });
  it("lässt sich kleiner stellen und auf die andere Seite nehmen", () => {
    const a = hold("handpickel", 1.78), b = hold("handpickel", 1.78, { size: 0.5 }), c = hold("handpickel", 1.78, { side: 1 }); expect(b.width).toBeLessThan(a.width * 0.68); expect(c.g.position.x).toBeCloseTo(-a.g.position.x, 3); expect(c.g.scale.x).toBe(-1);
  });
  it("steckt das alte Werkzeug erst weg, bevor das neue kommt", () => { const h = hold("handpickel", 1.78); h.update("echolot", 0.05, o); expect(h.id).toBe("handpickel"); for (let i = 0; i < 20; i++) h.update("echolot", 0.05, o); expect(h.id).toBe("echolot"); });
});
describe("Symbole", () => {
  it("haben sofort einen Umriss für jede Ware und jedes Gebäude", () => { for (const k of [...ITEMS.map((i) => `i:${i.id}`), ...BUILDINGS.map((b) => `b:${b.id}`)]) { const s = decodeURIComponent(outline(k)); expect(s, k).toMatch(/^data:image\/svg\+xml,<svg .*fill="#[0-9a-f]{6}"/); expect(s, k).not.toMatch(/undefined|NaN/); } });
});
