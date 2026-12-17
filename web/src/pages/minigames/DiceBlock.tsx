// Würfelblock (3.84): five dice, up to three rolls per turn, thirteen boxes on the score sheet. Alone on best score,
// against the computer, with 2–4 players on one device or online.
import { useEffect, useRef, useState } from "react";
import { Bot, Dices, Globe2, Lock, RotateCcw, User, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { WB_CATS, wbAi, wbBonus, wbHold, wbNew, wbPick, wbRoll, wbScore, wbTotal, wbUpper, wbValid, type Wb } from "../../lib/minigames4";
import type { Lvl } from "../../lib/minigames2";
import { useRoom } from "../../lib/play-online";
import { buzz, OnlinePanel, Result, Seg, Stat, useStored } from "./shared";
import { sfx } from "./fx";

type Opp = "solo" | "cpu" | "local" | "online";
type Msg = { a: "state"; s: Wb };
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

function Die({ v, held, rolling, onClick, disabled, label }: { v: number; held: boolean; rolling: boolean; onClick: () => void; disabled: boolean; label: string }) {
  return (
    <button type="button" className={`wb-die ${held ? "held" : ""} ${rolling && !held ? "rolling" : ""}`} onClick={onClick} disabled={disabled} aria-pressed={held} aria-label={label}>
      <span className="wb-face">{Array.from({ length: 9 }, (_, k) => <i key={k} className={PIPS[v]?.includes(k) ? "on" : ""} />)}</span>
      {held && <Lock className="wb-lock" size={14} />}
    </button>
  );
}

export default function DiceBlock() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.wb.opp", "cpu");
  const [level, setLevel] = useStored<Lvl>("pgl.mg.wb.level", "normal");
  const [count, setCount] = useStored<string>("pgl.mg.wb.count", "2");
  const [best, setBest] = useStored<number>("pgl.mg.wb.best", 0);
  const players = opp === "solo" ? 1 : opp === "local" ? Number(count) : 2;
  const [s, setS] = useState<Wb>(() => wbNew(players));
  const [anim, setAnim] = useState<number[] | null>(null);
  const cur = useRef(s); cur.current = s;
  const step = useRef<"" | "hold">("");
  const lastRolls = useRef(0);

  // every new roll (mine, the computer's or the online partner's) shakes the free dice for a moment
  useEffect(() => {
    if (s.rolls > lastRolls.current) {
      sfx("drop"); buzz(12);
      let k = 0;
      const id = window.setInterval(() => { k++; setAnim(s.dice.map(() => 1 + Math.floor(Math.random() * 6))); if (k >= 6) { window.clearInterval(id); setAnim(null); } }, 60);
      lastRolls.current = s.rolls;
      return () => { window.clearInterval(id); setAnim(null); };
    }
    lastRolls.current = s.rolls;
  }, [s.rolls, s.turn]); // eslint-disable-line react-hooks/exhaustive-deps

  const commit = (n: Wb) => { cur.current = n; setS(n); };
  const { room, join, leave, send } = useRoom<Msg>("wuerfelblock", (d) => { if (d?.a === "state" && wbValid(d.s) && d.s.players === 2) commit(d.s); }, (_p, seat) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = opp === "online" && room.status === "open";
  const me: number | null = opp === "online" ? (room.seat === 0 ? 0 : room.seat === 1 ? 1 : null) : opp === "cpu" ? 0 : null;
  const myTurn = !s.over && (opp === "solo" || opp === "local" || (s.turn === me && (opp === "cpu" || (online && room.peers.length >= 2))));
  const share = (n: Wb) => { commit(n); if (online) send({ a: "state", s: n }); };

  const roll = () => { if (!myTurn || s.rolls >= 3) return; share(wbRoll(s)); };
  const hold = (i: number) => { if (!myTurn) return; sfx("tap"); share(wbHold(s, i)); };
  const pickCat = (k: number) => {
    if (!myTurn || s.rolls === 0 || s.sheets[s.turn][k] !== null) return;
    const sc = wbScore(s.dice, k); sfx(sc ? (k === 11 ? "win" : "right") : "miss"); buzz(sc ? 15 : 40);
    share(wbPick(s, k));
  };
  const restart = (o = opp, c = count) => { const n = wbNew(o === "solo" ? 1 : o === "local" ? Number(c) : 2); lastRolls.current = 0; step.current = ""; share(n); };
  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); restart(o); };

  useEffect(() => {
    if (opp !== "cpu" || s.turn !== 1 || s.over) return;
    const id = window.setTimeout(() => {
      const x = cur.current;
      if (x.rolls === 0 || step.current === "hold") { step.current = ""; commit(wbRoll(x)); return; }
      const d = wbAi(x, level);
      if ("cat" in d) { sfx(wbScore(x.dice, d.cat) ? "right" : "miss"); commit(wbPick(x, d.cat)); }
      else { step.current = "hold"; commit({ ...x, held: d.hold }); }
    }, s.rolls === 0 ? 650 : 900);
    return () => window.clearTimeout(id);
  }, [s, opp, level]); // eslint-disable-line react-hooks/exhaustive-deps

  const totals = s.sheets.map(wbTotal);
  useEffect(() => { if (s.over && opp === "solo" && totals[0] > best) setBest(totals[0]); }, [s.over]); // eslint-disable-line react-hooks/exhaustive-deps
  const names = opp === "solo" ? [t("Du")] : opp === "cpu" ? [t("Du"), t("Computer")]
    : opp === "online" ? [room.peers.find((p) => p.seat === 0)?.name ?? t("Spieler 1"), room.peers.find((p) => p.seat === 1)?.name ?? t("Spieler 2")]
    : Array.from({ length: players }, (_, k) => t("Spieler {n}").replace("{n}", String(k + 1)));
  const top = Math.max(...totals), winners = totals.flatMap((v, k) => (v === top ? [k] : []));
  const kind = opp === "solo" ? "win" : winners.length > 1 ? "draw" : me === null ? "win" : winners[0] === me ? "win" : "lose";
  const title = opp === "solo" ? (totals[0] >= best && totals[0] > 0 ? t("Neue Bestleistung!") : t("Fertig!")) : winners.length > 1 ? t("Unentschieden!")
    : opp === "cpu" ? (winners[0] === 0 ? t("Gewonnen!") : t("Der Computer gewinnt")) : opp === "online" && me !== null ? (winners[0] === me ? t("Gewonnen!") : t("Verloren")) : t("{m} gewinnt!").replace("{m}", names[winners[0]]);
  const status = opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : opp === "online" && room.peers.length < 2 ? t("Warte auf Mitspieler …")
    : opp === "cpu" && s.turn === 1 ? t("Der Computer würfelt …") : opp === "online" && s.turn !== me ? (me === null ? t("Du schaust zu") : t("Gegner ist dran"))
    : s.rolls === 0 ? (players > 1 && opp !== "cpu" ? t("{m}: würfeln!").replace("{m}", names[s.turn]) : t("Würfeln!"))
    : s.rolls < 3 ? t("Tippe Würfel an, die du behalten willst, und würfle nochmal – oder trage ein Feld ein.") : t("Trage jetzt ein Feld ein.");
  const canPick = myTurn && s.rolls > 0;
  const shown = anim ? s.dice.map((v, i) => (s.held[i] ? v : anim[i])) : s.dice;

  const row = (k: number) => (
    <tr key={k}>
      <th scope="row">{t(WB_CATS[k])}</th>
      {s.sheets.map((sh, p) => {
        const v = sh[k], live = p === s.turn && canPick && v === null, pot = live ? wbScore(s.dice, k) : 0;
        return <td key={p} className={p === s.turn && !s.over ? "cur" : ""}>
          {live ? <button type="button" className={`wb-cell ${pot ? "good" : "zero"}`} onClick={() => pickCat(k)} aria-label={`${t(WB_CATS[k])}: ${pot}`}>{pot}</button> : v ?? ""}
        </td>;
      })}
    </tr>
  );
  const sumRow = (label: string, f: (sh: (number | null)[]) => number | string, cls = "") => (
    <tr className={`wb-sum ${cls}`}><th scope="row">{label}</th>{s.sheets.map((sh, p) => <td key={p} className={p === s.turn && !s.over ? "cur" : ""}>{f(sh)}</td>)}</tr>
  );

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Spielart")} value={opp} onChange={pickOpp} options={[{ id: "solo", label: t("Allein"), icon: <User size={16} /> }, { id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
        {opp === "local" && <Seg label={t("Spieler")} value={count} onChange={(c) => { setCount(c); restart("local", c); }} small options={[{ id: "2", label: "2" }, { id: "3", label: "3" }, { id: "4", label: "4" }]} />}
      </div>
      <p className="mg-rule">{t("Pro Runde bis zu dreimal würfeln – Würfel antippen, um sie zu behalten. Dann ein Feld eintragen; jedes Feld gibt es nur einmal. Ab 63 Punkten oben gibt es 35 Bonus. Full House 25, kleine Straße 30, große Straße 40, fünf gleiche 50.")}</p>
      {opp === "online" && <OnlinePanel path="/wuerfelblock" room={room} join={join} leave={leave} />}
      <div className="wb-layout">
        <div className="wb-table">
          <div className="wb-dice">
            {shown.map((v, i) => <Die key={i} v={s.rolls === 0 && !anim ? i + 1 : v} held={s.held[i]} rolling={!!anim} disabled={!myTurn || s.rolls === 0 || s.rolls >= 3} onClick={() => hold(i)}
              label={`${t("Würfel")} ${i + 1}: ${v}${s.held[i] ? ` (${t("behalten")})` : ""}`} />)}
          </div>
          <div className="wb-rolls">
            <Button variant="primary" size="lg" icon={<Dices size={20} />} disabled={!myTurn || s.rolls >= 3 || !!anim} onClick={roll}>{t("Würfeln")}</Button>
            <span className="wb-pips" role="img" aria-label={t("Wurf {n} von 3").replace("{n}", String(s.rolls))}>{[1, 2, 3].map((k) => <i key={k} className={k <= s.rolls ? "on" : ""} />)}</span>
          </div>
          {s.over ? (
            <Result kind={kind} title={title} text={opp === "solo" ? `${totals[0]} ${t("Punkte")}` : totals.map((v, k) => `${names[k]} ${v}`).join(" · ")}
              action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => restart()}>{t("Neues Spiel")}</Button>} />
          ) : <div className="mg-status">{status}</div>}
          {opp === "solo" && <div className="mg-side row"><Stat label={t("Punkte")} value={totals[0]} accent /><Stat label={t("Bestwert")} value={best || "–"} /></div>}
        </div>
        <div className="wb-sheet-wrap">
          <table className="wb-sheet">
            <thead><tr><th />{names.map((nm, p) => <th key={p} scope="col" className={p === s.turn && !s.over ? "cur" : ""}>{nm}</th>)}</tr></thead>
            <tbody>
              {[0, 1, 2, 3, 4, 5].map(row)}
              {sumRow(t("Summe oben"), (sh) => `${wbUpper(sh)} / 63`)}
              {sumRow(t("Bonus"), (sh) => (wbBonus(sh) ? "+35" : "–"))}
              {[6, 7, 8, 9, 10, 11, 12].map(row)}
              {sumRow(t("Gesamt"), wbTotal, "total")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
