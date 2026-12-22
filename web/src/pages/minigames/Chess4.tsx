// Chess for four (3.101): on this device with four people, against three computers, or online with up to four players.
import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, Flag, RotateCcw, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { c4Ai, c4InCheck, c4Moves, c4New, c4Play, COLORS4, isDeadPiece, kind, N4, NAMES4, ok4, owner, rot4, type C4, type P4 } from "../../lib/chess4";
import { useRoom } from "../../lib/play-online";
import { buzz, OnlinePanel, Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";
import { pieceUrl } from "./chess/Board";

type Opp = "cpu" | "local" | "online";
type Msg = { a: "state"; s: C4 };
const valid = (s: unknown): s is C4 => !!s && Array.isArray((s as C4).b) && (s as C4).b.length === N4 * N4 && Array.isArray((s as C4).dead) && [0, 1, 2, 3].includes((s as C4).turn);

export default function Chess4() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.c4.opp", "cpu");
  const [level, setLevel] = useStored<"easy" | "normal" | "hard">("pgl.mg.c4.level", "normal");
  const [s, setS] = useState<C4>(() => c4New());
  const [sel, setSel] = useState<number | null>(null);
  const cur = useRef(s); cur.current = s;
  const commit = (n: C4) => { cur.current = n; setS(n); setSel(null); };
  const { room, join, leave, send } = useRoom<Msg>("chess4", (d) => { if (d?.a === "state" && valid(d.s)) commit(d.s); }, (_p, seat) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = opp === "online" && room.status === "open";
  const humans = useMemo(() => new Set(room.peers.map((p) => p.seat).filter((x) => x < 4)), [room.peers]);
  const me: P4 | null = opp === "cpu" ? 0 : opp === "online" ? (room.seat >= 0 && room.seat < 4 ? (room.seat as P4) : null) : null;
  const isBot = (p: P4) => opp === "cpu" ? p !== 0 : opp === "online" ? !humans.has(p) : false;
  const myTurn = !s.over && (opp === "local" || (s.turn === me && online) || (opp === "cpu" && s.turn === 0));
  const view = me ?? 0; // the board is turned so that your colour sits at the bottom

  // the computers: on one device itself, online only the host (seat 0) moves for empty seats
  useEffect(() => {
    if (s.over || !isBot(s.turn)) return;
    if (opp === "online" && !(online && room.seat === 0)) return;
    const id = window.setTimeout(() => {
      const m = c4Ai(cur.current, level); if (!m || cur.current !== s) return;
      const n = c4Play(cur.current, m.from, m.to); commit(n); if (opp === "online") send({ a: "state", s: n });
    }, 650);
    return () => window.clearTimeout(id);
  }, [s, opp, level, online, room.peers.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (s.last) { sfx(s.over ? "win" : "place"); buzz(8); } }, [s.last, s.over]);

  const targets = useMemo(() => (sel !== null ? new Set(c4Moves(s, sel)) : new Set<number>()), [s, sel]);
  const click = (i: number) => {
    if (!myTurn) return;
    const cell = s.b[i];
    if (sel !== null && targets.has(i)) { const n = c4Play(s, sel, i); commit(n); if (online) send({ a: "state", s: n }); return; }
    if (cell && owner(cell) === s.turn && (opp === "local" || owner(cell) === me)) setSel(i); else setSel(null);
  };
  const restart = () => { const n = c4New(); commit(n); if (online) send({ a: "state", s: n }); };
  const resign = () => { // the player to move gives up: their king is out of the game
    if (s.over || (me !== null && s.turn !== me && opp !== "local")) return;
    const dead = s.dead.slice(); dead[s.turn] = true;
    const left = [0, 1, 2, 3].filter((p) => !dead[p]) as P4[];
    let next = s.turn; for (let i = 1; i <= 4; i++) { const q = ((s.turn + i) % 4) as P4; if (!dead[q]) { next = q; break; } }
    const n: C4 = { ...s, dead, turn: next, over: left.length <= 1, winner: left.length === 1 ? left[0] : null };
    commit(n); if (online) send({ a: "state", s: n });
  };
  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); commit(c4New()); };

  const nameOf = (p: P4) => opp === "online" ? (room.peers.find((x) => x.seat === p)?.name ?? t(NAMES4[p])) : opp === "cpu" ? (p === 0 ? t("Du") : t("Computer")) + ` (${t(NAMES4[p])})` : t(NAMES4[p]);
  const status = opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten")
    : opp === "cpu" && s.turn !== 0 ? t("Der Computer denkt …") : s.turn === me || opp === "local" ? t("{n} ist am Zug").replace("{n}", t(NAMES4[s.turn])) : t("{n} ist am Zug").replace("{n}", nameOf(s.turn));
  const win = s.winner, kindRes = win === null ? "draw" : me === null ? "win" : win === me ? "win" : "lose";
  // display cells (red frame) -> board cells, turned `view` times
  const cells = [] as { i: number; r: number; c: number }[];
  for (let dr = 0; dr < N4; dr++) for (let dc = 0; dc < N4; dc++) { let r = dr, c = dc; for (let k = 0; k < view; k++) [r, c] = rot4(r, c); cells.push({ i: r * N4 + c, r: dr, c: dc }); }

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("3 Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu viert"), icon: <Users size={16} /> }, { id: "online", label: t("Online") }]} />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
      </div>
      {opp === "online" && <OnlinePanel path="/schach-zu-viert" room={room} join={join} leave={leave} />}
      <div className="c4-players">
        {([0, 1, 2, 3] as P4[]).map((p) => <span key={p} className={`c4-pl ${s.turn === p && !s.over ? "on" : ""} ${s.dead[p] ? "out" : ""}`} style={{ "--pc": COLORS4[p] } as React.CSSProperties}><i />{nameOf(p)}{s.dead[p] ? ` · ${t("raus")}` : c4InCheck(s, p) ? ` · ${t("Schach!")}` : ""}</span>)}
      </div>
      <div className="ch4-board" style={{ "--n": N4 } as React.CSSProperties} role="group" aria-label={t("Schach zu viert")}>
        {cells.map(({ i, r, c }) => {
          if (!ok4(...(cellOf(i) as [number, number]))) return <span key={i} className="c4-void" style={{ gridRow: r + 1, gridColumn: c + 1 }} />;
          const cell = s.b[i], p = cell ? owner(cell)! : null, dead = isDeadPiece(s, cell);
          const light = (cellOf(i)[0] + cellOf(i)[1]) % 2 === 0;
          const king = cell && kind(cell) === "K" && !dead && c4InCheck(s, p!);
          return (
            <button key={i} type="button" className={`c4-sq ${light ? "l" : "d"} ${sel === i ? "sel" : ""} ${targets.has(i) ? (cell ? "cap" : "go") : ""} ${s.last && (s.last.from === i || s.last.to === i) ? "last" : ""} ${king ? "chk" : ""}`}
              style={{ gridRow: r + 1, gridColumn: c + 1 }} onClick={() => click(i)} aria-label={cell ? `${NAMES4[p!]} ${kind(cell)} ${String.fromCharCode(97 + cellOf(i)[1])}${cellOf(i)[0] + 1}` : `${String.fromCharCode(97 + cellOf(i)[1])}${cellOf(i)[0] + 1}`}>
              {cell && <span className={`c4-pc ${dead ? "dead" : ""}`} style={{ "--pc": dead ? "#8a8a96" : COLORS4[p!], "--u": `url("${pieceUrl(kind(cell).toUpperCase())}")` } as React.CSSProperties}><img src={pieceUrl(kind(cell).toUpperCase())} alt="" draggable={false} /></span>}
            </button>
          );
        })}
      </div>
      <div className="mg-status"><span>{s.over ? (win === null ? t("Remis – niemand kann mehr ziehen") : t("{n} gewinnt!").replace("{n}", nameOf(win))) : status}</span></div>
      <div className="chx-actions">
        {!s.over && <Button size="sm" variant="ghost" icon={<Flag size={15} />} onClick={resign}>{t("Aufgeben")}</Button>}
        <Button size="sm" variant="ghost" icon={<RotateCcw size={15} />} onClick={restart}>{t("Neu")}</Button>
      </div>
      {s.over && <Result silent kind={kindRes} title={win === null ? t("Unentschieden!") : t("{n} gewinnt!").replace("{n}", nameOf(win))} text={t("Wer einen König schlägt, wirft den Spieler raus. Der letzte übrige Spieler gewinnt.")} />}
      <p className="tiny muted">{t("Schach zu viert: Rot, Blau, Gelb und Grün ziehen im Uhrzeigersinn. Wer einen König schlägt, wirft den Spieler aus dem Spiel – dessen Figuren bleiben grau als Hindernisse stehen. Der Bauer verwandelt sich auf der 8. Reihe in eine Dame. Vereinfachte Regeln: keine Rochade, kein en passant, kein Schachmatt – der König kann geschlagen werden.")}</p>
    </div>
  );
}
const cellOf = (i: number): [number, number] => [Math.floor(i / N4), i % N4];
