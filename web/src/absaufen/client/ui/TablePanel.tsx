import { leastOf, wayOf } from "../../shared/spots";
import { chestFactor, FIELD_ODDS, kenoPick, LANE, laneFactor, towerPays, waysOf } from "../../shared/ways";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ampOf, crewOf, BOILER, chipValues, COLORS, EVENTS, ITEMS, MIN_BET, MINES, minesFactor, POKER, TOWER, type GameId } from "../../shared/balance";
import type { ActionId, GameState, TableState } from "../../shared/protocol";
import { canDouble, canSplit, handValue } from "../../server/games/blackjack";
import { pokerHold, pokerRank } from "../../server/games/poker";
import { cardColor, cardLabel, cardSuit } from "../engine/tableview";
import { factor, fmt, money, odds, percent, pickName, wayName, short, T } from "../i18n";
import { useUi } from "../store";
import { game, lastBet, placeBet, repeatBet, send } from "../game";
import { GameIcon, Icon, Suit } from "./icons";
import { Btn, Dot, Plate } from "./parts";
import { complete, Picks, startChoice, type Choice } from "./picks";

type Props = { s: GameState; t: TableState; you: string };
const act = (t: TableState, a: ActionId, n?: number, nums?: number[]) => send({ t: "act", table: t.id, a, ...(n === undefined ? {} : { n }), ...(nums ? { nums } : {}) });

function useSeconds(until: number): number {
  const [n, set] = useState(0);
  useEffect(() => { const f = () => set(Math.max(0, Math.ceil(until - (game.world?.serverNow() ?? 0)))); f(); const id = window.setInterval(f, 100); return () => clearInterval(id); }, [until]);
  return n;
}
/** The rising value on the button, written straight into the text node 20 times per second. */
function LiveMultiplier({ start, text }: { start: number; text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const f = () => { if (ref.current) ref.current.textContent = fmt(text, { m: factor(Math.floor(Math.min(BOILER.cap, Math.exp(BOILER.growth * Math.max(0, (game.world?.serverNow() ?? 0) - start))) * 100) / 100) }); };
    f(); const id = window.setInterval(f, 50); return () => clearInterval(id);
  }, [start, text]);
  return <span ref={ref} />;
}
const Card = ({ c }: { c: number }) => <span className="ab-card" style={{ color: cardColor(c) }}><b>{cardLabel(c)}</b><Suit n={cardSuit(c)} size={20} /></span>;

