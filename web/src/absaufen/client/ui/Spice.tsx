// The cards with the crazy rules, the shop for bets, the parlour for duels, the last chance, the secret task and the cups at the end.
import { useEffect, useRef, useState } from "react";
import { crewOf } from "../../shared/balance";
import type { GameState } from "../../shared/protocol";
import { DUEL, DUELS, HOUSE, needle, PEARLS, pearlsOf, tipFactor, type DuelKind, type DuelSide } from "../../shared/spice";
import { game, send } from "../game";
import { fmt, gameName, money, T } from "../i18n";
import { useCaps } from "../keys";
import { hitDuel } from "../duel";
import { me, setUi, useUi } from "../store";
import { Icon } from "./icons";
import { Btn, Dot, Plate, useLeft } from "./parts";

const ask = (m: object) => send({ t: "spice", ...m } as never), now = () => game.world?.serverNow() ?? 0;
const close = () => { setUi({ overlay: "none" }); game.world?.input.lock(); };
const Pearl = ({ n }: { n: number | string }) => <span className="ab-pearls"><i aria-hidden="true" />{n}</span>;
export const pidName = (s: GameState, pid: string) => (pid === HOUSE ? "Kuno" : s.players.find((p) => p.id === pid)?.name ?? "");

/** Three cards; a second tap takes the vote back. */
export function Cards() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), c = s.crazy, t = T.spice; if (!c || s.phase !== "harbour") return null; const draw = s.rules.crazy === 2;
  return (
    <section className="ab-crazycards" data-testid="cards"><h3>{t.cards}</h3><p className="ab-small">{draw ? t.cardsRandom : t.cardsHint}</p>
      <ul>{c.cards.map((id, i) => { const n = Object.values(c.votes).filter((v) => v === i).length, mine = c.votes[you] === i; return <li key={id}><button type="button" className={mine ? "ab-on" : ""} aria-pressed={mine} disabled={draw} data-testid={`card-${i}`} data-id={id} onClick={() => { game.sound?.play("click"); ask({ do: "card", n: i }); }}><b>{t.rules[id][0]}</b><span>{t.rules[id][1]}</span>{!draw && <small>{fmt(t.votes, { n })}</small>}</button></li>; })}</ul>
    </section>
  );
}
function Stake({ n, set, most }: { n: number; set: (n: number) => void; most: number }) {
  return <div className="ab-rule-row"><span>{T.spice.stake}</span><div className="ab-seg ab-seg-4" role="radiogroup" aria-label={T.spice.stake}>{PEARLS.stakes.map((k) => <button key={k} type="button" role="radio" aria-checked={n === k} disabled={k > most} data-testid={`stake-${k}`} onClick={() => { game.sound?.play("click"); set(k); }}>{k}</button>)}</div></div>;
}
function Bets({ s, you }: { s: GameState; you: string }) {
  const t = T.spice, purse = pearlsOf(s, you), mine = useUi((u) => u.mine.tip), alone = s.players.length < 2, [who, setWho] = useState(""), [n, setN] = useState(1), q = s.tip?.q, pick = alone ? you : who;
  if (!q) return null;
  return (
    <>
      <article className="ab-slip ab-tip"><h2>{alone ? t.me[q] : t.q[q]}</h2>
        {mine ? <p className="ab-stamp" data-testid="tip-mine">{fmt(t.betsPlaced, { name: pidName(s, mine.who), n: mine.n })}</p> : <>
          {!alone && <div className="ab-tip-crew" role="radiogroup">{s.players.filter((p) => p.id !== you).map((p) => <button key={p.id} type="button" role="radio" aria-checked={who === p.id} data-testid={`tip-${p.id}`} onClick={() => { game.sound?.play("click"); setWho(p.id); }}><Dot color={p.color} size={20} />{p.name}</button>)}</div>}
          <Stake n={n} set={setN} most={purse} /><p>{fmt(t.betsPay, { n: tipFactor(s.players.length) })}</p><Btn kind="main" disabled={!pick || purse < n} data-testid="tip-place" onClick={() => ask({ do: "tip", who: pick, n })}>{t.betsPlace}<Pearl n={n} /></Btn></>}
      </article>
      <p className="ab-small">{t.betsHint}</p>
      <div className="ab-swap"><p>{fmt(t.swapHint, { n: PEARLS.swap })}</p><Btn kind="brass" disabled={purse < PEARLS.swap} data-testid="swap" onClick={() => ask({ do: "swap" })}>{t.swap}<Pearl n={PEARLS.swap} /></Btn></div>
    </>
  );
}
function DuelDesk({ s, you }: { s: GameState; you: string }) {
  const t = T.spice, purse = pearlsOf(s, you), d = s.duel && s.duel.phase !== "over" ? s.duel : undefined, [kind, setKind] = useState<DuelKind>("quick"), [n, setN] = useState(1);
  if (d && d.phase === "wait") return (
    <div className="ab-duel-wait" data-testid="duel-wait"><h3>{t.kinds[d.kind][0]}</h3><p>{t.kinds[d.kind][1]}</p>
      {d.a.pid === you ? <><p className="ab-big">{t.duelWait}</p><div className="ab-row"><Btn kind="main" data-testid="duel-house" onClick={() => ask({ do: "house" })}>{s.players.some((p) => p.bot) ? fmt(t.duelJoin, { name: s.players.find((p) => p.bot)!.name, n: d.stake }) : t.duelHouse}</Btn><Btn data-testid="duel-cancel" onClick={() => ask({ do: "leave" })}>{t.duelCancel}</Btn></div></>
        : <Btn kind="main" className="ab-wide" disabled={purse < d.stake} data-testid="duel-join" onClick={() => ask({ do: "join" })}>{fmt(t.duelJoin, { name: pidName(s, d.a.pid), n: d.stake })}</Btn>}
    </div>);
  return (
    <>
      <p>{t.duelHint}</p>
      <ul className="ab-kinds" role="radiogroup">{DUELS.map((k) => <li key={k}><button type="button" role="radio" aria-checked={kind === k} data-testid={`duel-${k}`} onClick={() => { game.sound?.play("click"); setKind(k); }}><b>{t.kinds[k][0]}</b><span>{t.kinds[k][1]}</span></button></li>)}</ul>
      <Stake n={n} set={setN} most={purse} />
      <Btn kind="main" className="ab-wide" disabled={purse < n || !!d} data-testid="duel-open" onClick={() => ask({ do: "duel", kind, n })}>{t.duelOpen}<Pearl n={n} /></Btn>
    </>
  );
}
/** The windows of the two shops and of the stand with the cards. */
export function SpiceWindow() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), w = useUi((u) => u.overlay), t = T.spice; if (s.phase !== "harbour" || (w !== "cards" && w !== "bets" && w !== "duel")) return null;
  const title = w === "cards" ? T.rules.crazy : T.city.places[w];
  return (
    <div className="ab-shade"><Plate className={`ab-sport ab-spice ab-spice-${w}`} label={title}>
      <header><h2>{title}</h2>{w !== "cards" && <span className="ab-purse" data-testid="purse" data-n={pearlsOf(s, you)}>{fmt(t.purse, { n: pearlsOf(s, you) })}</span>}<Btn kind="quiet" className="ab-x" data-back aria-label={T.harbour.close} data-testid="spice-close" onClick={close}><Icon n="close" size={24} /></Btn></header>
      {w === "cards" ? <Cards /> : w === "bets" ? <Bets s={s} you={you} /> : <DuelDesk s={s} you={you} />}
      {w === "cards" && <Btn kind="main" data-testid="spice-done" onClick={close}>{T.lobby.done}</Btn>}
    </Plate></div>
  );
}

