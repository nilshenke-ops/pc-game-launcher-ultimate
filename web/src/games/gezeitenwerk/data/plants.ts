// 24 plants. Where they grow follows from the seed alone, so a harvested one is just a key with a time.
export interface PlantDef { id: string; /** density per region, 0 … 1 */ reg: number[]; lo: number; hi: number; /** size of a planting square and places in it */ cell: number; per: number; slope: number; size: [number, number]; far: number; harvest?: [string, number]; solid?: number; /** needs water to stand up */ tide?: boolean; spread?: number }
const p = (id: string, reg: number[], lo: number, hi: number, cell: number, per: number, far: number, x: Partial<PlantDef> = {}): PlantDef => ({ id, reg, lo, hi, cell, per, far, slope: 0.7, size: [0.8, 1.25], ...x });
//                         bank ripp salz kora hang grab krone
export const PLANTS: PlantDef[] = [
  p("seegras", [0.75, 0.5, 0.1, 0.6, 0, 0.3, 0], -10.5, 2.6, 8, 5, 130, { harvest: ["seegras", 6], tide: true }),
  p("laternenfarn", [0.10, 0.55, 0, 0.1, 0, 0.08, 0.12], 2.8, 60, 16, 3, 190, { harvest: ["farnwedel", 4], size: [0.8, 1.5] }),
  p("kelpturm", [0.06, 0.40, 0, 0.12, 0, 0.25, 0], -9, 5, 32, 3, 520, { harvest: ["kelpholz", 12], solid: 0.7, size: [0.75, 1.35] }),
  p("salzblume", [0, 0, 0.45, 0, 0.05, 0, 0.08], 2, 60, 16, 3, 150, { harvest: ["salzbluete", 3] }),
  p("schwammbaum", [0.35, 0.18, 0, 0.35, 0, 0, 0.14], 3.6, 60, 32, 3, 620, { harvest: ["schwammholz", 12], solid: 0.6, size: [0.8, 1.4] }),
  p("leuchtalge", [0.08, 0.12, 0, 0.35, 0, 0.35, 0], -40, 0.5, 16, 3, 120, { harvest: ["leuchtalgen", 5] }),
  p("dornranke", [0, 0, 0, 0, 0.35, 0.05, 0], 3, 120, 16, 2, 160, { size: [0.8, 1.6] }),
  p("glockenrohr", [0.12, 0.05, 0, 0.12, 0, 0, 0.3], 3.4, 240, 16, 2, 150, {}),
  p("faecherkoralle", [0.02, 0, 0, 0.6, 0, 0.25, 0], -45, 6, 16, 3, 200, { solid: 0.4, size: [0.8, 2.0] }),
  p("hirnkoralle", [0, 0, 0, 0.35, 0, 0.12, 0], -45, 8, 32, 3, 260, { solid: 1.2, size: [0.7, 1.8] }),
  p("roehrenschwamm", [0.05, 0.1, 0, 0.4, 0, 0.2, 0], -50, 4, 16, 2, 180, { solid: 0.5, size: [0.8, 1.7] }),
  p("windhalm", [0.8, 0.12, 0.05, 0.2, 0.02, 0, 0.7], 3.6, 240, 8, 4, 110, { size: [0.8, 1.3] }),
  p("duenendistel", [0.25, 0, 0.1, 0.06, 0, 0, 0.1], 3, 60, 16, 2, 110, {}),
  p("perlmoos", [0.15, 0.4, 0, 0.05, 0.05, 0, 0.35], 1.5, 240, 8, 2, 70, {}),
  p("spiralfarn", [0.05, 0.35, 0, 0.05, 0, 0, 0.1], 2.8, 90, 16, 3, 130, {}),
  p("schirmling", [0.05, 0.3, 0, 0, 0.12, 0, 0], 2.5, 60, 16, 2, 130, { size: [0.6, 1.8] }),
  p("aschelilie", [0, 0, 0, 0, 0.35, 0, 0], 3, 160, 16, 3, 120, {}),
  p("salzsaeule", [0, 0, 0.3, 0, 0, 0, 0], 2, 60, 32, 2, 280, { solid: 0.8, size: [0.7, 2.0] }),
  p("quallenkraut", [0, 0.05, 0, 0.05, 0, 0.5, 0], -70, -8, 16, 2, 150, {}),
  p("wattkraut", [0.35, 0.25, 0, 0.2, 0, 0.05, 0], -9, 2.8, 8, 2, 70, {}),
  p("tentakelbaum", [0, 0.10, 0, 0, 0.16, 0, 0], 4, 90, 32, 2, 460, { solid: 0.6, size: [0.8, 1.5] }),
  p("bluetenbusch", [0.22, 0.06, 0, 0.18, 0, 0, 0.12], 4, 60, 16, 2, 160, { size: [0.8, 1.6] }),
  p("hoehlenlicht", [0, 0, 0, 0, 0, 0, 0], -80, 240, 16, 3, 120, {}),
  p("sturmkiefer", [0.05, 0, 0, 0, 0.03, 0, 0.35], 12, 240, 32, 2, 620, { solid: 0.5, slope: 0.9, size: [0.8, 1.5] }),
];
/** stones are planted the same way */
export const STONES: PlantDef[] = [
  p("findling", [0.10, 0.08, 0.05, 0.08, 0.25, 0.2, 0.3], -80, 240, 32, 2, 420, { solid: 1.4, slope: 1.4, size: [0.6, 2.4] }),
  p("brocken", [0.4, 0.3, 0.25, 0.4, 0.7, 0.6, 0.7], -80, 240, 16, 3, 150, { slope: 2, size: [0.5, 1.4] }),
  p("muscheln", [0.35, 0.05, 0.05, 0.3, 0, 0.1, 0], -10, 3.2, 8, 2, 45, {}),
];
export const REGROW = 900;
