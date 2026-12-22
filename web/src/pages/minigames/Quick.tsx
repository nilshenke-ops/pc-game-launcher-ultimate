// Quick games of 3.88 (all play alone, a round takes a minute): Merkmuster (Simon), Lichter aus, Schiebepuzzle, Tippmeister and Reaktionstest.
import { ScoreDuel } from "./ScoreDuel";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Lightbulb, Play, RotateCcw, Undo2, Zap } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { loNew, loPress, loSolve, spMove, spNew, spSolved, tpStats, tpText } from "../../lib/minigames6";
import { seeded, type Rng } from "../../lib/minigames";
import { Result, Seg, Stat, buzz, useStored } from "./shared";
import { note, sfx } from "./fx";

const fmtTime = (ms: number) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

// ================================================================== Merkmuster (Simon)
const PADS = [{ c: "#22c55e", f: 329.63 }, { c: "#ef4444", f: 261.63 }, { c: "#facc15", f: 392 }, { c: "#3b82f6", f: 523.25 }];
export function Simon() {
  const [best, setBest] = useStored("pgl.mg.simon.best", 0);
  const [speed, setSpeed] = useStored<"slow" | "normal" | "fast">("pgl.mg.simon.speed", "normal");
  const [seq, setSeq] = useState<number[]>([]);
  const [phase, setPhase] = useState<"ready" | "show" | "input" | "over">("ready");
  const [lit, setLit] = useState(-1);
  const [pos, setPos] = useState(0);
  const run = useRef(0);
  const rng = useRef<Rng>(Math.random), sp = useRef(speed), [duel, setDuel] = useState(false);
  const gapOf = () => ({ slow: 700, normal: 480, fast: 300 })[sp.current];
  const flash = useCallback(async (i: number, ms = gapOf() * 0.7) => { setLit(i); note(PADS[i].f, ms / 1000); await sleep(ms); setLit(-1); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const play = useCallback(async (s: number[]) => {
    const id = ++run.current; setPhase("show"); setPos(0); await sleep(500);
    for (const i of s) { if (run.current !== id) return; await flash(i); await sleep(gapOf() * 0.3); }
    if (run.current === id) setPhase("input");
  }, [flash]);
  useEffect(() => () => { run.current++; }, []);
  const start = (seed?: number, tempo = speed) => { rng.current = seed === undefined ? Math.random : seeded(seed); sp.current = tempo; if (tempo !== speed) setSpeed(tempo); const s = [Math.floor(rng.current() * 4)]; setSeq(s); void play(s); };
  const press = async (i: number) => {
    if (phase !== "input") return;
    void flash(i, 220);
    if (seq[pos] !== i) { sfx("lose"); buzz(200); setPhase("over"); setBest((b) => Math.max(b, seq.length - 1)); return; }
    if (pos + 1 === seq.length) { sfx("right"); const s = [...seq, Math.floor(rng.current() * 4)]; setSeq(s); setPos(0); const id = run.current; await sleep(500); if (run.current === id) void play(s); } else setPos(pos + 1);
  };
  useEffect(() => { const k = (e: KeyboardEvent) => { const i = "1234".indexOf(e.key); if (i >= 0) void press(i); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });
  const score = phase === "over" ? seq.length - 1 : seq.length - (phase === "input" ? 1 : 0);
  return (
    <div className="stack qk">
      <ScoreDuel game="simon" path="/merkmuster" score={Math.max(0, seq.length - 1)} over={phase === "over"} rule={t("Alle bekommen dieselbe Reihenfolge – wer mehr Runden schafft, gewinnt.")} cfg={speed} onStart={(x, c) => start(x, c as typeof speed)} onActive={setDuel} />
      <div className="mg-controls"><Seg label={t("Tempo")} value={speed} onChange={setSpeed} small disabled={duel || phase === "show" || phase === "input"} options={[{ id: "slow", label: t("Langsam") }, { id: "normal", label: t("Normal") }, { id: "fast", label: t("Schnell") }]} /></div>
      <div className="mg-side row"><Stat label={t("Runde")} value={Math.max(0, score)} accent /><Stat label={t("Rekord")} value={Math.max(best, phase === "over" ? score : 0)} /></div>
      <div className="sm-board">
        {PADS.map((p, i) => <button key={i} type="button" className={`sm-pad ${lit === i ? "lit" : ""}`} style={{ "--c": p.c } as React.CSSProperties} disabled={phase !== "input"} onPointerDown={(e) => { e.preventDefault(); void press(i); }} onClick={(e) => { if (e.detail === 0) void press(i); }} aria-label={`${t("Feld")} ${i + 1}`} />)}
        <div className="sm-mid">{phase === "show" ? t("Merken …") : phase === "input" ? t("Du bist dran") : <Button variant="primary" icon={phase === "over" ? <RotateCcw size={16} /> : <Play size={16} />} onClick={() => start()}>{phase === "over" ? t("Nochmal") : t("Start")}</Button>}</div>
      </div>
      {phase === "over" && <Result kind="lose" title={t("Falsch – {n} Runden geschafft", { n: Math.max(0, score) })} text={score >= best && score > 0 ? t("Neuer Rekord!") : undefined} />}
      <p className="tiny muted">{t("Schau dir die Reihenfolge der Lichter an und tippe sie nach. Jede Runde kommt ein Ton dazu. Tasten 1–4 gehen auch.")}</p>
    </div>
  );
}

// ================================================================== Lichter aus
export function LightsOut() {
  const [n, setN] = useStored<3 | 4 | 5>("pgl.mg.lo.size", 5);
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.lo.best", {});
  const [g, setG] = useState(() => loNew(n));
  const [moves, setMoves] = useState(0);
  const [hint, setHint] = useState<number | null>(null);
  const [hist, setHist] = useState<number[]>([]);
  const [duel, setDuel] = useState(false);
  const fresh = (size: number = n, seed?: number) => { setG(seed === undefined ? loNew(size) : loNew(size, seeded(seed))); setMoves(0); setHist([]); setHint(null); };
  const won = !g.some(Boolean);
  useEffect(() => { if (won && moves) { sfx("win"); setBest((b) => (!b[n] || moves < b[n] ? { ...b, [n]: moves } : b)); } }, [won]); // eslint-disable-line react-hooks/exhaustive-deps
  const press = (i: number) => { if (won) return; sfx("flip"); buzz(8); setG(loPress(g, n, i)); setMoves(moves + 1); setHist([...hist, i]); setHint(null); };
  const undo = () => { const last = hist[hist.length - 1]; if (last === undefined) return; setG(loPress(g, n, last)); setHist(hist.slice(0, -1)); setMoves(moves + 1); setHint(null); };
  const tip = () => { const sol = loSolve(g, n); if (sol?.length) setHint(sol[0]); };
  return (
    <div className="stack qk">
      <div className="mg-controls"><Seg label={t("Größe")} value={String(n) as "5"} onChange={(v) => { setN(Number(v) as 3 | 4 | 5); fresh(Number(v)); }} small disabled={duel} options={["3", "4", "5"].map((v) => ({ id: v as "5", label: `${v}×${v}` }))} /></div>
      <div className="mg-side row"><Stat label={t("Züge")} value={moves} accent /><Stat label={t("Bestwert")} value={best[n] ?? "–"} /></div>
      <div className="lo-board" style={{ "--n": n } as React.CSSProperties} role="group" aria-label={t("Lichter")}>
        {g.map((on, i) => <button key={i} type="button" className={`lo-cell ${on ? "on" : ""} ${hint === i ? "hint" : ""}`} onClick={() => press(i)} aria-label={`${t("Lampe")} ${i + 1} ${on ? t("an") : t("aus")}`} />)}
      </div>
      <ScoreDuel game="lightsout" path="/lichter-aus" score={moves} over={won && moves > 0} lower rule={t("Alle bekommen dasselbe Rätsel – die wenigsten Züge gewinnen, bei Gleichstand die kürzere Zeit.")} cfg={n} onStart={(x, c) => { setN(c as 5); fresh(c as number, x); }} onActive={setDuel} />
      {won ? <Result kind="win" title={t("Alle Lichter aus!")} text={t("{n} Züge", { n: moves })} action={<Button variant="primary" icon={<RotateCcw size={16} />} onClick={() => fresh()}>{t("Neues Rätsel")}</Button>} />
        : <div className="mg-online-row"><Button icon={<Undo2 size={16} />} disabled={!hist.length} onClick={undo}>{t("Zurück")}</Button>{!duel && <><Button icon={<Lightbulb size={16} />} onClick={tip}>{t("Tipp")}</Button><Button icon={<RotateCcw size={16} />} onClick={() => fresh()}>{t("Neu mischen")}</Button></>}</div>}
      <p className="tiny muted">{t("Ein Tipp auf eine Lampe schaltet sie und ihre vier Nachbarn um. Mach alle aus – mit möglichst wenigen Zügen. Der Tipp zeigt ein Feld einer kürzesten Lösung.")}</p>
    </div>
  );
}

// ================================================================== Schiebepuzzle
export function SlidePuzzle() {
  const [n, setN] = useStored<3 | 4 | 5>("pgl.mg.sp.size", 4);
  const [best, setBest] = useStored<Record<string, { moves: number; ms: number }>>("pgl.mg.sp.best", {});
  const [tiles, setTiles] = useState(() => spNew(n));
  const [moves, setMoves] = useState(0);
  const [t0, setT0] = useState(0), [now, setNow] = useState(0);
  const done = spSolved(tiles) && moves > 0;
  const [duel, setDuel] = useState(false);
  const fresh = (size: number = n, seed?: number) => { setTiles(seed === undefined ? spNew(size) : spNew(size, seeded(seed))); setMoves(0); setT0(0); };
  useEffect(() => { if (!t0 || done) return; const id = window.setInterval(() => setNow(Date.now()), 500); return () => window.clearInterval(id); }, [t0, done]);
  useEffect(() => { if (done) { sfx("win"); setBest((b) => (!b[n] || moves < b[n].moves ? { ...b, [n]: { moves, ms: Date.now() - t0 } } : b)); } }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  const move = useCallback((i: number) => {
    const r = spMove(tiles, n, i); if (!r || done) return;
    if (!t0) { setT0(Date.now()); setNow(Date.now()); }
    sfx("place"); buzz(6); setTiles(r); setMoves((m) => m + 1);
  }, [tiles, n, done, t0]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const gap = tiles.indexOf(0), x = gap % n, y = Math.floor(gap / n);
      const from = { ArrowLeft: x + 1 < n ? gap + 1 : -1, ArrowRight: x > 0 ? gap - 1 : -1, ArrowUp: y + 1 < n ? gap + n : -1, ArrowDown: y > 0 ? gap - n : -1 }[e.key];
      if (from !== undefined && from >= 0) { e.preventDefault(); move(from); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [tiles, n, move]);
  const size = `calc(100% / ${n})`;
  return (
    <div className="stack qk">
      <div className="mg-controls"><Seg label={t("Größe")} value={String(n) as "4"} onChange={(v) => { setN(Number(v) as 3 | 4 | 5); fresh(Number(v)); }} small disabled={duel} options={["3", "4", "5"].map((v) => ({ id: v as "4", label: `${v}×${v}` }))} /></div>
      <div className="mg-side row"><Stat label={t("Züge")} value={moves} accent /><Stat label={t("Zeit")} value={t0 ? fmtTime((done ? best[n]?.ms ?? 0 : now - t0)) : "0:00"} /><Stat label={t("Bestwert")} value={best[n]?.moves ?? "–"} /></div>
      <div className="sp-board" style={{ "--n": n } as React.CSSProperties} role="group" aria-label={t("Schiebepuzzle")}>
        {tiles.map((v, i) => v ? (
          <button key={v} type="button" className={`sp-tile ${v === i + 1 ? "ok" : ""}`} style={{ width: size, height: size, left: `calc(${i % n} * 100% / ${n})`, top: `calc(${Math.floor(i / n)} * 100% / ${n})`, "--h": `${(v * 47) % 360}` } as React.CSSProperties} onClick={() => move(i)}>{v}</button>
        ) : null)}
      </div>
      <ScoreDuel game="slide" path="/schiebepuzzle" score={moves} over={done} lower rule={t("Alle bekommen dasselbe Rätsel – die wenigsten Züge gewinnen, bei Gleichstand die kürzere Zeit.")} cfg={n} onStart={(x, c) => { setN(c as 4); fresh(c as number, x); }} onActive={setDuel} />
      {done ? <Result kind="win" title={t("Gelöst in {n} Zügen!", { n: moves })} action={<Button variant="primary" icon={<RotateCcw size={16} />} onClick={() => fresh()}>{t("Neues Puzzle")}</Button>} />
        : !duel && <div className="mg-online-row"><Button icon={<RotateCcw size={16} />} onClick={() => fresh()}>{t("Neu mischen")}</Button></div>}
      <p className="tiny muted">{t("Schiebe die Zahlen in die richtige Reihenfolge, die Lücke unten rechts. Du kannst auch mehrere Steine in einer Reihe auf einmal schieben. Pfeiltasten gehen auch.")}</p>
    </div>
  );
}

// ================================================================== Tippmeister
const TIME = 60;
export function Typing() {
  const [best, setBest] = useStored("pgl.mg.tp.best", 0);
  const [words, setWords] = useState(() => tpText(Math.random));
  const [i, setI] = useState(0), [typed, setTyped] = useState("");
  const [good, setGood] = useState(0), [bad, setBad] = useState(0);
  const [left, setLeft] = useState(TIME), [phase, setPhase] = useState<"ready" | "play" | "over">("ready");
  const startAt = useRef(0), input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (phase !== "play") return;
    const id = window.setInterval(() => { const l = TIME - (Date.now() - startAt.current) / 1000; if (l <= 0) { setLeft(0); setPhase("over"); window.clearInterval(id); } else setLeft(l); }, 200);
    return () => window.clearInterval(id);
  }, [phase]);
  const stats = tpStats(good, bad, phase === "over" ? TIME : Math.max(1, TIME - left));
  useEffect(() => { if (phase === "over") { sfx("win"); setBest((b) => Math.max(b, stats.wpm)); } }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const begin = (seed?: number) => { setWords(tpText(seed === undefined ? Math.random : seeded(seed))); setI(0); setTyped(""); setGood(0); setBad(0); setLeft(TIME); startAt.current = Date.now(); setPhase("play"); window.setTimeout(() => input.current?.focus(), 30); };
  const change = (v: string) => {
    if (phase === "ready") { begin(); return; }
    if (phase !== "play") return;
    if (v.endsWith(" ")) { const w = v.trim(); if (!w) { setTyped(""); return; } const right = w === words[i]; setGood((g) => g + (right ? words[i].length + 1 : 0)); setBad((b) => b + (right ? 0 : Math.max(1, [...w].filter((c, k) => c !== words[i][k]).length)));
      if (!right) { sfx("wrong"); buzz(30); } setI(i + 1); setTyped(""); return; }
    if (v.length > typed.length && v[v.length - 1] !== words[i]?.[v.length - 1]) { setBad((b) => b + 1); sfx("tick"); }
    setTyped(v);
  };
  const shown = useMemo(() => words.slice(Math.max(0, i - 3), i + 22), [words, i]);
  return (
    <div className="stack qk">
      <ScoreDuel game="typing" path="/tippen" score={Math.round(stats.wpm)} over={phase === "over"} rule={t("Alle tippen denselben Text – wer schneller ist, gewinnt.")} onStart={(x) => begin(x)} />
      <div className="mg-side row"><Stat label={t("Zeit")} value={`${Math.ceil(left)} s`} accent /><Stat label={t("Wörter/Min")} value={stats.wpm} /><Stat label={t("Genauigkeit")} value={`${stats.acc} %`} /><Stat label={t("Rekord")} value={Math.max(best, phase === "over" ? stats.wpm : 0)} /></div>
      <div className="tp-text" onClick={() => input.current?.focus()}>
        {shown.map((w, k) => { const idx = Math.max(0, i - 3) + k, cur = idx === i, done = idx < i;
          return <span key={idx} className={`tp-w ${cur ? "cur" : ""} ${done ? "done" : ""}`}>{cur ? [...w].map((c, j) => <i key={j} className={typed[j] === undefined ? "" : typed[j] === c ? "ok" : "bad"}>{c}</i>) : w}</span>; })}
      </div>
      <input ref={input} className="input tp-in" value={typed} onChange={(e) => change(e.target.value)} disabled={phase === "over"} placeholder={phase === "ready" ? t("Zum Starten einfach lostippen …") : ""} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={t("Tippfeld")} />
      {phase === "over" && <Result kind="win" title={t("{n} Wörter pro Minute", { n: stats.wpm })} text={t("{a} % richtig getippt", { a: stats.acc })} action={<Button variant="primary" icon={<RotateCcw size={16} />} onClick={() => begin()}>{t("Nochmal")}</Button>} />}
      <p className="tiny muted">{t("60 Sekunden, Leertaste nach jedem Wort. Zählt werden nur richtig getippte Wörter (fünf Buchstaben = ein Wort).")}</p>
    </div>
  );
}

// ================================================================== Reaktionstest
type RState = "idle" | "wait" | "go" | "early" | "result";
export function Reaction() {
  const [best, setBest] = useStored("pgl.mg.rx.best", 0);
  const [st, setSt] = useState<RState>("idle");
  const [times, setTimes] = useState<number[]>([]);
  const [last, setLast] = useState(0);
  const timer = useRef<number | undefined>(undefined), at = useRef(0), rng = useRef<Rng>(Math.random);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const arm = () => { setSt("wait"); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => { at.current = performance.now(); setSt("go"); sfx("tap"); }, 1500 + rng.current() * 3500); };
  const click = () => {
    if (st === "idle" || st === "early") { if (st === "idle") setTimes([]); arm(); }
    else if (st === "wait") { window.clearTimeout(timer.current); setSt("early"); sfx("wrong"); buzz(80); }
    else if (st === "go") {
      const ms = Math.round(performance.now() - at.current); setLast(ms); sfx("right");
      const next = [...times, ms]; setTimes(next);
      if (next.length >= 5) { setSt("result"); const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length); setBest((b) => (!b || avg < b ? avg : b)); } else setSt("idle");
    } else { setTimes([]); arm(); }
  };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); click(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });
  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
  return (
    <div className="stack qk">
      <ScoreDuel game="reaction" path="/reaktion" score={avg} over={st === "result"} lower time={false} rule={t("Fünf Versuche – der schnellste Schnitt gewinnt.")} onStart={(x) => { rng.current = seeded(x); setTimes([]); setLast(0); arm(); }} />
      <div className="mg-side row"><Stat label={t("Versuch")} value={`${Math.min(5, times.length + (st === "result" ? 0 : 1))}/5`} accent /><Stat label={t("Schnitt")} value={avg ? `${avg} ms` : "–"} /><Stat label={t("Bestwert")} value={best ? `${best} ms` : "–"} /></div>
      <button type="button" className={`rx-pad ${st}`} onPointerDown={(e) => { e.preventDefault(); click(); }} onClick={(e) => { if (e.detail === 0) click(); }}>
        {st === "idle" && <><Zap size={34} /><b>{times.length ? `${last} ms` : t("Tippen zum Starten")}</b><span>{times.length ? t("Tippen für den nächsten Versuch") : t("Sobald der Bildschirm grün wird: so schnell wie möglich tippen!")}</span></>}
        {st === "wait" && <><b>{t("Warte …")}</b><span>{t("Noch nicht tippen!")}</span></>}
        {st === "go" && <><b>{t("JETZT!")}</b></>}
        {st === "early" && <><b>{t("Zu früh!")}</b><span>{t("Tippen, um es noch mal zu versuchen")}</span></>}
        {st === "result" && <><b>{avg} ms</b><span>{avg < 220 ? t("Blitzschnell!") : avg < 300 ? t("Sehr gut – schneller als die meisten") : avg < 400 ? t("Ordentlich") : t("Da geht noch was")} · {t("Tippen für eine neue Runde")}</span></>}
      </button>
      {times.length > 0 && <div className="rx-list">{times.map((x, k) => <span key={k}>{x} ms</span>)}</div>}
      <p className="tiny muted">{t("Fünf Versuche, der Durchschnitt zählt. Der Durchschnittsmensch braucht etwa 250 Millisekunden. Auf dem Handy kommt noch die Bildschirmverzögerung dazu.")}</p>
    </div>
  );
}
