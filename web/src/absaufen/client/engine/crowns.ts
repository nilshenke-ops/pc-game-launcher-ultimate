// Every table has its own landmark above its back edge, so that it can be told apart across the whole hall
// without reading the sign. Each one is drawn around its own middle, about 1.6 m wide and 0.9 m tall.
import type { GameId } from "../../shared/balance";
import type { Kit } from "./kit";

const GOLD = "#FFC53A", CREAM = "#FFF3DC", NIGHT = "#10202B", CORAL = "#FF6B57", TEAL = "#18A999", SEA = "#5BD0FF", IRON = "#3C5566", PINK = "#FF8FB6", PLUM = "#7B2D8E", RED = "#D9342B";

const CROWNS: Record<GameId, (k: Kit) => void> = {
  boiler(k) { // three chimneys that puff
    for (const [x, h] of [[-0.55, 0.55], [0, 0.75], [0.55, 0.45]]) { k.cyl(0.16, 0.19, h, x, -0.45 + h / 2, 0, CORAL, "matte", 14).ring(0.19, 0.05, x, -0.45 + h, 0, NIGHT); k.ball(0.14, x + 0.05, -0.3 + h, 0, "#FFFFFF", "glow").ball(0.1, x + 0.2, -0.16 + h, 0, "#FFFFFF", "glow"); }
  },
  cannon(k) { // a cannon ball with its fuse alight
    k.ball(0.45, 0, -0.02, 0, IRON).ball(0.09, -0.17, 0.17, 0.37, "#FFFFFF", "glow").cyl(0.14, 0.14, 0.14, 0.17, 0.4, 0, GOLD, "brass", 12, 0, 0, -0.4);
    k.cyl(0.025, 0.025, 0.28, 0.28, 0.54, 0, CREAM, "matte", 6, 0, 0, -0.7).ball(0.11, 0.38, 0.65, 0, "#FFB020", "glow").ball(0.06, 0.45, 0.74, 0, "#FFE27A", "glow");
  },
  slots(k) { // a great scallop
    for (let i = -4; i <= 4; i++) { const a = i * 0.29, x = Math.sin(a), y = Math.cos(a); k.cyl(0.11, 0.03, 0.82, x * 0.41, -0.42 + y * 0.41, 0, i % 2 ? PINK : "#FFC2D9", "matte", 8, 0, 0, -a).ball(0.12, x * 0.82, -0.42 + y * 0.82, 0, i % 2 ? PINK : "#FFC2D9"); }
    k.ball(0.17, 0, -0.38, 0.06, CREAM, "glow");
  },
  crabs(k) { // the champion with both claws up
    k.ball(0.42, 0, -0.12, 0, RED, "matte", 1.35, 0.75, 0.7);
    for (const s of [-1, 1]) { k.cyl(0.06, 0.06, 0.5, s * 0.62, 0.03, 0, RED, "matte", 8, 0, 0, -s * 0.85).ball(0.22, s * 0.82, 0.3, 0, CORAL, "matte", 1, 1.2, 0.7).ball(0.1, s * 0.72, 0.52, 0, CORAL, "matte", 0.7, 1.4, 0.7).cyl(0.035, 0.035, 0.26, s * 0.18, 0.24, 0, RED).ball(0.11, s * 0.18, 0.4, 0, "#FFFFFF").ball(0.05, s * 0.18, 0.4, 0.09, NIGHT); }
  },
  allin(k) { // one enormous coin
    k.cyl(0.52, 0.52, 0.14, 0, 0, 0, GOLD, "brass", 28, Math.PI / 2).ring(0.4, 0.045, 0, 0, 0.08, "#FFF8C8", "glow", 0);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; k.box(0.11, 0.3, 0.04, Math.sin(a) * 0.13, Math.cos(a) * 0.13, 0.09, "#FFF8C8", "glow", 0, 0, -a); }
  },
  dice(k) { // two tumbling dice
    for (const [x, y, rz, c] of [[-0.38, -0.08, 0.3, CREAM], [0.38, 0.12, -0.45, CORAL]] as const) { k.to(x, y, 0, 0.35, 0, rz).soft(0.55, 0.55, 0.55, 0, 0, 0, c, 0.09); for (const [a, b] of [[-0.14, 0.14], [0, 0], [0.14, -0.14]]) k.ball(0.06, a, b, 0.28, NIGHT, "matte", 1, 1, 0.5); }
    k.to();
  },
  chests(k) { // the golden key
    k.ring(0.28, 0.08, -0.55, 0, 0, GOLD, "brass", 0).box(1.05, 0.14, 0.12, 0.25, 0, 0, GOLD, "brass").box(0.14, 0.3, 0.12, 0.7, -0.18, 0, GOLD, "brass").box(0.12, 0.22, 0.12, 0.45, -0.14, 0, GOLD, "brass").ball(0.11, -0.55, 0, 0, "#FF4A6E", "glow");
  },
  blackjack(k) { // the fishing rod with a card on the hook
    k.ring(0.75, 0.04, 0, -0.3, 0, "#8A5A2B", "matte", 0, 0, 0, Math.PI).cyl(0.012, 0.012, 0.3, 0, 0.32, 0, CREAM, "matte", 6);
    k.to(0, -0.1, 0, 0, 0, 0.12).soft(0.42, 0.58, 0.05, 0, 0, 0, "#FFFFFF", 0.02).box(0.17, 0.17, 0.02, 0, 0, 0.035, RED, "matte", 0, 0, Math.PI / 4).box(0.07, 0.07, 0.02, -0.12, 0.2, 0.035, RED).box(0.07, 0.07, 0.02, 0.12, -0.2, 0.035, RED).to();
    for (const s of [-1, 1]) k.ball(0.12, s * 0.75, -0.3, 0, TEAL, "matte", 1.4, 0.8, 0.8);
  },
  roulette(k) { // the whirlpool
    for (let i = 0; i < 6; i++) k.ring(0.16 + i * 0.13, 0.055, Math.sin(i * 1.3) * 0.06, -0.4 + i * 0.17, 0, i % 2 ? "#FFFFFF" : SEA, i % 2 ? "matte" : "glow", Math.PI / 2 - 0.22);
    k.ball(0.1, 0.05, -0.45, 0, GOLD, "brass");
  },
  helm(k) { // a compass rose
    k.ring(0.45, 0.05, 0, 0, 0, GOLD, "brass", 0);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 0.34 : 0.55; k.cyl(0, i % 2 ? 0.07 : 0.11, r, (Math.sin(a) * r) / 2, (Math.cos(a) * r) / 2, 0, i % 4 === 0 ? CORAL : CREAM, "matte", 4, 0, 0, -a); }
    k.ball(0.1, 0, 0, 0.04, NIGHT);
  },
  baccarat(k) { // the scales: left ship against right ship
    k.cyl(0.05, 0.05, 0.7, 0, 0, 0, GOLD, "brass", 10).box(1.35, 0.07, 0.07, 0, 0.34, 0, GOLD, "brass").ball(0.12, 0, 0.46, 0, GOLD, "brass");
    for (const [s, c] of [[-1, "#2E6BE6"], [1, RED]] as const) { for (const d of [-0.2, 0.2]) k.cyl(0.012, 0.012, 0.46, s * 0.64 + d / 2, 0.12, 0, CREAM, "matte", 6, 0, 0, d * 1.1); k.cyl(0.3, 0.18, 0.14, s * 0.64, -0.16, 0, c, "matte", 20); }
  },
  poker(k) { // the captain's cap
    k.cyl(0.62, 0.48, 0.34, 0, 0.12, 0, "#FFFFFF", "matte", 24).cyl(0.49, 0.49, 0.2, 0, -0.14, 0, NIGHT, "matte", 24).box(0.75, 0.07, 0.36, 0, -0.27, 0.36, NIGHT, "matte", 0.25).ring(0.495, 0.03, 0, -0.07, 0, GOLD, "brass").ball(0.11, 0, -0.1, 0.49, GOLD, "brass");
  },
  crossing(k) { // the lighthouse of the harbour
    for (let i = 0; i < 4; i++) k.cyl(0.26 - i * 0.035, 0.295 - i * 0.035, 0.2, 0, -0.35 + i * 0.2, 0, i % 2 ? "#FFFFFF" : RED, "matte", 16);
    k.cyl(0.2, 0.2, 0.18, 0, 0.45, 0, "#FFE27A", "glow", 12).cyl(0, 0.27, 0.2, 0, 0.64, 0, NIGHT, "matte", 16);
    for (const s of [-1, 1]) k.cyl(0.14, 0.02, 0.55, s * 0.45, 0.45, 0, "#FFF8C8", "glow", 10, 0, 0, s * Math.PI / 2);
  },
  keno(k) { // a cluster of pearls
    for (const [x, y, r] of [[-0.45, -0.18, 0.24], [0, 0.08, 0.34], [0.48, -0.14, 0.26], [-0.28, 0.34, 0.15], [0.34, 0.38, 0.17]]) { k.ball(r, x, y, 0, CREAM).ball(r * 0.22, x - r * 0.4, y + r * 0.4, r * 0.8, "#FFFFFF", "glow"); }
  },
  tower(k) { // the kraken looks down
    k.ball(0.38, 0, 0.08, 0, PLUM, "matte", 1, 1.15, 0.85);
    for (const s of [-1, 1]) { k.ball(0.11, s * 0.15, 0.08, 0.31, "#FFFFFF").ball(0.055, s * 0.15, 0.07, 0.41, NIGHT); for (let i = 0; i < 3; i++) { const x = s * (0.3 + i * 0.22); k.ball(0.14 - i * 0.025, x, -0.28 + i * 0.05, 0, PLUM).ball(0.11 - i * 0.02, x + s * 0.11, -0.3 + i * 0.16, 0, PLUM); } }
  },
  plinko(k) { // bubbles on their way up
    for (const [x, y, r] of [[-0.5, -0.3, 0.13], [-0.18, -0.08, 0.2], [0.3, -0.24, 0.1], [0.22, 0.18, 0.27], [-0.35, 0.34, 0.11], [0.62, 0.08, 0.14], [-0.02, 0.5, 0.08]]) { k.ring(r, 0.035, x, y, 0, SEA, "glow", 0).ball(r * 0.22, x - r * 0.45, y + r * 0.45, 0, "#FFFFFF", "glow"); }
  },
  depth(k) { // the anchor
    k.ring(0.13, 0.045, 0, 0.45, 0, IRON, "matte", 0).cyl(0.07, 0.07, 0.8, 0, 0, 0, IRON, "matte", 10).box(0.6, 0.09, 0.09, 0, 0.22, 0, IRON).ring(0.45, 0.08, 0, 0.02, 0, IRON, "matte", 0, 0, Math.PI, Math.PI);
    for (const s of [-1, 1]) k.cyl(0, 0.14, 0.24, s * 0.45, 0.07, 0, IRON, "matte", 4);
  },
  craps(k) { // the harbour crane with a die on the hook
    k.box(0.12, 0.95, 0.12, -0.6, 0, 0, "#FFD23F").box(1.3, 0.12, 0.12, 0, 0.45, 0, "#FFD23F").box(0.62, 0.08, 0.08, -0.36, 0.22, 0, "#FFD23F", "matte", 0, 0, 0.75).cyl(0.012, 0.012, 0.32, 0.45, 0.24, 0, NIGHT, "matte", 6);
    k.to(0.45, -0.12, 0, 0.5, 0, 0.2).soft(0.42, 0.42, 0.42, 0, 0, 0, CREAM, 0.07); for (const [a, b] of [[-0.1, 0.1], [0.1, -0.1]]) k.ball(0.055, a, b, 0.215, RED, "matte", 1, 1, 0.5); k.to();
  },
  mines(k) { // a sea mine on its chain
    k.ball(0.34, 0, -0.04, 0, IRON);
    for (const [x, y, z] of [[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0.7, 0.7, 0], [-0.7, 0.7, 0], [0.7, -0.7, 0], [-0.7, -0.7, 0], [0, 0, 1]]) k.cyl(0.035, 0.075, 0.24, x * 0.42, -0.04 + y * 0.42, z * 0.42, CORAL, "matte", 8, z ? Math.PI / 2 : 0, 0, Math.atan2(-x, y));
    for (let i = 0; i < 2; i++) k.ring(0.07, 0.022, 0, 0.56 + i * 0.11, 0, GOLD, "brass", 0, i * 1.57);
  },
};

export const CROWN_PROCS: Record<string, (k: Kit) => void> = Object.fromEntries(Object.entries(CROWNS).map(([game, draw]) => [`crown_${game}`, draw]));
CROWN_PROCS.crown_post = (k) => k.cyl(0.04, 0.04, 1, 0, 0.5, 0, GOLD, "brass", 8);
