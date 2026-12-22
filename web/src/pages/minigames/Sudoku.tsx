// Sudoku (3.80): generated puzzles with exactly one solution in three levels. Notes, mistakes check,
// hints, undo and best times. The running game is remembered on this device.
import { useEffect, useMemo, useRef, useState } from "react";
import { Eraser, Lightbulb, PencilLine, RotateCcw, Undo2 } from "lucide-react";
import { t } from "../../lib/i18n";
import { ScoreDuel } from "./ScoreDuel";
import { seeded } from "../../lib/minigames";
import { Button } from "../../components/ui";
import { sdConflicts, sdGenerate, sdPeers, type Grid, type Lvl } from "../../lib/minigames2";
import { Result, Seg, Stat, useStored } from "./shared";
import { sfx } from "./fx";

interface Game { level: Lvl; puzzle: Grid; solution: Grid; cells: Grid; notes: number[][]; mistakes: number; hints: number; ms: number; done: boolean }
const fmt = (ms: number) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const newGame = (level: Lvl, seed?: number): Game => { const { puzzle, solution } = seed === undefined ? sdGenerate(level) : sdGenerate(level, seeded(seed)); return { level, puzzle, solution, cells: [...puzzle], notes: Array.from({ length: 81 }, () => []), mistakes: 0, hints: 0, ms: 0, done: false }; };
const okGame = (g: Game | null): g is Game => !!g && Array.isArray(g.cells) && g.cells.length === 81 && Array.isArray(g.notes);

