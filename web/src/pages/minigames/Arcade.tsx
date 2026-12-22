// Memory, Snake, 2048 and Minesweeper (3.79) – single-player games with best scores on this device (Memory also for two on one device).
import { ScoreDuel } from "./ScoreDuel";
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bomb, Flag, Pause, Play, RotateCcw, Undo2 } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import {
  memoryDeck, MINE_LEVELS, minesAround, minesChord, minesFlag, minesLay, minesNew, minesOpen, snakeNew, snakeStep, tilesAdd, tilesNew, tilesOver, tilesSlide,
  type Dir, type Mines, type Snake, seeded, type Rng } from "../../lib/minigames";
import { Result, Seg, Stat, useStored } from "./shared";
import { sfx } from "./fx";

const fmtTime = (ms: number) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const KEYDIR: Record<string, Dir> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
/** Arrow keys / WASD anywhere on the page, swipes on `el`. */
function useDirections(onDir: (d: Dir) => void, el: React.RefObject<HTMLElement | null>, active = true, swipeLive = false) {
  const cb = useRef(onDir); cb.current = onDir;
  useEffect(() => {
    if (!active) return;
    const k = (e: KeyboardEvent) => { if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return; const d = KEYDIR[e.key]; if (d) { e.preventDefault(); cb.current(d); } };
    window.addEventListener("keydown", k);
    // Swipes fire while the finger still moves (not only on release), so quick turns in Snake work;
    // after each turn the start point resets, so one long zig-zag gives several turns.
    const node = el.current; let sx = 0, sy = 0, fired = false;
    const ts = (e: TouchEvent) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; fired = false; };
    const turn = (x: number, y: number) => {
      const dx = x - sx, dy = y - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return false;
      cb.current(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
      sx = x; sy = y; return true;
    };
    const tm = (e: TouchEvent) => { e.preventDefault(); if (swipeLive && turn(e.touches[0].clientX, e.touches[0].clientY)) fired = true; };
    const te = (e: TouchEvent) => { if (!fired) turn(e.changedTouches[0].clientX, e.changedTouches[0].clientY); };
    node?.addEventListener("touchstart", ts, { passive: true }); node?.addEventListener("touchend", te); node?.addEventListener("touchmove", tm, { passive: false });
    return () => { window.removeEventListener("keydown", k); node?.removeEventListener("touchstart", ts); node?.removeEventListener("touchend", te); node?.removeEventListener("touchmove", tm); };
  }, [el, active, swipeLive]);
}
function Pad({ onDir }: { onDir: (d: Dir) => void }) {
  return (
    <div className="mg-pad" aria-label={t("Steuerkreuz")}>
      <button type="button" className="u" onPointerDown={(e) => { e.preventDefault(); onDir("up"); }} onClick={(e) => { if (e.detail === 0) onDir("up"); }} aria-label={t("Hoch")}><ArrowUp size={20} /></button>
      <button type="button" className="l" onPointerDown={(e) => { e.preventDefault(); onDir("left"); }} onClick={(e) => { if (e.detail === 0) onDir("left"); }} aria-label={t("Links")}><ArrowLeft size={20} /></button>
      <button type="button" className="r" onPointerDown={(e) => { e.preventDefault(); onDir("right"); }} onClick={(e) => { if (e.detail === 0) onDir("right"); }} aria-label={t("Rechts")}><ArrowRight size={20} /></button>
      <button type="button" className="d" onPointerDown={(e) => { e.preventDefault(); onDir("down"); }} onClick={(e) => { if (e.detail === 0) onDir("down"); }} aria-label={t("Runter")}><ArrowDown size={20} /></button>
    </div>
  );
}

