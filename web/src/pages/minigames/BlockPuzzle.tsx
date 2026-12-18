// Blockrätsel (3.134): drag or tap three pieces onto the 8×8 field; full rows and columns disappear.
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Crown, Share2, Star, Settings, Volume2, VolumeX, Globe2, RotateCcw } from "lucide-react";
import { seeded } from "../../lib/minigames";
import { useRoom } from "../../lib/play-online";
import { t } from "../../lib/i18n";
import { BP, bpAnyFit, bpDeal, bpEmpty, bpFits, bpPlace, type BpDiff, type BpGrid, type BpPiece } from "../../lib/blockpuzzle";
import logoUrl from "./blockpuzzle-logo.webp";
import { Imm } from "./Imm";
import { OnlinePanel, buzz, useStored } from "./shared";
import { confetti, sfx, setSoundOn, soundOn } from "./fx";

const COL = ["", "#2fb6e6", "#3d5be0", "#f0801f", "#f2c12e", "#3cb44b", "#e03a2e", "#9a55d6"];
const LIFT = 1.6; // dragged piece floats above the finger, like in the original
interface Drag { i: number; x: number; y: number; cs: number; pitch: number; at: [number, number] | null }
type Msg = { a: "start"; seed: number } | { a: "state"; score: number; over: boolean; g: string };
interface Snap { grid: BpGrid; pieces: (BpPiece | null)[]; score: number; combo: number }

function useCount(v: number) {
  const [d, setD] = useState(v), cur = useRef(v);
  useEffect(() => {
    let raf = 0; const from = cur.current, t0 = performance.now(), dur = Math.min(700, 150 + Math.abs(v - from) * 12);
    const f = (now: number) => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); cur.current = Math.round(from + (v - from) * e); setD(cur.current); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [v]);
  return d;
}
const PRAISE = ["", "Gut!", "Super!", "Toll!", "Genial!", "Unglaublich!", "Perfekt!"];