/** During a duel: score, what to do, the needle; spectators see the score as well. */
export function DuelHud() {
  const s = useUi((u) => u.state)!, d = s.duel, you = useUi((u) => u.you), cap = useCaps(), touch = useUi((u) => u.touch), overlay = useUi((u) => u.overlay), t = T.spice, bar = useRef<HTMLElement>(null), [, tick] = useState(0);
  const side = d?.b && (d.a.pid === you ? d.a : d.b.pid === you ? d.b : undefined), live = !!side && d!.phase !== "over";
  useEffect(() => { if (live && (overlay === "duel" || overlay === "cards" || overlay === "bets")) close(); }, [live, overlay]);
  useEffect(() => { if (!d?.b) return; let id = 0, last = 0; const step = (at: number) => { if (bar.current) bar.current.style.left = `${needle(now() - d.at) * 100}%`; if (at - last > 200) { last = at; tick((n) => n + 1); } id = requestAnimationFrame(step); }; id = requestAnimationFrame(step); return () => cancelAnimationFrame(id); }, [d?.b?.pid, d?.at, d]);
  if (!d?.b || (!side && !game.world?.nearDuel())) return null;
  const row = (x: DuelSide, c: string) => <div className={`${c} ${x.pid === you ? "ab-me" : ""}`}><b>{pidName(s, x.pid)}</b><output>{d.winner === x.pid ? "★" : x.won}</output></div>;
  const left = Math.ceil(d.at - now()), result = (x: DuelSide) => (d.kind === "quick" ? (x.foul ? t.early : x.ms !== undefined ? `${x.ms} ms` : "–") : x.dice ? String(x.dice[0] + x.dice[1]) : ""), best = d.phase === "show" && d.kind !== "arm" ? ((v: (x: DuelSide) => number) => (v(d.a) === v(d.b!) ? null : v(d.a) > v(d.b!) ? d.a : d.b!))((x) => (d.kind === "dice" ? x.dice![0] + x.dice![1] : x.foul ? -1e9 : d.a.foul || d.b!.foul ? 1 : -(x.ms ?? 1e8))) : null;
  const word = d.phase === "count" ? String(Math.max(1, left)) : d.phase === "over" ? `★ ${pidName(s, d.winner!)}` : d.phase === "show" ? (d.kind === "arm" ? "" : best ? fmt(t.winner, { name: pidName(s, best.pid) }) : t.level) : !side ? "" : d.kind === "quick" ? (d.phase === "play" ? (side.ms === undefined ? t.go : "") : t.calm) : d.kind === "dice" ? (side.dice ? "" : t.roll) : "";
  return (
    <div className={`ab-duel ${side ? "ab-duel-live" : ""}`} data-testid="duel" data-phase={d.phase} data-kind={d.kind} data-you={side?.won ?? ""}>
      <div className="ab-sport-score">{row(d.a, "ab-side-a")}{row(d.b, "ab-side-b")}</div>
      {word && <p className={`ab-duel-word ${word.length > 14 ? "ab-long" : ""} ${d.phase === "play" && d.kind === "quick" ? "ab-go" : ""}`} key={word} data-testid="duel-word">{word}</p>}
      {d.phase === "show" && d.kind !== "arm" && <p className="ab-duel-ms"><span>{result(d.a)}</span><span>{result(d.b)}</span></p>}
      {d.kind === "arm" && (d.phase === "play" || d.phase === "show") && <><div className="ab-duel-tilt" aria-hidden="true"><i style={{ width: `${50 - d.tilt * 50}%` }} /></div>{side && d.phase === "play" && <div className={`ab-duel-needle ${side.at !== undefined && now() - side.at < DUEL.rest ? "ab-rest" : ""}`} data-testid="duel-needle"><em /><i ref={bar as never} /></div>}</>}
      {live && d.phase !== "show" && <p className="ab-duel-tip">{d.phase === "play" && d.kind === "arm" ? t.grip : t.kinds[d.kind][1]}{!touch && <> <kbd>{cap("use")}</kbd></>}</p>}
      {live && touch && <button type="button" className="ab-btn ab-main ab-duel-hit" data-testid="duel-hit" onPointerDown={(e) => { e.preventDefault(); hitDuel(); }}>{d.kind === "dice" ? t.roll : t.go}</button>}
    </div>
  );
}

