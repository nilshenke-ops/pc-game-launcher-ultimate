// The look of everything that explains a game: a golden sheet with a dark frame and four rivets.
/** The golden sheet all explanations are written on. */
export function sheet(g: CanvasRenderingContext2D, w: number, h: number) {
  const r = g.createLinearGradient(0, 0, w, h); r.addColorStop(0, "#F3D58A"); r.addColorStop(0.45, "#D9AE55"); r.addColorStop(0.6, "#F0CF80"); r.addColorStop(1, "#C79A44");
  g.fillStyle = r; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 34); g.fill(); g.strokeStyle = "#7A5520"; g.lineWidth = 8; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 24); g.stroke();
  g.fillStyle = "#8A6428"; for (const [x, y] of [[40, 40], [w - 40, 40], [40, h - 40], [w - 40, h - 40]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
}
export const PAPER_INK = "#3A2508", PAPER_SOFT = "#6A4818", PAPER_MARK = "#8A2E1E";
