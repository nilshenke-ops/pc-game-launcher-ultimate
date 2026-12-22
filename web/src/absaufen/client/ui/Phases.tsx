import { useRef, useState } from "react";
import { ITEM_PRICES, ITEMS, ROUNDS } from "../../shared/balance";
import { de, fmt, money } from "../i18n/de";
import { me, setUi, useUi } from "../store";
import { leave, send } from "../game";
import { Icon, ItemIcon } from "./icons";
import { Btn, Dot, Plate, useCount, useLeft } from "./parts";

export function Briefing() {
  const s = useUi((u) => u.state)!, left = useLeft();
  return (
    <Plate className="ab-brief">
      <h1>{fmt(de.phases.briefingTitle, { n: s.round })}</h1>
      <p className="ab-big">{fmt(de.phases.briefingBill, { bill: s.bill })}</p>
      <p>{fmt(de.phases.advance, { money: s.money })}</p>
      <Tasks />
      <div className="ab-bar"><i style={{ transform: `scaleX(${Math.min(1, left / 10)})` }} /></div>
    </Plate>
  );
}
export function Tasks() {
  const s = useUi((u) => u.state)!;
  if (!s.tasks.length) return null;
  return <div className="ab-tasks"><h3>{de.phases.tasks} <small>{de.phases.taskReward}</small></h3><ul>{s.tasks.map((t) => <li key={t.id} className={t.done ? "ab-done" : ""}><Icon n={t.done ? "check" : "mark"} size={20} /><span>{de.tasks[t.id]}</span>{t.goal > 1 && !t.done && <b>{t.progress}/{t.goal}</b>}</li>)}</ul></div>;
}

/** The big payday lever. It can be dragged, tapped or used with the keyboard. */
function Lever({ done, onPull }: { done: boolean; onPull: () => void }) {
  const [k, set] = useState(0), start = useRef<number | null>(null), moved = useRef(false);
  const pull = () => { set(1); onPull(); };
  return (
    <button type="button" className={`ab-lever ${done ? "ab-pulled" : ""}`} disabled={done} aria-label={de.phases.lever} data-testid="lever"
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

export function Payday() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), left = useLeft();
  const awake = s.players.filter((p) => !p.asleep), pulled = awake.filter((p) => s.levers.includes(p.id)).length, done = s.levers.includes(you);
  const k = Math.min(1, s.money / Math.max(1, s.bill)), ok = s.money >= s.bill;
  return (
    <Plate className="ab-pay">
      <h1>{de.phases.paydayTitle}</h1>
      <div className="ab-tube" role="img" aria-label={`${de.hud.box} ${money(s.money)}, ${de.hud.bill} ${money(s.bill)}`}>
        <i style={{ transform: `scaleX(${k})` }} className={ok ? "ab-ok" : ""} /><b>{money(s.money)}</b><b>{money(s.bill)}</b>
      </div>
      <p className={`ab-big ${ok ? "ab-good" : "ab-bad"}`}>{ok ? fmt(de.phases.enough, { rest: s.money - s.bill }) : fmt(de.phases.missing, { missing: s.bill - s.money })}</p>
      {!ok && <p>{s.lifebuoy ? de.phases.buoyLeft : de.phases.buoyGone}</p>}
      <Lever done={done} onPull={() => send({ t: "lever" })} />
      <p>{done ? de.phases.leverDone : de.phases.paydayHint}</p>
      <div className="ab-crewline">{awake.map((p) => <span key={p.id} className={s.levers.includes(p.id) ? "ab-on" : ""}><Dot color={p.color} />{p.name}</span>)}</div>
      <p className="ab-small" role="timer">{fmt(de.phases.pulled, { a: pulled, b: awake.length })}, {Math.ceil(left)} s</p>
    </Plate>
  );
}

