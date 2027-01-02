import { useEffect, useRef, useState } from "react";
import { DayOver } from "./DayStats";
import { plainBill, crewOf, MARKS, nextBill, paidMarks, PART_IDS, partBill, ROUNDS, sectionOf, surplusMarks, type PartId } from "../../shared/balance";
import type { Offer } from "../../shared/protocol";
import { paydayMoney } from "../payday";
import { fmt, gameName, money, till, T, taskReward, taskText } from "../i18n";
import { me, setUi, useUi, waiting } from "../store";
import { game, leave, send } from "../game";
import { useCaps } from "../keys";
import { useSettings } from "../settings";
import { headlines } from "../day";
import { Icon } from "./icons";
import { Btn, Dot, Plate, useLeft } from "./parts";
import { QuestLine, sectionText } from "./Hud";
import { Album } from "./Album";
import { LastChance, Prizes } from "./Spice";

export function Briefing() {
  const s = useUi((u) => u.state)!, left = useLeft();
  return (
    <Plate className="ab-brief">
      <h1>{fmt(T.phases.briefingTitle, { n: s.round })}</h1>
      <p className="ab-place-name"><b>{sectionText(s.round)[0]}</b> {sectionText(s.round)[1]}</p>
      <p className="ab-big">{fmt(T.phases.briefingBill, { bill: s.bill })}</p>
      <p>{fmt(T.phases.till, { money: till(s) })}<br />{s.advance > 0 ? fmt(T.phases.advance, { amount: s.advance }) : T.phases.advanceNone}</p>
      <QuestLine full />
      <Tasks />
      <div className="ab-bar"><i style={{ transform: `scaleX(${Math.min(1, left / 9)})` }} /></div>
    </Plate>
  );
}
export function Tasks() {
  const s = useUi((u) => u.state)!;
  if (!s.tasks.length) return null;
  return <div className="ab-tasks"><h3>{T.phases.tasks} <small>{taskReward()}</small></h3><ul>{s.tasks.map((t) => <li key={t.id} className={t.done ? "ab-done" : ""}><Icon n={t.done ? "check" : "mark"} size={20} /><span>{taskText(t)}</span>{t.goal > 1 && !t.done && <b>{t.progress}/{t.goal}</b>}</li>)}</ul></div>;
}

/** The big payday lever. It can be dragged, tapped or used with the keyboard. */
function Lever({ done, onPull }: { done: boolean; onPull: () => void }) {
  const [k, set] = useState(0), start = useRef<number | null>(null), moved = useRef(false);
  const pull = () => { set(1); onPull(); };
  return (
    <button type="button" className={`ab-lever ${done ? "ab-pulled" : ""}`} disabled={done} aria-label={T.phases.lever} data-testid="lever"
      onPointerDown={(e) => { start.current = e.clientY; moved.current = false; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (start.current === null || done) return; const d = Math.max(0, Math.min(1, (e.clientY - start.current) / 130)); if (d > 0.08) moved.current = true; set(d); if (d >= 1) { start.current = null; pull(); } }}
      onPointerUp={() => { if (start.current !== null && moved.current) { if (k > 0.55) pull(); else set(0); } start.current = null; }}
      onClick={() => { if (!moved.current) pull(); }}>
      <svg viewBox="0 0 160 220" aria-hidden="true">
        <rect x="22" y="150" width="116" height="60" rx="16" fill="#8A5A36" stroke="#10202B" strokeWidth="6" />
        <path d="M80 186a60 60 0 0 0 0-120" fill="none" stroke="#D9A441" strokeWidth="14" />
        <g style={{ transform: `rotate(${(done ? 1 : k) * 118}deg)`, transformOrigin: "80px 166px", transition: start.current === null ? "transform .35s cubic-bezier(.3,1.6,.6,1)" : "none" }}>
          <path d="M80 166V54" stroke="#10202B" strokeWidth="24" strokeLinecap="round" /><path d="M80 166V54" stroke="#D9A441" strokeWidth="14" strokeLinecap="round" />
          <circle cx="80" cy="40" r="27" fill="#F2694B" stroke="#10202B" strokeWidth="6" /><path d="M66 32a18 18 0 0 1 14-10" stroke="#FFC2B0" strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>
        <circle cx="80" cy="166" r="17" fill="#D9A441" stroke="#10202B" strokeWidth="6" />
      </svg>
    </button>
  );
}