/** The keypad next to every table: chips, own amount, limit. */
function Betting({ s, t, you, more }: Props & { more: ReactNode }) {
  const g = t.game, least = leastOf(t.limit, t.vip, t.hall), chips = [...new Set(chipValues(s.bill).map((v) => Math.max(v, least)))], me = s.players.find((p) => p.id === you), free = !!me?.armed.includes("oyster") && g !== "allin";
  const [c, setC] = useState<Choice>(() => startChoice(g)), [wish, setWish] = useState(chips[0]), [all, setAll] = useState(false), [sure, setSure] = useState(false), [own, setOwn] = useState("");
  const mine = t.bets.filter((b) => b.pid === you), taken = mine.map((b) => b.pick), many = g === "crabs" || g === "roulette", blocked = !many && mine.length > 0;
  const lock = s.lockUntil > s.now, cap = Math.min(s.money, t.limit || Infinity, lock ? Math.max(1, Math.floor(s.money * ITEMS.lockRatio)) : Infinity);
  const n = g === "roulette" ? Math.max(1, c.picks.length) : 1, amount = all ? cap : wish, low = Math.min(least, s.money), tooMuch = amount * n > s.money || amount > cap, tooLow = amount < low;
  const way = wayOf(t), ways = waysOf(g, t.hall ?? 0); useEffect(() => { if (g === "keno") setC((x) => ({ ...x, nums: x.nums.slice(-kenoPick(way)) })); }, [g, way]);
  const ready = !blocked && complete(g, c, way) && (free || (!tooMuch && !tooLow && amount > 0)), last = lastBet(t.id), lastSum = last.reduce((x, b) => x + b.amount, 0);
  const choose = (v: number, a = false) => { game.sound?.play("chips", null, { gain: 0.5 }); setWish(v); setAll(a); setSure(false); setOwn(""); };
  const place = () => {
    if (!ready) return;
    if (all && !free && !sure) { setSure(true); return; }
    const base = { t: "bet" as const, table: t.id, amount, ...(all ? { all: true } : {}) };
    if (g === "roulette") for (const pick of c.picks) placeBet({ ...base, all: all && n === 1 ? true : undefined, pick });
    else placeBet({ ...base, ...(c.picks.length ? { pick: c.picks[0] + (FIELD_ODDS[g] ? way * 10 : 0) } : {}), ...(g === "keno" ? { nums: c.nums } : g === "depth" ? { nums: [c.deeper ? 1 : 0] } : {}) });
    setSure(false); if (many) setC(startChoice(g));
  };
  if (s.roundSeconds > 0 && s.timeLeft <= 0) return <div className="ab-body"><p className="ab-say">{T.table.closed}</p>{more}</div>;
  if (g === "allin" && t.used) return <div className="ab-body"><p className="ab-say">{T.table.usedUp}</p>{more}</div>;
  if (mine.length > 0 && blocked) return <><div className="ab-body">{g === "boiler" && <Auto s={s} t={t} you={you} />}{more}</div><Waiting s={s} t={t} you={you} /></>;
  if (s.money <= 0 && !mine.length && !free) return <div className="ab-body"><p className="ab-say">{T.table.noMoney}</p>{more}</div>;
  return (
    <><div className="ab-body">
      {ways.length > 1 && <button type="button" className="ab-way" data-testid="way" disabled={t.bets.length > 0} onClick={() => { game.sound?.play("click"); send({ t: "tap", table: t.id, b: "a3", i: (t.desk?.seen?.[you] ?? 0) + 1 }); }}><Icon n="repeat" size={18} /><b>{wayName(g, way)}</b></button>}
      <Picks way={way} g={g} c={c} set={(x) => { setC(x); setSure(false); }} taken={many ? taken : []} />
      {free ? <p className="ab-happy">{fmt(T.table.free, { amount: Math.round(Math.max(MIN_BET, t.limit || Math.round(s.bill * 0.6)) * ampOf(s.upgrades.amp)) })}</p> : <>
        <div className="ab-steps" role="radiogroup" aria-label={T.table.bet}>
          {chips.map((v, i) => <button key={v} type="button" role="radio" aria-checked={!all && wish === v && !own} disabled={v > cap} className={`ab-chip ab-chip-${i}`} data-testid={`chip-${i}`} onClick={() => choose(v)}><b className={money(v).length > 4 ? "ab-long" : undefined}>{money(v)}</b></button>)}
          <button type="button" role="radio" aria-checked={all} disabled={cap <= 0} className="ab-chip ab-chip-all" data-testid="chip-all" onClick={() => choose(cap, true)}><b className={T.table.all.length > 6 ? "ab-long" : undefined}>{T.table.all}</b><small>{money(cap)}</small></button>
        </div>
        <label className="ab-own"><span>{T.table.custom}</span><input inputMode="numeric" value={own} placeholder={String(wish)} data-testid="own" onChange={(e) => { const x = e.target.value.replace(/\D/g, "").slice(0, 15); setOwn(x); setAll(false); setSure(false); setWish(Number(x) || chips[0]); }} onKeyDown={(e) => { if (e.key === "Enter") place(); }} />
          <small>{t.limit ? fmt(T.table.limit, { amount: t.limit }) : T.table.limitNone}{t.boosts > 0 ? `. ${T.table.boosted}` : ""}</small></label></>}
      {g === "roulette" && c.picks.length > 1 && <p className="ab-small">{money(amount)} {T.table.perBet}</p>}
      {lock && <p className="ab-small">{fmt(T.table.lockHint, { n: ITEMS.lockRatio * 100 })}</p>}
      {more}</div>
      <Waiting s={s} t={t} you={you}>
      {last.length > 0 && !mine.length && <Btn kind="plain" data-testid="repeat" disabled={lastSum > s.money} onClick={() => repeatBet(t.id)}><Icon n="repeat" size={20} /><span className="ab-vh">{fmt(T.table.again, { amount: lastSum })}</span>{money(lastSum)}</Btn>}
      <Btn kind="main" className="ab-place" data-testid="place" disabled={!ready} onClick={place}>
        {!complete(g, c, way) ? T.table.chooseFirst : sure ? T.table.confirmAll : free ? T.table.place : tooMuch ? fmt(T.table.tooMuch, { amount: Math.max(0, Math.floor(cap / (amount * n > s.money ? n : 1))) }) : tooLow ? fmt(T.table.min, { amount: low }) : `${T.table.place}: ${money(amount * n)}`}
      </Btn>
      </Waiting>
    </>
  );
}
/** The lower edge of the window never scrolls away: own stake, seconds left, and the buttons that count. */
function Waiting({ s, t, you, children }: Props & { children?: ReactNode }) {
  const mine = t.bets.some((b) => b.pid === you), done = t.go?.includes(you), players = new Set(t.bets.map((b) => b.pid)).size, left = useSeconds(t.state === "betting" ? t.until : 0), on = t.state === "betting" && t.game !== "allin";
  return (
    <div className="ab-foot">
      {(mine || on) && <div className="ab-foot-line">{mine && <MyBets s={s} t={t} you={you} />}{on && <b role="timer" aria-label={fmt(T.table.betting, { n: left })}><Icon n="clock" size={18} />{left} s</b>}</div>}
      <div className="ab-foot-row">{children}{mine && on && <Btn kind="brass" data-testid="go" disabled={done} onClick={() => act(t, "go")}>{done ? fmt(T.table.goWait, { a: t.go!.length, b: players }) : T.table.go}</Btn>}</div>
    </div>
  );
}
function Auto({ t, you }: Props) {
  const now = t.bets.find((b) => b.pid === you)?.auto;
  return <div className="ab-auto"><span>{T.table.auto}</span><div className="ab-seg ab-seg-5" role="radiogroup" aria-label={T.table.auto}>{[0, 1.5, 2, 3, 5].map((v) => <button key={v} type="button" role="radio" aria-checked={(now ?? 0) === v} onClick={() => act(t, "auto", v)}>{v ? `×${short(v)}` : T.table.autoOff}</button>)}</div></div>;
}

