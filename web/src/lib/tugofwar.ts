// Tauziehen (3.135): tap as fast as you can – the knot moves to your side. Pure logic.
export type TwDiff = "easy" | "normal" | "hard" | "extra";
export const TW_DIFFS: { id: TwDiff; label: string }[] = [{ id: "easy", label: "Leicht" }, { id: "normal", label: "Mittel" }, { id: "hard", label: "Schwer" }, { id: "extra", label: "Extra schwer" }];
/** Computer taps per second. */
export const twRate = (d: TwDiff) => ({ easy: 3.2, normal: 4.6, hard: 6, extra: 7.4 })[d];
export const TW_STEP = 0.035;
/** pos: -1 = left player wins, +1 = right player wins. */
export const twTap = (pos: number, side: 0 | 1) => Math.max(-1, Math.min(1, pos + (side === 0 ? -TW_STEP : TW_STEP)));
export const twWinner = (pos: number): 0 | 1 | null => (pos <= -1 ? 0 : pos >= 1 ? 1 : null);
/** Rope drifts back to the middle a bit so button-mashing both sides stays fair. */
export const twDrift = (pos: number, dt: number) => pos * (1 - Math.min(1, dt * 0.25));