// ================================================================== Memory
const SYMBOLS = ["🎮", "🕹️", "👾", "🎯", "🏆", "⚔️", "🛡️", "🧩", "🎲", "🚀", "💎", "🔥", "⭐", "🍄", "🐉", "👑", "🎧", "💣", "🪙", "🗝️", "🧪", "🌋"];
type PairSize = "s" | "m" | "l";
const SIZES: Record<PairSize, { pairs: number; cols: number; label: string }> = { s: { pairs: 8, cols: 4, label: "4×4" }, m: { pairs: 10, cols: 5, label: "5×4" }, l: { pairs: 18, cols: 6, label: "6×6" } };
export function Pairs() {
  const [size, setSize] = useStored<PairSize>("pgl.mg.pairs.size", "s");
  const [players, setPlayers] = useStored<1 | 2>("pgl.mg.pairs.players", 1);
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.pairs.best", {});
  const [deck, setDeck] = useState<string[]>(() => memoryDeck(SYMBOLS, SIZES[size].pairs));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<Record<number, 0 | 1>>({});
  const [moves, setMoves] = useState(0);
  const [turn, setTurn] = useState<0 | 1>(0);
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(0);
  const lock = useRef(false), [duel, setDuel] = useState(false);
  const done = Object.keys(found).length === deck.length;
  useEffect(() => { if (!start || done) return; const id = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(id); }, [start, done]);
  const fresh = (sz = size, seed?: number) => { setDeck(seed === undefined ? memoryDeck(SYMBOLS, SIZES[sz].pairs) : memoryDeck(SYMBOLS, SIZES[sz].pairs, seeded(seed))); setOpen([]); setFound({}); setMoves(0); setTurn(0); setStart(0); setNow(0); lock.current = false; };
  const flip = (i: number) => {
    if (lock.current || open.includes(i) || found[i] !== undefined) return;
    if (!start) { setStart(Date.now()); setNow(Date.now()); }
    const o = [...open, i]; setOpen(o); sfx("flip");
    if (o.length < 2) return;
    setMoves((m) => m + 1); lock.current = true;
    const [a, b] = o;
    if (deck[a] === deck[b]) {
      window.setTimeout(() => {
        sfx("right");
        setFound((f) => { const nf = { ...f, [a]: turn, [b]: turn }; if (Object.keys(nf).length === deck.length && players === 1) { const time = Date.now() - start; setBest((bb) => (!bb[size] || time < bb[size] ? { ...bb, [size]: time } : bb)); } return nf; });
        setOpen([]); lock.current = false;
      }, 380);
    } else window.setTimeout(() => { setOpen([]); if (players === 2) setTurn((x) => (x ? 0 : 1)); lock.current = false; }, 900);
  };
  const pts = [0, 1].map((p) => Object.values(found).filter((v) => v === p).length / 2);
  return (
    <div className="stack">
      <ScoreDuel game="pairs" path="/paare" score={moves} over={done} lower rule={t("Alle bekommen dieselben Karten – die wenigsten Züge gewinnen, bei Gleichstand die kürzere Zeit.")} cfg={size} onStart={(x, c) => { setSize(c as PairSize); setPlayers(1); fresh(c as PairSize, x); }} onActive={setDuel} />
      <div className="mg-controls">
        <Seg label={t("Größe")} value={size} disabled={duel} onChange={(s) => { setSize(s); fresh(s); }} options={(Object.keys(SIZES) as PairSize[]).map((k) => ({ id: k, label: SIZES[k].label }))} />
        <Seg label={t("Spieler")} value={String(players)} small disabled={duel} onChange={(p) => { setPlayers(+p as 1 | 2); fresh(); }} options={[{ id: "1", label: t("Allein") }, { id: "2", label: t("Zu zweit") }]} />
        {!duel && <Button size="sm" variant="ghost" icon={<RotateCcw size={15} />} onClick={() => fresh()}>{t("Neu mischen")}</Button>}
      </div>
      <div className="mg-side row">
        {players === 1 ? <><Stat label={t("Züge")} value={moves} /><Stat label={t("Zeit")} value={fmtTime(start ? now - start : 0)} /><Stat label={t("Bestzeit")} value={best[size] ? fmtTime(best[size]) : "–"} /></>
          : <><Stat label={t("Spieler 1")} value={pts[0]} accent={turn === 0} /><Stat label={t("Spieler 2")} value={pts[1]} accent={turn === 1} /></>}
      </div>
      <div className={`mem-grid c${SIZES[size].cols}`}>
        {deck.map((s, i) => {
          const up = open.includes(i) || found[i] !== undefined;
          return (
            <button key={i} type="button" className={`mem-card ${up ? "up" : ""} ${found[i] !== undefined ? `found p${found[i]}` : ""}`} onClick={() => flip(i)} aria-label={up ? s : t("Verdeckte Karte")}>
              <span className="mem-inner"><span className="mem-back" /><span className="mem-front">{s}</span></span>
            </button>
          );
        })}
      </div>
      {done && <Result kind="win" title={players === 1 ? t("Geschafft in {m} Zügen!").replace("{m}", String(moves)) : pts[0] === pts[1] ? t("Unentschieden!") : t("Spieler {n} gewinnt!").replace("{n}", pts[0] > pts[1] ? "1" : "2")}
        text={players === 1 ? fmtTime(now - start) : undefined} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => fresh()}>{t("Nochmal")}</Button>} />}
    </div>
  );
}