export default function Sudoku() {
  const [level, setLevel] = useStored<Lvl>("pgl.mg.sd.level", "easy");
  const [saved, setSaved] = useStored<Game | null>("pgl.mg.sd.game", null);
  const [best, setBest] = useStored<Partial<Record<Lvl, number>>>("pgl.mg.sd.best", {});
  const [g, setG] = useState<Game>(() => (okGame(saved) ? saved : newGame(level)));
  const [sel, setSel] = useState<number | null>(null);
  const [notes, setNotes] = useState(false);
  const [checkErr, setCheckErr] = useStored("pgl.mg.sd.check", true);
  const [hist, setHist] = useState<Game[]>([]);
  const [duel, setDuel] = useState(false), kept = useRef<Game | null>(null); // the own puzzle waits while a duel is running
  useEffect(() => { if (!kept.current) setSaved(g); }, [g]); // eslint-disable-line react-hooks/exhaustive-deps
  // clock runs while the page is visible and the puzzle is open
  useEffect(() => {
    if (g.done) return;
    const id = window.setInterval(() => { if (!document.hidden) setG((x) => ({ ...x, ms: x.ms + 1000 })); }, 1000);
    return () => window.clearInterval(id);
  }, [g.done]);

  const conflicts = useMemo(() => sdConflicts(g.cells), [g.cells]);
  const count = useMemo(() => { const c = Array(10).fill(0); for (const v of g.cells) c[v]++; return c; }, [g.cells]);
  const selVal = sel !== null ? g.cells[sel] : 0;
  const peers = useMemo(() => new Set(sel !== null ? sdPeers(sel) : []), [sel]);

  const change = (fn: (x: Game) => Game) => { setHist((h) => [...h.slice(-60), g]); setG(fn); };
  const put = (n: number) => {
    if (sel === null || g.done || g.puzzle[sel]) return;
    if (notes && n) { change((x) => { const nt = x.notes.map((a) => [...a]); nt[sel] = nt[sel].includes(n) ? nt[sel].filter((v) => v !== n) : [...nt[sel], n].sort(); return { ...x, notes: nt }; }); sfx("tap"); return; }
    const wrong = n !== 0 && n !== g.solution[sel];
    change((x) => {
      const cells = [...x.cells]; cells[sel] = cells[sel] === n ? 0 : n;
      const nt = x.notes.map((a) => [...a]); nt[sel] = [];
      if (cells[sel]) for (const p of sdPeers(sel)) nt[p] = nt[p].filter((v) => v !== n); // clear that number from notes around
      const done = cells.every((v, i) => v === x.solution[i]);
      return { ...x, cells, notes: nt, mistakes: x.mistakes + (wrong && checkErr && cells[sel] ? 1 : 0), done };
    });
    if (n) sfx(wrong && checkErr ? "wrong" : "place");
  };
  const hint = () => {
    const empty = g.cells.flatMap((v, i) => (v !== g.solution[i] ? [i] : []));
    if (!empty.length || g.done) return;
    const i = sel !== null && g.cells[sel] !== g.solution[sel] && !g.puzzle[sel] ? sel : empty[Math.floor(Math.random() * empty.length)];
    change((x) => { const cells = [...x.cells]; cells[i] = x.solution[i]; const nt = x.notes.map((a) => [...a]); nt[i] = []; return { ...x, cells, notes: nt, hints: x.hints + 1, done: cells.every((v, k) => v === x.solution[k]) }; });
    setSel(i); sfx("right");
  };
  const fresh = (l: Lvl = level) => { setLevel(l); setG(newGame(l)); setHist([]); setSel(null); };
  useEffect(() => { if (g.done && g.hints === 0 && (!best[g.level] || g.ms < best[g.level]!)) setBest({ ...best, [g.level]: g.ms }); }, [g.done]); // eslint-disable-line react-hooks/exhaustive-deps

  // keyboard: digits, arrows, backspace, N for notes
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (/^[1-9]$/.test(e.key)) { put(+e.key); e.preventDefault(); }
      else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") put(0);
      else if (e.key === "n" || e.key === "N") setNotes((v) => !v);
      else if (e.key.startsWith("Arrow")) {
        e.preventDefault(); const s = sel ?? 40;
        const d = e.key === "ArrowUp" ? -9 : e.key === "ArrowDown" ? 9 : e.key === "ArrowLeft" ? -1 : 1;
        setSel((s + d + 81) % 81);
      }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Stufe")} value={g.level} disabled={duel} onChange={(l) => fresh(l)} options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />
        <button type="button" className={`mg-toggle ${checkErr ? "on soft" : ""}`} aria-pressed={checkErr} onClick={() => setCheckErr(!checkErr)}>{t("Fehler zeigen")}</button>
        <Button size="sm" variant="ghost" icon={<RotateCcw size={15} />} disabled={duel} onClick={() => fresh(g.level)}>{t("Neues Rätsel")}</Button>
      </div>
      <div className="mg-side row"><Stat label={t("Zeit")} value={fmt(g.ms)} accent /><Stat label={t("Fehler")} value={g.mistakes} /><Stat label={t("Tipps")} value={g.hints} /><Stat label={t("Bestzeit")} value={best[g.level] ? fmt(best[g.level]!) : "–"} /></div>
      <div className="sd-layout">
        <div className={`sd-board ${g.done ? "done" : ""}`} role="group" aria-label={t("Sudoku")}>
          {g.cells.map((v, i) => {
            const given = !!g.puzzle[i], bad = checkErr && v && v !== g.solution[i] || (!checkErr && conflicts.has(i) && !given);
            const r = Math.floor(i / 9), c = i % 9;
            return (
              <button key={i} type="button" className={`sd-cell ${given ? "given" : ""} ${sel === i ? "sel" : ""} ${peers.has(i) ? "peer" : ""} ${v && v === selVal ? "same" : ""} ${bad ? "bad" : ""} ${c % 3 === 2 && c < 8 ? "br" : ""} ${r % 3 === 2 && r < 8 ? "bb" : ""}`}
                onClick={() => setSel(i)} aria-label={`${t("Zeile")} ${r + 1}, ${t("Spalte")} ${c + 1}: ${v || t("leer")}`}>
                {v ? <span>{v}</span> : g.notes[i].length > 0 && <span className="sd-notes">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <i key={n}>{g.notes[i].includes(n) ? n : ""}</i>)}</span>}
              </button>
            );
          })}
        </div>
        <div className="sd-pad">
          <div className="sd-digits">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <button key={n} type="button" className={count[n] >= 9 ? "full" : ""} onClick={() => put(n)} disabled={g.done}>{n}<small>{9 - count[n] > 0 ? 9 - count[n] : "✓"}</small></button>)}
          </div>
          <div className="sd-tools">
            <button type="button" onClick={() => { const p = hist[hist.length - 1]; if (p) { setG({ ...p, ms: g.ms }); setHist((h) => h.slice(0, -1)); } }} disabled={!hist.length}><Undo2 size={18} /><span>{t("Zurück")}</span></button>
            <button type="button" onClick={() => put(0)}><Eraser size={18} /><span>{t("Löschen")}</span></button>
            <button type="button" className={notes ? "on" : ""} aria-pressed={notes} onClick={() => setNotes(!notes)}><PencilLine size={18} /><span>{t("Notizen")}</span></button>
            <button type="button" onClick={hint} disabled={g.done || duel}><Lightbulb size={18} /><span>{t("Tipp")}</span></button>
          </div>
        </div>
      </div>
      <ScoreDuel game="sudoku" path="/sudoku" score={Math.round(g.ms / 1000)} over={!!g.done} lower rule={t("Alle bekommen dasselbe Rätsel – wer es zuerst löst, gewinnt.")} cfg={level}
        onStart={(x, c) => { kept.current ??= g; setLevel(c as Lvl); setG(newGame(c as Lvl, x)); setHist([]); setSel(null); }} onActive={(on) => { setDuel(on); if (on || !kept.current) return; const k = kept.current; kept.current = null; if (!k.done) { setG(k); setLevel(k.level); setHist([]); } }} />
      {g.done && <Result kind="win" title={t("Gelöst in {t}!").replace("{t}", fmt(g.ms))} text={g.hints ? t("Mit Tipps zählt es nicht als Bestzeit.") : best[g.level] === g.ms ? t("Neue Bestzeit!") : undefined}
        action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => fresh(g.level)}>{t("Neues Rätsel")}</Button>} />}
      <p className="tiny muted center">{t("Feld antippen, dann Zahl wählen. Tastatur: Ziffern, Pfeiltasten, Entf, N für Notizen. Das Spiel wird gemerkt.")}</p>
    </div>
  );
}
