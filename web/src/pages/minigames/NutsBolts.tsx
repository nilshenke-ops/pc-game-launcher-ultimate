// Schrauben-Sortierer (3.134): tap a bolt to lift its top nut, tap another bolt to put it down – only onto the same colour or an empty bolt.
import { useRef, useState } from "react";
import { Lightbulb, Plus, RotateCcw, Undo2 } from "lucide-react";
import { t } from "../../lib/i18n";
import { ScoreDuel } from "./ScoreDuel";
import { seeded } from "../../lib/minigames";
import { Button } from "../../components/ui";
import { NB_CAP, NB_DIFFS, nbBoltDone, nbCanMove, nbDone, nbGenerate, nbHint, nbMove, nbStuck, type NbBolts, type NbDiff } from "../../lib/nutsbolts";
import { DiffIntro } from "./DiffIntro";
import { Imm } from "./Imm";
import { Result, Stat, buzz, useStored } from "./shared";
import { confetti, sfx } from "./fx";

const nutImgs = import.meta.glob("./ninja/nut*.png", { eager: true, import: "default" }) as Record<string, string>;
const NUT = Array.from({ length: 12 }, (_, i) => nutImgs[`./ninja/nut${i}.png`]);
const COLORS = ["#fb923c", "#22c55e", "#f43f5e", "#38bdf8", "#fbbf24", "#a78bfa", "#14b8a6", "#ec4899", "#6366f1", "#94a3b8", "#eab308", "#84cc16"];
type Mood = "idle" | "worry" | "happy" | "oops";
/** The little face on every nut: it blinks, worries when lifted, cheers when its bolt is complete and gets dizzy after a wrong move. */
function Face({ mood, d }: { mood: Mood; d: number }) {
  return (
    <svg className={`nb-face ${mood}`} viewBox="0 0 40 24" aria-hidden style={{ "--d": `${d}s` } as React.CSSProperties}>
      {mood === "happy" ? <><path className="nb-line" d="M9 10 Q12 5 15 10 M25 10 Q28 5 31 10" /><path className="nb-line" d="M13 16 Q20 24 27 16" /></>
        : mood === "oops" ? <><path className="nb-line" d="M9 6 l6 6 M15 6 l-6 6 M25 6 l6 6 M31 6 l-6 6" /><path className="nb-line" d="M14 20 q3 -4 6 0 q3 4 6 0" /></>
        : mood === "worry" ? <><g className="nb-eye"><ellipse cx="12" cy="10" rx="3.6" ry="4.6" fill="#fff" /><circle cx="12.6" cy="11" r="2.1" fill="#111" /><ellipse cx="28" cy="10" rx="3.6" ry="4.6" fill="#fff" /><circle cx="28.6" cy="11" r="2.1" fill="#111" /></g><ellipse cx="20" cy="19" rx="2.6" ry="3" fill="#111" /></>
        : <><g className="nb-eye"><ellipse cx="12" cy="10" rx="2.6" ry="3.6" fill="#111" /><ellipse cx="28" cy="10" rx="2.6" ry="3.6" fill="#111" /><circle cx="11.2" cy="8.8" r="1" fill="#fff" /><circle cx="27.2" cy="8.8" r="1" fill="#fff" /></g><path className="nb-line" d="M15 17 Q20 21 25 17" /></>}
    </svg>
  );
}
const IDX = NB_DIFFS.map((d) => d.id);

