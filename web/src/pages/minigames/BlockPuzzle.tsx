// Blockrätsel (3.134): drag or tap three pieces onto the 8×8 field; full rows and columns disappear.
import { useRef, useState } from "react";
import { Brush, Lightbulb, RotateCcw, Undo2 } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { BP, BP_DIFFS, bpAnyFit, bpDeal, bpEmpty, bpFits, bpHint, bpPlace, type BpDiff, type BpGrid, type BpPiece } from "../../lib/blockpuzzle";
import { DiffIntro } from "./DiffIntro";
import { Imm } from "./Imm";
import { Result, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";

const COL = ["", "#38bdf8", "#f472b6", "#fbbf24", "#34d399", "#a78bfa", "#fb923c", "#f43f5e"];
interface Snap { grid: BpGrid; pieces: (BpPiece | null)[]; score: number; combo: number }
const IDX = BP_DIFFS.map((d) => d.id);

export default function BlockPuzzle() {
  const [diff, setDiff] = useStored<BpDiff>("pgl.mg.bp.diff", "normal");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.bp.best", {});
  const [started, setStarted] = useState(false);
  const [grid, setGrid] = useState<BpGrid>(bpEmpty);
  const [pieces, setPieces] = useState<(BpPiece | null)[]>([]);
  const [score, setScore] = useState(0), [combo, setCombo] = useState(0), [broom, setBroom] = useState(1);
  const [sel, setSel] = useState<number | null>(null), [hover, setHover] = useState<[number, number] | null>(null), [hint, setHint] = useState<{ i: number; r: number; c: number } | null>(null);
  const [over, setOver] = useState(false), [flash, setFlash] = useState<string[]>([]);
  const hist = useRef<Snap[]>([]), board = useRef<HTMLDivElement>(null), drag = useRef(false);

  function start() {
    const g = bpEmpty(); setGrid(g); setPieces(bpDeal(g, diff)); setScore(0); setCombo(0); setBroom(1); setSel(null); setHover(null); setHint(null); setOver(false); hist.current = []; setStarted(true);
  }
  const target = (i: number, r: number, c: number): [number, number] => { const p = pieces[i]!; return [r - Math.floor((p.h - 1) / 2), c - Math.floor((p.w - 1) / 2)]; };
  function place(i: number, r: number, c: number) {
    const p = pieces[i]; if (!p || !bpFits(grid, p, r, c)) { sfx("wrong"); return; }
    hist.current.push({ grid, pieces, score, combo });
    const res = bpPlace(grid, p, r, c, combo);
    const np = pieces.map((x, k) => (k === i ? null : x));
    const ns = score + res.gain;
    setGrid(res.grid); setScore(ns); setCombo(res.lines ? combo + 1 : 0); setSel(null); setHover(null); setHint(null);
    if (res.lines) { sfx("merge"); buzz(30); setFlash(res.cleared.map(([y, x]) => `${y}-${x}`)); setTimeout(() => setFlash([]), 380); } else sfx("place");
    let next = np, g = res.grid;
    if (np.every((x) => !x)) { next = bpDeal(g, diff); }
    setPieces(next);
    if (ns > (best[diff] ?? 0)) setBest((b) => ({ ...b, [diff]: ns }));
    if (!bpAnyFit(g, next)) { setOver(true); sfx("lose"); }
  }
  function undo() { const h = hist.current.pop(); if (!h) return; setGrid(h.grid); setPieces(h.pieces); setScore(h.score); setCombo(h.combo); setOver(false); setSel(null); setHint(null); sfx("tap"); }
  function sweep() { if (broom < 1 || over) return; hist.current.push({ grid, pieces, score, combo }); setGrid(bpEmpty()); setBroom(broom - 1); setCombo(0); setHint(null); sfx("boom"); }
  function showHint() { const h = bpHint(grid, pieces); if (h) { setHint(h); setSel(h.i); sfx("tap"); setTimeout(() => setHint(null), 2500); } }
  const cellAt = (e: { clientX: number; clientY: number }): [number, number] | null => {
    const b = board.current?.getBoundingClientRect(); if (!b) return null;
    const x = Math.floor(((e.clientX - b.left) / b.width) * BP), y = Math.floor(((e.clientY - b.top) / b.height) * BP);
    return x < 0 || y < 0 || x >= BP || y >= BP ? null : [y, x];
  };

  if (!started) return (
    <DiffIntro title="Blockrätsel" text="Setze die Blöcke auf das 8×8-Feld. Volle Reihen und Spalten verschwinden – wenn kein Block mehr passt, ist Schluss." labels={BP_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={start}
      art={<div className="bp-art">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ background: [3, 4, 5, 9, 12, 13].includes(i) ? COL[(i % 7) + 1] : undefined }} />)}</div>} />
  );

  // ghost of the selected piece
  const ghost = new Map<string, boolean>();
  const anchor = hint ? ([hint.r, hint.c] as [number, number]) : sel !== null && hover && pieces[sel] ? target(sel, hover[0], hover[1]) : null, gi = hint ? hint.i : sel;
  if (anchor && gi !== null && pieces[gi]) { const p = pieces[gi]!, ok = bpFits(grid, p, anchor[0], anchor[1]); for (const [y, x] of p.cells) ghost.set(`${anchor[0] + y}-${anchor[1] + x}`, ok); }
  const bst = best[diff] ?? 0;

  return (
    <Imm onBack={() => setStarted(false)} bg="#231a3a">
    <div className="stack bp">
      <div className="bp-top">
        <Stat label={t(BP_DIFFS.find((d) => d.id === diff)!.label)} value={score} accent />
        <Stat label={t("Allzeit")} value={Math.max(bst, score)} />
        <div className="bp-tools">
          <Button icon={<RotateCcw size={16} />} onClick={start} aria-label={t("Neustart")} title={t("Neustart")} />
          <Button icon={<Undo2 size={16} />} onClick={undo} disabled={!hist.current.length} aria-label={t("Rückgängig")} title={t("Rückgängig")} />
          <Button icon={<Brush size={16} />} onClick={sweep} disabled={broom < 1 || over} aria-label={t("Besen: Feld leeren (1× pro Spiel)")} title={t("Besen: Feld leeren (1× pro Spiel)")} />
          <Button icon={<Lightbulb size={16} />} onClick={showHint} disabled={over} aria-label={t("Hinweis")} title={t("Hinweis")} />
        </div>
      </div>
      <div className="bp-board" ref={board}
        onPointerMove={(e) => { if (sel !== null) setHover(cellAt(e)); }}
        onPointerLeave={() => { if (!drag.current) setHover(null); }}
        onPointerUp={(e) => { const c = cellAt(e); if (sel !== null && c) { const [r, cc] = target(sel, c[0], c[1]); place(sel, r, cc); } drag.current = false; }}>
        {grid.map((row, y) => row.map((v, x) => {
          const k = `${y}-${x}`, g = ghost.get(k);
          return <div key={k} className={`bp-cell ${v ? "on" : ""} ${g === true ? "ghost" : g === false ? "bad" : ""} ${flash.includes(k) ? "flash" : ""}`} style={v ? { background: COL[v] } : g === true && gi !== null ? { background: COL[pieces[gi]!.color] } : undefined} />;
        }))}
        {over && <div className="cv-over"><Result kind="lose" title={t("Kein Block passt mehr")} text={score >= bst && score > 0 ? t("Neuer Allzeit-Rekord: {n} Punkte!", { n: score }) : t("{n} Punkte", { n: score })} action={<Button variant="primary" onClick={start} icon={<RotateCcw size={16} />}>{t("Nochmal")}</Button>} /></div>}
      </div>
      <div className="bp-tray">
        {pieces.map((p, i) => (
          <button key={i} type="button" disabled={!p || over} className={`bp-slot ${sel === i ? "sel" : ""}`} onPointerDown={(e) => { if (!p) return; try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* none */ } drag.current = true; setSel(i); }} onClick={(e) => { if (e.detail === 0) setSel(i); }} aria-label={t("Block {n}", { n: i + 1 })}>
            {p && <div className="bp-mini" style={{ gridTemplateColumns: `repeat(${p.w}, 1fr)`, aspectRatio: `${p.w} / ${p.h}`, width: `${p.w * 22}px` }}>
              {Array.from({ length: p.w * p.h }, (_, k) => <i key={k} style={p.cells.some(([y, x]) => y * p.w + x === k) ? { background: COL[p.color] } : { visibility: "hidden" }} />)}
            </div>}
          </button>
        ))}
      </div>
      <p className="tiny muted" style={{ textAlign: "center", margin: 0 }}>{t("Block antippen und aufs Feld tippen – oder ziehen.")}</p>
    </div>
    </Imm>
  );
}
