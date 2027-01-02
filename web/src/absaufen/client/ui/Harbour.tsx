// The floating harbour. Everything here also stands on the pier as a real thing; these windows are for
// touch, controller and anybody who does not want to walk.
import { useState, type ReactNode } from "react";
import { crewOf, MARKS, PART_IDS, PARTS, REDEEM_EXTRA, TIMING, isUpgrade, sectionOf, type PartId } from "../../shared/balance";
import { questById } from "../../shared/quests";
import type { GameState, PlayerState } from "../../shared/protocol";
import { clock, fmt, money, questText, T, thing } from "../i18n";
import { useSettings } from "../settings";
import { HARBOUR_WINDOWS, me, setUi, useUi, type Overlay, waiting } from "../store";
import { game, send } from "../game";
import { Icon, ItemIcon, type IconName } from "./icons";
import { Btn, Dot, Plate, useCount, useLeft } from "./parts";
import { cartSum, DayReport } from "./Phases";
import { CloseHint, DayStats, Keys } from "./DayStats";
import { ErrandCard } from "./Errand";
import { WreckCard } from "./Wreck";
import { QuestLine, sectionText } from "./Hud";
import { Album } from "./Album";
import { Wardrobe } from "./Looks";
import { Book } from "./Overlays";
import { CardsButton } from "./Spice";

const close = () => { setUi({ overlay: "none" }); game.world?.input.lock(); };
export const creditorLine = (s: GameState): string => {
  const b = s.lastBill, L = T.creditorLines, off = s.players.some((p) => p.off.length);
  const pool = s.round === 1 ? L.first : s.rules.endless && s.round > 12 ? L.endless : s.round === 12 ? L.last : b?.buoy ? L.buoy : (s.round - 1) % 3 === 0 ? L.section : off && s.line % 3 === 0 ? L.pawned : b && b.surplus < b.amount * 0.05 ? L.broke : b && b.surplus > b.amount ? L.rich : L.paid;
  return pool[s.line % pool.length];
};
const Price = ({ n }: { n: number }) => <span className="ab-price"><Icon n="mark" size={16} />{n}</span>;