// ================================================================== Snake
type Speed = "slow" | "normal" | "fast";
const TICK: Record<Speed, number> = { slow: 160, normal: 110, fast: 72 };
const SW = 20, SH = 16;
export function SnakeGame() {
  const [speed, setSpeed] = useStored<Speed>("pgl.mg.snake.speed", "normal");
  const [wrap, setWrap] = useStored<boolean>("pgl.mg.snake.wrap", false);
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.snake.best", {});
  const [s, setS] = useState<Snake>(() => snakeNew(SW, SH, wrap));
  const [run, setRun] = useState<"ready" | "run" | "pause" | "over">("ready");
  const dirs = useRef<Dir[]>([]), cv = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null);
  const key = `${speed}:${wrap ? "wrap" : "walls"}`, rng = useRef<Rng>(Math.random), [duel, setDuel] = useState(false), duelRef = useRef(false);
  useEffect(() => { if (s.score) sfx("eat"); }, [s.score]);
  useEffect(() => { if (run === "over") sfx("boom"); }, [run]);
  const start = (seed?: number, w = wrap) => {
    rng.current = seed === undefined ? Math.random : seeded(seed);
    dirs.current = []; setS(snakeNew(SW, SH, w, rng.current)); setRun("run");
    // On a phone, bring the board and the d-pad into view so nothing is hidden under the menu bar.
    if (window.matchMedia("(pointer: coarse)").matches) box.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  const onDir = useCallback((d: Dir) => {
    setRun((r) => (r === "ready" || r === "over" ? r : "run"));
    const q = dirs.current; if (q.length < 3) q.push(d);
  }, []);
  useDirections(onDir, box, true, true);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === " " && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); if (!duelRef.current) setRun((r) => (r === "run" ? "pause" : r === "pause" ? "run" : r)); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => {
    if (run !== "run") return;
    const id = window.setInterval(() => setS((cur) => {
      const n = snakeStep(cur, dirs.current.shift() ?? cur.dir, rng.current);
      if (!n.alive) { setRun("over"); setBest((b) => (n.score > (b[key] ?? 0) ? { ...b, [key]: n.score } : b)); }
      return n;
    }), TICK[speed]);
    return () => window.clearInterval(id);
  }, [run, speed, key]); // eslint-disable-line react-hooks/exhaustive-deps
  // draw
  useEffect(() => {
    const c = cv.current?.getContext("2d"); if (!c) return;
    const W = c.canvas.width, H = c.canvas.height, cs = W / SW;
    c.clearRect(0, 0, W, H);
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if ((x + y) % 2 === 0) { c.fillStyle = "rgba(255,255,255,0.025)"; c.fillRect(x * cs, y * cs, cs, cs); }
    if (s.food >= 0) {
      const fx = (s.food % SW + 0.5) * cs, fy = (Math.floor(s.food / SW) + 0.5) * cs;
      c.shadowColor = "#f43f5e"; c.shadowBlur = 16; c.fillStyle = "#fb7185"; c.beginPath(); c.arc(fx, fy, cs * 0.32, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    }
    s.body.forEach((p, i) => {
      const x = (p % SW) * cs, y = Math.floor(p / SW) * cs, k = 1 - i / (s.body.length + 6);
      c.fillStyle = i === 0 ? "#d9f99d" : `rgba(${Math.round(132 * k + 40)}, ${Math.round(204 * k + 40)}, ${Math.round(22 * k + 60)}, 1)`;
      const pad = i === 0 ? 1 : 2, r = cs * 0.3;
      c.beginPath(); c.roundRect(x + pad, y + pad, cs - pad * 2, cs - pad * 2, r); c.fill();
    });
    if (s.body.length) { // eyes
      const h = s.body[0], hx = (h % SW + 0.5) * cs, hy = (Math.floor(h / SW) + 0.5) * cs, o = cs * 0.18;
      const [ex, ey] = s.dir === "left" || s.dir === "right" ? [0, o] : [o, 0], f = s.dir === "right" ? o : s.dir === "left" ? -o : 0, g = s.dir === "down" ? o : s.dir === "up" ? -o : 0;
      c.fillStyle = "#1a2e05"; for (const sg of [-1, 1]) { c.beginPath(); c.arc(hx + f + ex * sg, hy + g + ey * sg, cs * 0.09, 0, Math.PI * 2); c.fill(); }
    }
  }, [s]);
  return (
    <div className="stack">
      <ScoreDuel game="snake" path="/snake" score={s.score} over={run === "over"} rule={t("Alle bekommen dieselbe Reihenfolge der Äpfel – wer mehr frisst, gewinnt.")} cfg={{ speed, wrap }} onStart={(x, c) => { const o = c as { speed: Speed; wrap: boolean }; setSpeed(o.speed); setWrap(o.wrap); start(x, o.wrap); }} onActive={(on) => { duelRef.current = on; setDuel(on); }} />
      <div className="mg-controls">
        <Seg label={t("Tempo")} value={speed} onChange={(v) => { setSpeed(v); setRun("ready"); }} disabled={duel || run === "run"} options={[{ id: "slow", label: t("Gemütlich") }, { id: "normal", label: t("Normal") }, { id: "fast", label: t("Schnell") }]} />
        <Seg label={t("Wände")} value={wrap ? "wrap" : "walls"} small disabled={duel || run === "run"} onChange={(v) => { setWrap(v === "wrap"); setS(snakeNew(SW, SH, v === "wrap")); setRun("ready"); }} options={[{ id: "walls", label: t("Mit Wänden") }, { id: "wrap", label: t("Durch die Wand") }]} />
      </div>
      <div className="mg-side row"><Stat label={t("Punkte")} value={s.score} accent /><Stat label={t("Länge")} value={s.body.length} /><Stat label={t("Bestwert")} value={best[key] ?? 0} />
        {!duel && (run === "run" || run === "pause") && <Button size="sm" variant="ghost" icon={run === "run" ? <Pause size={15} /> : <Play size={15} />} onClick={() => setRun(run === "run" ? "pause" : "run")}>{run === "run" ? t("Pause") : t("Weiter")}</Button>}</div>
      <div ref={box} className={`snake-box ${wrap ? "wrap" : ""}`}>
        <canvas ref={cv} width={SW * 32} height={SH * 32} className="snake-cv" aria-label={t("Spielfeld")} />
        {run !== "run" && (
          <div className="snake-over">
            {run === "over" && <><b>{t("Game over")}</b><span>{t("{n} Punkte").replace("{n}", String(s.score))}{s.score > 0 && s.score >= (best[key] ?? 0) ? ` · ${t("Neuer Bestwert!")}` : ""}</span></>}
            {run === "pause" && <b>{t("Pause")}</b>}
            {run === "ready" && <span>{t("Pfeiltasten, WASD oder wischen. Leertaste pausiert.")}</span>}
            <Button variant="primary" size="lg" icon={run === "pause" ? <Play size={18} /> : run === "over" ? <RotateCcw size={18} /> : <Play size={18} />} onClick={() => (run === "pause" ? setRun("run") : start())}>{run === "pause" ? t("Weiter") : run === "over" ? t("Nochmal") : t("Start")}</Button>
          </div>
        )}
      </div>
      <Pad onDir={onDir} />
    </div>
  );
}

