// Rommé (3.105): 2–6 players with two packs and six jokers – computers, one device or online.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowDownUp, Layers, RotateCcw, Undo2, Upload } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { useRoom } from "../../lib/play-online";
import { analyze, handValue, isJoker, rAdd, rAi, rDiscard, rDraw, rMeld, rNew, rTakeBack, rValid, rankOf, stagedValue, suitOf, type Romme as R } from "../../lib/romme";
import { OnlinePanel, Result, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { BackFan, PassCover, Seats, TableSetup, type Mode } from "./table";

type Msg = { a: "state"; s: R };
const SUIT = ["♠", "♥", "♦", "♣"], SUIT_NAME = ["Pik", "Herz", "Karo", "Kreuz"];
const RANK = (r: number) => (r === 1 ? "A" : r === 11 ? "B" : r === 12 ? "D" : r === 13 ? "K" : String(r));
const RANK_NAME = (r: number) => (r === 1 ? t("Ass") : r === 11 ? t("Bube") : r === 12 ? t("Dame (Karte)") : r === 13 ? t("König") : String(r));
export const rName = (id: number) => (isJoker(id) ? t("Joker") : `${t(SUIT_NAME[suitOf(id)])} ${RANK_NAME(rankOf(id))}`);
// pip positions (x %, y %) for 2–10, like printed cards
const PIPS: Record<number, [number, number][]> = {
  2: [[50, 18], [50, 82]], 3: [[50, 18], [50, 50], [50, 82]], 4: [[30, 18], [70, 18], [30, 82], [70, 82]],
  5: [[30, 18], [70, 18], [50, 50], [30, 82], [70, 82]], 6: [[30, 18], [70, 18], [30, 50], [70, 50], [30, 82], [70, 82]],
  7: [[30, 18], [70, 18], [50, 34], [30, 50], [70, 50], [30, 82], [70, 82]], 8: [[30, 18], [70, 18], [50, 34], [30, 50], [70, 50], [50, 66], [30, 82], [70, 82]],
  9: [[30, 16], [70, 16], [30, 39], [70, 39], [50, 50], [30, 61], [70, 61], [30, 84], [70, 84]],
  10: [[30, 16], [70, 16], [50, 28], [30, 39], [70, 39], [30, 61], [70, 61], [50, 72], [30, 84], [70, 84]],
};

/** A printed-looking playing card: corner indices, pips for 2–10, framed pictures, a colourful joker. */
export function RCard({ id, back, onClick, sel, small, state = "", style }: { id?: number; back?: boolean; onClick?: () => void; sel?: boolean; small?: boolean; state?: string; style?: CSSProperties }) {
  if (back || id === undefined) return <span className={`rc rc-back ${small ? "small" : ""}`} style={style} aria-hidden="true"><i /></span>;
  const Tag = onClick ? "button" : "span";
  if (isJoker(id)) return <Tag type={onClick ? "button" : undefined} className={`rc joker ${sel ? "sel" : ""} ${small ? "small" : ""} ${state}`} style={style} onClick={onClick} aria-label={t("Joker")} aria-pressed={onClick ? sel : undefined}><em className="tl">J<br />★</em><b>🃏</b><span className="rc-jtxt">JOKER</span><em className="br">J<br />★</em></Tag>;
  const s = suitOf(id), r = rankOf(id), red = s === 1 || s === 2, court = r >= 11;
  return (
    <Tag type={onClick ? "button" : undefined} className={`rc ${red ? "red" : ""} ${sel ? "sel" : ""} ${small ? "small" : ""} ${state}`} style={style} onClick={onClick} aria-label={rName(id)} aria-pressed={onClick ? sel : undefined}>
      <em className="tl">{RANK(r)}<br />{SUIT[s]}</em>
      {small ? <b className="rc-one">{SUIT[s]}</b> : court ? <span className="rc-court"><b>{RANK(r)}</b><i>{SUIT[s]}</i></span>
        : r === 1 ? <b className="rc-ace">{SUIT[s]}</b>
        : <span className="rc-pips">{PIPS[r].map(([x, y], k) => <i key={k} style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%,-50%) ${y > 55 ? "rotate(180deg)" : ""}` }}>{SUIT[s]}</i>)}</span>}
      <em className="br">{RANK(r)}<br />{SUIT[s]}</em>
    </Tag>
  );
}

export default function Romme() {
  const [mode, setModeRaw] = useStored<Mode>("pgl.mg.rm.mode", "cpu");
  const [nPick, setNPick] = useStored("pgl.mg.rm.n", 3);
  const [sortBy, setSortBy] = useStored<"suit" | "rank">("pgl.mg.rm.sort", "suit");
  const [score, setScore] = useStored<number[]>("pgl.mg.rm.score", [0, 0, 0, 0, 0, 0]);
  const [s, setS] = useState<R>(() => rNew(nPick));
  const cur = useRef(s); cur.current = s;
  const [sel, setSel] = useState<number[]>([]);
  const [err, setErr] = useState("");
  const [shown, setShown] = useState<number | null>(null);
  const { room, join, leave, send } = useRoom<Msg>("romme", (d) => { if (d?.a === "state" && rValid(d.s)) commit(d.s, false); }, (_p, seat) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = mode === "online" && room.status === "open";
  const commit = (n: R, share = true) => { cur.current = n; setS(n); setErr(""); if (share && online) send({ a: "state", s: n }); };
  const humans = useMemo(() => new Set(room.peers.map((p) => p.seat)), [room.peers]);
  const me = mode === "online" ? (room.seat >= 0 && room.seat < s.n ? room.seat : -1) : mode === "cpu" ? 0 : s.turn;
  const isBot = (p: number) => (mode === "cpu" ? p !== 0 : mode === "online" ? !humans.has(p) : false);
  const names = Array.from({ length: s.n }, (_, p) => mode === "online" ? (room.peers.find((x) => x.seat === p)?.name ?? `${t("Computer")} ${p + 1}`) : mode === "cpu" ? (p === 0 ? t("Du") : `${t("Computer")} ${p}`) : `${t("Spieler")} ${p + 1}`);
  const myTurn = !s.over && s.turn === me && (mode !== "online" || online);
  const covered = mode === "local" && shown !== s.turn && !s.over;
  useEffect(() => setSel([]), [s.turn, s.over]);

  const fresh = (n: number) => { setSel([]); setShown(null); return rNew(n); };
  const restart = () => commit(fresh(mode === "online" ? s.n : nPick));
  const setMode = (m: Mode) => { setModeRaw(m); if (m !== "online") leave(); commit(fresh(nPick), false); };
  const setN = (k: number) => { setNPick(k); commit(fresh(k)); };

  // computers, one step at a time
  useEffect(() => {
    if (s.over || !isBot(s.turn)) return;
    if (mode === "online" && !(online && room.seat === 0)) return;
    const id = window.setTimeout(() => {
      const st = cur.current; if (st !== s) return;
      const m = rAi(st); let n: R;
      if (m.kind === "draw") n = rDraw(st, st.turn, m.from);
      else if (m.kind === "meld") n = rMeld(st, st.turn, m.ids);
      else if (m.kind === "add") n = rAdd(st, st.turn, m.meld, m.ids);
      else n = m.id < 0 ? rTakeBack(st, st.turn) : rDiscard(st, st.turn, m.id);
      if (n === st) n = rDiscard(rTakeBack(st, st.turn), st.turn, st.hands[st.turn][0]);
      commit(n);
    }, s.phase === "draw" ? 900 : 700);
    return () => window.clearTimeout(id);
  }, [s, mode, online, room.peers.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (s.last && !s.over) { sfx(s.last.melded ? "win" : "place"); buzz(6); } }, [s.last]); // eslint-disable-line react-hooks/exhaustive-deps
  const counted = useRef<R | null>(null);
  useEffect(() => { if (s.over && counted.current !== s) { counted.current = s; setScore((sc) => sc.map((x, i) => (i < s.n ? x + handValue(s.hands[i]) : x))); } }, [s]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (id: number) => { if (covered) return; setSel((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id])); };
  const tryDo = (n: R, why: string) => { if (n === s) { setErr(why); sfx("lose"); } else { commit(n); setSel([]); } };
  const draw = (from: "stock" | "discard") => { if (myTurn && s.phase === "draw" && !covered) tryDo(rDraw(s, me, from), ""); };
  const meld = () => tryDo(rMeld(s, me, sel), analyze(sel) ? t("Mindestens eine Karte muss zum Ablegen übrig bleiben.") : t("Das ist keine gültige Kombination: 3–4 gleiche Werte in verschiedenen Farben oder mindestens 3 Karten einer Farbe in Folge."));
  const add = (i: number) => { if (myTurn && s.phase === "play" && sel.length) tryDo(rAdd(s, me, i, sel), !s.opened[me] ? t("Anlegen geht erst nach dem ersten Auslegen (30 Punkte).") : t("Die Karten passen nicht an diese Kombination.")); };
  const discard = () => tryDo(sel.length === 1 ? rDiscard(s, me, sel[0]) : s, s.staged.length ? t("Erst 30 Punkte auslegen oder die Kombinationen zurücknehmen.") : t("Genau eine Karte zum Ablegen auswählen."));

  const hand = me >= 0 ? s.hands[me].slice().sort((a, b) => {
    if (isJoker(a) || isJoker(b)) return (isJoker(a) ? 1 : 0) - (isJoker(b) ? 1 : 0);
    return sortBy === "suit" ? suitOf(a) - suitOf(b) || rankOf(a) - rankOf(b) : rankOf(a) - rankOf(b) || suitOf(a) - suitOf(b);
  }) : [];
  const selInfo = sel.length >= 3 ? analyze(sel) : null;
  const topDiscard = s.discard[s.discard.length - 1];
  const status = mode === "online" && !online ? t("Erst einen Raum erstellen oder beitreten")
    : s.over ? "" : myTurn ? (s.phase === "draw" ? t("Ziehe vom Stapel oder nimm die oberste abgelegte Karte") : t("Auslegen, anlegen – dann eine Karte ablegen")) : t("{n} ist dran").replace("{n}", names[s.turn]);
  const lastText = (() => {
    const l = s.last; if (!l) return t("Ziel: alle Karten in Kombinationen loswerden. Das erste Auslegen braucht 30 Punkte.");
    const who = names[l.p];
    if (l.took) return l.took === "stock" ? t("{n} zieht vom Stapel.").replace("{n}", who) : t("{n} nimmt die abgelegte Karte.").replace("{n}", who);
    if (l.melded) return t("{n} legt {k} Karten aus.").replace("{n}", who).replace("{k}", String(l.melded));
    if (l.discarded !== undefined) return t("{n} legt {c} ab.").replace("{n}", who).replace("{c}", rName(l.discarded));
    return "";
  })();

  return (
    <div className="stack">
      <TableSetup mode={mode} setMode={setMode} n={mode === "online" ? s.n : nPick} setN={setN} disabled={mode === "online" && room.seat > 0} />
      {mode === "online" && <OnlinePanel path="/romme" room={room} join={join} leave={leave} />}
      <div className={`tb-table rm ${s.n > 4 ? "many" : ""}`}>
        <Seats n={s.n} me={Math.max(0, mode === "local" ? s.turn : me)} turn={s.turn} names={names}
          render={(p) => <><BackFan count={s.hands[p].length} back={<RCard back small />} />{s.opened[p] && <span className="tb-call ok">{t("ausgelegt")}</span>}</>} />
        <div className="tb-center rm">
          <div className="tb-piles">
            <button type="button" className="tb-pile" onClick={() => draw("stock")} disabled={!myTurn || s.phase !== "draw" || covered} aria-label={t("Vom Stapel ziehen")}>
              <RCard back style={{ transform: "translate(4px,4px)" }} /><RCard back style={{ transform: "translate(2px,2px)" }} /><RCard back /><small>{s.stock.length}</small>
            </button>
            <button type="button" className="tb-pile open" onClick={() => draw("discard")} disabled={!myTurn || s.phase !== "draw" || topDiscard === undefined || covered} aria-label={t("Abgelegte Karte nehmen")}>
              {topDiscard !== undefined ? <RCard id={topDiscard} /> : <span className="rc rc-empty" />}
            </button>
          </div>
          <div className="rm-melds">
            {s.melds.length === 0 && <p className="muted tiny">{t("Noch nichts ausgelegt")}</p>}
            {s.melds.map((m, i) => (
              <button key={i} type="button" className={`rm-meld ${myTurn && sel.length && s.opened[me] && s.phase === "play" ? "target" : ""} ${s.staged.includes(i) ? "staged" : ""}`} onClick={() => add(i)} style={{ "--sc": ["#f59e0b", "#3b82f6", "#ef4444", "#22c55e", "#a855f7", "#ec4899"][m.owner] } as CSSProperties} aria-label={t("Kombination {n}").replace("{n}", String(i + 1))}>
                {m.cards.map((c) => <RCard key={c} id={c} small />)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mg-status"><span>{status}</span>{myTurn && !s.opened[me] && s.phase === "play" && <span className="tb-need">{t("Ausgelegt: {v} / 30 Punkte").replace("{v}", String(stagedValue(s)))}</span>}</div>
      <p className="tb-log">{lastText}</p>
      {err && <p className="mg-online-err" role="alert">{err}</p>}
      {me >= 0 && (covered ? <PassCover name={names[s.turn]} onReveal={() => setShown(s.turn)} /> : (
        <div className="tb-hand rm" style={{ "--k": hand.length, "--ov": Math.min(0.64, Math.max(0, (hand.length - 5) * 0.058)) } as CSSProperties}>
          {hand.map((id) => <RCard key={id} id={id} sel={sel.includes(id)} onClick={() => toggle(id)} />)}
        </div>
      ))}
      <div className="chx-actions">
        {myTurn && s.phase === "play" && <>
          <Button size="sm" variant="primary" icon={<Layers size={15} />} disabled={sel.length < 3} onClick={meld}>{t("Auslegen")}{selInfo ? ` (${selInfo.value})` : ""}</Button>
          <Button size="sm" icon={<Upload size={15} />} disabled={sel.length !== 1} onClick={discard}>{t("Ablegen")}</Button>
          {s.staged.length > 0 && <Button size="sm" variant="ghost" icon={<Undo2 size={15} />} onClick={() => tryDo(rTakeBack(s, me), "")}>{t("Zurücknehmen")}</Button>}
        </>}
        <Button size="sm" variant="ghost" icon={<ArrowDownUp size={15} />} onClick={() => setSortBy(sortBy === "suit" ? "rank" : "suit")}>{sortBy === "suit" ? t("Nach Wert sortieren") : t("Nach Farbe sortieren")}</Button>
        <Button size="sm" variant="ghost" icon={<RotateCcw size={15} />} onClick={restart} disabled={mode === "online" && room.seat > 0}>{t("Neue Runde")}</Button>
      </div>
      {s.over && s.winner !== null && (
        <Result kind={mode === "local" ? "win" : s.winner === me ? "win" : "lose"} title={s.winner === me && mode !== "local" ? t("Gewonnen!") : t("{n} gewinnt!").replace("{n}", names[s.winner])}
          text={names.map((nm, p) => p === s.winner ? null : `${nm}: ${handValue(s.hands[p])}`).filter(Boolean).join(" · ") + " " + t("Minuspunkte")}
          action={<Button variant="primary" icon={<RotateCcw size={16} />} onClick={restart}>{t("Neue Runde")}</Button>} />
      )}
      <div className="tb-score"><span className="muted">{t("Minuspunkte gesamt")}:</span>{names.map((nm, p) => <span key={p}>{nm}: <b>{score[p] ?? 0}</b></span>)}<button type="button" className="chx-watch-link" onClick={() => setScore([0, 0, 0, 0, 0, 0])}>{t("Zurücksetzen")}</button></div>
      <p className="tiny muted">{t("Regeln: Jeder bekommt 13 Karten. Pro Zug eine Karte ziehen (Stapel oder oberste abgelegte), dann Kombinationen auslegen und am Ende eine Karte ablegen. Kombinationen: 3–4 gleiche Werte in verschiedenen Farben oder mindestens 3 Karten einer Farbe in Folge (Ass vor der 2 oder nach dem König). Joker ersetzen jede Karte. Das erste Auslegen braucht zusammen 30 Punkte (Bilder 10, Ass 11), danach darfst du auch an fremde Kombinationen anlegen – Karten auswählen und die Kombination antippen. Wer die letzte Karte ablegt, gewinnt; die anderen bekommen ihre Restkarten als Minuspunkte.")}</p>
    </div>
  );
}