function Running({ s, t, you }: Props) {
  const mine = t.bets.find((b) => b.pid === you), left = useSeconds(t.until), name = (id?: string) => s.players.find((p) => p.id === id)?.name ?? "";
  const turn = t.turn === you, awake = crewOf(s.players).filter((p) => !p.asleep).length, other = <p className="ab-say">{fmt(T.table.waitTurn, { name: name(t.turn) })}</p>;
  const you2 = <p className="ab-say">{T.table.yourTurn}, {fmt(T.phases.secondsLeft, { n: left })}</p>;
  switch (t.game) {
    case "boiler":
      if (!mine) return <p className="ab-say">{T.table.spectate}</p>;
      if (mine.out) return <p className="ab-say ab-good">{fmt(T.table.out, { m: factor(mine.out) })}</p>;
      return <><Btn kind="main" className="ab-huge" data-testid="cashout" onClick={() => act(t, "cashout")}><LiveMultiplier start={t.startedAt} text={T.table.cashout} /></Btn><Auto s={s} t={t} you={you} /></>;
    case "chests": {
      const n = t.opened ?? 0;
      if (!turn) return other;
      return <>{you2}{chestFactor(t.way ?? 0, n + 1) > 0 && <p>{fmt(T.table.nextChest, { m: factor(chestFactor(t.way ?? 0, n + 1)) })}</p>}
        <div className="ab-stack"><Btn kind="main" className="ab-wide" data-testid="open" onClick={() => act(t, "open")}>{T.table.open}</Btn>{n > 0 && <Btn kind="brass" className="ab-wide" data-testid="leave" onClick={() => act(t, "leave")}>{fmt(T.table.leave, { m: factor(chestFactor(t.way ?? 0, n)) })}</Btn>}{awake > 1 && <Btn onClick={() => act(t, "pass")}>{T.table.pass}</Btn>}</div></>;
    }
    case "crossing": {
      const n = t.opened ?? 0;
      if (!turn) return other;
      return <>{you2}<div className="ab-stack"><Btn kind="main" className="ab-wide" data-testid="open" onClick={() => act(t, "step")}>{fmt(T.table.step, { m: factor(laneFactor(t.way ?? 0, n + 1)) })}</Btn><p className="ab-small">{fmt(T.table.stepChance, { n: Math.round(LANE[t.way ?? 0] * 100) })}</p>{n > 0 && <Btn kind="brass" className="ab-wide" data-testid="leave" onClick={() => act(t, "leave")}>{fmt(T.table.leave, { m: factor(laneFactor(t.way ?? 0, n)) })}</Btn>}</div></>;
    }
    case "tower": {
      const n = t.open?.length ?? 0;
      if (!turn) return other;
      return <>{you2}<p>{fmt(T.table.tower, { n: n + 1 })} {fmt(T.table.nextLevel, { m: factor(towerPays(t.way ?? 0, n + 1)) })}</p>
        <div className="ab-doors">{Array.from({ length: TOWER.doors }, (_, i) => <button key={i} type="button" aria-label={fmt(T.table.door, { n: i + 1 })} data-testid={`door-${i}`} onClick={() => act(t, "open", i)}><i />{i + 1}</button>)}</div>
        {n > 0 && <Btn kind="brass" className="ab-wide" data-testid="leave" onClick={() => act(t, "leave")}>{fmt(T.table.leave, { m: factor(towerPays(t.way ?? 0, n)) })}</Btn>}</>;
    }
    case "mines": {
      const n = t.open?.length ?? 0, m = t.mineCount ?? 1;
      return <>{turn ? you2 : other}<MineField t={t} turn={turn} />
        {turn && <><p className="ab-small">{fmt(T.table.minesNext, { m: factor(minesFactor(m, n + 1)) })}</p>{n > 0 && <Btn kind="brass" className="ab-wide" data-testid="leave" onClick={() => act(t, "leave")}>{fmt(T.table.minesNow, { m: factor(minesFactor(m, n)) })}</Btn>}</>}</>;
    }
    case "poker": return turn ? <><PokerDraw key={t.startedAt} t={t} left={left} /></> : <>{other}<p className="ab-cards">{(t.hand ?? []).map((c, i) => <Card key={i} c={c} />)}</p></>;
    case "blackjack": return <><Hands s={s} t={t} />{turn ? <BlackjackButtons s={s} t={t} left={left} /> : t.turn ? other : <p className="ab-say">{T.table.dealerDraws}</p>}</>;
    case "craps": return <><p className="ab-say">{t.point ? fmt(T.table.point, { n: t.point }) : T.table.comeOut}</p>{t.dice && <DiceSum d={t.dice} />}{turn ? <Btn kind="main" className="ab-huge" data-testid="roll" disabled={!!t.dice && t.until - t.startedAt < 3 && left > 0 && left < 3} onClick={() => act(t, "roll")}>{T.table.roll}</Btn> : other}<MyBets s={s} t={t} you={you} /></>;
    case "allin": {
      if (t.result !== undefined) return <p className="ab-say">{T.table.running}</p>;
      const done = t.pressed?.includes(you);
      return <Btn kind="main" className="ab-huge ab-alarm" data-testid="press" disabled={done} onClick={() => act(t, "press")}>{done ? fmt(T.table.pressed, { a: t.pressed!.length, b: awake }) : T.table.press}</Btn>;
    }
    case "crabs": return <><MyBets s={s} t={t} you={you} /><Btn onClick={() => act(t, "press")}>{T.table.feed}</Btn></>;
    case "cannon": return <><p className="ab-say">{fmt(T.table.volunteer, { name: name(t.turn) })}</p><MyBets s={s} t={t} you={you} /></>;
    case "helm": return <><p className="ab-say">{fmt(T.table.helmTurn, { name: name(t.turn) })}</p><MyBets s={s} t={t} you={you} /></>;
    case "baccarat": return <><Baccarat t={t} /><MyBets s={s} t={t} you={you} /></>;
    default: return <><p className="ab-say">{T.table.running}</p><MyBets s={s} t={t} you={you} /></>;
  }
}
function MineField({ t, turn }: { t: TableState; turn: boolean }) {
  return <div className="ab-mines">{Array.from({ length: MINES.fields }, (_, i) => { const open = t.open?.includes(i), mine = t.mines?.includes(i); return <button key={i} type="button" disabled={!turn || open || t.state !== "running"} aria-label={fmt(T.table.field, { n: i + 1 })} data-testid={`mine-${i}`} className={`${open ? (mine ? "ab-hit" : "ab-free") : ""} ${mine && !open ? "ab-was" : ""}`} onClick={() => act(t, "open", i)}>{mine ? <GameIcon id="mines" size={22} /> : open ? <Icon n="check" size={18} /> : null}</button>; })}</div>;
}
function PokerDraw({ t, left }: { t: TableState; left: number }) {
  const hand = t.hand ?? [], [hold, setHold] = useState<number[]>([]);
  return (
    <>
      <p className="ab-say">{T.pokerHands[pokerRank(hand)]}, {fmt(T.phases.secondsLeft, { n: left })}</p>
      <p className="ab-small">{T.table.holdHint}</p>
      <div className="ab-cards">{hand.map((c, i) => <button key={i} type="button" aria-pressed={hold.includes(i)} className="ab-cardbtn" data-testid={`card-${i}`} onClick={() => { game.sound?.play("click"); setHold(hold.includes(i) ? hold.filter((x) => x !== i) : [...hold, i]); }}><Card c={c} /><small>{hold.includes(i) ? T.table.hold : ""}</small></button>)}</div>
      <div className="ab-row"><Btn onClick={() => setHold(pokerHold(hand))}>{T.table.hint}</Btn><Btn kind="main" data-testid="draw" onClick={() => act(t, "draw", undefined, hold)}>{hold.length === 5 ? T.table.keep : T.table.draw}</Btn></div>
    </>
  );
}
function BlackjackButtons({ s, t, left }: { s: GameState; t: TableState; left: number }) {
  const seat = t.active ?? 0, h = t.hands?.[seat], split = t.bets.filter((b) => b.pid === t.turn).length > 1;
  const pay = h && (t.bets[h.bet]?.amount ?? 0) <= s.money;
  return <><p className="ab-small">{T.table.yourTurn}, {fmt(T.phases.secondsLeft, { n: left })}</p><div className="ab-row"><Btn kind="main" data-testid="hit" onClick={() => act(t, "hit")}>{T.table.hit}</Btn><Btn kind="brass" data-testid="stand" onClick={() => act(t, "stand")}>{T.table.stand}</Btn></div>
    {h && pay && (canDouble(h.cards) || canSplit(h.cards, split)) && <div className="ab-row">{canDouble(h.cards) && <Btn data-testid="double" onClick={() => act(t, "double")}>{T.table.double}</Btn>}{canSplit(h.cards, split) && <Btn data-testid="split" onClick={() => act(t, "split")}>{T.table.split}</Btn>}</div>}</>;
}
function Hands({ s, t }: { s: GameState; t: TableState }) {
  const names = t.bets.map((b) => s.players.find((p) => p.id === b.pid)?.name ?? ""), hands = t.hands ?? [], hidden = t.state === "running" && (t.dealer?.length ?? 0) < 2;
  return (
    <div className="ab-hands">
      <div><small>{T.table.dealer}{!hidden && t.dealer ? `: ${fmt(T.table.handValue, { n: handValue(t.dealer) })}` : ""}</small><p>{(t.dealer ?? []).map((c, i) => <Card key={i} c={c} />)}{hidden && <span className="ab-card ab-hidden" />}</p></div>
      {hands.map((h, i) => <div key={i} className={t.active === i && t.state === "running" ? "ab-on" : ""}><small>{names[h.bet] ?? fmt(T.table.hand, { n: i + 1 })}: {fmt(T.table.handValue, { n: handValue(h.cards) })}, {money(t.bets[h.bet]?.amount ?? 0)}</small><p>{h.cards.map((c, k) => <Card key={k} c={c} />)}</p></div>)}
    </div>
  );
}
const points = (cards: number[]) => cards.reduce((n, c) => n + (c % 13 >= 9 ? 0 : (c % 13) + 1), 0) % 10;
function Baccarat({ t }: { t: TableState }) {
  if (t.state === "running") return <p className="ab-say">{T.table.running}</p>;
  return <div className="ab-hands">{([[T.table.crew, t.hand], [T.table.dealer, t.dealer]] as [string, number[] | undefined][]).map(([n, h]) => <div key={n}><small>{n}: {fmt(T.table.handValue, { n: points(h ?? []) })}</small><p>{(h ?? []).map((c, i) => <Card key={i} c={c} />)}</p></div>)}</div>;
}
const DiceSum = ({ d }: { d: number[] }) => <p className="ab-small">{fmt(T.table.sum, { n: d.reduce((a, b) => a + b, 0) })}</p>;