export default function BlockPuzzle() {
  const nav = useNavigate();
  const [diff] = useStored<BpDiff>("pgl.mg.bp.diff", "normal");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.bp.best", {});
  const [started, setStarted] = useState(false);
  const [grid, setGrid] = useState<BpGrid>(bpEmpty);
  const [pieces, setPieces] = useState<(BpPiece | null)[]>([]);
  const [score, setScore] = useState(0), [combo, setCombo] = useState(0);
  const [sel, setSel] = useState<number | null>(null), [hover, setHover] = useState<[number, number] | null>(null), [hint, setHint] = useState<{ i: number; r: number; c: number } | null>(null);
  const [over, setOver] = useState(false), [flash, setFlash] = useState<string[]>([]), [dr, setDr] = useState<Drag | null>(null), [pop, setPop] = useState<{ n: number; k: number; l: number } | null>(null), [stats, setStats] = useState({ lines: 0, combo: 0, moves: 0 });
  const drRef = useRef<Drag | null>(null), [menu, setMenu] = useState(false), [snd, setSnd] = useState(soundOn());
  // Online duel: both players get exactly the same pieces (shared seed) and race for points on their own board.
  const [opp, setOpp] = useState<"solo" | "online">("solo");
  const [seed, setSeed] = useState<number | null>(null), [theirs, setTheirs] = useState<{ score: number; over: boolean; g: string } | null>(null);
  const dealN = useRef(0), sendRef = useRef<(m: Msg) => boolean>(() => false), startRef = useRef<(sd: number) => void>(() => {});
  const { room, join, leave, send } = useRoom<Msg>("blockpuzzle", (m) => { if (m.a === "start") startRef.current(m.seed); else setTheirs({ score: m.score, over: m.over, g: m.g }); }, (peers) => { if (peers.length < 2) setTheirs(null); });
  sendRef.current = send;
  const online = opp === "online" && room.status === "open";
  const deal = (g: BpGrid) => (seed !== null ? bpDeal(g, "normal", seeded(seed + 7919 * dealN.current++)) : bpDeal(g, diff));
  const share = (sc: number, ov: boolean, g: BpGrid) => { if (online) send({ a: "state", score: sc, over: ov, g: g.map((r) => r.map((v) => (v ? 1 : 0)).join("")).join("") }); };
  const hist = useRef<Snap[]>([]), board = useRef<HTMLDivElement>(null), drag = useRef(false);

  // Keyboard: 1–3 pick a block, arrows move it on the field, Enter/Space places it, Esc opens the menu.
  useEffect(() => {
    if (!started || over || menu) return;
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey) return;
      if (e.key === "Escape") { setMenu(true); return; }
      if (["1", "2", "3"].includes(e.key)) { const i = Number(e.key) - 1; if (pieces[i]) { setSel(i); setHover((h) => h ?? [3, 3]); } e.preventDefault(); return; }
      if (sel === null) return;
      const d: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      if (d[e.key]) { e.preventDefault(); setHover((h) => { const [r, c] = h ?? [3, 3]; return [Math.max(0, Math.min(BP - 1, r + d[e.key][0])), Math.max(0, Math.min(BP - 1, c + d[e.key][1]))]; }); }
      else if ((e.key === "Enter" || e.key === " ") && hover && pieces[sel]) { e.preventDefault(); const [r, c] = target(sel, hover[0], hover[1]); place(sel, r, c); }
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  });
  const shown = useCount(score);
  const stars = score >= 1000 ? 3 : score >= 400 ? 2 : score >= 100 ? 1 : 0;
  const rank = score >= 1000 ? t("Meister") : score >= 400 ? t("Profi") : score >= 100 ? t("Fortgeschritten") : t("Anfänger");
  const shareScore = async () => {
    const text = t("Ich habe {n} Punkte im Blockrätsel geschafft!", { n: score });
    try { if (typeof navigator.share === "function") await navigator.share({ text, url: location.href.split("#")[0] }); else await navigator.clipboard.writeText(text); } catch { /* cancelled */ }
  };
  function startSeed(sd: number | null) {
    setSeed(sd); dealN.current = 0; setTheirs(null);
    const g = bpEmpty(); setGrid(g); setPieces(sd !== null ? bpDeal(g, "normal", seeded(sd + 7919 * dealN.current++)) : bpDeal(g, diff)); setScore(0); setStats({ lines: 0, combo: 0, moves: 0 }); setCombo(0); setSel(null); setHover(null); setHint(null); setOver(false); hist.current = []; setStarted(true);
  }
  startRef.current = (sd) => startSeed(sd);
  const start = () => startSeed(opp === "online" ? seed : null);
  const play = () => { if (opp !== "online") { startSeed(null); return; } if (!online || room.peers.length < 2 || room.seat !== 0) return; const sd = 1 + Math.floor(Math.random() * 2 ** 30); send({ a: "start", seed: sd }); startSeed(sd); };
  const target = (i: number, r: number, c: number): [number, number] => { const p = pieces[i]!; return [r - Math.floor((p.h - 1) / 2), c - Math.floor((p.w - 1) / 2)]; };
  function place(i: number, r: number, c: number) {
    const p = pieces[i]; if (!p || !bpFits(grid, p, r, c)) { sfx("wrong"); return; }
    hist.current.push({ grid, pieces, score, combo });
    const res = bpPlace(grid, p, r, c, combo);
    const np = pieces.map((x, k) => (k === i ? null : x));
    const perfect = res.lines > 0 && res.grid.every((r) => r.every((v) => !v)), ns = score + res.gain + (perfect ? 300 : 0);
    setStats((x) => ({ lines: x.lines + res.lines, combo: Math.max(x.combo, res.lines ? combo + 1 : 0), moves: x.moves + 1 })); setGrid(res.grid); setScore(ns); setCombo(res.lines ? combo + 1 : 0); setSel(null); setHover(null); setHint(null);
    if (res.lines) { setPop({ n: res.gain + (perfect ? 300 : 0), k: Date.now(), l: perfect ? 6 : res.lines }); setTimeout(() => setPop(null), 900); sfx("merge"); buzz(30); setFlash(res.cleared.map(([y, x]) => `${y}-${x}`)); setTimeout(() => setFlash([]), 520); } else sfx("place");
    let next = np, g = res.grid;
    if (np.every((x) => !x)) { next = deal(g); }
    setPieces(next);
    if (ns > (best[diff] ?? 0)) setBest((b) => ({ ...b, [diff]: ns }));
    const dead = !bpAnyFit(g, next); if (dead) { setOver(true); if (ns > (best[diff] ?? 0) && ns > 0) { sfx("win"); setTimeout(() => confetti(), 250); } else sfx("lose"); }
    share(ns, dead, g);
  }
  const cellAt = (e: { clientX: number; clientY: number }): [number, number] | null => {
    const b = board.current?.getBoundingClientRect(); if (!b) return null;
    const x = Math.floor(((e.clientX - b.left) / b.width) * BP), y = Math.floor(((e.clientY - b.top) / b.height) * BP);
    return x < 0 || y < 0 || x >= BP || y >= BP ? null : [y, x];
  };

  const metrics = () => { const cs = board.current?.children; if (!cs || cs.length < 2) return null; const a = cs[0].getBoundingClientRect(), b = cs[1].getBoundingClientRect(); return { a, size: a.width, pitch: b.left - a.left }; };
  function startDrag(i: number, e: React.PointerEvent) {
    const m = metrics(), p = pieces[i]; if (!m || !p) return;
    const d: Drag = { i, x: e.clientX, y: e.clientY, cs: m.size, pitch: m.pitch, at: null };
    drRef.current = d; setDr(d); setSel(i); drag.current = true;
  }
  useEffect(() => {
    if (!dr) return;
    const move = (e: PointerEvent) => {
      const d = drRef.current, m = metrics(), p = d && pieces[d.i]; if (!d || !m || !p) return;
      const left = e.clientX - (p.w * m.pitch) / 2, top = e.clientY - (p.h * m.pitch) / 2 - LIFT * m.pitch;
      const c = Math.round((left - m.a.left) / m.pitch), r = Math.round((top - m.a.top) / m.pitch);
      const at: [number, number] | null = r > -p.h && c > -p.w && r < BP && c < BP ? [r, c] : null;
      const nd = { ...d, x: e.clientX, y: e.clientY, at }; drRef.current = nd; setDr(nd);
    };
    const up = () => {
      const d = drRef.current; drRef.current = null; setDr(null); drag.current = false;
      if (d && d.at && pieces[d.i] && bpFits(grid, pieces[d.i]!, d.at[0], d.at[1])) place(d.i, d.at[0], d.at[1]); else if (d && d.at) sfx("wrong");
      else if (d) setSel(null);
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dr !== null, grid, pieces]);

  if (!started) return (
    <Imm onBack={() => nav("/minispiele")} bg="#1f7ac4">
      <div className="bp-menu">
        <img src={logoUrl} alt={t("Blockrätsel")} className="bp-logo" />
        <div className="bp-streak"><Crown size={30} /><span>{t("Bestwert")}</span><b>{best[diff] ?? 0}</b></div>
        <button type="button" className="bp-mbtn green" onClick={() => { if (opp === "online") leave(); setOpp("solo"); startSeed(null); }}><span className="bp-inf">∞</span> {t("Klassisch")}</button>
        <button type="button" className={`bp-mbtn orange ${opp === "online" ? "on" : ""}`} onClick={() => setOpp(opp === "online" ? "solo" : "online")}><Globe2 size={22} /> {t("Online-Duell")}</button>
        {opp === "online" && <div className="bp-online">
          <OnlinePanel path="/blockraetsel" room={room} join={join} leave={leave} />
          {online && <p className="di-cap">{room.peers.length < 2 ? t("Warte auf Mitspieler …") : room.seat === 0 ? t("Alle da – drück auf Spielen!") : t("Warte, bis der Raum-Ersteller startet …")}</p>}
          {online && room.peers.length >= 2 && room.seat === 0 && <button type="button" className="bp-mbtn green" onClick={play}>{t("Spielen")}</button>}
        </div>}
      </div>
    </Imm>
  );

  // ghost of the selected piece
  const ghost = new Map<string, boolean>(), soon = new Set<string>();
  const anchor = hint ? ([hint.r, hint.c] as [number, number]) : dr ? dr.at : sel !== null && hover && pieces[sel] ? target(sel, hover[0], hover[1]) : null, gi = hint ? hint.i : dr ? dr.i : sel;
  if (anchor && gi !== null && pieces[gi]) { const p = pieces[gi]!, ok = bpFits(grid, p, anchor[0], anchor[1]); for (const [y, x] of p.cells) ghost.set(`${anchor[0] + y}-${anchor[1] + x}`, ok); if (ok) { const pl = bpPlace(grid, p, anchor[0], anchor[1]); for (const [y, x] of pl.cleared) if (!ghost.has(`${y}-${x}`)) soon.add(`${y}-${x}`); } }
  const bst = best[diff] ?? 0;

  return (
    <Imm onBack={() => setStarted(false)} bg="#1f7ac4">
    <div className="stack bp">
      <div className="bp-top">
        <div className="bp-best"><Crown size={22} /> {Math.max(bst, score)}</div>
        <button type="button" className="bp-gear" onClick={() => setMenu(true)} aria-label={t("Menü")}><Settings size={26} /></button>
      </div>
      <div className="bp-score" key={score}>{shown}</div>
      {seed !== null && online && <div className="bp-duel">
        <div className="bp-oppgrid" style={{ gridTemplateColumns: `repeat(${BP}, 1fr)` }}>{(theirs?.g ?? "0".repeat(BP * BP)).split("").map((c, i) => <i key={i} className={c === "1" ? "on" : ""} />)}</div>
        <div><b>{room.peers.find((p) => p.seat !== room.seat)?.name ?? t("Gegner")}</b><div>{theirs?.score ?? 0} {t("Punkte")}{theirs?.over ? ` · ${t("fertig")}` : ""}</div>
          {over && theirs?.over && <b>{score > theirs.score ? t("Gewonnen!") : score < theirs.score ? t("Verloren") : t("Unentschieden")}</b>}
          {over && theirs && !theirs.over && <span>{t("Warte auf den Gegner …")}</span>}</div>
      </div>}
      <div className="bp-board" ref={board} role="grid" aria-label={t("Spielfeld")}
        onPointerMove={(e) => { if (sel !== null && !dr) setHover(cellAt(e)); }}
        onPointerLeave={() => { if (!drag.current) setHover(null); }}
        onPointerUp={(e) => { const c = cellAt(e); if (!dr && sel !== null && c) { const [r, cc] = target(sel, c[0], c[1]); place(sel, r, cc); } drag.current = false; }}>
        {grid.map((row, y) => row.map((v, x) => {
          const k = `${y}-${x}`, g = ghost.get(k);
          return <div key={k} role="gridcell" aria-label={`${y + 1}/${x + 1}: ${v ? t("belegt") : t("frei")}`} className={`bp-cell ${v ? "on" : ""} ${g === true ? "ghost" : g === false ? "bad" : ""} ${flash.includes(k) ? "flash" : ""} ${soon.has(k) ? "soon" : ""}`} style={v ? { background: COL[v], ["--c" as string]: COL[v] } : g === true && gi !== null ? { background: COL[pieces[gi]!.color], ["--c" as string]: COL[pieces[gi]!.color] } : undefined} />;
        }))}
        {over && <div className="bp-end"><div className="bp-card">
          <div className="bp-stars" aria-label={`${stars} / 3`}>{[0, 1, 2].map((i) => <Star key={i} size={38} className={i < stars ? "on" : ""} style={{ animationDelay: `${0.25 + i * 0.18}s` }} />)}</div>
          <div className="bp-card-t">{score >= bst && score > 0 ? t("Neuer Rekord!") : t("Spielende")} · {rank}</div>
          <div className="bp-card-n">{shown}</div>
          <div className="bp-stats"><span><b>{stats.lines}</b>{t("Reihen")}</span><span><b>{stats.combo}</b>{t("Serie")}</span><span><b>{stats.moves}</b>{t("Züge")}</span></div>
          <div className="bp-card-b"><Crown size={20} /> {Math.max(bst, score)}</div>
          <button type="button" className="bp-again" onClick={start}><RotateCcw size={18} /> {t("Nochmal")}</button>
          <button type="button" className="bp-again alt" onClick={shareScore}><Share2 size={18} /> {t("Teilen")}</button>
        </div></div>}
      </div>
      <div className="bp-tray">
        {pieces.map((p, i) => (
          <button key={i} type="button" disabled={!p || over} className={`bp-slot ${sel === i ? "sel" : ""} ${dr?.i === i ? "lifted" : ""}`} onPointerDown={(e) => { if (!p) return; try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* none */ } startDrag(i, e); }} onClick={(e) => { if (e.detail === 0) setSel(i); }} aria-label={t("Block {n}", { n: i + 1 })}>
            {p && <div key={`${p.color}-${p.cells.join(";")}`} className="bp-mini" data-c={p.color} style={{ gridTemplateColumns: `repeat(${p.w}, 1fr)`, aspectRatio: `${p.w} / ${p.h}`, width: `calc(${p.w} * var(--bpc))` }}>
              {Array.from({ length: p.w * p.h }, (_, k) => <i key={k} style={p.cells.some(([y, x]) => y * p.w + x === k) ? { background: COL[p.color] } : { visibility: "hidden" }} />)}
            </div>}
          </button>
        ))}
      </div>
      {dr && pieces[dr.i] && (() => { const p = pieces[dr.i]!; return <div className="bp-float" style={{ left: dr.x - (p.w * dr.pitch) / 2, top: dr.y - (p.h * dr.pitch) / 2 - LIFT * dr.pitch, gridTemplateColumns: `repeat(${p.w}, ${dr.cs}px)`, gridAutoRows: `${dr.cs}px`, gap: dr.pitch - dr.cs }}>
        {Array.from({ length: p.w * p.h }, (_, k) => <i key={k} className={p.cells.some(([y, x]) => y * p.w + x === k) ? "bp-cell on" : ""} style={p.cells.some(([y, x]) => y * p.w + x === k) ? { background: COL[p.color], ["--c" as string]: COL[p.color] } : { visibility: "hidden" }} />)}
      </div>; })()}
      {menu && <div className="bp-end" style={{ position: "fixed" }} onClick={() => setMenu(false)}><div className="bp-card" onClick={(e) => e.stopPropagation()}>
        <div className="bp-card-t">{t("Pause")}</div>
        <button type="button" className="bp-again" onClick={() => setMenu(false)}>{t("Weiter")}</button>
        <button type="button" className="bp-again alt" aria-pressed={!snd} onClick={() => { setSoundOn(!snd); setSnd(!snd); }}>{snd ? <Volume2 size={18} /> : <VolumeX size={18} />} {snd ? t("Ton an") : t("Ton aus")}</button>
        <button type="button" className="bp-again alt" onClick={() => { setMenu(false); start(); }}><RotateCcw size={18} /> {t("Neustart")}</button>
        <button type="button" className="bp-again alt" onClick={() => { setMenu(false); leave(); setStarted(false); }}>{t("Beenden")}</button>
      </div></div>}
      {pop && <div key={pop.k} className="bp-pop"><small>{t(PRAISE[Math.min(6, pop.l)])}</small>+{pop.n}{combo > 1 ? ` · ${t("Serie")} ×${combo}` : ""}</div>}
    </div>
    </Imm>
  );
}
