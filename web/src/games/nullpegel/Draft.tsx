// Choosing the map before a Premier match: both teams see the same board; here only what is shown.
import { useEffect, useState } from "react";
import { chooser, drawnMap, turn } from "./sim/draft";
import type { Draft } from "./sim/draft";
import { RANKED } from "./sim/map";
import type { MapId } from "./sim/map";
import type { Side } from "./sim/game";
import { MAP_LIST, MapPlan } from "./ui";
import type { Lang } from "./ui";

export interface DraftUi { d: Draft; /** own team, -1 = only watching */ mine: number; /** seconds left */ left: number; onMap: (m: MapId) => void; onSide: (s: Side) => void; onBack: () => void; people?: [string[], string[]] }
export function DraftView({ L, d, mine, left, onMap, onSide, onBack, people }: DraftUi & { L: Lang }) {
  const t = turn(d), my = t >= 0 && t === mine, drawn = drawnMap(d), name = (m: MapId) => MAP_LIST.find((x) => x.v === m)!.name;
  // the lot runs over the four chosen maps before it stays on one
  const [spin, setSpin] = useState(-1), full = d.picks.length === 4;
  useEffect(() => { if (!full) return; let k = 0, id = 0; const go = () => { k++; if (k > 13) { setSpin(-2); return; } setSpin(k % 4); id = window.setTimeout(go, 60 + k * 14); }; go(); return () => window.clearTimeout(id); }, [full]);
  const shown = full && spin === -2, team = (q: number) => q === mine ? L("Dein Team", "Your team") : L("Gegner", "Opponents"), again = d.picks.length === 1 || d.picks.length === 2;
  const head = !full ? my ? again ? L(`Wählt zwei Karten · ${3 - d.picks.length} noch`, `Pick two maps · ${3 - d.picks.length} to go`) : L("Wähle eine Karte", "Pick a map") : L("Die Gegner wählen", "The opponents are picking") : !shown ? L("Das Los entscheidet", "The lot decides") : d.side === null ? my ? L("Wähle eure Seite", "Choose your side") : L("Die Gegner wählen die Seite", "The opponents choose the side") : L("Es geht los", "Here we go");
  return (
    <div className="np-screen"><div className="np-panel np-setup np-draft">
      <header><div><div className="np-kicker">Premier</div><h2 aria-live="polite">{head}</h2></div>{t >= 0 && (!full || shown) && <span className={`np-chip ${my ? "gold" : ""}`}>{left} s</span>}</header>
      <ol className="np-order">{[0, 1, 2, 3].map((i) => { const p = d.picks[i], q = i === 0 || i === 3 ? d.lead : 1 - d.lead; return <li key={i} className={`${q === mine ? "mine" : "foe"} ${i === d.picks.length ? "now" : ""} ${full && spin === i ? "spin" : ""} ${shown && d.drawn === i ? "hit" : ""}`}><small>{team(q)}</small><b>{p ? name(p.map) : "–"}</b></li>; })}</ol>
      {people && <p className="np-muted">{L("Dein Team", "Your team")}: {people[mine === 1 ? 1 : 0].join(", ") || "Bots"} · {L("Gegner", "Opponents")}: {people[mine === 1 ? 0 : 1].join(", ") || "Bots"}</p>}
      {!shown ? <div className="np-maps">{RANKED.map((m) => { const i = d.picks.findIndex((p) => p.map === m), x = MAP_LIST.find((q) => q.v === m)!; return <button key={m} disabled={!my || full || i >= 0} className={i >= 0 ? (d.picks[i].team === mine ? "on" : "foe") : ""} onClick={() => onMap(m)}><MapPlan id={m} /><span><b>{x.name}</b><small>{i >= 0 ? team(d.picks[i].team) : L(x.de, x.en)}</small></span></button>; })}</div>
        : <div className="np-drawn"><MapPlan id={drawn!} /><div><b>{name(drawn!)}</b><p>{chooser(d) === mine ? L("Die Karte kommt von den Gegnern, dafür wählt ihr die Seite.", "The map was picked by the opponents, so you choose the side.") : L("Die Karte kommt von euch, dafür wählen die Gegner die Seite.", "The map was picked by you, so the opponents choose the side.")}</p>
          {d.side === null && my && <div className="np-seg"><button onClick={() => onSide(0)}>Deichwacht<small>{L("zuerst verteidigen", "defend first")}</small></button><button onClick={() => onSide(1)}>Brandung<small>{L("zuerst angreifen", "attack first")}</small></button></div>}
          {d.side !== null && <p><strong>{(chooser(d) === mine ? d.side : 1 - d.side) === 0 ? L("Ihr verteidigt zuerst (Deichwacht).", "You defend first (Dyke Watch).") : L("Ihr greift zuerst an (Brandung).", "You attack first (Breakers).")}</strong></p>}</div></div>}
      <footer><button className="np-btn ghost" data-back onClick={onBack}>{L("Abbrechen", "Cancel")}</button></footer>
    </div></div>
  );
}
