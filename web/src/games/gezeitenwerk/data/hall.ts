// The works hall: 24 pieces on the 8 m grid. `boxes` are the solid bodies of an open piece: middle x, bottom y, middle z, width, height, depth.
import type { BuildDef } from "./buildings";
type B6 = [number, number, number, number, number, number];
const p = (id: string, kind: BuildDef["kind"], w: number, d: number, h: number, cost: Record<string, number>, o: Partial<BuildDef> = {}): BuildDef => ({ id, kind, cat: "architektur", w, d, h, cost: Object.entries(cost), materials: true, ...o }) as BuildDef;
/** posts left and right of an opening, and what is above it */
const door = (w: number, h: number, gap: number, top: number, d = 0.4): B6[] => { const s = (w - gap) / 2; return [[-(gap + s) / 2, 0, 0, s, h, d], [(gap + s) / 2, 0, 0, s, h, d], [0, top, 0, gap, h - top, d]]; };
export const HALLS: BuildDef[] = [
  p("spant8", "arch", 8, 0.4, 4, { "*": 1, traeger: 1 }, { boxes: door(8, 4, 7.2, 3.45) }),
  p("spant16", "arch", 16, 0.4, 8, { "*": 2, traeger: 4 }, { boxes: door(16, 8, 14.8, 6.9) }),
  p("querbalken", "arch", 8, 0.4, 0.6, { "*": 1, traeger: 1 }),
  p("rundsaeule", "arch", 1, 1, 4, { "*": 1 }, { post: true }),
  p("hochsaeule", "arch", 1, 1, 8, { "*": 2, traeger: 1 }, { post: true }),
  p("hallenwand", "arch", 8, 0.4, 8, { "*": 6 }),
  p("hallenfenster", "arch", 8, 0.4, 8, { "*": 3, glas: 6 }),
  p("halbwand", "arch", 4, 0.4, 4, { "*": 2 }),
  p("halbfenster", "arch", 4, 0.4, 4, { "*": 1, glas: 1 }),
  p("rundfenster", "arch", 8, 0.4, 4, { "*": 3, glas: 2 }),
  p("giebel", "arch", 8, 0.4, 4, { "*": 2 }, { slope: true }),
  p("giebelfenster", "arch", 8, 0.4, 4, { "*": 1, glas: 2 }, { slope: true }),
  p("bogentor", "arch", 8, 0.4, 4, { "*": 2 }, { boxes: door(8, 4, 5.2, 3.5) }),
  p("doppeltuer", "gate", 4, 0.4, 4, { "*": 1, stab: 2, glas: 1 }, { gap: 1.05 }),
  p("glasdach", "ramp", 8, 8, 4, { stab: 6, glas: 8, "*": 1 }, { roof: true }),
  p("sheddach", "ramp", 8, 8, 4, { "*": 4, glas: 4, stab: 4 }, { roof: true }),
  p("glasflach", "arch", 8, 8, 0.5, { stab: 6, glas: 8, "*": 1 }, { deck: true, roof: true }),
  p("firstlaterne", "arch", 8, 4, 2, { stab: 6, glas: 6, "*": 1 }),
  p("vordach", "arch", 8, 3, 1, { "*": 2, stab: 3 }, { floor: 1, roof: true, boxes: [[0, 0.7, 0, 8, 0.3, 3]] }),
  p("balkon", "arch", 8, 3, 1.5, { "*": 2, stab: 3 }, { floor: 0.4, deck: true, boxes: [[0, 0, 0, 8, 0.4, 3], [0, 0.4, 1.42, 8, 1.1, 0.16]] }),
  p("balkonecke", "arch", 3, 3, 1.5, { "*": 1, stab: 3 }, { floor: 0.4, deck: true, boxes: [[0, 0, 0, 3, 0.4, 3], [0, 0.4, 1.42, 3, 1.1, 0.16], [1.42, 0.4, 0, 0.16, 1.1, 3]] }),
  p("laufsteg", "arch", 4, 8, 1.5, { "*": 2, stab: 4 }, { floor: 0.4, deck: true, boxes: [[0, 0, 0, 4, 0.4, 8], [1.92, 0.4, 0, 0.16, 1.1, 8], [-1.92, 0.4, 0, 0.16, 1.1, 8]] }),
  p("haengelampe", "lamp", 1.2, 1.2, 2, { stab: 1, draht: 6, glas: 1 }, { materials: false, kw: 0.3, wires: 2, aquatic: true, solid: false }),
  p("wandlampe", "lamp", 0.6, 0.6, 1, { stab: 1, draht: 4, glas: 1 }, { materials: false, kw: 0.2, wires: 2, aquatic: true, solid: false }),
];