function MyBets({ t, you }: Props) {
  const mine = t.bets.filter((b) => b.pid === you);
  if (!mine.length) return <p className="ab-small">{T.table.spectate}</p>;
  return <p className="ab-small ab-mybets">{mine.map((b) => { const p = b.nums && t.game === "keno" ? b.nums.join(" ") : pickName(t.game, b.pick); return `${p ? `${p}: ` : ""}${money(b.amount)}`; }).join(", ")}</p>;
}
/** Shows only what the server has booked. Nothing is calculated here. */
function Outcome({ s, t, you }: Props) {
  const mine = t.bets.filter((b) => b.pid === you), stake = mine.reduce((n, b) => n + (b.free ? 0 : b.amount), 0), got = mine.reduce((n, b) => n + (b.paid ?? 0), 0), net = got - stake;
  const lines = t.game === "blackjack" ? <Hands s={s} t={t} /> : t.game === "baccarat" ? <Baccarat t={t} /> : t.game === "mines" ? <MineField t={t} turn={false} /> : t.game === "poker" ? <><p className="ab-cards">{(t.hand ?? []).map((c, i) => <Card key={i} c={c} />)}</p><p>{T.pokerHands[t.result ?? 0]}{POKER.pays[t.result ?? 0] ? `, ×${short(POKER.pays[t.result ?? 0])}` : ""}</p></>
    : (t.game === "dice" || t.game === "craps") && t.dice ? <DiceSum d={t.dice} /> : t.game === "keno" && mine[0]?.nums ? <p>{fmt(T.table.kenoHits, { n: mine[0].nums.filter((x) => t.drawn?.includes(x)).length })}</p> : t.game === "depth" ? <p>{fmt(T.table.metres, { n: t.result ?? 0 })}</p> : t.game === "roulette" ? <p>{pickName("roulette", t.result ?? 0)}</p> : null;
  return <>{lines}{mine.length > 0 && <p className={`ab-say ${net > 0 ? "ab-good" : net < 0 ? "ab-bad" : ""}`} data-testid="outcome" data-paid={got} data-stake={stake}>{got === 0 ? fmt(T.table.lost, { amount: stake }) : net === 0 ? fmt(T.table.refunded, { amount: got }) : fmt(net < 0 ? T.table.back : T.table.won, { amount: got })}</p>}
    {mine.length > 0 && got > 0 && net !== 0 && stake > 0 && <p className="ab-small">{fmt(T.table.outcomeNet, { amount: `${net > 0 ? "+" : ""}${money(net)}` })}</p>}</>;
}