/** Two taps give a part of the own suit away; nobody else can do that for you. */
function PawnForBill({ missing }: { missing: number }) {
  const s = useUi((u) => u.state)!, p = useUi(me)!, [sure, setSure] = useState<PartId | "">("");
  const left = PART_IDS.filter((x) => !p.off.includes(x));
  if (!left.length || missing > s.bill * 0.6) return null;
  return (
    <div className="ab-pawnbill"><p>{T.phases.pawnTitle}</p><div className="ab-row">{left.map((x) => <Btn key={x} kind={sure === x ? "main" : "plain"} data-testid={`pawn-${x}`} onClick={() => { if (sure !== x) { setSure(x); return; } send({ t: "pawn", part: x }); setSure(""); }}>{sure === x ? T.phases.pawnSure : fmt(T.phases.pawnFor, { part: T.parts[x][0], amount: Math.min(missing, Math.round(plainBill(s.bill, s.rules) * partBill(x, s.players.length))) })}</Btn>)}</div></div>
  );
}

/** The best scenes of the round as small films. */
function Replay() {
  const round = useUi((u) => u.state!.round), all = useUi((u) => u.clips), clips = all.filter((c) => c.round === round), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let id = 0; const step = (t: number) => { box.current?.querySelectorAll("canvas").forEach((c, i) => { const f = clips[i]?.frames; if (f?.length) c.getContext("2d")!.drawImage(f[Math.min(f.length - 1, Math.floor((t / 1000) * 7) % (f.length + 4))], 0, 0); }); id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [clips.length]);
  if (!clips.length) return null;
  return <div className="ab-replay" data-testid="replay" ref={box} aria-label={T.replay.title}>{clips.map((c) => <figure key={c.kind}><canvas width={256} height={144} /><figcaption><b>{T.replay[c.kind]}</b> {c.name} {c.kind === "flight" ? fmt(T.replay.m, { n: Math.round(c.n) }) : `${c.kind === "win" ? "+" : "−"}${money(c.n)}`}</figcaption></figure>)}</div>;
}
export function Payday() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), left = useLeft();
  const awake = crewOf(s.players).filter((p) => !p.asleep), pulled = awake.filter((p) => s.levers.includes(p.id)).length, done = s.levers.includes(you);
  const cash = paydayMoney(s), k = Math.min(1, cash / Math.max(1, s.bill)), ok = cash >= s.bill, rest = cash - s.bill, section = sectionOf(s.round), pay = (n: number) => paidMarks(n, s.rules.difficulty, s.players.length), base = pay(MARKS.base[section]), bonus = pay(MARKS.base[section] + surplusMarks(cash, s.bill, section)) - base;
  const more = [...MARKS.surplus].reverse().find(([f]) => cash < s.bill * f), last = s.round >= ROUNDS && !s.rules.endless;
  const next = nextBill(s.bill, Math.max(0, rest), s.round + 1, s.rules.difficulty), plain = nextBill(s.bill, 0, s.round + 1, s.rules.difficulty);
  return (
    s.last && !s.paidAt ? <LastChance /> : s.paidAt ? <DayOver /> : <><Replay /><Plate className="ab-pay">
      <h1>{T.phases.paydayTitle}</h1>
      <p className="ab-small ab-risk" data-testid="pay-risk">{fmt(T.rules.riskLine, { level: T.rules.risks[s.rules.risk ?? 0] })}</p>
      <div className="ab-tube" role="img" aria-label={`${T.hud.box} ${money(cash)}, ${T.hud.bill} ${money(s.bill)}`}>
        <i style={{ transform: `scaleX(${k})` }} className={ok ? "ab-ok" : ""} /><b>{cash === s.money ? till(s) : money(cash)}</b><b>{money(s.bill)}</b>
      </div>
      <p className={`ab-big ${ok ? "ab-good" : "ab-bad"}`}>{ok ? fmt(T.phases.enough, { rest }) : fmt(T.phases.missing, { missing: -rest })}</p>
      {ok && <p className="ab-next">{!last && <span>{fmt(T.phases.nextBill, { bill: next })}{next !== plain ? ` ${fmt(T.phases.nextBillWhy, { bill: plain })}` : ""}</span>}<span>{bonus > 0 ? fmt(T.phases.bonus, { n: bonus }) : more ? fmt(T.phases.bonusNext, { money: Math.ceil(s.bill * more[0]), n: pay(MARKS.base[section] + more[1][section]) - base }) : ""}</span></p>}
      {!ok && <p>{s.lifebuoy ? T.phases.buoyLeft : T.phases.buoyGone}</p>}
      {!ok && !done && <PawnForBill missing={-rest} />}
      <Lever done={done} onPull={() => send({ t: "lever" })} />
      <p>{done ? T.phases.leverDone : T.phases.paydayHint}</p>
      <div className="ab-crewline">{awake.map((p) => <span key={p.id} className={s.levers.includes(p.id) ? "ab-on" : ""}><Dot color={p.color} />{p.name}</span>)}</div>
      <p className="ab-small" role="timer">{fmt(T.phases.pulled, { a: pulled, b: awake.length })}, {fmt(T.phases.secondsLeft, { n: Math.ceil(left) })}</p>
    </Plate></>
  );
}

