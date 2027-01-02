// One press in a duel, as early as it was really made: the browser counts from the picture in which the lamp turned green.
import { game, send } from "./game";
import { duelOut } from "./sportin";
import { ui } from "./store";

/** One press in the duel, as early as it was really made. */
export function hitDuel() { const at = (game.world?.serverNow() ?? 0), d = ui().state?.duel; if (!d) return; send({ t: "spice", do: "hit", at: Math.round(at * 1000) / 1000, ...(d.kind === "quick" && d.phase === "play" && duelOut.key === `${d.at}` ? { ms: Math.round(Math.min(9999, performance.now() - duelOut.lampAt)) } : {}) }); }
