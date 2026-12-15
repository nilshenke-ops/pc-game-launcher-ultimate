// Kartenwirbel (3.105): the shedding card game with four colours, for 2–6 players – computers, one device or online.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowDownToLine, Megaphone, RotateCcw, SkipForward } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { useRoom } from "../../lib/play-online";
import { COLORS, COLOR_NAMES, DECK, DRAW2, REV, SKIP, WILD, WILD4, canPlay, handPoints, top, wAi, wDraw, wNew, wPass, wPlay, wSay, wValid, type Wirbel as W } from "../../lib/wirbel";
import { OnlinePanel, Result, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { BackFan, PassCover, Seats, TableSetup, type Mode } from "./table";

type Msg = { a: "state"; s: W };
const glyph = (v: number) => (v <= 9 ? String(v) : v === SKIP ? "⊘" : v === REV ? "⇄" : v === DRAW2 ? "+2" : v === WILD4 ? "+4" : "");
const NAME_V = (v: number) => (v <= 9 ? String(v) : v === SKIP ? t("Aussetzen") : v === REV ? t("Richtungswechsel") : v === DRAW2 ? t("Zieh zwei") : v === WILD4 ? t("Farbwahl, zieh vier") : t("Farbwahl"));
export const cardName = (id: number) => { const c = DECK[id]; return c.c === 4 ? NAME_V(c.v) : `${t(COLOR_NAMES[c.c])} ${NAME_V(c.v)}`; };

/** A card of our own design: coloured face, tilted white oval, big symbol, corner marks. */
export function WCard({ id, back, onClick, state = "", style }: { id?: number; back?: boolean; onClick?: () => void; state?: string; style?: CSSProperties }) {
  if (back || id === undefined) return <span className="wc wc-back" style={style} aria-hidden="true"><i /><b>WIRBEL</b></span>;
  const c = DECK[id], wild = c.c === 4, g = glyph(c.v);
  const Tag = onClick ? "button" : "span";
  return (
    <Tag type={onClick ? "button" : undefined} className={`wc ${wild ? "wild" : ""} ${state}`} style={{ "--wc": wild ? "#1b1b22" : COLORS[c.c as 0], ...style } as CSSProperties} onClick={onClick} aria-label={cardName(id)}>
      <i className="wc-oval">{wild && <span className="wc-quads"><s /><s /><s /><s /></span>}</i>
      <b className={`wc-mid ${g.length > 1 ? "long" : ""}`}>{wild && c.v === WILD ? "" : g}</b>
      <em className="tl">{g || "★"}</em><em className="br">{g || "★"}</em>
    </Tag>
  );
}

export default function Wirbel() {
  const [mode, setModeRaw] = useStored<Mode>("pgl.mg.wb.mode", "cpu");
  const [nPick, setNPick] = useStored("pgl.mg.wb.n", 4);
  const [rule, setRule] = useStored("pgl.mg.wb.rule", true);
  const [wins, setWins] = useStored<number[]>("pgl.mg.wb.wins", [0, 0, 0, 0, 0, 0]);
  const [s, setS] = useState<W>(() => wNew(nPick, Math.random, rule));
  const cur = useRef(s); cur.current = s;
  const [pick, setPick] = useState<number | null>(null);   // wild card waiting for a colour
  const [shown, setShown] = useState<number | null>(null); // local mode: whose hand is uncovered
  const { room, join, leave, send } = useRoom<Msg>("wirbel", (d) => { if (d?.a === "state" && wValid(d.s)) commit(d.s, false); }, (_p, seat) => { if (seat === 0) send({ a: "state", s: cur.current }); });
  const online = mode === "online" && room.status === "open";
  const commit = (n: W, share = true) => { cur.current = n; setS(n); if (share && online) send({ a: "state", s: n }); };
  const humans = useMemo(() => new Set(room.peers.map((p) => p.seat)), [room.peers]);
  const me = mode === "online" ? (room.seat >= 0 && room.seat < s.n ? room.seat : -1) : mode === "cpu" ? 0 : s.turn;
  const isBot = (p: number) => (mode === "cpu" ? p !== 0 : mode === "online" ? !humans.has(p) : false);
  const names = Array.from({ length: s.n }, (_, p) => mode === "online" ? (room.peers.find((x) => x.seat === p)?.name ?? `${t("Computer")} ${p + 1}`) : mode === "cpu" ? (p === 0 ? t("Du") : `${t("Computer")} ${p}`) : `${t("Spieler")} ${p + 1}`);
  const myTurn = !s.over && s.turn === me && (mode !== "online" || online);
  const covered = mode === "local" && shown !== s.turn && !s.over;

  const restart = (n = mode === "online" ? s.n : nPick) => { setPick(null); setShown(null); commit(wNew(n, Math.random, rule)); };
  const setMode = (m: Mode) => { setModeRaw(m); if (m !== "online") leave(); setPick(null); setShown(null); commit(wNew(nPick, Math.random, rule), false); };
  const setN = (k: number) => { setNPick(k); setPick(null); setShown(null); commit(wNew(k, Math.random, rule)); };

  // computers: on this device, online only the host plays for empty seats
  useEffect(() => {
    if (s.over || !isBot(s.turn)) return;
    if (mode === "online" && !(online && room.seat === 0)) return;
    const id = window.setTimeout(() => {
      const st = cur.current; if (st !== s) return;
      const m = wAi(st);
      if (m.kind === "draw") commit(wDraw(st, st.turn));
      else if (m.kind === "pass") commit(wPass(st, st.turn));
      else commit(wPlay(m.say ? wSay(st, st.turn) : st, st.turn, m.id, m.color));
    }, s.drew !== null ? 650 : 1000);
    return () => window.clearTimeout(id);
  }, [s, mode, online, room.peers.length]); // eslint-disable-line react-hooks/exhaustive-deps
  // sounds
  useEffect(() => {
    const l = s.last; if (!l) return;
    if (s.over) return;
    if (l.penalty) { sfx("lose"); buzz(80); } else if (l.card !== undefined) { sfx("place"); buzz(6); } else sfx("tap");
  }, [s.last]); // eslint-disable-line react-hooks/exhaustive-deps
  // count wins once per game
  const counted = useRef<W | null>(null);
  useEffect(() => { if (s.over && s.winner !== null && counted.current !== s) { counted.current = s; setWins((w) => w.map((x, i) => (i === s.winner ? x + 1 : x))); } }, [s]); // eslint-disable-line react-hooks/exhaustive-deps

  const play = (id: number) => {
    if (!myTurn || covered) return;
    if (!canPlay(s, id) || (s.drew !== null && id !== s.drew)) { sfx("lose"); return; }
    if (DECK[id].c === 4) { setPick(id); return; }
    commit(wPlay(s, me, id));
  };
  const choose = (color: number) => { if (pick === null) return; commit(wPlay(cur.current, me, pick, color)); setPick(null); };
  const hand = me >= 0 ? s.hands[me].slice().sort((a, b) => (DECK[a].c - DECK[b].c) || (DECK[a].v - DECK[b].v)) : [];
  const tp = top(s);
  const lastText = (() => {
    const l = s.last; if (!l) return t("Gleiche Farbe oder gleiches Symbol legen. Wer keine Karte mehr hat, gewinnt.");
    const who = names[l.p];
    if (l.drew) return t("{n} zieht eine Karte.").replace("{n}", who);
    let x = t("{n} legt {c}.").replace("{n}", who).replace("{c}", cardName(l.card!));
    if (l.color !== undefined) x += " " + t("Neue Farbe: {c}.").replace("{c}", t(COLOR_NAMES[l.color]));
    if (l.penalty) x += " " + t("„Letzte Karte!“ vergessen – zwei Strafkarten.");
    return x;
  })();
  const status = mode === "online" && !online ? t("Erst einen Raum erstellen oder beitreten")
    : s.over ? "" : myTurn ? (s.drew !== null ? t("Gezogene Karte legen oder weiter") : t("Du bist dran")) : t("{n} ist dran").replace("{n}", names[s.turn]);

  return (
    <div className="stack">
      <TableSetup mode={mode} setMode={setMode} n={mode === "online" ? s.n : nPick} setN={setN} disabled={mode === "online" && room.seat > 0}
        extra={<label className="tb-check"><input type="checkbox" checked={rule} onChange={(e) => setRule(e.target.checked)} />{t("„Letzte Karte!“-Regel")}</label>} />
      {mode === "online" && <OnlinePanel path="/kartenwirbel" room={room} join={join} leave={leave} />}
      <div className={`tb-table wb ${s.n > 4 ? "many" : ""}`}>
        <Seats n={s.n} me={Math.max(0, mode === "local" ? s.turn : me)} turn={s.turn} names={names}
          render={(p) => <><BackFan count={s.hands[p].length} back={<WCard back />} />{s.said[p] && s.hands[p].length === 1 && <span className="tb-call">{t("Letzte Karte!")}</span>}</>} />
        <div className="tb-center">
          <button type="button" className="tb-pile" onClick={() => myTurn && !covered && s.drew === null && commit(wDraw(s, me))} disabled={!myTurn || covered || s.drew !== null} aria-label={t("Karte ziehen")}>
            <WCard back style={{ transform: "translate(4px,4px)" }} /><WCard back style={{ transform: "translate(2px,2px)" }} /><WCard back />
            <small>{s.draw.length}</small>
          </button>
          <div className="tb-discard">
            {s.pile.slice(-4).map((id, i, a) => <WCard key={`${id}-${s.pile.length - a.length + i}`} id={id} state={i === a.length - 1 ? "top" : ""} style={{ "--rot": `${((id * 37) % 24) - 12}deg` } as CSSProperties} />)}
          </div>
          <div className="tb-info">
            <span className="tb-color" style={{ "--wc": COLORS[s.color] } as CSSProperties}>{t(COLOR_NAMES[s.color])}</span>
            <span className={`tb-dir ${s.dir < 0 ? "rev" : ""}`} aria-label={s.dir > 0 ? t("Im Uhrzeigersinn") : t("Gegen den Uhrzeigersinn")}>↻</span>
            {tp.c === 4 && <small className="muted">{t("gewählt")}</small>}
          </div>
        </div>
      </div>
      <div className="mg-status"><span>{status}</span></div>
      <p className="tb-log">{lastText}</p>
      {me >= 0 && (covered ? <PassCover name={names[s.turn]} onReveal={() => setShown(s.turn)} /> : (
        <div className="tb-hand wb" style={{ "--k": hand.length, "--ov": Math.min(0.64, Math.max(0, (hand.length - 5) * 0.058)) } as CSSProperties}>
          {hand.map((id) => {
            const ok = myTurn && canPlay(s, id) && (s.drew === null || id === s.drew);
            return <WCard key={id} id={id} onClick={() => play(id)} state={myTurn ? (ok ? "ok" : "no") : ""} />;
          })}
        </div>
      ))}
      <div className="chx-actions">
        {myTurn && s.hands[me].length === 2 && !s.said[me] && rule && <Button variant="primary" className="tb-shout" icon={<Megaphone size={16} />} onClick={() => commit(wSay(s, me))}>{t("Letzte Karte!")}</Button>}
        {myTurn && s.drew === null && !covered && <Button size="sm" icon={<ArrowDownToLine size={15} />} onClick={() => commit(wDraw(s, me))}>{t("Karte ziehen")}</Button>}
        {myTurn && s.drew !== null && <Button size="sm" icon={<SkipForward size={15} />} onClick={() => commit(wPass(s, me))}>{t("Weiter")}</Button>}
        <Button size="sm" variant="ghost" icon={<RotateCcw size={15} />} onClick={() => restart()} disabled={mode === "online" && room.seat > 0}>{t("Neue Runde")}</Button>
      </div>
      {pick !== null && (
        <div className="tb-picker" role="dialog" aria-label={t("Farbe wählen")}>
          <b>{t("Farbe wählen")}</b>
          <div>{COLORS.map((c, i) => <button key={c} type="button" style={{ "--wc": c } as CSSProperties} onClick={() => choose(i)}>{t(COLOR_NAMES[i])}</button>)}</div>
          <Button size="sm" variant="ghost" onClick={() => setPick(null)}>{t("Abbrechen")}</Button>
        </div>
      )}
      {s.over && s.winner !== null && (
        <Result kind={mode === "local" ? "win" : s.winner === me ? "win" : "lose"} title={s.winner === me && mode !== "local" ? t("Gewonnen!") : t("{n} gewinnt!").replace("{n}", names[s.winner])}
          text={t("Punkte der anderen: {p}").replace("{p}", String(s.hands.reduce((a, h) => a + handPoints(h), 0)))}
          action={<Button variant="primary" icon={<RotateCcw size={16} />} onClick={() => restart()}>{t("Neue Runde")}</Button>} />
      )}
      <div className="tb-score">{names.map((nm, p) => <span key={p}>{nm}: <b>{wins[p] ?? 0}</b></span>)}<button type="button" className="chx-watch-link" onClick={() => setWins([0, 0, 0, 0, 0, 0])}>{t("Zurücksetzen")}</button></div>
      <p className="tiny muted">{t("Regeln: Lege eine Karte mit gleicher Farbe oder gleichem Symbol. Aussetzen überspringt, Richtungswechsel dreht die Reihenfolge, +2 und +4 lassen den Nächsten ziehen und aussetzen, Farbwahl-Karten passen immer. Kannst du nicht legen, ziehst du eine Karte. Hast du nur noch zwei Karten, tippe vor dem Legen auf „Letzte Karte!“ – sonst gibt es zwei Strafkarten.")}</p>
    </div>
  );
}
