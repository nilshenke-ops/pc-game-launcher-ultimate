// The report of the day: what the ship's paper writes about the round that is over.
import type { GameId } from "../shared/balance";
import type { Day, DayRow } from "../shared/protocol";
export interface Headlines {
  win?: { pid: string; amount: number; game: GameId | "" }; loss?: { pid: string; amount: number; game: GameId | "" };
  busy?: { pid: string; chores: number; bets: number }; unlucky?: { pid: string; net: number }; photo?: { pid: string; amount: number };
}
/** `crew`: only people who are still aboard are mentioned. */
export function headlines(day: Day | undefined, crew: string[]): Headlines {
  const rows = Object.entries(day?.rows ?? {}).filter(([id]) => crew.includes(id)), top = (f: (r: DayRow) => number) => rows.reduce<[string, DayRow] | null>((a, b) => (f(b[1]) > (a ? f(a[1]) : 0) ? b : a), null);
  const win = top((r) => r.win), loss = top((r) => r.loss), busy = top((r) => r.chores * 1000 + r.bets), bad = top((r) => -r.net), photo = day?.photo && crew.includes(day.photo.pid) ? day.photo : undefined;
  return {
    ...(win && { win: { pid: win[0], amount: win[1].win, game: win[1].winGame } }), ...(loss && { loss: { pid: loss[0], amount: loss[1].loss, game: loss[1].lossGame } }),
    ...(busy && { busy: { pid: busy[0], chores: busy[1].chores, bets: busy[1].bets } }), ...(bad && { unlucky: { pid: bad[0], net: bad[1].net } }), ...(photo && { photo }),
  };
}
