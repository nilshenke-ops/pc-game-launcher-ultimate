// What changes in the town: marks over the boards with work, beds for everybody on board, lost things, names over the doors.
import * as THREE from "three";
import { BEDS, bedStands, boardOf, CITY_HOUSES } from "../../shared/city";
import { HIDES, running } from "../../shared/errands";
import type { GameState } from "../../shared/protocol";
import { T } from "../i18n";
import { TextSprite } from "./materials";

export class Town {
  private root: THREE.Object3D;
  private marks: THREE.Mesh[][]; private beds: THREE.Mesh[]; private lost: THREE.Mesh[]; private names: TextSprite[];
  constructor(make: (name: string) => THREE.Mesh, root: THREE.Object3D) {
    this.root = root;
    this.marks = CITY_HOUSES.map((h) => [1, 2, 3].map((n) => { const m = make(`jobmark${n}`), b = boardOf(h); m.position.set(b.x, 1.75, b.z); m.visible = false; return m; }));
    this.beds = BEDS.map((b) => { const m = make("bed"); m.position.set(b.x, 0.03, b.z); return m; });
    this.lost = HIDES.map((h) => { const m = make("lost"); m.position.set(h.x, 0, h.z); m.visible = false; return m; });
    this.names = CITY_HOUSES.map((h) => { const t = new TextSprite({ size: 0.34, back: "#FFF2DC", color: "#17303C", border: h.roof }); t.set(T.city.places[h.id]); t.position.set((h.x0 + h.x1) / 2, 2.98, h.z1 + 1.35); this.root.add(t); return t; });
  }
  update(s: GameState, time: number, dt: number) {
    const e = s.errand, job = running(e), crew = s.players.length;
    CITY_HOUSES.forEach((h, i) => { const o = e?.state === "open" ? e.offers.find((x) => x.shop === h.id) : undefined; this.marks[i].forEach((m, n) => { m.visible = o?.stars === n + 1; if (m.visible) { m.rotation.y += dt * 1.6; m.position.y = 1.72 + Math.sin(time * 2.4 + i) * 0.08; } }); });
    this.beds.forEach((m, i) => { m.visible = bedStands(i, crew); });
    this.lost.forEach((m, i) => { m.visible = e?.state === "run" && job?.work === "find" && e.left.includes(i); if (m.visible) m.rotation.y = time * 1.2 + i; });
  }
  dispose() { for (const t of this.names) t.dispose(); }
}