// ================================================================== 2048
export function Tiles() {
  const [grid, setGrid] = useStored<number[]>("pgl.mg.tiles.grid", []);
  const [score, setScore] = useStored<number>("pgl.mg.tiles.score", 0);
  const [best, setBest] = useStored<number>("pgl.mg.tiles.best", 0);
  const [won, setWon] = useStored<boolean>("pgl.mg.tiles.won", false);
  const [prev, setPrev] = useState<{ grid: number[]; score: number } | null>(null);
  const [pop, setPop] = useState<Set<number>>(new Set());
  const [dismissed, setDismissed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const g = grid.length === 16 ? grid : null, rng = useRef<Rng>(Math.random), [duel, setDuel] = useState(false), kept = useRef<{ grid: number[]; score: number; won: boolean } | null>(null);
  useEffect(() => { if (!g) setGrid(tilesNew()); }, [g]); // eslint-disable-line react-hooks/exhaustive-deps
  const over = g ? tilesOver(g) : false;
  const move = useCallback((d: Dir) => {
    if (!g || over) return;
    const r = tilesSlide(g, d); if (!r.moved) return;
    sfx(r.merged.length ? "merge" : "tap");
    const next = tilesAdd(r.grid, rng.current);
    setPrev({ grid: g, score }); setGrid(next);
    setPop(new Set([...r.merged, ...next.flatMap((v, k) => (v && !r.grid[k] ? [k] : []))]));
    const ns = score + r.gained; setScore(ns); if (ns > best) setBest(ns);
    if (!won && next.includes(2048)) setWon(true);
  }, [g, over, score, best, won]); // eslint-disable-line react-hooks/exhaustive-deps
  useDirections(move, box);
  const fresh = (seed?: number) => { rng.current = seed === undefined ? Math.random : seeded(seed); setGrid(tilesNew(rng.current)); setScore(0); setPrev(null); setWon(false); setDismissed(false); setPop(new Set()); };
  return (
    <div className="stack">
      <ScoreDuel game="tiles" path="/kacheln" score={score} over={over} limit={180} rule={t("Alle starten mit demselben Feld. Die meisten Punkte gewinnen – dein eigenes Spiel bleibt gemerkt.")}
        onStart={(x) => { if (!kept.current && g) kept.current = { grid: g, score, won }; fresh(x); }} onActive={(on) => { setDuel(on); if (on || !kept.current) return; const k = kept.current; kept.current = null; rng.current = Math.random; setGrid(k.grid); setScore(k.score); setWon(k.won); setPrev(null); }} />
      <div className="mg-side row"><Stat label={t("Punkte")} value={score} accent /><Stat label={t("Bestwert")} value={best} />
        <Button size="sm" icon={<Undo2 size={15} />} disabled={!prev || duel} onClick={() => { if (prev) { setGrid(prev.grid); setScore(prev.score); setPrev(null); } }}>{t("Zurück")}</Button>
        <Button size="sm" variant="ghost" icon={<RotateCcw size={15} />} disabled={duel} onClick={() => fresh()}>{t("Neues Spiel")}</Button></div>
      <div ref={box} className="tiles-board">
        {(g ?? Array(16).fill(0)).map((v, i) => <div key={i} className="tiles-cell">{v > 0 && <span key={`${v}-${pop.has(i)}-${i}`} className={`tile v${Math.min(v, 4096)} ${pop.has(i) ? "pop" : ""}`}>{v}</span>}</div>)}
        {(over || (won && !dismissed)) && (
          <div className="tiles-over">
            <b>{over ? t("Keine Züge mehr") : t("2048 geschafft!")}</b>
            <div className="row" style={{ gap: 8 }}>
              {!over && <Button onClick={() => setDismissed(true)}>{t("Weiterspielen")}</Button>}
              <Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => fresh()}>{t("Neues Spiel")}</Button>
            </div>
          </div>
        )}
      </div>
      <p className="tiny muted center">{t("Pfeiltasten, WASD oder wischen. Gleiche Kacheln verschmelzen. Das Spiel wird gemerkt.")}</p>
      <Pad onDir={move} />
    </div>
  );
}

