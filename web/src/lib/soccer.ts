// Kopfball-Fußball (3.135): side view, two heads, one ball. Jump, run, score. Pure logic.
export type SoDiff = "easy" | "normal" | "hard" | "extra";
export const SO_DIFFS: { id: SoDiff; label: string }[] = [{ id: "easy", label: "Leicht" }, { id: "normal", label: "Mittel" }, { id: "hard", label: "Schwer" }, { id: "extra", label: "Extra schwer" }];
export const SO = { w: 200, h: 110, ground: 98, goalTop: 60, gw: 15, pr: 9, br: 6, g: 420, bg: 300, speed: 78, jump: 190 };
export interface SoP { x: number; y: number; vx: number; vy: number }
export interface So { p: SoP[]; ball: { x: number; y: number; vx: number; vy: number }; score: [number, number]; pause: number; time: number; diff: SoDiff }
export interface SoIn { left: boolean; right: boolean; jump: boolean }
const none: SoIn = { left: false, right: false, jump: false };
const reset = (s: So, dir: number) => {
  s.p = [{ x: 40, y: SO.ground - SO.pr, vx: 0, vy: 0 }, { x: SO.w - 40, y: SO.ground - SO.pr, vx: 0, vy: 0 }];
  s.ball = { x: SO.w / 2, y: 40, vx: dir * 20, vy: 0 };
};
export function soNew(diff: SoDiff): So { const s = { p: [], ball: { x: 0, y: 0, vx: 0, vy: 0 }, score: [0, 0] as [number, number], pause: 0, time: 0, diff } as So; reset(s, 1); return s; }
const LVL = { easy: { react: 0.55, jump: 0.35, speed: 0.6 }, normal: { react: 0.8, jump: 0.6, speed: 0.8 }, hard: { react: 1, jump: 0.85, speed: 0.95 }, extra: { react: 1, jump: 1, speed: 1.1 } } as const;
/** Computer player (the right one): runs under the ball, jumps when it is close and above, otherwise guards its goal. */
export function soCpu(s: So, i = 1): SoIn {
  const L = LVL[s.diff], p = s.p[i], b = s.ball, dir = i === 1 ? -1 : 1;
  const own = i === 1 ? SO.w - 14 : 14;
  const incoming = (b.vx * dir > 0) || Math.abs(b.x - p.x) < 60;
  const tx = incoming ? b.x + b.vx * 0.12 * L.react + dir * -4 : (own + b.x) / 2 + (i === 1 ? 20 : -20);
  const dx = tx - p.x, dead = 3 / L.speed;
  return { left: dx < -dead, right: dx > dead, jump: Math.abs(b.x - p.x) < 24 && b.y < p.y - 3 && b.y > p.y - 40 && Math.random() < L.jump * 0.2 };
}
function bounceHead(p: SoP, b: So["ball"]) {
  const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy), min = SO.pr + SO.br;
  if (d >= min || d === 0) return false;
  const nx = dx / d, ny = dy / d;
  b.x = p.x + nx * min; b.y = p.y + ny * min;
  const rv = (b.vx - p.vx) * nx + (b.vy - p.vy) * ny;
  const kick = Math.max(-rv, 0) * 1.15 + 95;
  b.vx = nx * kick + p.vx * 0.5; b.vy = ny * kick + p.vy * 0.4 - 25;
  return true;
}
export function soStep(s: So, ins: [SoIn, SoIn], dt: number): { goal: 0 | 1 | null; touch: boolean } {
  s.time += dt;
  if (s.pause > 0) { s.pause -= dt; if (s.pause <= 0) reset(s, 1); return { goal: null, touch: false }; }
  let touch = false;
  s.p.forEach((p, i) => {
    const inp = ins[i] ?? none, sp = SO.speed * (i === 1 && s.diff !== "easy" ? LVL[s.diff].speed : i === 1 ? LVL.easy.speed : 1);
    const onGround = p.y >= SO.ground - SO.pr - 0.01, want = (inp.right ? 1 : 0) * sp - (inp.left ? 1 : 0) * sp;
    const rate = (want === 0 ? 1100 : 820) * (onGround ? 1 : 0.55) * dt; // run up to speed and slide to a stop; less grip in the air
    p.vx = Math.abs(want - p.vx) <= rate ? want : p.vx + Math.sign(want - p.vx) * rate;
    if (inp.jump && onGround) p.vy = -SO.jump;
    p.vy += SO.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.y > SO.ground - SO.pr) { p.y = SO.ground - SO.pr; p.vy = 0; }
    p.x = Math.max(SO.gw + SO.pr, Math.min(SO.w - SO.gw - SO.pr, p.x)); // the goals are solid: nobody can run or jump into them
  });
  const [a, c] = s.p, pd = Math.hypot(c.x - a.x, c.y - a.y); // heads push each other apart
  if (pd < SO.pr * 2 && pd > 0) { const ov = (SO.pr * 2 - pd) / 2, nx = (c.x - a.x) / pd; a.x -= nx * ov; c.x += nx * ov; }
  const b = s.ball;
  b.vx *= 1 - 0.14 * dt; if (b.y >= SO.ground - SO.br - 0.5 && Math.abs(b.vy) < 1) b.vx *= 1 - 0.7 * dt; // air drag, rolling friction
  b.vy += SO.bg * dt; b.x += b.vx * dt; b.y += b.vy * dt;
  if (b.y > SO.ground - SO.br) { b.y = SO.ground - SO.br; b.vy *= -0.72; b.vx *= 0.985; if (Math.abs(b.vy) < 12) b.vy = 0; }
  if (b.y < SO.br) { b.y = SO.br; b.vy = Math.abs(b.vy) * 0.8; }
  for (const p of s.p) if (bounceHead(p, b)) touch = true;
  // goals: solid frames – the crossbar bounces the ball up (from above) or down (from inside), the mouth is below goalTop
  for (const gx of [0, SO.w]) {
    const inX = gx === 0 ? b.x < SO.gw + SO.br : b.x > SO.w - SO.gw - SO.br;
    if (inX && Math.abs(b.y - SO.goalTop) < SO.br + 1.5) {
      if (b.y < SO.goalTop) { b.y = SO.goalTop - SO.br - 1.5; b.vy = -Math.abs(b.vy) * 0.7 - 8; } else { b.y = SO.goalTop + SO.br + 1.5; b.vy = Math.abs(b.vy) * 0.5; }
    }
  }
  const inMouth = b.y > SO.goalTop;
  if (b.x < SO.br && !inMouth) { b.x = SO.br; b.vx = Math.abs(b.vx) * 0.8; }
  if (b.x > SO.w - SO.br && !inMouth) { b.x = SO.w - SO.br; b.vx = -Math.abs(b.vx) * 0.8; }
  b.vx = Math.max(-260, Math.min(260, b.vx)); b.vy = Math.max(-260, Math.min(260, b.vy));
  if (b.x < 2 && inMouth) { s.score[1]++; s.pause = 1.2; return { goal: 1, touch }; }
  if (b.x > SO.w - 2 && inMouth) { s.score[0]++; s.pause = 1.2; return { goal: 0, touch }; }
  return { goal: null, touch };
}
