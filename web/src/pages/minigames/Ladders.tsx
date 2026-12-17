// Schlangen & Leitern (3.105): 2–6 players, six maps – computers, one device or online.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Dice5, RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { useRoom } from "../../lib/play-online";
import { MAPS, cellPos, lMove, lNew, lValid, mapById, type Ladders as L } from "../../lib/ladders";
import { OnlinePanel, Result, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { SEAT_COLORS, TableSetup, type Mode } from "./table";

type Msg = { a: "state"; s: L };
const center = (f: number) => { const { row, col } = cellPos(f); return { x: col * 10 + 5, y: (9 - row) * 10 + 5 }; };

function Ladder({ a, b, color }: { a: number; b: number; color: string }) {
  const p = center(a), q = center(b), dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy), nx = (-dy / len) * 2.1, ny = (dx / len) * 2.1;
  const rungs = Math.max(2, Math.floor(len / 3.6));
  return (
    <g className="ld-ladder">
      <line x1={p.x + nx} y1={p.y + ny} x2={q.x + nx} y2={q.y + ny} stroke="rgba(0,0,0,.35)" strokeWidth="1.6" transform="translate(.5,.7)" />
      <line x1={p.x - nx} y1={p.y - ny} x2={q.x - nx} y2={q.y - ny} stroke="rgba(0,0,0,.35)" strokeWidth="1.6" transform="translate(.5,.7)" />
      {Array.from({ length: rungs }, (_, i) => { const k = (i + 0.5) / rungs, x = p.x + dx * k, y = p.y + dy * k; return <line key={i} x1={x + nx} y1={y + ny} x2={x - nx} y2={y - ny} stroke={color} strokeWidth="0.9" strokeLinecap="round" />; })}
      <line x1={p.x + nx} y1={p.y + ny} x2={q.x + nx} y2={q.y + ny} stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      <line x1={p.x - nx} y1={p.y - ny} x2={q.x - nx} y2={q.y - ny} stroke={color} strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}
function Snake({ a, b, c1, c2, k }: { a: number; b: number; c1: string; c2: string; k: number }) {
  const h = center(a), tl = center(b), dx = tl.x - h.x, dy = tl.y - h.y, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, w = Math.min(7, len / 5) * (k % 2 ? 1 : -1);
  const d = `M ${h.x} ${h.y} C ${h.x + dx * 0.3 + nx * w} ${h.y + dy * 0.3 + ny * w}, ${h.x + dx * 0.7 - nx * w} ${h.y + dy * 0.7 - ny * w}, ${tl.x} ${tl.y}`;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI + 180;
  const id = `sg${a}`;
  return (
    <g className="ld-snake">
      <defs><linearGradient id={id} x1={h.x} y1={h.y} x2={tl.x} y2={tl.y} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
      <path d={d} stroke="rgba(0,0,0,.35)" strokeWidth="3.6" fill="none" strokeLinecap="round" transform="translate(.5,.8)" />
      <path d={d} stroke={`url(#${id})`} strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d={d} stroke="rgba(255,255,255,.35)" strokeWidth="1" fill="none" strokeDasharray="1.2 2.2" strokeLinecap="round" />
      <g transform={`translate(${h.x} ${h.y}) rotate(${ang})`}>
        <path d="M 2.6 0 L 4.6 -0.7 M 2.6 0 L 4.6 0.7" stroke="#e11d48" strokeWidth="0.45" strokeLinecap="round" />
        <ellipse cx="0" cy="0" rx="2.9" ry="2.3" fill={c1} stroke="rgba(0,0,0,.35)" strokeWidth=".3" />
        <circle cx="1" cy="-0.9" r="0.65" fill="#fff" /><circle cx="1" cy="0.9" r="0.65" fill="#fff" />
        <circle cx="1.2" cy="-0.9" r="0.32" fill="#111" /><circle cx="1.2" cy="0.9" r="0.32" fill="#111" />
      </g>
    </g>
  );
}
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function Die({ v, rolling }: { v: number; rolling: boolean }) {
  return <span className={`ld-die ${rolling ? "roll" : ""}`} role="img" aria-label={t("Würfel: {n}").replace("{n}", String(v))}>{Array.from({ length: 9 }, (_, i) => <i key={i} className={PIPS[v]?.includes(i) ? "on" : ""} />)}</span>;
}

export default function Ladders() {
  const [mode, setModeRaw] = useStored<Mode>("pgl.mg.ld.mode", "cpu");
  const [nPick, setNPick] = useStored("pgl.mg.ld.n", 4);
  const [mapId, setMapId] = useStored("pgl.mg.ld.map", "classic");
  const [exact, setExact] = useStored("pgl.mg.ld.exact", true);
  const [s, setS] = useState<L>(() => lNew(nPick, mapId, exact));
  const cur = useRef(s); cur.current = s;
  const [shownPos, setShownPos] = useState<number[]>(s.pos);
  const [busy, setBusy] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [dieV, setDieV] = useState(6);
  const { room, join, leave, send } = useRoom<Msg>("ladders", (d) => { if (d?.a === "state" && lValid(d.s)) commit(d.s, false); }, (_p, seat) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = mode === "online" && room.status === "open";
  const commit = (n: L, share = true) => { cur.current = n; setS(n); if (share && online) send({ a: "state", s: n }); };
  const humans = useMemo(() => new Set(room.peers.map((p) => p.seat)), [room.peers]);
  const me = mode === "online" ? (room.seat >= 0 && room.seat < s.n ? room.seat : -1) : mode === "cpu" ? 0 : s.turn;
  const isBot = (p: number) => (mode === "cpu" ? p !== 0 : mode === "online" ? !humans.has(p) : false);
  const names = Array.from({ length: s.n }, (_, p) => mode === "online" ? (room.peers.find((x) => x.seat === p)?.name ?? `${t("Computer")} ${p + 1}`) : mode === "cpu" ? (p === 0 ? t("Du") : `${t("Computer")} ${p}`) : `${t("Spieler")} ${p + 1}`);
  const map = mapById(s.map);
  const myTurn = !s.over && !busy && s.turn === me && (mode !== "online" || online);

  const fresh = (n: number, m = mapId) => { const x = lNew(n, m, exact); setShownPos(x.pos); return x; };
  const restart = () => commit(fresh(mode === "online" ? s.n : nPick, mode === "online" ? s.map : mapId));
  const setMode = (m: Mode) => { setModeRaw(m); if (m !== "online") leave(); commit(fresh(nPick), false); };
  const setN = (k: number) => { setNPick(k); commit(fresh(k)); };
  const pickMap = (id: string) => { setMapId(id); commit(fresh(mode === "online" ? s.n : nPick, id)); };

  // walk the piece field by field, then slide along the snake or ladder
  useEffect(() => {
    const l = s.last;
    if (!l) { setShownPos(s.pos); return; }
    const path: number[] = [];
    for (let f = l.from + 1, k = 0; k < l.roll; k++, f++) path.push(f > 100 ? 200 - f : f);
    if (l.via) path.push(l.to);
    setBusy(true);
    let i = 0;
    const id = window.setInterval(() => {
      if (i >= path.length) { window.clearInterval(id); setShownPos(s.pos); setBusy(false); return; }
      const f = path[i++];
      setShownPos((p) => p.map((x, k) => (k === l.p ? f : x)));
      if (i === path.length && l.via) { sfx(l.via === "ladder" ? "win" : "lose"); buzz(l.via === "ladder" ? 20 : 120); } else sfx("tap");
    }, 190);
    return () => window.clearInterval(id);
  }, [s]); // eslint-disable-line react-hooks/exhaustive-deps

  const roll = () => {
    if (rolling) return;
    setRolling(true);
    const v = 1 + Math.floor(Math.random() * 6);
    let k = 0;
    const id = window.setInterval(() => {
      setDieV(1 + Math.floor(Math.random() * 6));
      if (++k >= 7) { window.clearInterval(id); setDieV(v); setRolling(false); commit(lMove(cur.current, v)); }
    }, 70);
  };
  useEffect(() => { if (s.last) setDieV(s.last.roll); }, [s.last]);
  useEffect(() => {
    if (s.over || busy || rolling || !isBot(s.turn)) return;
    if (mode === "online" && !(online && room.seat === 0)) return;
    const id = window.setTimeout(roll, 700);
    return () => window.clearTimeout(id);
  }, [s, busy, rolling, mode, online, room.peers.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const th = map.theme;
  const l = s.last;
  const lastText = !l ? t(map.text) : `${names[l.p]} ${t("würfelt eine {n}").replace("{n}", String(l.roll))}${l.via === "ladder" ? ` – ${t("Leiter hoch auf {f}!").replace("{f}", String(l.to))}` : l.via === "snake" ? ` – ${t("Schlange! Runter auf {f}.").replace("{f}", String(l.to))}` : ""}${l.again && !l.via ? ` ${t("Nochmal würfeln!")}` : l.again ? ` ${t("Sechs – nochmal!")}` : ""}`;

  return (
    <div className="stack">
      <TableSetup mode={mode} setMode={setMode} n={mode === "online" ? s.n : nPick} setN={setN} disabled={mode === "online" && room.seat > 0}
        extra={<label className="tb-check"><input type="checkbox" checked={exact} onChange={(e) => { setExact(e.target.checked); commit({ ...cur.current, exact: e.target.checked }); }} />{t("Genau auf 100")}</label>} />
      <div className="ld-maps" role="group" aria-label={t("Karte")}>
        {MAPS.map((m) => (
          <button key={m.id} type="button" className={s.map === m.id ? "on" : ""} disabled={mode === "online" && room.seat > 0} onClick={() => pickMap(m.id)}
            style={{ "--a": m.theme.a, "--b": m.theme.b, "--bg": m.theme.bg } as CSSProperties}>
            <span className="ld-map-ico">{m.theme.deco}</span><b>{t(m.name)}</b><small>{m.snakes.length} 🐍 · {m.ladders.length} 🪜</small>
          </button>
        ))}
      </div>
      {mode === "online" && <OnlinePanel path="/schlangen-leitern" room={room} join={join} leave={leave} />}
      <div className="ld-wrap">
        <div className="ld-board" style={{ "--a": th.a, "--b": th.b, "--bg": th.bg } as CSSProperties} role="img" aria-label={t("Spielbrett {m}").replace("{m}", t(map.name))}>
          {Array.from({ length: 100 }, (_, i) => {
            const f = 100 - i, row = 9 - Math.floor(i / 10), col = row % 2 === 0 ? (f - 1) % 10 : 9 - ((f - 1) % 10);
            return <span key={f} className={`ld-cell ${(row + col) % 2 ? "b" : "a"} ${f === 100 ? "goal" : ""}`} style={{ gridRow: 10 - row, gridColumn: col + 1 }}>{f === 100 ? "🏆" : f}</span>;
          })}
          <svg className="ld-svg" viewBox="0 0 100 100" aria-hidden="true">
            {map.ladders.map(([a, b]) => <Ladder key={`l${a}`} a={a} b={b} color={th.ladder} />)}
            {map.snakes.map(([a, b], k) => <Snake key={`s${a}`} a={a} b={b} c1={th.snake[0]} c2={th.snake[1]} k={k} />)}
          </svg>
          {shownPos.map((f, p) => {
            if (f === 0) return null;
            const c = center(f), same = shownPos.filter((x, q) => x === f && q < p).length;
            return <span key={p} className={`ld-token ${s.turn === p && !s.over ? "on" : ""}`} style={{ left: `${c.x + (same % 3) * 2.2 - 2}%`, top: `${c.y + Math.floor(same / 3) * 2.2 - 2}%`, "--sc": SEAT_COLORS[p] } as CSSProperties} aria-label={`${names[p]}: ${f}`} />;
          })}
        </div>
        <div className="ld-side">
          <div className="ld-players">
            {names.map((nm, p) => (
              <div key={p} className={`ld-pl ${s.turn === p && !s.over ? "on" : ""}`} style={{ "--sc": SEAT_COLORS[p] } as CSSProperties}>
                <i /><b>{nm}</b><span>{s.pos[p] === 0 ? t("Start") : s.pos[p]}</span>
                {shownPos[p] === 0 && <em className="muted tiny">{t("wartet am Start")}</em>}
              </div>
            ))}
          </div>
          <div className="ld-roll">
            <Die v={dieV} rolling={rolling} />
            <Button variant="primary" icon={<Dice5 size={18} />} disabled={!myTurn || rolling} onClick={roll}>{myTurn ? t("Würfeln") : s.over ? t("Vorbei") : t("{n} ist dran").replace("{n}", names[s.turn])}</Button>
          </div>
          <p className="tb-log">{mode === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : lastText}</p>
          <Button size="sm" variant="ghost" icon={<RotateCcw size={15} />} onClick={restart} disabled={mode === "online" && room.seat > 0}>{t("Neues Spiel")}</Button>
        </div>
      </div>
      {s.over && s.winner !== null && !busy && (
        <Result kind={mode === "local" ? "win" : s.winner === me ? "win" : "lose"} title={s.winner === me && mode !== "local" ? t("Gewonnen!") : t("{n} gewinnt!").replace("{n}", names[s.winner])}
          text={t("Als Erster auf Feld 100.")} action={<Button variant="primary" icon={<RotateCcw size={16} />} onClick={restart}>{t("Nochmal")}</Button>} />
      )}
      <p className="tiny muted">{t("Regeln: Reihum würfeln und so viele Felder vorziehen. Am Fuß einer Leiter geht es hoch, am Kopf einer Schlange runter. Eine Sechs darf nochmal würfeln. Mit „Genau auf 100“ muss man das Ziel genau treffen – zu viel prallt zurück.")}</p>
    </div>
  );
}
