// Solitär (3.84, Klondike): tap a card and it goes where it fits (foundation first), or drag it with mouse, finger or
// pen. Draw one or three, undo, automatic finish once every card is open.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { Layers, RotateCcw, Sparkles, Undo2 } from "lucide-react";
import { t } from "../../lib/i18n";
import { ScoreDuel } from "./ScoreDuel";
import { seeded } from "../../lib/minigames";
import { Button } from "../../components/ui";
import { solAuto, solCanFinish, solDraw, solFinishStep, solHasMove, solMove, solNew, solPick, solWon, type Card, type Sol, type SolFrom, type SolTo } from "../../lib/minigames4";
import { buzz, Result, Seg, Stat, useStored } from "./shared";
import { sfx } from "./fx";

const SUIT = ["♠", "♥", "♦", "♣"];
const RANK = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "B", "D", "K"];
const SUIT_NAME = ["Pik", "Herz", "Karo", "Kreuz"];
const RANK_NAME = ["", "Ass", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Bube", "Dame (Karte)", "König"];
type Drag = { from: SolFrom; cards: Card[]; x: number; y: number; dx: number; dy: number; moved: boolean; sx: number; sy: number };
const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

function Face({ c }: { c: Card }) {
  const red = c.s === 1 || c.s === 2;
  return (
    <span className={`sol-face ${red ? "red" : ""} ${c.r > 10 ? "court" : ""}`}>
      <i className="tl">{RANK[c.r]}<em>{SUIT[c.s]}</em></i>
      <b>{c.r > 10 ? RANK[c.r] : SUIT[c.s]}</b>
      {c.r > 10 && <em className="court-suit">{SUIT[c.s]}</em>}
      <i className="br">{RANK[c.r]}<em>{SUIT[c.s]}</em></i>
    </span>
  );
}

export default function Solitaire() {
  const [duel, setDuel] = useState(false);
  const [draw, setDraw] = useStored<"1" | "3">("pgl.mg.sol.draw", "1");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.sol.best", {});
  const [s, setS] = useState<Sol>(() => solNew(Number(draw) as 1 | 3));
  const [hist, setHist] = useState<Sol[]>([]);
  const [start, setStart] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [drag, setDrag] = useState<Drag | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);
  const cur = useRef(s); cur.current = s;
  const dragRef = useRef<Drag | null>(null);
  const won = solWon(s);
  const secs = start ? Math.max(0, Math.floor(((won ? now : Date.now()) - start) / 1000)) : 0;

  useEffect(() => { if (!start || won) return; const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id); }, [start, won]);
  useEffect(() => {
    if (!won || !start) return;
    const t0 = Math.floor((Date.now() - start) / 1000); setNow(Date.now());
    if (!best[draw] || t0 < best[draw]) setBest({ ...best, [draw]: t0 });
  }, [won]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (n: Sol | null, sound: "place" | "flip" = "place") => {
    if (!n) return false;
    const prev = cur.current, toFound = n.found.reduce((a, p) => a + p.length, 0) > prev.found.reduce((a, p) => a + p.length, 0);
    setHist((h) => [...h.slice(-199), prev]); cur.current = n; setS(n);
    if (!start) setStart(Date.now());
    sfx(toFound ? "right" : sound); buzz(8);
    return true;
  };
  const newGame = (d = draw, seed?: number) => { const n = seed === undefined ? solNew(Number(d) as 1 | 3) : solNew(Number(d) as 1 | 3, seeded(seed)); cur.current = n; setS(n); setHist([]); setStart(null); setFinishing(false); };
  const undo = () => { if (!hist.length || finishing) return; const p = hist[hist.length - 1]; setHist(hist.slice(0, -1)); cur.current = p; setS(p); sfx("tap"); };
  const tapStock = () => { if (finishing) return; apply(solDraw(s), "flip"); };
  const fail = (id: string) => { setShake(id); sfx("wrong"); window.setTimeout(() => setShake(null), 380); };

  useEffect(() => {
    if (!finishing) return;
    const id = window.setInterval(() => {
      const n = solFinishStep(cur.current);
      if (!n) { setFinishing(false); return; }
      cur.current = n; setS(n); sfx("tick");
    }, 110);
    return () => window.clearInterval(id);
  }, [finishing]);

  // ---- dragging (window listeners, so the finger can leave the card)
  const down = (e: RPointerEvent, from: SolFrom, id: string) => {
    if (finishing || e.button > 0) return;
    const cards = solPick(s, from); if (!cards) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const d: Drag = { from, cards, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false, sx: e.clientX, sy: e.clientY };
    dragRef.current = d;
    const move = (ev: PointerEvent) => {
      const c = dragRef.current; if (!c) return;
      const moved = c.moved || Math.hypot(ev.clientX - c.sx, ev.clientY - c.sy) > 7;
      const nd = { ...c, x: ev.clientX, y: ev.clientY, moved }; dragRef.current = nd; if (moved) { ev.preventDefault(); setDrag(nd); }
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      const c = dragRef.current; dragRef.current = null; setDrag(null);
      if (!c || ev.type === "pointercancel") return;
      if (!c.moved) { if (!apply(solAuto(cur.current, c.from))) fail(id); return; }
      const hit = document.elementsFromPoint(ev.clientX, ev.clientY).map((el) => (el as HTMLElement).closest?.("[data-pile]") as HTMLElement | null).find(Boolean);
      const key = hit?.dataset.pile; if (!key) return;
      const [k, i] = key.split("-"); const to: SolTo = { k: k as "tab" | "found", i: Number(i) };
      if (!apply(solMove(cur.current, c.from, to))) sfx("wrong");
    };
    window.addEventListener("pointermove", move, { passive: false }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  };
  const lifted = (f: SolFrom, k: number) => !!drag && drag.from.k === f.k && (f.k !== "tab" || (drag.from.k === "tab" && drag.from.i === f.i && k >= drag.from.at)) && (f.k !== "found" || (drag.from.k === "found" && drag.from.i === f.i));
  const label = (c: Card) => (c.up ? `${t(SUIT_NAME[c.s])} ${t(RANK_NAME[c.r])}` : t("verdeckte Karte"));

  const stuck = !won && !solHasMove(s);
  const wasteShow = s.waste.slice(-(s.draw === 3 ? 3 : 1));
  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Ziehen")} value={draw} disabled={duel} onChange={(d) => { setDraw(d); newGame(d); }} options={[{ id: "1", label: t("1 Karte") }, { id: "3", label: t("3 Karten") }]} />
        <div className="mg-side row sol-stats">
          <Stat label={t("Zeit")} value={fmt(secs)} />
          <Stat label={t("Züge")} value={s.moves} />
          <Stat label={t("Bestzeit")} value={best[draw] ? fmt(best[draw]) : "–"} accent />
        </div>
      </div>
      <div className="sol-table" style={{ touchAction: drag ? "none" : undefined }}>
        <div className="sol-top">
          <button type="button" className={`sol-slot sol-stock ${s.stock.length ? "" : "empty"}`} onClick={tapStock} aria-label={s.stock.length ? t("Karte ziehen") : t("Stapel neu mischen")}>
            {s.stock.length ? <span className="sol-back"><small>{s.stock.length}</small></span> : <RotateCcw size={22} />}
          </button>
          <div className="sol-slot sol-waste">
            {wasteShow.map((c, k) => {
              const top = k === wasteShow.length - 1, f: SolFrom = { k: "waste" };
              return (
                <button key={`${c.s}-${c.r}`} type="button" className={`sol-card up ${top && lifted(f, 0) ? "lifted" : ""} ${top && shake === "w" ? "shake" : ""}`} style={{ "--fan": k } as CSSProperties}
                  disabled={!top} onPointerDown={top ? (e) => down(e, f, "w") : undefined} aria-label={label(c)}><Face c={c} /></button>
              );
            })}
          </div>
          <span className="sol-gap" />
          {s.found.map((p, i) => {
            const c = p[p.length - 1], f: SolFrom = { k: "found", i };
            return (
              <div key={i} className="sol-slot sol-found" data-pile={`found-${i}`}>
                {p.length > 1 && <span className="sol-card up under"><Face c={p[p.length - 2]} /></span>}
                {c ? <button type="button" className={`sol-card up ${lifted(f, 0) ? "lifted" : ""}`} onPointerDown={(e) => down(e, f, `f${i}`)} aria-label={label(c)}><Face c={c} /></button> : <span className="sol-ph">A</span>}
              </div>
            );
          })}
        </div>
        <div className="sol-tab">
          {s.tab.map((p, i) => {
            let top = 0;
            return (
              <div key={i} className="sol-pile" data-pile={`tab-${i}`} style={{ "--n": p.length } as CSSProperties}>
                {!p.length && <span className="sol-ph">K</span>}
                {p.map((c, k) => {
                  const y = top; top += c.up ? 1 : 0.42;
                  const f: SolFrom = { k: "tab", i, at: k }, id = `t${i}-${k}`;
                  return c.up ? (
                    <button key={`${c.s}-${c.r}`} type="button" className={`sol-card up ${lifted(f, k) ? "lifted" : ""} ${shake === id ? "shake" : ""}`} style={{ "--y": y } as CSSProperties}
                      onPointerDown={(e) => down(e, f, id)} aria-label={label(c)}><Face c={c} /></button>
                  ) : <span key={`${c.s}-${c.r}`} className="sol-card sol-back" role="img" style={{ "--y": y } as CSSProperties} aria-label={label(c)} />;
                })}
                <span className="sol-pile-h" style={{ "--y": top } as CSSProperties} />
              </div>
            );
          })}
        </div>
        {drag?.moved && (
          <div className="sol-drag" style={{ left: drag.x - drag.dx, top: drag.y - drag.dy }} aria-hidden="true">
            {drag.cards.map((c, k) => <span key={k} className="sol-card up" style={{ "--y": k } as CSSProperties}><Face c={c} /></span>)}
          </div>
        )}
      </div>
      <ScoreDuel game="solitaire" path="/solitaer" score={secs} over={won} lower rule={t("Alle bekommen dieselben Karten – wer sie zuerst abräumt, gewinnt.")} cfg={draw} onStart={(x, c) => { setDraw(c as typeof draw); newGame(c as typeof draw, x); setStart(Date.now()); }} onActive={setDuel} />
      {won ? (
        <Result kind="win" title={t("Geschafft!")} text={`${fmt(secs)} · ${s.moves} ${t("Züge")}`} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => newGame()}>{t("Neues Spiel")}</Button>} />
      ) : (
        <div className="mg-actions">
          <Button icon={<Undo2 size={16} />} disabled={!hist.length || finishing} onClick={undo}>{t("Zurück")}</Button>
          {solCanFinish(s) && <Button variant="primary" icon={<Sparkles size={16} />} disabled={finishing} onClick={() => setFinishing(true)}>{t("Automatisch ablegen")}</Button>}
          <Button variant="ghost" icon={<Layers size={16} />} disabled={duel} onClick={() => newGame()}>{t("Neu geben")}</Button>
          {stuck && <span className="mg-note">{t("Keine Züge mehr – „Zurück“ oder neu geben.")}</span>}
        </div>
      )}
      <p className="mg-rule">{t("Lege alle Karten nach Farben von Ass bis König auf die vier Ablagen oben rechts. Unten baust du abwärts in abwechselnden Farben; auf leere Spalten darf nur ein König. Antippen legt eine Karte automatisch passend ab, ziehen geht auch.")}</p>
    </div>
  );
}
