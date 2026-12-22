// Blackjack (3.85) with play money: 6 decks, the dealer stands on soft 17, blackjack pays 3:2, doubling, splitting
// (up to 4 hands) and insurance. "Tipp" shows the basic strategy move for the current hand.
import { useEffect, useRef, useState } from "react";
import { Coins, Hand, Lightbulb, Plus, RotateCcw, Split, Trash2 } from "lucide-react";
import { t } from "../../lib/i18n";
import { ScoreDuel } from "./ScoreDuel";
import { Button } from "../../components/ui";
import { bjDeal, bjDouble, bjHint, bjHit, bjInsure, bjNew, bjOptions, bjSplit, bjStand, bjValue, type Bj, type BCard } from "../../lib/minigames5";
import { buzz, Stat, useStored } from "./shared";
import { sfx } from "./fx";
import { Chip, Chips, PlayingCard } from "./cards";

const START = 1000;
const RESULT: Record<string, string> = { bj: "Blackjack!", win: "Gewonnen", push: "Unentschieden", lose: "Verloren" };
const HINT: Record<string, string> = { hit: "Karte", stand: "Halten", double: "Verdoppeln", split: "Teilen" };

function total(cards: BCard[]) {
  const v = bjValue(cards);
  return v.soft && v.total < 21 ? `${v.total - 10}/${v.total}` : String(v.total);
}