/** Everybody at one lever, and the chance in big figures. */
export function LastChance() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), left = useLeft(), l = s.last!, t = T.spice, awake = crewOf(s.players).filter((p) => !p.asleep), done = s.levers.includes(you), pct = Math.round(l.chance * 100);
  const word = l.won === undefined ? (l.at === undefined ? t.lastTitle : t.lastSpin) : l.won ? t.lastWon : t.lastLost;
  return (
    <div className={`ab-finale ab-dock ab-last ${l.won === undefined ? "" : l.won ? "ab-good" : "ab-bad"}`} data-testid="last" data-chance={pct} data-won={l.won === undefined ? "" : String(l.won)}>
      <h1>{word}</h1>
      {l.at === undefined && <><p>{fmt(t.lastText, { missing: money(Math.max(0, s.bill - s.money)), chance: pct })}</p>
        <Btn kind="main" className="ab-last-pull" disabled={done} data-testid="last-pull" onClick={() => send({ t: "lever" })}><b>{pct} %</b><span>{done ? T.phases.leverDone : t.lastPull}</span></Btn>
        <div className="ab-crewline">{awake.map((p) => <span key={p.id} className={s.levers.includes(p.id) ? "ab-on" : ""}><Dot color={p.color} />{p.name}</span>)}</div>
        <p className="ab-small" role="timer">{fmt(T.phases.secondsLeft, { n: Math.ceil(left) })}</p></>}
    </div>
  );
}

