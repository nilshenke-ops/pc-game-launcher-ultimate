// Dame (3.83): against the computer, two players on one device or online. Capturing is compulsory, men may capture
// backwards, kings fly. Multiple captures are tapped jump by jump; once the route is clear it finishes by itself.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Bot, Crown, FlipVertical2, Globe2, RotateCcw, Undo2, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { dmAi, dmCount, dmDark, dmMoves, dmNew, dmPlay, dmValid, type Dame, type DmMove } from "../../lib/minigames3";
import type { Lvl } from "../../lib/minigames2";
import { useRoom } from "../../lib/play-online";
import { buzz, OnlinePanel, Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";

type Opp = "local" | "cpu" | "online";
type Msg = { a: "state"; s: Dame };
const owner = (c: number) => (c === 1 || c === 3 ? 1 : c === 2 || c === 4 ? 2 : 0);

export default function Checkers() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.dm.opp", "cpu");
  const [level, setLevel] = useStored<Lvl>("pgl.mg.dm.level", "normal");
  const [turned, setTurned] = useState(false);
  const [s, setS] = useState<Dame>(() => dmNew());
  const [sel, setSel] = useState<number | null>(null);
  const [steps, setSteps] = useState<number[]>([]);
  const [score, setScore] = useState({ 1: 0, 2: 0, 3: 0 });
  const cur = useRef(s); cur.current = s;
  const hist = useRef<Dame[]>([s]);

  const prevB = useRef(s.b);
  useEffect(() => {
    const m = s.last, before = prevB.current; prevB.current = s.b;
    if (!m || before === s.b) return;
    const crowned = s.b[m.path[m.path.length - 1]] >= 3 && before[m.from] < 3;
    sfx(crowned ? "merge" : m.caps.length ? "eat" : "place"); buzz(m.caps.length ? [15, 30, 15] : 10);
  }, [s]);

  const commit = (n: Dame, push = true) => {
    if (!cur.current.over && n.over) { const w = n.over.winner; setScore((sc) => ({ ...sc, [w]: sc[w] + 1 })); }
    if (push) hist.current.push(n);
    cur.current = n; setS(n); setSel(null); setSteps([]);
  };
  const { room, join, leave, send } = useRoom<Msg>("dame", (d) => { if (d?.a === "state" && dmValid(d.s)) commit(d.s); }, (_p, seat) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = opp === "online" && room.status === "open";
  const me: 1 | 2 | null = opp === "online" ? (room.seat === 0 ? 1 : room.seat === 1 ? 2 : null) : opp === "cpu" ? 1 : null;
  const myTurn = !s.over && (opp === "local" || (s.turn === me && (opp === "cpu" || (online && room.peers.length >= 2))));
  const legal = useMemo(() => (myTurn ? dmMoves(s) : []), [s, myTurn]);
  const mustTake = legal.length > 0 && legal[0].caps.length > 0;
  const flip = opp === "local" ? turned : me === 2;
  const cands = sel === null ? [] : legal.filter((m) => m.from === sel && steps.every((x, k) => m.path[k] === x));
  const next = new Set(cands.map((m) => m.path[steps.length]).filter((x) => x !== undefined));
  const doomed = new Set(cands.length ? cands[0].caps.slice(0, steps.length) : []);

  const play = (m: DmMove) => { const n = dmPlay(s, m); commit(n); if (online) send({ a: "state", s: n }); };
  const tap = (i: number) => {
    if (sel !== null && next.has(i)) {
      const ns = [...steps, i], left = cands.filter((m) => m.path[steps.length] === i);
      if (left.length === 1 || left.every((m) => m.path.length === ns.length)) play(left[0]);
      else { setSteps(ns); sfx("tap"); }
      return;
    }
    if (sel !== i && legal.some((m) => m.from === i)) { setSel(i); setSteps([]); sfx("tap"); } else { setSel(null); setSteps([]); }
  };
  const restart = () => { const n = dmNew(); hist.current = [n]; commit(n, false); if (online) send({ a: "state", s: n }); };
  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); setScore({ 1: 0, 2: 0, 3: 0 }); restart(); };
  const undo = () => {
    const h = hist.current; if (h.length < 2) return;
    let k = h.length - 1;
    do k--; while (k > 0 && opp === "cpu" && h[k].turn !== 1);
    h.length = k + 1; commit(h[k], false);
  };

  useEffect(() => {
    if (opp !== "cpu" || s.turn !== 2 || s.over) return;
    const id = window.setTimeout(() => { const m = dmAi(cur.current, level); if (m) commit(dmPlay(cur.current, m)); }, 520);
    return () => window.clearTimeout(id);
  }, [s, opp, level]); // eslint-disable-line react-hooks/exhaustive-deps

  const n = dmCount(s), w = s.over?.winner;
  const names = opp === "cpu" ? [t("Du"), t("Computer")] : opp === "online" ? [room.peers.find((p) => p.seat === 0)?.name ?? t("Weiß"), room.peers.find((p) => p.seat === 1)?.name ?? t("Schwarz")] : [t("Weiß"), t("Schwarz")];
  const status = opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : opp === "online" && room.peers.length < 2 ? t("Warte auf Mitspieler …")
    : opp === "cpu" ? (s.turn === 2 ? t("Der Computer denkt …") : t("Du bist dran")) : opp === "online" ? (me === null ? t("Du schaust zu") : s.turn === me ? t("Du bist dran") : t("Gegner ist dran")) : t("{m} ist dran").replace("{m}", names[s.turn - 1]);
  const kind = w === 3 ? "draw" : me === null ? "win" : w === me ? "win" : "lose";
  const last = s.last, lastTo = last ? last.path[last.path.length - 1] : -1;
  const lastSet = new Set(last ? [last.from, ...last.path] : []);

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
      </div>
      <p className="mg-rule">{t("Ziehe schräg nach vorn. Wer schlagen kann, muss schlagen – auch rückwärts und mehrfach hintereinander. Wer die letzte Reihe erreicht, wird zur Dame und darf weit ziehen.")}</p>
      {opp === "online" && <OnlinePanel path="/dame" room={room} join={join} leave={leave} />}
      <div className="mg-play ch-play">
        <div className="mg-side">
          {([1, 2] as const).map((p) => (
            <div key={p} className={`rv-player dm-pl p${p} ${s.turn === p && !s.over ? "on" : ""}`}><i /><span>{names[p - 1]}</span><b>{n[p]}</b></div>
          ))}
          <div className="ch-actions">
            {opp !== "online" && <Button size="sm" variant="ghost" icon={<Undo2 size={15} />} disabled={hist.current.length < 2} onClick={undo}>{t("Zurück")}</Button>}
            {opp === "local" && <Button size="sm" variant="ghost" icon={<FlipVertical2 size={15} />} onClick={() => setTurned(!turned)}>{t("Drehen")}</Button>}
          </div>
          <div className="mg-tally"><span>{t("Siege")}</span><b>{score[1]} : {score[2]}</b></div>
        </div>
        <div className="mg-board-wrap">
          <div className="dm-board">
            {Array.from({ length: 64 }, (_, k) => {
              const i = flip ? 63 - k : k, c = s.b[i], dark = dmDark(i);
              const moved = i === lastTo && c > 0;
              const style = moved ? { "--dx": ((last!.from & 7) - (i & 7)) * (flip ? -1 : 1), "--dy": ((last!.from >> 3) - (i >> 3)) * (flip ? -1 : 1) } as CSSProperties : undefined;
              const pick = myTurn && legal.some((m) => m.from === i);
              return (
                <button key={i} type="button" disabled={!dark} onClick={() => tap(i)}
                  className={`dm-sq ${dark ? "d" : "l"} ${sel === i ? "sel" : ""} ${lastSet.has(i) ? "last" : ""} ${next.has(i) ? (cands.some((m) => m.caps.length) ? "jump" : "dot") : ""} ${steps.includes(i) ? "step" : ""} ${pick && mustTake ? "must" : ""}`}
                  aria-label={`${t("Feld")} ${"abcdefgh"[i & 7]}${8 - (i >> 3)}${c ? `: ${names[owner(c) - 1]}${c >= 3 ? ` (${t("gekrönt")})` : ""}` : ""}`}>
                  {c > 0 && <span key={moved ? `m${hist.current.length}` : "p"} className={`dm-pc p${owner(c)} ${c >= 3 ? "king" : ""} ${moved ? "moved" : ""} ${doomed.has(i) ? "doomed" : ""}`} style={style}>{c >= 3 && <Crown size="46%" strokeWidth={2.4} />}</span>}
                </button>
              );
            })}
          </div>
          {s.over ? (
            <Result kind={kind} title={w === 3 ? t("Unentschieden!") : opp === "cpu" ? (w === 1 ? t("Gewonnen!") : t("Der Computer gewinnt")) : opp === "online" && me ? (w === me ? t("Gewonnen!") : t("Verloren")) : t("{m} gewinnt!").replace("{m}", names[(w ?? 1) - 1])}
              text={w === 3 ? t("Lange keine Steine geschlagen") : `${n[1]} : ${n[2]}`} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={restart}>{t("Neues Spiel")}</Button>} />
          ) : <div className="mg-status">{myTurn && mustTake && <b className="ch-check">{t("Schlagzwang!")}</b>}{status}</div>}
        </div>
      </div>
    </div>
  );
}