export default function NutsBolts() {
  const [diff, setDiff] = useStored<NbDiff>("pgl.mg.nb.diff", "normal");
  const [bestLevel, setBestLevel] = useStored<Record<string, number>>("pgl.mg.nb.best", {});
  const [started, setStarted] = useState(false);
  const [level, setLevel] = useState(1);
  const [bolts, setBolts] = useState<NbBolts>([]);
  const initial = useRef<NbBolts>([]), hist = useRef<NbBolts[]>([]);
  const [anim, setAnim] = useState<{ i: number; kind: "drop" | "done" | "wrong" } | null>(null), [sel, setSel] = useState<number | null>(null), [hint, setHint] = useState<[number, number] | null>(null), [extra, setExtra] = useState(0), [moves, setMoves] = useState(0);

  const play = (i: number, kind: "drop" | "done" | "wrong", ms = 800) => { setAnim({ i, kind }); setTimeout(() => setAnim((a) => (a && a.i === i && a.kind === kind ? null : a)), ms); };
  const [duel, setDuel] = useState(false);
  function load(lv: number, d = diff, seed?: number) { const b = seed === undefined ? nbGenerate(d, lv) : nbGenerate(d, lv, seeded(seed)); initial.current = b; hist.current = []; setBolts(b); setLevel(lv); setSel(null); setHint(null); setExtra(0); setMoves(0); setStarted(true); }
  function restart() { hist.current = []; setBolts(initial.current.map((x) => x.slice())); setSel(null); setHint(null); setExtra(0); setMoves(0); }
  function tapBolt(i: number) {
    if (nbDone(bolts)) return;
    setHint(null);
    if (sel === null) { if (bolts[i].length && !nbBoltDone(bolts[i])) { setSel(i); sfx("tap"); } return; }
    if (sel === i) { setSel(null); return; }
    if (nbCanMove(bolts, sel, i)) {
      hist.current.push(bolts);
      const nb = nbMove(bolts, sel, i); setBolts(nb); setSel(null); setMoves((m) => m + 1);
      if (nbBoltDone(nb[i])) { sfx("merge"); buzz(30); play(i, "done", 1400); } else { sfx("place"); play(i, "drop", 700); }
      if (nbDone(nb)) { sfx("win"); confetti(); setBestLevel((b) => ({ ...b, [diff]: Math.max(b[diff] ?? 0, level) })); }
    } else { sfx("wrong"); play(sel, "wrong", 600); play(i, "wrong", 600); if (bolts[i].length && !nbBoltDone(bolts[i])) setSel(i); else setSel(null); }
  }
  function undo() { const h = hist.current.pop(); if (!h) return; setBolts(h); setSel(null); setHint(null); setMoves((m) => Math.max(0, m - 1)); sfx("tap"); }
  function addBolt() { if (extra >= 2 || nbDone(bolts)) return; hist.current.push(bolts); setBolts([...bolts, []]); setExtra(extra + 1); sfx("drop"); }
  function showHint() { if (duel) return; const h = nbHint(bolts); if (h) { setHint(h); setSel(null); sfx("tap"); setTimeout(() => setHint(null), 2500); } }

  const online = <ScoreDuel key="duel" game="nutsbolts" path="/schrauben" score={moves} over={started && nbDone(bolts)} lower rule={t("Alle bekommen dasselbe Rätsel – die wenigsten Züge gewinnen, bei Gleichstand die kürzere Zeit.")} cfg={{ d: diff, l: started ? level : 1 }}
    onStart={(x, c) => { const o = c as { d: NbDiff; l: number }; setDiff(o.d); load(o.l, o.d, x); }} onActive={setDuel} />;
  if (!started) return (<>{online}
    <DiffIntro title="Schrauben-Sortierer" text="Bewege die Muttern zwischen den Schrauben, bis auf jeder Schraube nur noch Muttern einer Farbe sind. Du darfst eine Mutter nur auf eine Mutter derselben Farbe oder auf eine leere Schraube legen." labels={NB_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={() => load(1)}
      art={<div className="nb-art">{[0, 1, 2].map((k) => <div key={k}>{[0, 1, 2].map((j) => <img key={j} src={NUT[(k * 3 + j * 2) % 12]} alt="" draggable={false} />)}</div>)}</div>} />
  </>);
  const done = nbDone(bolts), stuck = !done && nbStuck(bolts) && extra >= 2;
  const cols = bolts.length > 6 ? 5 : Math.min(bolts.length, 4);
  return (<>{online}
    <Imm onBack={() => setStarted(false)} bg="#261743">
    <div className="stack nb">
      <div className="nb-top">
        <Stat label={t(NB_DIFFS.find((d) => d.id === diff)!.label)} value={t("Level {n}", { n: level })} accent />
        <Stat label={t("Züge")} value={moves} />
        <div className="bp-tools"><Button icon={<RotateCcw size={16} />} onClick={restart} aria-label={t("Neustart")} title={t("Neustart")} /></div>
      </div>
      <div className="nb-field" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {bolts.map((b, i) => (
          <button key={i} type="button" className={`nb-bolt ${sel === i ? "sel" : ""} ${hint && (hint[0] === i || hint[1] === i) ? (hint[0] === i ? "hint-from" : "hint-to") : ""} ${nbBoltDone(b) ? "done" : ""} ${anim?.i === i ? `a-${anim.kind}` : ""}`} onClick={() => tapBolt(i)} aria-label={t("Schraube {n}", { n: i + 1 })}>
            <span className="nb-rod" />
            <span className="nb-stack" style={{ "--cap": NB_CAP } as React.CSSProperties}>
              {b.map((v, k) => {
                const top = k === b.length - 1, mood: Mood = nbBoltDone(b) ? "happy" : anim?.i === i && anim.kind === "wrong" ? "oops" : sel === i && top ? "worry" : "idle";
                return <span key={k} className={`nb-nut ${sel === i && top ? "lift" : ""} ${anim?.i === i && anim.kind === "drop" && top ? "drop" : ""}`} style={{ "--k": k } as React.CSSProperties}><img src={NUT[v % 12]} alt="" draggable={false} /><Face mood={mood} d={(k * 0.7 + i * 0.37) % 3.4} /></span>;
              })}
            </span>
            {nbBoltDone(b) && <span className="nb-stars" aria-hidden>{[0, 1, 2, 3, 4].map((k) => <i key={k} style={{ "--a": `${k * 72}deg`, background: COLORS[b[0] % 12] } as React.CSSProperties} />)}</span>}
          </button>
        ))}
      </div>
      <div className="nb-bar">
        <Button icon={<Undo2 size={16} />} onClick={undo} disabled={!hist.current.length}>{t("Rückgängig")}</Button>
        <Button icon={<Plus size={16} />} onClick={addBolt} disabled={extra >= 2 || done} aria-label={t("Schraube hinzufügen")} title={t("Schraube hinzufügen")}>{2 - extra}</Button>
        <Button icon={<Lightbulb size={16} />} onClick={showHint} disabled={done}>{t("Hinweis")}</Button>
      </div>
      {stuck && <Result kind="lose" title={t("Festgefahren")} text={t("Kein Zug mehr möglich – mach Züge rückgängig oder starte neu.")} silent />}
      {done && <Result kind="win" title={t("Geschafft!")} text={t("Level {n} in {m} Zügen.", { n: level, m: moves })} action={<Button variant="primary" onClick={() => load(level + 1)}>{t("Nächstes Level")}</Button>} />}
      {(bestLevel[diff] ?? 0) > 0 && <p className="tiny muted" style={{ textAlign: "center", margin: 0 }}>{t("Bestes Level: {n}", { n: bestLevel[diff] })}</p>}
    </div>
    </Imm>
  </>);
}