export function Shop() {
  const s = useUi((u) => u.state)!, p = useUi(me), left = useLeft(), marks = useCount(s.marks, 400), done = !!p && s.levers.includes(p.id), full = (p?.items.length ?? 0) >= ITEMS.slots;
  return (
    <Plate className="ab-shop">
      <header><h1>{de.phases.shopTitle}</h1><span className="ab-marks"><Icon n="mark" size={24} /><b>{marks}</b><small>{de.hud.marks}</small></span></header>
      <p>{s.lastBill?.buoy ? de.phases.shopBuoy : fmt(de.phases.shopPaid, { marks: s.marks })}</p>
      <ul className="ab-goods">{s.offers.map((id) => { const price = ITEM_PRICES[id], can = s.marks >= price && !full && !done; return (
        <li key={id}><span className="ab-good-icon"><ItemIcon id={id} size={44} /></span><div><b>{de.items[id][0]}</b><p>{de.items[id][1]}</p></div>
          <Btn kind={can ? "main" : "plain"} disabled={!can} data-testid={`buy-${id}`} onClick={() => send({ t: "buy", item: id })} aria-label={`${de.items[id][0]} ${de.phases.buy}, ${price} ${de.hud.marks}`}>{full ? de.phases.pocketFull : s.marks < price ? de.phases.tooExpensive : de.phases.buy}<span className="ab-price"><Icon n="mark" size={16} />{price}</span></Btn></li>); })}
      </ul>
      <footer><div className="ab-pockets"><small>{de.phases.yours}</small>{[0, 1].map((i) => <span key={i} className={p?.items[i] ? "" : "ab-empty"} title={p?.items[i] ? de.items[p.items[i]][0] : ""}>{p?.items[i] ? <ItemIcon id={p.items[i]} size={28} /> : null}</span>)}</div>
        <p className="ab-small" role="timer">{fmt(de.phases.nextIn, { n: Math.ceil(left) })}</p>
        <Btn kind="brass" disabled={done} data-testid="shop-done" onClick={() => send({ t: "shopDone" })}>{done ? de.phases.shopWait : de.phases.shopDone}</Btn></footer>
    </Plate>
  );
}

export function Finale() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), left = useLeft(), awake = s.players.filter((p) => !p.asleep), open = awake.filter((p) => !s.levers.includes(p.id)).length, done = s.levers.includes(you);
  return (
    <Plate className="ab-finale">
      <h1>{de.phases.finaleTitle}</h1>
      <p className="ab-big">{fmt(de.phases.finaleText, { money: s.money })}</p>
      <Btn kind="main" className="ab-huge" disabled={done} data-testid="finale-all" onClick={() => send({ t: "lever" })}>{done ? (open ? fmt(de.phases.finaleYou, { n: open }) : de.table.running) : de.phases.finaleAll}</Btn>
      <p>{de.phases.finaleHint}</p>
      <div className="ab-crewline">{awake.map((p) => <span key={p.id} className={s.levers.includes(p.id) ? "ab-on" : ""}><Dot color={p.color} />{p.name}</span>)}</div>
      {open > 0 && <p className="ab-small" role="timer">{fmt(de.phases.finaleWait, { n: Math.ceil(left) })}</p>}
    </Plate>
  );
}

export function Result() {
  const s = useUi((u) => u.state)!, p = useUi(me), e = de.endings[s.ending ?? "saved"], host = s.players.find((x) => x.host);
  const paid = s.ending === "sunk" ? s.round - 1 : ROUNDS;
  const rows: [string, string][] = [[de.result.rounds, `${paid}/${ROUNDS}`], [de.result.left, money(s.money)], [de.result.wagered, money(s.stats.wagered)], [de.result.won, money(s.stats.won)], [de.result.chores, money(s.stats.chores)]];
  return (
    <Plate className={`ab-result ab-end-${s.ending}`}>
      <h1 data-testid="ending" data-ending={s.ending}>{e[0]}</h1>
      <p className="ab-big">{e[1]}</p>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="ab-row">{p?.host ? <Btn kind="main" data-testid="again" onClick={() => send({ t: "again" })}>{de.result.again}</Btn> : <p>{fmt(de.result.waitHost, { name: host?.name ?? "" })}</p>}
        <Btn onClick={() => { leave(); setUi({ screen: "menu" }); }}>{de.result.leave}</Btn></div>
    </Plate>
  );
}