/** What the last bill brought: every source of marks on its own line. */
export function MarksFrom({ onClose }: { onClose?: () => void }) {
  const s = useUi((u) => u.state)!, b = s.lastBill;
  if (!b) return null;
  const m = b.marks, rows = [["base", m.base], ["surplus", m.surplus], ["quest", m.quest], ["tasks", m.tasks], ["lucky", m.lucky], ["press", m.press], ["crazy", m.crazy ?? 0]] as [keyof typeof T.marksFrom, number][], sum = rows.reduce((n, [, v]) => n + v, 0);
  return (
    <div className="ab-from" data-testid="marks-from">
      <p>{b.buoy ? T.marksFrom.buoy : T.marksFrom.title}</p>
      <dl>{rows.filter(([k, v]) => v || k === "base").map(([k, v]) => <div key={k}><dt>{T.marksFrom[k]}</dt><dd>{v}</dd></div>)}<div className="ab-sum"><dt>{T.marksFrom.sum}</dt><dd><Icon n="mark" size={16} />{sum}</dd></div>{b.paid && <div><dt>{T.marksFrom.kept}</dt><dd>{money(b.surplus)}</dd></div>}</dl>
      {onClose && <Btn kind="brass" data-back data-testid="marks-close" onClick={onClose}>{T.table.next}</Btn>}
    </div>
  );
}
/** The ship's paper: five headlines about the round, the picture of the day and what the bill brought. */
export function DayReport({ onClose }: { onClose?: () => void }) {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), pic = useUi((u) => u.picture), d = s.day; if (!d) return <MarksFrom onClose={onClose} />;
  const h = headlines(d, s.players.map((p) => p.id)), who = (id: string) => s.players.find((p) => p.id === id), t = T.day, mine = h.photo?.pid === you, show = pic && pic.round === d.round && (pic.own ? mine : !h.photo || !mine) ? pic : null;
  const lines: [string, string, string | undefined, string][] = [
    ["win", t.win, h.win?.pid, h.win ? fmt(t.winText, { name: who(h.win.pid)!.name, amount: h.win.amount, game: gameName(h.win.game) }) : t.nobodyWin],
    ["loss", t.loss, h.loss?.pid, h.loss ? fmt(t.lossText, { name: who(h.loss.pid)!.name, amount: h.loss.amount, game: gameName(h.loss.game) }) : t.nobodyLoss],
    ["busy", t.busy, h.busy?.pid, h.busy ? fmt(h.busy.chores ? t.busyJobs : t.busyBets, { name: who(h.busy.pid)!.name, n: h.busy.chores || h.busy.bets }) : t.nobodyBusy],
    ["unlucky", t.unlucky, h.unlucky?.pid, h.unlucky ? fmt(t.unluckyText, { name: who(h.unlucky.pid)!.name, amount: h.unlucky.net }) : t.nobodyUnlucky],
  ];
  const name = h.photo ? who(h.photo.pid)!.name : "", caption = h.photo ? (mine && show ? fmt(t.photoBy, { name, amount: h.photo.amount }) : fmt(t.photoFar, { name })) : show ? t.photoAuto : t.photoNone;
  return (
    <div className="ab-daily" data-testid="day">
      <header><h2>{t.title}</h2><span>{fmt(t.issue, { n: d.round })}</span></header>
      <figure>{show ? <img src={show.src} alt="" width={640} height={360} /> : <div aria-hidden="true"><Icon n="medal" size={56} /></div>}<figcaption><b>{t.photo}</b> {caption}</figcaption></figure>
      <dl>{lines.map(([k, title, id, text]) => <div key={k} data-testid={`day-${k}`} data-pid={id}><dt>{title}</dt><dd>{id && <Dot color={who(id)!.color} size={16} />}{text}</dd></div>)}</dl>
      <MarksFrom onClose={onClose} />
    </div>
  );
}
/** For everybody who waits: look over somebody's shoulder. */
export function Watch() {
  const u = useUi(), cap = useCaps(), s = u.state, p = s?.players.find((x) => x.id === u.watch);
  if (!s || (u.overlay !== "none" && u.overlay !== "chat") || u.table) return null;
  if (p) return <div className="ab-watch" role="status" data-testid="watch"><Dot color={p.color} /><b>{fmt(T.watch.who, { name: p.name })}</b>{!u.touch && !u.pad && <small>{fmt(T.watch.hint, { key: cap("use") })}</small>}<Btn onClick={() => game.world?.watchNext()} data-testid="watch-next">{T.watch.next}</Btn><Btn kind="main" data-testid="watch-stop" onClick={() => game.world?.watch("")}>{T.watch.stop}</Btn></div>;
  return waiting(u) && s.phase !== "harbour" && s.players.some((x) => x.id !== u.you && !x.asleep) ? <div className="ab-watch ab-quietly"><Btn kind="brass" data-testid="watch-start" onClick={() => { game.world?.input.unlock(); game.world?.watchNext(); }}>{T.watch.start}</Btn></div> : null;
}
export const cartSum = (offers: Offer[]) => offers.filter((o) => o.state === "cart").reduce((n, o) => n + o.price, 0);