/** During the round: today's rule and the own secret, small at the edge. */
export function SpiceLine() {
  const s = useUi((u) => u.state)!, spy = useUi((u) => u.mine.spy), table = useUi((u) => u.table), t = T.spice, c = s.crazy, rule = c?.rule; if (table || (s.phase !== "round" && s.phase !== "briefing") || (!rule && !spy)) return null;
  return (
    <aside className="ab-spiceline">
      {rule && <p data-testid="crazy" data-rule={rule} title={t.rules[rule][1]}><Icon n="star" size={16} /><b>{t.rules[rule][0]}</b><small>{c!.game ? fmt(t.favourite, { game: gameName(c!.game) }) : t.rules[rule][1]}</small></p>}
      {spy && <p className={spy.done ? "ab-done" : ""} data-testid="spy" data-id={spy.id} data-done={spy.done} title={t.spyHint}><Icon n={spy.done ? "check" : "smile"} size={16} /><b>{t.spy}</b><small>{spy.done ? t.spyDone : t.tasks[spy.id]}{!spy.done && spy.n > 0 ? ` (${spy.n})` : ""}</small></p>}
    </aside>
  );
}
/** In the evening: what was secret all day. */
export function Revealed() {
  const s = useUi((u) => u.state)!, r = s.reveal, t = T.spice; if (!r || (!r.tips.length && !r.spies.length)) return null; const who = (id: string) => s.players.find((p) => p.id === id);
  return (
    <section className="ab-reveal" data-testid="reveal"><h3>{t.reveal}</h3><ul>
      {r.spies.filter((x) => who(x.pid)).map((x) => <li key={x.pid} className={x.done ? "ab-good" : "ab-off"}><Dot color={who(x.pid)!.color} /><b>{who(x.pid)!.name}</b><span>{t.tasks[x.id]}</span>{x.done && <em><Icon n="check" size={16} /><Pearl n={`+${PEARLS.spy}`} /></em>}</li>)}
      {r.q && r.tips.filter((x) => who(x.pid) && who(x.who)).map((x) => <li key={`t${x.pid}`} className={x.paid > x.n ? "ab-good" : "ab-off"}><Dot color={who(x.pid)!.color} /><span>{fmt(t.tipRow, { name: who(x.pid)!.name, n: x.n, who: who(x.who)!.name })}</span>{x.paid > 0 && <em>{fmt(t.tipBack, { n: x.paid })}</em>}</li>)}
    </ul></section>
  );
}
/** The very end: a cup for everybody. */
export function Prizes() {
  const s = useUi((u) => u.state)!, t = T.spice; if (!s.prizes?.length) return null; const cash = ["gold", "jackpot", "sinker", "unlucky"];
  return <section className="ab-prizes" data-testid="prizes"><h3>{t.prizes}</h3><ul>{s.prizes.filter((x) => s.players.some((p) => p.id === x.pid)).map((x) => { const p = s.players.find((q) => q.id === x.pid)!; return <li key={x.id + x.pid} data-id={x.id} data-pid={x.pid}><Icon n="medal" size={34} /><div><b>{t.prize[x.id][0]}</b><p><Dot color={p.color} />{p.name}</p><small>{fmt(t.prize[x.id][1], { n: cash.includes(x.id) ? money(x.n) : x.n })}</small></div></li>; })}</ul></section>;
}
/** In the harbour: nobody should miss the cards. */
export function CardsButton() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), p = useUi(me); if (!s.crazy || s.rules.crazy !== 1 || !p || useUi.getState().tour) return null; const mine = s.crazy.votes[you], id = mine === undefined ? undefined : s.crazy.cards[mine];
  return <Btn kind="brass" className={`ab-crazybtn ${id ? "ab-chosen" : ""}`} aria-label={T.spice.cards} data-testid="cards-open" onClick={() => { game.world?.input.unlock(); setUi({ overlay: "cards" }); }}><Icon n="star" size={20} /><span>{id ? T.spice.rules[id][0] : T.spice.cards}</span></Btn>;
}