export function TablePanel() {
  const { state: s, table, you } = useUi();
  const [open, setOpen] = useState(false);
  const t = s?.tables.find((x) => x.id === table), left = useSeconds(t?.state === "betting" ? t.until : 0);
  useEffect(() => setOpen(false), [table]);
  if (!s || !t || !table) return null;
  const g = t.game, [title, rule] = T.games[g], others = t.bets.filter((b) => b.pid !== you), happy = s.happyGame === t.id && s.happyUntil > s.now;
  const more = <>
    {happy && <p className="ab-happy">{fmt(T.hud.happy, { game: `+${percent(EVENTS.happyBonus)}` })}</p>}
    {others.length > 0 && <ul className="ab-others" aria-label={T.table.bets}>{others.map((b, i) => { const p = s.players.find((x) => x.id === b.pid), pick = b.nums && g === "keno" ? "" : pickName(g, b.pick); return p ? <li key={i}><Dot color={p.color} size={14} /><span style={{ color: COLORS[p.color] === "#5B5F97" ? "#B9BCE8" : undefined }}>{p.name}</span><b>{money(b.amount)}{pick ? `, ${pick}` : ""}{b.out ? `, ×${factor(b.out)}` : ""}{t.state === "show" && b.paid !== undefined ? <em className={b.paid > b.amount ? "ab-good" : "ab-bad"}>{money(b.paid)}</em> : null}</b></li> : null; })}</ul>}
    {g === "boiler" && !!t.log?.length && <div className="ab-log"><p>{t.log.map((v, i) => <span key={i} className={v >= 2 ? "ab-good" : ""}>×{factor(v)}</span>)}</p><small>{T.table.logHint}</small></div>}
    <details className="ab-odds" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}><summary>{T.table.odds}</summary><p className="ab-rule">{rule}</p><ul>{odds(g, wayOf(t)).map((o) => <li key={o}>{o}</li>)}</ul></details>
  </>;
  return (
    <Plate className={`ab-table ab-game-${g}`} label={title}>
      <header><GameIcon id={g as GameId} size={28} /><h2>{title}</h2><Btn kind="quiet" className="ab-x" aria-label={T.table.close} data-testid="close-table" onClick={() => game.world?.closeTable()}><Icon n="close" size={22} /></Btn></header>
      {t.flooded && t.state === "idle" ? <div className="ab-body"><p className="ab-say">{T.table.flooded}</p></div>
        : t.state === "idle" || (t.state === "betting" && g !== "allin") ? <Betting key={t.id} s={s} t={t} you={you} more={more} />
        : <div className="ab-body">{t.state === "betting" ? <p className="ab-say ab-prep">{fmt(T.table.prepare, { n: left })}</p> : t.state === "running" ? <Running s={s} t={t} you={you} /> : <Outcome s={s} t={t} you={you} />}{more}</div>}
    </Plate>
  );
}