export function Finale() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), left = useLeft(), awake = crewOf(s.players).filter((p) => !p.asleep), mine = s.votes[you], pad = useUi((u) => u.pad);
  return (
    <div className="ab-finale ab-dock">
      <h1>{T.phases.finaleTitle}</h1>
      <p>{fmt(T.phases.finaleText, { money: till(s) })} <b>{T.phases.stand}</b></p>
      {!pad && ( // with a controller the figure walks: the two buttons on the floor are the way to choose
        <div className="ab-choice">
          <Btn kind="brass" aria-pressed={mine === false} className={mine === false ? "ab-chosen" : ""} data-testid="finale-pay" onClick={() => send({ t: "vote", coin: false })}><Icon n="boat" size={34} /><b>{T.phases.finalePay}</b><small>{T.phases.finalePayHint}</small></Btn>
          <Btn kind="main" aria-pressed={mine === true} className={mine === true ? "ab-chosen" : ""} data-testid="finale-all" onClick={() => send({ t: "vote", coin: true })}><Icon n="gear" size={34} /><b>{T.phases.finaleCoin}</b><small>{T.phases.finaleCoinHint}</small></Btn>
        </div>
      )}
      <p>{T.phases.finaleAll}</p>
      <div className="ab-crewline">{awake.map((p) => <span key={p.id} className={p.id in s.votes ? "ab-on" : ""}><Dot color={p.color} />{p.name}{p.id in s.votes && <small>{s.votes[p.id] ? T.phases.coinFor : T.phases.coinAgainst}</small>}</span>)}</div>
      <p className="ab-small" role="timer">{fmt(T.phases.finaleWait, { n: Math.ceil(left) })}</p>
    </div>
  );
}

