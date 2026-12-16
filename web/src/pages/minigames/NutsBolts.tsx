// Schrauben-Sortierer (3.134): tap a bolt to lift its top nut, tap another bolt to put it down – only onto the same colour or an empty bolt.
import { useRef, useState } from "react";
import { Camera, Cloud, Club, Crown, Diamond, Droplet, Heart, Lightbulb, Moon, Music, Plus, RotateCcw, Star, Sun, Undo2, Zap, type LucideIcon } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { NB_CAP, NB_DIFFS, nbBoltDone, nbCanMove, nbDone, nbGenerate, nbHint, nbMove, nbStuck, type NbBolts, type NbDiff } from "../../lib/nutsbolts";
import { DiffIntro } from "./DiffIntro";
import { Imm } from "./Imm";
import { Result, Stat, buzz, useStored } from "./shared";
import { confetti, sfx } from "./fx";

const NUTS: { c: string; Icon: LucideIcon }[] = [
  { c: "#fb923c", Icon: Moon }, { c: "#22c55e", Icon: Club }, { c: "#f43f5e", Icon: Heart }, { c: "#38bdf8", Icon: Droplet }, { c: "#fbbf24", Icon: Sun }, { c: "#a78bfa", Icon: Crown },
  { c: "#14b8a6", Icon: Camera }, { c: "#ec4899", Icon: Star }, { c: "#6366f1", Icon: Diamond }, { c: "#94a3b8", Icon: Cloud }, { c: "#eab308", Icon: Zap }, { c: "#84cc16", Icon: Music },
];
const IDX = NB_DIFFS.map((d) => d.id);

export default function NutsBolts() {
  const [diff, setDiff] = useStored<NbDiff>("pgl.mg.nb.diff", "normal");
  const [bestLevel, setBestLevel] = useStored<Record<string, number>>("pgl.mg.nb.best", {});
  const [started, setStarted] = useState(false);
  const [level, setLevel] = useState(1);
  const [bolts, setBolts] = useState<NbBolts>([]);
  const initial = useRef<NbBolts>([]), hist = useRef<NbBolts[]>([]);
  const [sel, setSel] = useState<number | null>(null), [hint, setHint] = useState<[number, number] | null>(null), [extra, setExtra] = useState(0), [moves, setMoves] = useState(0);

  function load(lv: number) { const b = nbGenerate(diff, lv); initial.current = b; hist.current = []; setBolts(b); setLevel(lv); setSel(null); setHint(null); setExtra(0); setMoves(0); setStarted(true); }
  function restart() { hist.current = []; setBolts(initial.current.map((x) => x.slice())); setSel(null); setHint(null); setExtra(0); setMoves(0); }
  function tapBolt(i: number) {
    if (nbDone(bolts)) return;
    setHint(null);
    if (sel === null) { if (bolts[i].length && !nbBoltDone(bolts[i])) { setSel(i); sfx("tap"); } return; }
    if (sel === i) { setSel(null); return; }
    if (nbCanMove(bolts, sel, i)) {
      hist.current.push(bolts);
      const nb = nbMove(bolts, sel, i); setBolts(nb); setSel(null); setMoves((m) => m + 1);
      if (nbBoltDone(nb[i])) { sfx("merge"); buzz(30); } else sfx("place");
      if (nbDone(nb)) { sfx("win"); confetti(); setBestLevel((b) => ({ ...b, [diff]: Math.max(b[diff] ?? 0, level) })); }
    } else { sfx("wrong"); if (bolts[i].length && !nbBoltDone(bolts[i])) setSel(i); else setSel(null); }
  }
  function undo() { const h = hist.current.pop(); if (!h) return; setBolts(h); setSel(null); setHint(null); setMoves((m) => Math.max(0, m - 1)); sfx("tap"); }
  function addBolt() { if (extra >= 2 || nbDone(bolts)) return; hist.current.push(bolts); setBolts([...bolts, []]); setExtra(extra + 1); sfx("drop"); }
  function showHint() { const h = nbHint(bolts); if (h) { setHint(h); setSel(null); sfx("tap"); setTimeout(() => setHint(null), 2500); } }

  if (!started) return (
    <DiffIntro title="Schrauben-Sortierer" text="Bewege die Muttern zwischen den Schrauben, bis auf jeder Schraube nur noch Muttern einer Farbe sind. Du darfst eine Mutter nur auf eine Mutter derselben Farbe oder auf eine leere Schraube legen." labels={NB_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={() => load(1)}
      art={<div className="nb-art">{[0, 1, 2].map((k) => <div key={k}>{[0, 1, 2].map((j) => <span key={j} style={{ background: NUTS[(k * 3 + j * 2) % 12].c }} />)}</div>)}</div>} />
  );
  const done = nbDone(bolts), stuck = !done && nbStuck(bolts) && extra >= 2;
  const cols = bolts.length > 6 ? 5 : Math.min(bolts.length, 4);
  return (
    <Imm onBack={() => setStarted(false)} bg="#261743">
    <div className="stack nb">
      <div className="nb-top">
        <Stat label={t(NB_DIFFS.find((d) => d.id === diff)!.label)} value={t("Level {n}", { n: level })} accent />
        <Stat label={t("Züge")} value={moves} />
        <div className="bp-tools"><Button icon={<RotateCcw size={16} />} onClick={restart} aria-label={t("Neustart")} title={t("Neustart")} /></div>
      </div>
      <div className="nb-field" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {bolts.map((b, i) => (
          <button key={i} type="button" className={`nb-bolt ${sel === i ? "sel" : ""} ${hint && (hint[0] === i || hint[1] === i) ? (hint[0] === i ? "hint-from" : "hint-to") : ""} ${nbBoltDone(b) ? "done" : ""}`} onClick={() => tapBolt(i)} aria-label={t("Schraube {n}", { n: i + 1 })}>
            <span className="nb-rod" />
            <span className="nb-stack" style={{ "--cap": NB_CAP } as React.CSSProperties}>
              {b.map((v, k) => { const { c, Icon } = NUTS[v % 12]; return <span key={k} className={`nb-nut ${sel === i && k === b.length - 1 ? "lift" : ""}`} style={{ "--nc": c } as React.CSSProperties}><Icon size={20} strokeWidth={2.8} /></span>; })}
            </span>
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
  );
}