// ================================================================== Minesweeper
type MLevel = keyof typeof MINE_LEVELS;
export function Minesweeper() {
  const [level, setLevel] = useStored<MLevel>("pgl.mg.mines.level", "easy");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.mines.best", {});
  const L = MINE_LEVELS[level];
  const [s, setS] = useState<Mines>(() => minesNew(L.w, L.h));
  const [flagMode, setFlagMode] = useState(false);
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(0);
  const press = useRef<number | undefined>(undefined), longed = useRef(false), rng = useRef<Rng>(Math.random), [duel, setDuel] = useState(false);
  useEffect(() => { if (s.state !== "play") return; const id = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(id); }, [s.state]);
  const fresh = (lv: MLevel = level, seed?: number) => { rng.current = seed === undefined ? Math.random : seeded(seed); const l = MINE_LEVELS[lv]; setS(minesNew(l.w, l.h)); setStart(0); setNow(0); };
  const finish = (n: Mines) => { sfx(n.state === "lost" ? "boom" : "tap"); if (n.state === "won") { const time = Date.now() - start; setNow(Date.now()); setBest((b) => (!b[level] || time < b[level] ? { ...b, [level]: time } : b)); } setS(n); };
  const open = (i: number) => {
    if (s.state === "won" || s.state === "lost") return;
    if (flagMode) { setS(minesFlag(s, i)); sfx("place"); return; }
    if (s.state === "ready") { const laid = minesLay(s, L.n, i, rng.current); setStart(Date.now()); setNow(Date.now()); finish(minesOpen(laid, i)); return; }
    finish(s.open[i] ? minesChord(s, i) : minesOpen(s, i));
  };
  const flag = (i: number) => { if (s.state === "play" || s.state === "ready") { setS(minesFlag(s, i)); sfx("place"); } };
  const down = (i: number) => (e: RPointerEvent) => { if (e.pointerType !== "touch") return; longed.current = false; press.current = window.setTimeout(() => { longed.current = true; flag(i); navigator.vibrate?.(20); }, 380); };
  const up = () => window.clearTimeout(press.current);
  const left = L.n - s.flag.filter(Boolean).length;
  return (
    <div className="stack">
      <ScoreDuel game="mines" path="/minen" score={start ? Math.floor((now - start) / 1000) : 0} over={s.state === "won" || s.state === "lost"} fail={s.state === "lost"} lower rule={t("Gleich viele Minen für alle – wer sein Feld zuerst räumt, gewinnt. Wer auf eine Mine tritt, ist raus.")} cfg={level} onStart={(x, c) => { setLevel(c as MLevel); fresh(c as MLevel, x); }} onActive={setDuel} />
      <div className="mg-controls">
        <Seg label={t("Schwierigkeit")} value={level} disabled={duel} onChange={(v) => { setLevel(v); fresh(v); }} options={[{ id: "easy", label: t("Leicht 9×9") }, { id: "normal", label: t("Mittel 16×16") }, { id: "hard", label: t("Schwer 24×16") }]} />
        <button type="button" className={`mg-toggle ${flagMode ? "on" : ""}`} aria-pressed={flagMode} onClick={() => setFlagMode(!flagMode)}><Flag size={16} />{t("Flaggen setzen")}</button>
      </div>
      <div className="mg-side row"><Stat label={t("Minen übrig")} value={left} accent /><Stat label={t("Zeit")} value={fmtTime(start ? now - start : 0)} /><Stat label={t("Bestzeit")} value={best[level] ? fmtTime(best[level]) : "–"} />
        {!duel && <Button size="sm" variant="ghost" icon={<RotateCcw size={15} />} onClick={() => fresh()}>{t("Neu")}</Button>}</div>
      <div className="mines-scroll">
        <div className={`mines-board ${s.state}`} style={{ gridTemplateColumns: `repeat(${s.w}, var(--mc))` }} onContextMenu={(e) => e.preventDefault()}>
          {s.mines.map((m, i) => {
            const o = s.open[i], n = o && !m ? minesAround(s, i) : 0;
            return (
              <button key={i} type="button" className={`mc ${o ? "open" : ""} ${o && m ? "mine" : ""} ${s.boom === i ? "boom" : ""} ${s.flag[i] && !o ? "flag" : ""} n${n}`}
                onClick={() => { if (longed.current) { longed.current = false; return; } open(i); }} onContextMenu={(e) => { e.preventDefault(); flag(i); }}
                onPointerDown={down(i)} onPointerUp={up} onPointerLeave={up} aria-label={o ? (m ? t("Mine") : String(n)) : s.flag[i] ? t("Flagge") : t("Verdeckt")}>
                {o ? (m ? <Bomb size={14} /> : n || "") : s.flag[i] ? <Flag size={13} /> : ""}
              </button>
            );
          })}
        </div>
      </div>
      {s.state === "won" && <Result kind="win" title={t("Alle Minen gefunden!")} text={fmtTime(now - start)} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => fresh()}>{t("Nochmal")}</Button>} />}
      {s.state === "lost" && <Result kind="lose" title={t("Boom! Auf eine Mine getreten.")} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => fresh()}>{t("Nochmal")}</Button>} />}
      <p className="tiny muted center">{t("Linksklick deckt auf, Rechtsklick (oder lange drücken) setzt eine Flagge. Auf eine Zahl tippen, deren Flaggen stimmen, deckt den Rest drumherum auf. Der erste Klick ist immer sicher.")}</p>
    </div>
  );
}