export default function Blackjack() {
  const [bank, setBank] = useStored<number>("pgl.mg.bj.chips", START);
  const [best, setBest] = useStored<number>("pgl.mg.bj.best", START);
  const [stats, setStats] = useStored<{ hands: number; won: number }>("pgl.mg.bj.stats", { hands: 0, won: 0 });
  const [hints, setHints] = useStored<boolean>("pgl.mg.bj.hints", false);
  const [s, setS] = useState<Bj>(() => bjNew(bank));
  const [bet, setBet] = useState(0);
  const [lastBet, setLastBet] = useState(25);
  const betting = s.phase === "bet" || s.phase === "done";
  const o = bjOptions(s);
  const hint = hints ? bjHint(s) : null;
  // the dealer's second card stays face down until the player is done
  const hole = s.phase === "play" || s.phase === "insurance";

  // in a duel everybody plays with new chips; the own bank comes back afterwards
  const [duel, setDuel] = useState(false), kept = useRef<Bj | null>(null);
  useEffect(() => { if (duel || kept.current) return; setBank(s.chips); if (s.chips > best) setBest(s.chips); }, [s.chips]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (n: Bj) => {
    setS(n);
    if (n.phase === "done" && s.phase !== "done") {
      const won = n.hands.reduce((a, h) => a + (h.payout ?? 0) - h.bet, 0);
      const any = n.hands.some((h) => h.result === "win" || h.result === "bj");
      setStats((x) => ({ hands: x.hands + n.hands.length, won: x.won + n.hands.filter((h) => h.result === "win" || h.result === "bj").length }));
      window.setTimeout(() => { sfx(any ? "win" : won === 0 ? "draw" : "lose"); if (any) buzz(25); }, 450);
    } else sfx("flip");
  };
  const deal = (amount = bet) => {
    if (amount <= 0 || amount > s.chips) return;
    setLastBet(amount); setBet(0); apply(bjDeal(s, amount));
  };
  const add = (v: number) => { if (bet + v <= s.chips) { setBet(bet + v); sfx("tap"); } };
  const refill = () => { setS({ ...bjNew(START), shoe: s.shoe }); setBet(0); sfx("place"); };

  return (
    <div className="stack">
      <ScoreDuel game="blackjack" path="/blackjack" score={s.chips + (s.phase === "done" ? 0 : s.hands.reduce((a, h) => a + h.bet, 0))} over={betting && s.chips <= 0} limit={180} rule={t("Alle beginnen mit 1000 Chips. Wer am Ende die meisten hat, gewinnt – dein eigenes Guthaben bleibt unberührt.")}
        onStart={() => { kept.current ??= s; setDuel(true); setS(bjNew(START)); setBet(0); }} onActive={(on) => { if (on || !kept.current) return; const k = kept.current; kept.current = null; setDuel(false); setS(k.phase === "bet" || k.phase === "done" ? k : bjNew(bank)); setBet(0); }} />
      <div className="mg-side row">
        <Stat label={t("Chips")} value={s.chips.toLocaleString()} accent />
        <Stat label={t("Höchster Stand")} value={best.toLocaleString()} />
        <Stat label={t("Gewonnene Hände")} value={`${stats.won} / ${stats.hands}`} />
        <Button size="sm" variant={hints ? "primary" : "ghost"} icon={<Lightbulb size={15} />} onClick={() => setHints(!hints)}>{t("Tipp")}</Button>
      </div>
      <p className="mg-rule">{t("Komm näher an 21 als der Geber, ohne drüber zu gehen. Bildkarten zählen 10, das Ass 1 oder 11. Blackjack zahlt 3:2, der Geber bleibt ab 17 stehen.")}</p>

      <div className="bj-table">
        <div className="bj-row dealer">
          <div className="bj-hand">
            {s.dealer.map((c, k) => <PlayingCard key={`${s.shoe.length}-d${k}`} r={c.r} s={c.s} down={hole && k === 1} delay={k * 140} />)}
            {!s.dealer.length && <span className="pc-slot" />}
          </div>
          {s.dealer.length > 0 && <span className="bj-total">{t("Geber")} · {hole ? total([s.dealer[0]]) : total(s.dealer)}</span>}
        </div>
        <div className="bj-rules">{t("Blackjack zahlt 3 : 2 · Versicherung zahlt 2 : 1")}</div>
        <div className="bj-row player">
          {s.hands.length ? s.hands.map((h, k) => (
            <div key={k} className={`bj-spot ${s.phase === "play" && k === s.active ? "active" : ""} ${h.result ?? ""}`}>
              <div className="bj-hand">{h.cards.map((c, j) => <PlayingCard key={j} r={c.r} s={c.s} delay={j < 2 && !h.fromSplit ? j * 280 + 70 : 0} />)}</div>
              <span className="bj-total">{total(h.cards)}{h.doubled ? ` · ${t("verdoppelt")}` : ""}</span>
              <Chips amount={h.bet} />
              {h.result && <b className="bj-res">{t(RESULT[h.result])}{h.payout ? ` +${h.payout - h.bet > 0 ? h.payout - h.bet : 0}` : ""}</b>}
            </div>
          )) : <div className="bj-spot"><div className="bj-hand"><span className="pc-slot" /><span className="pc-slot" /></div></div>}
        </div>
      </div>

      {s.phase === "insurance" && (
        <div className="bj-actions">
          <span>{t("Der Geber zeigt ein Ass. Versicherung für {n}?").replace("{n}", String(Math.ceil(s.hands[0].bet / 2)))}</span>
          <Button onClick={() => apply(bjInsure(s, true))}>{t("Ja, versichern")}</Button>
          <Button variant="primary" onClick={() => apply(bjInsure(s, false))}>{t("Nein")}</Button>
        </div>
      )}
      {s.phase === "play" && (
        <div className="bj-actions">
          <Button variant={hint === "hit" ? "primary" : "ghost"} icon={<Plus size={16} />} disabled={!o.hit} onClick={() => apply(bjHit(s))}>{t("Karte")}</Button>
          <Button variant={hint === "stand" ? "primary" : "ghost"} icon={<Hand size={16} />} onClick={() => apply(bjStand(s))}>{t("Halten")}</Button>
          <Button variant={hint === "double" ? "primary" : "ghost"} icon={<Coins size={16} />} disabled={!o.double} onClick={() => apply(bjDouble(s))}>{t("Verdoppeln")}</Button>
          <Button variant={hint === "split" ? "primary" : "ghost"} icon={<Split size={16} />} disabled={!o.split} onClick={() => apply(bjSplit(s))}>{t("Teilen")}</Button>
          {hint && <span className="bj-hint">{t("Tipp")}: {t(HINT[hint])}</span>}
        </div>
      )}
      {betting && (
        s.chips <= 0 ? (
          <div className="bj-actions"><span>{t("Keine Chips mehr.")}</span>{!duel && <Button variant="primary" icon={<RotateCcw size={16} />} onClick={refill}>{t("Neu anfangen mit {n} Chips").replace("{n}", String(START))}</Button>}</div>
        ) : (
          <div className="bj-bet">
            <div className="row">{[5, 10, 25, 100, 500].map((v) => <Chip key={v} value={v} onClick={() => add(v)} disabled={bet + v > s.chips} />)}</div>
            <div className="row">
              <span className="bj-stake">{t("Einsatz")}: <b>{bet}</b></span>
              <Button size="sm" variant="ghost" icon={<Trash2 size={15} />} disabled={!bet} onClick={() => setBet(0)}>{t("Leeren")}</Button>
              <Button variant="primary" disabled={!bet} onClick={() => deal()}>{t("Austeilen")}</Button>
              {!bet && lastBet <= s.chips && <Button onClick={() => deal(lastBet)}>{t("Wieder {n}").replace("{n}", String(lastBet))}</Button>}
            </div>
          </div>
        )
      )}
      <p className="tiny muted center">{t("Nur Spielgeld – kein echtes Geld, keine Einsätze, keine Käufe.")}</p>
    </div>
  );
}
