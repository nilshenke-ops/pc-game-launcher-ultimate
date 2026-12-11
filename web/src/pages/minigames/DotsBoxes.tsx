// Käsekästchen (3.84): draw lines between dots; whoever closes a box owns it and draws again.
// Against the computer, two players on one device or online.
import { useEffect, useRef, useState } from "react";
import { Bot, Globe2, RotateCcw, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { kkAi, kkCount, kkH, kkNew, kkPlay, kkValid, type Kk } from "../../lib/minigames4";
import type { Lvl } from "../../lib/minigames2";
import { useRoom } from "../../lib/play-online";
import { buzz, OnlinePanel, Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";

type Opp = "local" | "cpu" | "online";
type Msg = { a: "state"; s: Kk };
const PAD = 6, CELL = 20;

export default function DotsBoxes() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.kk.opp", "cpu");
  const [level, setLevel] = useStored<Lvl>("pgl.mg.kk.level", "normal");
  const [size, setSize] = useStored<string>("pgl.mg.kk.size", "4");
  const [s, setS] = useState<Kk>(() => kkNew(Number(size)));
  const [score, setScore] = useState({ 1: 0, 2: 0, 3: 0 });
  const cur = useRef(s); cur.current = s;
  const prevBoxes = useRef(0);

  useEffect(() => {
    const c = kkCount(s), got = c[1] + c[2];
    if (s.last !== null) { if (got > prevBoxes.current) { sfx("right"); buzz([15, 30, 15]); } else { sfx("tap"); buzz(8); } }
    prevBoxes.current = got;
  }, [s]);
  const commit = (n: Kk) => { if (!cur.current.over && n.over) { const w = n.over.winner; setScore((sc) => ({ ...sc, [w]: sc[w] + 1 })); } cur.current = n; setS(n); };
  const { room, join, leave, send } = useRoom<Msg>("kaesekaestchen", (d) => { if (d?.a === "state" && kkValid(d.s)) commit(d.s); }, (_p, seat) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = opp === "online" && room.status === "open";
  const me: 1 | 2 | null = opp === "online" ? (room.seat === 0 ? 1 : room.seat === 1 ? 2 : null) : opp === "cpu" ? 1 : null;
  const myTurn = !s.over && (opp === "local" || (s.turn === me && (opp === "cpu" || (online && room.peers.length >= 2))));

  const play = (l: number) => { if (!myTurn || s.lines[l]) return; const n = kkPlay(s, l); commit(n); if (online) send({ a: "state", s: n }); };
  const restart = (n = s.n) => { const x = kkNew(n); commit(x); if (online) send({ a: "state", s: x }); };
  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); setScore({ 1: 0, 2: 0, 3: 0 }); restart(); };
  const pickSize = (v: string) => { setSize(v); setScore({ 1: 0, 2: 0, 3: 0 }); restart(Number(v)); };

  useEffect(() => {
    if (opp !== "cpu" || s.turn !== 2 || s.over) return;
    const id = window.setTimeout(() => { const l = kkAi(cur.current, level); if (l !== null) commit(kkPlay(cur.current, l)); }, 420);
    return () => window.clearTimeout(id);
  }, [s, opp, level]); // eslint-disable-line react-hooks/exhaustive-deps

  const n = s.n, H = kkH(n), W = PAD * 2 + n * CELL, c = kkCount(s), w = s.over?.winner;
  const names = opp === "cpu" ? [t("Du"), t("Computer")] : opp === "online" ? [room.peers.find((p) => p.seat === 0)?.name ?? t("Spieler 1"), room.peers.find((p) => p.seat === 1)?.name ?? t("Spieler 2")] : [t("Spieler 1"), t("Spieler 2")];
  const status = opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : opp === "online" && room.peers.length < 2 ? t("Warte auf Mitspieler …")
    : opp === "cpu" ? (s.turn === 2 ? t("Der Computer denkt …") : t("Du bist dran")) : opp === "online" ? (me === null ? t("Du schaust zu") : s.turn === me ? t("Du bist dran") : t("Gegner ist dran")) : t("{m} ist dran").replace("{m}", names[s.turn - 1]);
  const kind = w === 3 ? "draw" : me === null ? "win" : w === me ? "win" : "lose";
  const line = (l: number) => {
    if (l < H) { const r = Math.floor(l / n), col = l % n; return { x1: PAD + col * CELL, y1: PAD + r * CELL, x2: PAD + (col + 1) * CELL, y2: PAD + r * CELL }; }
    const k = l - H, r = Math.floor(k / (n + 1)), col = k % (n + 1);
    return { x1: PAD + col * CELL, y1: PAD + r * CELL, x2: PAD + col * CELL, y2: PAD + (r + 1) * CELL };
  };

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
        <Seg label={t("Größe")} value={size} onChange={pickSize} small disabled={online && room.seat !== 0} options={[{ id: "3", label: "3×3" }, { id: "4", label: "4×4" }, { id: "5", label: "5×5" }]} />
      </div>
      <p className="mg-rule">{t("Verbinde abwechselnd zwei Punkte. Wer die vierte Seite eines Kästchens zieht, bekommt es und ist gleich nochmal dran. Wer am Ende mehr Kästchen hat, gewinnt – gib keine dritte Seite her!")}</p>
      {opp === "online" && <OnlinePanel path="/kaesekaestchen" room={room} join={join} leave={leave} />}
      <div className="mg-play ch-play">
        <div className="mg-side">
          {([1, 2] as const).map((p) => <div key={p} className={`rv-player kk-pl p${p} ${s.turn === p && !s.over ? "on" : ""}`}><i /><span>{names[p - 1]}</span><b>{c[p]}</b></div>)}
          <div className="mg-tally"><span>{t("Siege")}</span><b>{score[1]} : {score[2]}</b></div>
        </div>
        <div className="mg-board-wrap">
          <svg className={`kk-board t${s.turn} ${myTurn ? "live" : ""}`} viewBox={`0 0 ${W} ${W}`} role="group" aria-label={t("Spielfeld")}>
            {s.boxes.map((b, i) => b ? (
              <g key={`b${i}`} className={`kk-box p${b}`}>
                <rect x={PAD + (i % n) * CELL + 1.2} y={PAD + Math.floor(i / n) * CELL + 1.2} width={CELL - 2.4} height={CELL - 2.4} rx={2.5} />
                <text x={PAD + (i % n) * CELL + CELL / 2} y={PAD + Math.floor(i / n) * CELL + CELL / 2 + 2.6}>{(names[b - 1] || "?").slice(0, 1).toUpperCase()}</text>
              </g>
            ) : null)}
            {s.lines.map((v, l) => { const p = line(l); return (
              <g key={l} className={`kk-line ${v ? `on p${v}` : ""} ${s.last === l ? "last" : ""}`} onClick={() => play(l)} role={v ? undefined : "button"} aria-label={v ? undefined : `${t("Linie")} ${l + 1}`}>
                <line {...p} className="kk-hit" />
                <line {...p} className="kk-vis" />
              </g>
            ); })}
            {Array.from({ length: (n + 1) * (n + 1) }, (_, k) => <circle key={`d${k}`} className="kk-dot" cx={PAD + (k % (n + 1)) * CELL} cy={PAD + Math.floor(k / (n + 1)) * CELL} r={1.7} />)}
          </svg>
          {s.over ? (
            <Result kind={kind} title={w === 3 ? t("Unentschieden!") : opp === "cpu" ? (w === 1 ? t("Gewonnen!") : t("Der Computer gewinnt")) : opp === "online" && me ? (w === me ? t("Gewonnen!") : t("Verloren")) : t("{m} gewinnt!").replace("{m}", names[(w ?? 1) - 1])}
              text={`${c[1]} : ${c[2]}`} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => restart()}>{t("Neues Spiel")}</Button>} />
          ) : <div className="mg-status">{status}</div>}
        </div>
      </div>
    </div>
  );
}