function Office({ s }: { s: GameState }) {
  const q = s.quest, section = sectionOf(s.round), cost = MARKS.questReroll[section], text = q ? questText(q.id) : null;
  return (
    <div className="ab-office">
      <blockquote><p>{creditorLine(s)}</p><footer>{T.harbour.creditor}</footer></blockquote>
      <p className="ab-big">{fmt(T.harbour.next, { n: s.round, section: sectionText(s.round)[0] })}<br />{fmt(T.harbour.bill, { bill: s.bill })}</p>
      {!q || !text ? <p>{T.harbour.questNone}</p> : (
        <article className={`ab-slip ${q.taken ? "ab-taken" : ""}`} data-testid="quest-offer" data-id={q.id}>
          <h3>{T.harbour.questOffer} <small>{T.harbour.levels[questById(q.id)!.level]}</small></h3>
          <h2>{text[0]}</h2><p>{text[1]}</p><p><b>{fmt(T.harbour.reward, { n: q.reward })}</b></p>
          {q.taken ? <p className="ab-stamp">{T.harbour.questTaken}</p> : <div className="ab-row">
            <Btn kind="main" data-testid="quest-take" onClick={() => send({ t: "quest", take: true })}>{T.harbour.questTake}</Btn>
            <Btn disabled={s.marks < cost} data-testid="quest-reroll" onClick={() => send({ t: "reroll", what: "quest" })}>{T.harbour.reroll}<Price n={cost} /></Btn>
            <Btn kind="quiet" onClick={() => send({ t: "quest", take: false })}>{T.harbour.questNo}</Btn></div>}
        </article>)}
    </div>
  );
}
function Shop({ s }: { s: GameState }) {
  const sum = cartSum(s.offers), cost = MARKS.reroll + s.rerolls * MARKS.rerollStep;
  return (
    <>
      <ul className="ab-goods">{s.offers.map((o, i) => { const [name, text] = thing(o.id); return (
        <li key={i} className={`ab-${o.state}`} data-testid={`offer-${i}`} data-id={o.id} data-price={o.price} data-state={o.state}><span className="ab-good-icon"><ItemIcon id={o.id} size={44} /></span><div><b>{name}</b><p>{text}{isUpgrade(o.id) ? ` ${T.harbour.upgradeNote}` : ""}</p></div>
          {o.state === "sold" ? <span className="ab-soldout">{T.harbour.sold}</span> : <Btn kind={o.state === "cart" ? "brass" : "plain"} aria-label={`${name}: ${o.state === "cart" ? T.harbour.back : T.harbour.put}, ${o.price} ${T.hud.marks}`} onClick={() => send({ t: "shelf", i })}>{o.state === "cart" ? T.harbour.back : T.harbour.put}<Price n={o.price} /></Btn>}</li>); })}</ul>
      {s.orders.length > 0 && <p className="ab-small">{T.harbour.ordered}: {s.orders.map((id) => thing(id)[0]).join(", ")}</p>}
      <p className="ab-small">{T.harbour.delivery}</p>
      <footer className="ab-shopfoot"><p>{sum ? fmt(T.harbour.cart, { n: sum }) : T.harbour.cartEmpty}{sum > s.marks ? ` ${T.harbour.poor}` : ""}</p>
        <Btn disabled={s.marks < cost} data-testid="shop-reroll" onClick={() => send({ t: "reroll", what: "shop" })}>{T.harbour.reroll}<Price n={cost} /></Btn>
        <Btn kind="main" disabled={!sum || sum > s.marks} data-testid="checkout" onClick={() => send({ t: "checkout" })}>{T.harbour.checkout}<Price n={sum} /></Btn></footer>
    </>
  );
}
function Press({ s, p }: { s: GameState; p: PlayerState }) {
  const [sure, setSure] = useState<PartId | "">(""), others = s.players.filter((x) => x.id !== p.id && x.off.length);
  const redeem = (q: PlayerState, part: PartId) => <Btn kind="brass" disabled={s.marks < PARTS[part].marks + REDEEM_EXTRA} data-testid={`redeem-${part}`} onClick={() => send({ t: "redeem", pid: q.id, part })}>{fmt(T.harbour.redeem, { n: PARTS[part].marks + REDEEM_EXTRA })}</Btn>;
  return (
    <>
      <p>{T.harbour.pressHint}</p>
      <ul className="ab-parts">{PART_IDS.map((part) => <li key={part}><div><b>{T.parts[part][0]}</b><p>{p.mild && T.partsMild[part] ? T.partsMild[part] : T.parts[part][1]}</p></div>
        {p.off.includes(part) ? redeem(p, part) : <Btn kind={sure === part ? "main" : "plain"} data-testid={`pawn-${part}`} onClick={() => { if (sure !== part) { setSure(part); return; } send({ t: "pawn", part }); setSure(""); }}>{sure === part ? T.harbour.pawnSure : fmt(T.harbour.pawn, { n: PARTS[part].marks })}</Btn>}</li>)}</ul>
      {others.length > 0 && <><h3>{T.harbour.others}</h3><ul className="ab-parts">{others.flatMap((q) => q.off.map((part) => <li key={q.id + part}><div><b><Dot color={q.color} size={14} /> {q.name}</b><p>{T.parts[part][0]} {T.harbour.gone}</p></div>{redeem(q, part)}</li>))}</ul></>}
      <label className="ab-check"><input type="checkbox" checked={p.mild} onChange={(e) => { useSettings.getState().set({ mild: e.target.checked }); send({ t: "mild", on: e.target.checked }); }} /><i aria-hidden="true"><Icon n="check" size={18} /></i><span>{T.settings.mild}</span></label>
    </>
  );
}
function Board({ s }: { s: GameState }) {
  const best = useSettings((x) => x.bestHoops), steps = Array.from({ length: 12 }, (_, i) => i + 1);
  return (
    <div className="ab-cols">
      <div>
        <h3>{T.harbour.boardWays}</h3>
        <ol className="ab-way" aria-label={fmt(T.hud.round, { n: s.round, m: 12 })}>{steps.map((n) => <li key={n} className={n < s.round ? "ab-done" : n === s.round ? "ab-now" : ""}>{n < s.round ? <Icon n="check" size={16} /> : n}</li>)}</ol>
        <p className="ab-sections">{T.sections.map((x, i) => <span key={x[0]} className={sectionOf(s.round) === i ? "ab-on" : ""}>{x[0]}</span>)}</p>
        {s.lastBill && <><h3>{T.harbour.boardLast}</h3><DayReport /></>}
        {s.quest?.taken ? <QuestLine full /> : <p>{T.harbour.noQuest}</p>}
        <p>{fmt(T.harbour.hoops, { n: s.hoops, best: Math.max(best, s.bestHoops) })}</p>
      </div>
      <div><h3>{T.harbour.boardTrip}</h3><dl className="ab-stats">{([[T.result.wagered, money(s.stats.wagered)], [T.result.won, money(s.stats.won)], [T.result.lost, money(s.stats.lost)], [T.result.chores, money(s.stats.chores)], [T.result.quests, String(s.stats.quests)], [T.result.best, money(s.stats.best)]]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><Book /><Album /></div>
    </div>
  );
}
function Boat({ s, p }: { s: GameState; p: PlayerState }) {
  const awake = crewOf(s.players).filter((x) => !x.asleep), away = awake.filter((x) => !s.levers.includes(x.id)), on = s.levers.includes(p.id);
  return (
    <div className="ab-boatbox"><Icon n="boat" size={72} />
      <p className="ab-big">{fmt(T.harbour.next, { n: s.round, section: sectionText(s.round)[0] })}</p><p>{T.harbour.boatHint}</p>
      <div className="ab-crewline">{awake.map((x) => <span key={x.id} className={s.levers.includes(x.id) ? "ab-on" : ""}><Dot color={x.color} />{x.name}</span>)}</div>
      {away.length > 0 && <p>{fmt(T.harbour.missing, { names: away.map((x) => x.name).join(", ") })}</p>}
      {s.crazy && s.rules.crazy === 1 && <Btn kind="brass" data-testid="boat-cards" onClick={() => setUi({ overlay: "cards" })}><Icon n="star" size={20} />{s.crazy.votes[p.id] === undefined ? T.spice.cards : T.spice.rules[s.crazy.cards[s.crazy.votes[p.id]]][0]}</Btn>}
      <Btn kind="main" className="ab-wide" data-testid="boat" onClick={() => aboard(s, p.id)}>{on ? T.harbour.out : T.harbour.in}</Btn>
    </div>
  );
}

/** The three things to do before the next round, in this order; the other windows are extras. */
const STEPS = ["office", "shop", "plan"] as const, EXTRAS = HARBOUR_WINDOWS.filter((o) => !(STEPS as readonly string[]).includes(o));
const TAB_ICON: Partial<Record<Overlay, IconName>> = { wardrobe: "smile", press: "mark", board: "book" };
const stepDone = (s: GameState, you: string) => [!s.quest || s.quest.taken, s.orders.length > 0, s.levers.includes(you)];
function aboard(s: GameState, you: string) { send({ t: "boat", on: !s.levers.includes(you) }); close(); }

const TITLE: Partial<Record<Overlay, keyof typeof T.harbour>> = { office: "office", shop: "shop", wardrobe: "wardrobe", press: "press", board: "board", plan: "boat" };
export function HarbourWindow() {
  const u = useUi(), s = u.state!, p = me(u), w = u.overlay, marks = useCount(s.marks, 400);
  if (!p || s.phase !== "harbour" || !HARBOUR_WINDOWS.includes(w)) return null;
  const go = (o: Overlay) => { game.sound?.play("click"); setUi({ overlay: o }); };
  const ready = stepDone(s, u.you);
  const tab = (o: Overlay, mark: ReactNode, name: string) => <button type="button" disabled={o === "wardrobe" && u.tour} title={o === "wardrobe" && u.tour ? T.tour.notHere : undefined} aria-current={w === o ? "page" : undefined} data-testid={`tab-${o}`} onClick={() => go(o)}>{mark}<span>{name}</span></button>;
  return (
    <div className={`ab-shade ${w === "wardrobe" ? "ab-mirror" : w === "press" && u.seated ? "ab-sitting" : ""}`}><Plate className="ab-harbour" label={T.harbour.title}>
      <nav className="ab-harbour-nav" aria-label={T.harbour.all}>
        <ol>{STEPS.map((o, i) => <li key={o}>{tab(o, <b className={`ab-step ${ready[i] ? "ab-done" : ""}`}>{ready[i] ? <Icon n="check" size={18} /> : i + 1}</b>, T.harbour.steps3[i])}</li>)}</ol>
        <p>{T.harbour.more}</p>
        <ul>{EXTRAS.map((o) => <li key={o}>{tab(o, <Icon n={TAB_ICON[o]!} size={22} />, T.harbour[TITLE[o]!] as string)}</li>)}</ul>
      </nav>
      <header><h2>{T.harbour[TITLE[w]!] as string}</h2>
        <span className="ab-marks" title={T.hud.marksLong}><Icon n="mark" size={24} /><b>{marks}</b><small>{T.hud.marks}</small></span>
        {w !== "plan" && <Btn kind="main" data-testid="board-now" onClick={() => aboard(s, u.you)}><Icon n="boat" size={22} />{s.levers.includes(u.you) ? T.harbour.out : T.harbour.in}</Btn>}
        <Btn kind="quiet" className="ab-x" aria-label={T.harbour.close} data-testid="harbour-close" onClick={close}><Icon n="close" size={24} /></Btn></header>
      <div className="ab-body">{w === "office" ? <Office s={s} /> : w === "shop" ? <Shop s={s} /> : w === "wardrobe" ? <Wardrobe s={s} p={p} /> : w === "press" ? <Press s={s} p={p} /> : w === "board" ? <Board s={s} /> : <Boat s={s} p={p} />}</div>
    </Plate></div>
  );
}

/** Small sign while walking around: where the trip goes, who is missing, and the plan. */
export function HarbourBar() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), overlay = useUi((u) => u.overlay), left = useLeft(250), watching = useUi((u) => u.watch), idle = useUi(waiting) && crewOf(s.players).some((x) => x.id !== you && !x.asleep);
  const code = useUi((u) => u.code), touch = useUi((u) => u.touch), figures = useUi((u) => u.figuresRead), paper = useUi((u) => u.paperRead);
  const awake = crewOf(s.players).filter((x) => !x.asleep), away = awake.filter((x) => !s.levers.includes(x.id)), now = game.world?.serverNow() ?? s.now, riding = !!s.departAt && now > s.departAt - TIMING.ride;
  const day = `${code}:${s.round}`; // the figures of the day come first, then the ship's paper
  const putPaperAway = () => { setUi({ paperRead: day }); if (!useUi.getState().touch) game.world?.input.lock(); };
  if (overlay !== "none" || watching) return null;
  const ready = stepDone(s, you), show = s.lastBill && s.round > 1 && paper !== `${code}:${s.round}` && !useUi.getState().tour;
  if (riding) return <p className="ab-boatline ab-big" role="status">{T.harbour.riding}</p>;
  return (
    <>
      {show && figures !== day ? <Plate className="ab-statsplate" label={fmt(T.dayStats.title, { n: s.day?.round ?? s.round - 1 })}><DayStats onNext={() => setUi({ figuresRead: day })} /></Plate> : null}
      {show && figures === day && touch ? <div className="ab-shade" data-testid="paper-shade" onClick={putPaperAway} /> : null}
      {show && figures === day ? <Keys on={putPaperAway} /> : null}
      {show && figures === day ? <Plate className="ab-fromplate ab-paper" label={T.day.title}><Btn kind="quiet" className="ab-x" aria-label={T.harbour.close} data-testid="paper-x" onClick={putPaperAway}><Icon n="close" size={24} /></Btn><DayReport onClose={putPaperAway} /><CloseHint /></Plate> : null}
      {!s.departAt && !(show && figures !== day) && !(show && figures === day) && !useUi.getState().tour ? <><WreckCard /><ErrandCard /></> : null}
      {!s.departAt && !(show && figures !== day) && !(show && figures === day) ? <CardsButton /> : null}
      <div className="ab-boatline"><b className="ab-next">{fmt(T.harbour.next, { n: s.round, section: sectionText(s.round)[0] })}</b>
        {s.departAt ? <span role="status">{fmt(T.harbour.casting, { n: Math.max(1, Math.ceil(s.departAt - TIMING.ride - now)) })}</span> : s.levers.length > 0 && away.length > 0 ? <span>{fmt(T.harbour.missing, { names: away.map((x) => x.name).join(", ") })}</span> : null}
        <ol className="ab-waysteps">{STEPS.map((o, i) => <li key={o}><button type="button" className={ready[i] ? "ab-done" : i === ready.indexOf(false) ? "ab-now" : ""} data-testid={`step-${o}`} onClick={() => { game.world?.input.unlock(); setUi({ overlay: o }); }}><b className={`ab-step ${ready[i] ? "ab-done" : ""}`}>{ready[i] ? <Icon n="check" size={16} /> : i + 1}</b>{T.harbour.steps3[i]}</button></li>)}</ol>
        {left > 0 && <span role="timer">{fmt(T.harbour.timeLeft, { t: clock(left) })}</span>}
        {idle && <Btn data-testid="watch-start" onClick={() => { game.world?.input.unlock(); game.world?.watchNext(); }}>{T.watch.start}</Btn>}
        <Btn kind="brass" className="ab-plan" aria-label={T.folder.map} data-testid="town" onClick={() => { game.world?.input.unlock(); setUi({ overlay: "book", folder: "map" }); }}><Icon n="map" size={20} /><span>{T.folder.map}</span></Btn>
        <Btn kind="brass" className="ab-plan" aria-label={T.harbour.all} data-testid="plan" onClick={() => { game.world?.input.unlock(); setUi({ overlay: s.levers.includes(you) ? "plan" : "office" }); }}><Icon n="boat" size={20} /><span>{T.harbour.all}</span></Btn></div>
    </>
  );
}
