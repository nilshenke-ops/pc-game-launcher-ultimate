// Game server for browser tests. Unlike the real server it has a small remote control, so a test can jump
// to a table or to the last seconds of a round. It is never part of a build that goes online.
import { createServer } from "node:http";
import { startServer } from "../server/node";
import type { GameRoomCore } from "../server/room";
import { newBody } from "../shared/movement";
import type { ServerMessage } from "../shared/protocol";
import { firstBill, nextBill, nice, riskOf, type ItemId, type PartId } from "../shared/balance";

interface Inside { put(p: unknown, x: number, y: number, z: number): void; knock(p: unknown, vx: number, vy: number, vz: number, tumble: boolean): void;
  players: Map<string, { id: string; body: ReturnType<typeof newBody>; yaw: number; pub: { name: string; items: ItemId[]; off: PartId[] } }>; now: number; phaseUntil: number; dirty: boolean;
  ledger: { money: number }; book(pid: string, reason: string, amount: number): void; startEvent(id: string): void; endRound(): void; startFinale(): void; fx(name: string, extra?: { pid?: string; table?: string; n?: number }): void; broadcast(m: ServerMessage): void;
  toHarbour(round: number): void; briefing(): void; startRound(): void;
}
const port = Number(process.env.PORT ?? 2567);
const server = startServer(port, "the same key for every test run");
createServer((req, res) => {
  const u = new URL(req.url ?? "/", "http://x"), q = u.searchParams, host = server.rooms.get(q.get("room") ?? "");
  const room = host?.room as GameRoomCore | undefined, r = room as unknown as Inside | undefined;
  const out: Record<string, unknown> = { ok: !!r };
  if (room && r) {
    const who = [...r.players.values()].filter((p) => !q.get("name") || p.pub.name === q.get("name"));
    switch (u.pathname) {
      case "/tp": { const table = room.level.tables.find((t) => t.id === q.get("table") || t.game === q.get("table")); who.forEach((p, i) => {
        const x = table ? table.x + (i % 3 - (who.length > 1 ? 1 : 0)) * 0.9 : Number(q.get("x")), y = table ? table.y : Number(q.get("y")), z = table ? table.z + 2.1 + Math.floor(i / 3) * 0.8 : Number(q.get("z"));
        Object.assign(p.body, newBody(x, y, z)); r.broadcast({ t: "fx", fx: "teleport", x, y, z, pid: p.id }); }); break; }
      case "/put": for (const p of who) r.put(p, Number(q.get("x")), Number(q.get("y") ?? 0), Number(q.get("z"))); break;
      case "/time": room.state.timeLeft = Number(q.get("left")); break;
      case "/phase": r.phaseUntil = r.now + Number(q.get("left")); break;
      case "/money": r.book("", "test", Number(q.get("to")) - r.ledger.money); break;
      case "/event": r.startEvent(q.get("id")!); break;
      case "/round": room.state.round = Number(q.get("n")); break;
      case "/marks": room.state.marks = Number(q.get("n")); break;
      // straight into a round of any section; with `game` (one or more, with commas) it deals until those tables are on board
      case "/deal": for (let i = 0; i < 80; i++) { r.toHarbour(Number(q.get("n"))); /* no history: the bill of a crew that just manages */ { let b = nice(firstBill(r.players.size) * riskOf(room.state.rules).bill); for (let k = 1; k < Number(q.get("n")); k++) b = nextBill(b, 0, k + 1); room.state.bill = b; } r.briefing(); if (!q.get("game") || q.get("game")!.split(",").every((g) => room.level.tables.some((t) => t.game === g && !t.vip))) break; /* a golden table alone takes no small stakes */ } r.startRound(); break;
      case "/harbour": r.toHarbour(Number(q.get("n"))); break;
      case "/give": for (const p of who) p.pub.items = (q.get("items") ?? "").split(",").filter(Boolean) as ItemId[]; break;
      case "/knock": for (const p of who) r.knock(p, Number(q.get("vx") ?? 0), 3, Number(q.get("vz") ?? 0), true); break;
      case "/pawn": for (const p of who) p.pub.off = (q.get("parts") ?? "").split(",").filter(Boolean) as PartId[]; break;
      case "/fx": r.fx(q.get("fx")!, { pid: who[0]?.id, ...(q.get("table") ? { table: q.get("table")! } : {}), n: Number(q.get("n") ?? 0) }); break;
      case "/end": r.endRound(); break;
      case "/result": (r as unknown as { end(e: string): void }).end(q.get("e")!); break;
      case "/trip": room.state.trip = JSON.parse(q.get("json")!); break;
      case "/buoy": room.state.lifebuoy = false; break;
      case "/finale": r.startFinale(); break;
    }
    r.dirty = true;
    out.state = room.state; out.now = r.now; out.tables = room.level.tables.map((t) => ({ id: t.id, game: t.game, x: t.x, y: t.y, z: t.z, vip: t.vip }));
    out.players = [...r.players.values()].map((p) => ({ name: p.pub.name, x: p.body.x, y: p.body.y, z: p.body.z }));
  }
  res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
  res.end(JSON.stringify(out));
}).listen(port + 1);
console.log(`test server on :${port}, remote control on :${port + 1}`);