/** The coin and the sinking ship are played by the 3D stage; here is only what is said about it. */
export function Scene() {
  const s = useUi((u) => u.state)!, r = s.coin?.result, [shown, show] = useState(false);
  useEffect(() => { if (r === undefined) { show(false); return; } const id = window.setTimeout(() => show(true), 650); return () => clearTimeout(id); }, [r]);
  if (s.phase === "sinking") return <div className="ab-caption" data-testid="sinking"><h1>{T.phases.sinking}</h1><p>{T.phases.sinkingText}</p></div>;
  return <div className={`ab-caption ${shown ? (r ? "ab-good" : "ab-bad") : ""}`} data-testid="coin" data-result={r === undefined ? "" : String(r)}><h1 key={String(shown)}>{shown ? (r ? T.phases.coinWon : T.phases.coinLost) : T.phases.coinUp}</h1><p>{shown ? money(s.money) : ""}</p></div>;
}

export function Result() {
  const s = useUi((u) => u.state)!, p = useUi(me), tucked = useUi((u) => u.tucked), pad = useUi((u) => u.pad), e = s.ending ?? "saved", host = s.players.find((x) => x.host), endless = useSettings((x) => x.endless), st = s.stats;
  const paid = Math.max(0, (e === "sunk" ? s.round - 1 : s.round) - (s.lifebuoy ? 0 : 1)), /* the lifebuoy paid nothing */ name = (id: string) => s.players.find((x) => x.id === id)?.name ?? "";
  const sums = Object.entries(s.sums).filter(([id]) => name(id)).sort((a, b) => b[1] - a[1]), top = sums[0], low = sums.at(-1);
  const rows: [string, string][] = [
    [T.result.rounds, s.rules.endless ? String(paid) : `${paid}/${ROUNDS}`], [T.rules.risk, T.rules.risks[s.rules.risk ?? 0]], [T.result.left, till(s)], [T.result.wagered, money(st.wagered)], [T.result.won, money(st.won)], [T.result.lost, money(st.lost)], [T.result.chores, money(st.chores)], [T.result.quests, String(st.quests)],
    ...(st.best > 0 ? [[T.result.best, fmt(T.result.bestBy, { amount: st.best, name: st.bestName, game: gameName(st.bestGame) })] as [string, string]] : []),
    ...(top && top[1] > 0 && s.players.length > 1 ? [[T.result.topWin, fmt(T.result.topBy, { name: name(top[0]), amount: top[1] })] as [string, string]] : []),
    ...(low && low[1] < 0 && s.players.length > 1 ? [[T.result.topLose, fmt(T.result.topBy, { name: name(low[0]), amount: low[1] })] as [string, string]] : []),
  ];
  const again = p?.host ? <Btn kind="main" data-testid="again" onClick={() => send({ t: "again" })}>{T.result.again}</Btn> : <p>{fmt(T.result.waitHost, { name: host?.name ?? "" })}</p>;
  if (tucked && !pad) return ( // first the scene itself: walk about in the grotto, the figures can wait
    <div className={`ab-ending ab-end-${e}`}>
      <h1 data-testid="ending" data-ending={e}>{T.endings[e][0]}</h1>
      <p>{T.endings[e][1]}</p>
      <div className="ab-row">{again}<Btn data-testid="balance" onClick={() => { setUi({ tucked: false }); game.world?.input.unlock(); }}>{T.result.show}</Btn></div>
    </div>
  );
  return (
    <Plate className={`ab-result ab-end-${e}`}>
      <h1 data-testid="ending" data-ending={e}>{T.endings[e][0]}</h1>
      <p className="ab-big">{T.endings[e][1]}</p>
      <p className="ab-quote">{T.creditorEnd[e]}</p>
      <Prizes />
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {s.rules.endless && endless.length > 0 && <><h3>{T.result.list}</h3><ol className="ab-toplist">{endless.map((x) => <li key={x.at}>{fmt(T.result.listRow, { n: x.round, money: x.money })}</li>)}</ol></>}
      <h3>{T.result.credits}</h3>
      <div className="ab-crewline">{s.players.map((x) => <span key={x.id} className="ab-on"><Dot color={x.color} />{x.name}</span>)}</div>
      <Album />
      <div className="ab-row">{again}{!pad && <Btn onClick={() => setUi({ tucked: true })}>{T.result.look}</Btn>}
        <Btn onClick={() => { leave(); setUi({ screen: "menu" }); game.world?.input.unlock(); }}>{T.result.leave}</Btn></div>
    </Plate>
  );
}
