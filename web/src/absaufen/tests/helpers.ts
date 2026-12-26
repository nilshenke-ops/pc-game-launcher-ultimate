import { GameRoomCore } from "../server/room";
import { mulberry32 } from "../shared/level";
import { TIMING, type GameId } from "../shared/balance";
import type { ServerMessage } from "../shared/protocol";
import type { Rng } from "../server/rng";

export function seededRng(seed: number): Rng {
  const r = mulberry32(seed);
  return { int: (n) => Math.floor(r() * n), float: r };
}
export function setup(players = 1, opts: { seed?: number; noRange?: boolean; level?: number } = {}) {
  const inbox = new Map<string, ServerMessage[]>();
  const room = new GameRoomCore({
    code: "ABCDE", noRange: opts.noRange ?? true, seed: opts.level ?? 7, rng: seededRng(opts.seed ?? 1),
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
  const each = (m: object) => conns.forEach((_, i) => send(i, m));
  const toHarbour = (rules?: object) => {
    if (rules) send(0, { t: "rules", minutes: 5, difficulty: 1, money: 0, noLimit: false, endless: false, marks: 4, harbour: 0, ...rules });
    for (let i = 1; i < players; i++) send(i, { t: "ready", ready: true });
    send(0, { t: "start" });
  };
  /** Everybody steps into the boat; ride and briefing pass. */
  const sail = () => { each({ t: "boat", on: true }); run(TIMING.cast + TIMING.ride + 0.5 + TIMING.briefing + 0.4); };
  const startRound = (rules?: object) => { toHarbour(rules); sail(); };
  const give = (amount: number) => room.ledger.applyTransaction({ id: `test${Math.random()}`, pid: "", reason: "test", amount });
  const setMoney = (v: number) => { if (v !== room.ledger.money) give(v - room.ledger.money); };
  /** id of a table of this kind, on dry ground if there is one */
  const table = (game: GameId) => { const l = room.level.tables.filter((t) => t.game === game); return (l.find((t) => t.y > 1) ?? l[0])?.id; };
  const st = (id: string) => room.state.tables.find((t) => t.id === id)!;
  const notes = (i: number) => inbox.get(conns[i])!.flatMap((m) => (m.t === "note" ? [m.n.key] : []));
  /** ends the round at once and pays */
  const payday = () => { each({ t: "interact", target: "bell" }); for (let i = 0; i < 60 && room.state.phase === "round"; i++) run(1); each({ t: "lever" }); run(1.8 + TIMING.paid); };
  return { room, conns, ids, run, send, each, toHarbour, sail, startRound, inbox, give, setMoney, table, st, notes, payday };
}
/** First level seed whose round has all the wanted tables. */
export function levelWith(buildLevel: (s: number, section: number) => { tables: { game: GameId; y: number }[] }, section: number, games: GameId[]) {
  for (let s = 1; s < 4000; s++) { const l = buildLevel(s, section); if (games.every((g) => l.tables.some((t) => t.game === g && t.y > 1))) return s; }
  throw new Error("no level");
}
