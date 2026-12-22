import { GameRoomCore } from "../server/room";
import { mulberry32 } from "../shared/level";
import type { ServerMessage } from "../shared/protocol";
import type { Rng } from "../server/rng";

export function seededRng(seed: number): Rng {
  const r = mulberry32(seed);
  return { int: (n) => Math.floor(r() * n), float: r };
}
export function setup(players = 1, opts: { seed?: number; noRange?: boolean } = {}) {
  const inbox = new Map<string, ServerMessage[]>();
  const room = new GameRoomCore({
    code: "ABCDE", noRange: opts.noRange ?? true, seed: 7, rng: seededRng(opts.seed ?? 1),
    send: (c, m) => { (inbox.get(c) ?? inbox.set(c, []).get(c)!).push(structuredClone(m)); },
  });
  const conns = Array.from({ length: players }, (_, i) => `c${i}`);
  const ids = conns.map((c, i) => room.join(c, `Bot${i}`)!);
  let ticks = 0;
  const run = (seconds: number) => {
    for (let i = 0; i < Math.round(seconds * 30); i++) {
      if (ticks++ % 150 === 0) for (const c of conns) room.message(c, { t: "hb", at: 0 }); // real browsers report every two seconds
      room.tick();
    }
  };
  const send = (i: number, m: object) => room.message(conns[i], m);
  const startRound = () => {
    for (let i = 1; i < players; i++) send(i, { t: "ready", ready: true });
    send(0, { t: "start" });
    run(10.2);
  };
  return { room, conns, ids, run, send, startRound, inbox };
}
