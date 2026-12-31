import { Night } from "./Errand";
import { useEffect, useRef, useState } from "react";
import { isSnack, SNACKS } from "../../shared/things";
import { MARKS, ROUNDS, sectionOf, SONG, TIMING, type OfferId } from "../../shared/balance";
import { questById, questInPercent } from "../../shared/quests";
import { clock, featText, fmt, gameName, happyBonus, money, till, questText, rewardText, short, T, taskText, thing } from "../i18n";
import { useCaps, walkKeys } from "../keys";
import { settings, useSettings } from "../settings";
import { canWatch, me, setUi, ui, useUi, walks } from "../store";
import { game, send } from "../game";
import { FLOOD } from "../../shared/balance";
import { FINALE_Y, hallOf } from "../../shared/level";
import { floodAt } from "../../shared/movement";
import { Icon, ItemIcon } from "./icons";
import { PlayBadge } from "./Tools";
import { Job } from "./Job";
import { Btn, Dot, useCount, useLeft } from "./parts";

/** Water height inside the drawing: 0 = dry, 1 = lowest deck full. `share` = part of the round that is left. */
const fill = (share: number, phase: string) => (phase === "payday" || phase === "sinking" ? 1 : phase !== "round" ? 0 : share > TIMING.flood1At ? 0.12 * ((1 - share) / (1 - TIMING.flood1At)) : share > TIMING.flood2At ? 0.12 + 0.4 * ((TIMING.flood1At - share) / (TIMING.flood1At - TIMING.flood2At)) : 0.52 + 0.48 * (1 - share / TIMING.flood2At));

function ShipGauge() {
  const s = useUi((u) => u.state)!, phase = s.phase, show = useSettings((x) => x.showTime);
  const left = useLeft(400), share = s.roundSeconds ? left / s.roundSeconds : 1, y = 58 - fill(share, phase) * 17;
  const [deck, setDeck] = useState(0);
  useEffect(() => { const id = window.setInterval(() => { const p = game.world?.position().y ?? 0; setDeck(p > FINALE_Y - 2 ? 4 : hallOf(p)); }, 400); return () => clearInterval(id); }, []);
  const danger = phase === "round" && share < TIMING.flood2At, text = s.rules.minutes ? clock(left) : T.hud.noClock, dry = left - floodAt(s.roundSeconds), soon = phase === "round" && s.rules.minutes > 0 && dry > 0 && dry <= FLOOD.warn;
  return (
    <div className={`ab-ship ${danger ? "ab-danger" : ""}`} role="img" aria-label={`${T.hud.water}. ${phase === "round" ? fmt(T.hud.timeText, { t: text }) : ""}`}>
      <svg viewBox="0 0 120 66">
        <defs><clipPath id="ab-hull"><path d="M4 26h112l-9 27c-1.500 4-4 6-8 6H22c-4 0-7-2-9-6z" /></clipPath></defs>
        <path d="M30 26V9h60v17M42 9V2h9v7M66 9V2h9v7" fill="#D9A441" stroke="#10202B" strokeWidth="2.500" strokeLinejoin="round" />
        <g clipPath="url(#ab-hull)">
          <rect width="120" height="66" fill="#F6E7C8" />
          <g style={{ transform: `translateY(${y}px)`, transition: "transform .5s linear" }}><path className="ab-wave" d="M-20 2q5-4 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0V66H-20z" fill={danger ? "#F2694B" : "#2F7F79"} /></g>
        </g>
        <path d="M7 36.500h106M10 47.500h100" stroke="#10202B" strokeWidth="1.600" />
        <path d="M4 26h112l-9 27c-1.500 4-4 6-8 6H22c-4 0-7-2-9-6z" fill="none" stroke="#10202B" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="60" cy={[53, 42, 31, 18, 5][deck]} r="4.500" fill="#10202B" stroke="#F6E7C8" strokeWidth="2" style={{ transition: "cy .3s" }} />
      </svg>
      {show && phase === "round" && <b data-testid="clock">{text}</b>}
      {soon && <em className="ab-soon" data-testid="flood-soon">{fmt(T.hud.floodSoon, { n: Math.ceil(dry) })}</em>}
    </div>
  );
}

function Till() {
  const s = useUi((u) => u.state)!;
  const shown = useCount(s.money), marks = useCount(s.marks, 400), [dir, setDir] = useState("");
  const last = useRef(s.money);
  useEffect(() => { if (s.money === last.current) return; setDir(s.money > last.current ? "up" : "down"); last.current = s.money; const id = window.setTimeout(() => setDir(""), 900); return () => clearTimeout(id); }, [s.money]);
  const enough = s.money >= s.bill, locked = s.lockUntil > s.now, round = s.phase === "round" || s.phase === "briefing";
  return (
    <div className="ab-till" data-testid="till" data-money={s.money} data-bill={s.bill} data-round={s.round} data-phase={s.phase} data-marks={s.marks}>
      {s.phase !== "harbour" && <ShipGauge />}
      <div className={`ab-till-box ab-${dir || "still"}`}><span className="ab-tag">{T.hud.box}</span><strong>{s.bank ? till(s) : money(shown)}</strong>{locked && <Icon n="crown" size={16} label={T.hud.locked} />}</div>
      <div className={`ab-till-bill ${enough ? "ab-enough" : ""}`}><span className="ab-tag">{T.hud.bill}</span><Icon n={enough ? "check" : "bill"} size={20} label={enough ? T.lobby.ready1 : T.hud.bill} /><strong>{money(s.bill)}</strong></div>
      {!round && <div className="ab-till-marks" title={T.hud.marksLong}><span className="ab-tag">{T.hud.marks}</span><Icon n="mark" size={22} label={T.hud.marksLong} /><b>{marks}</b></div>}
      {!round && <div className={`ab-buoy ${s.lifebuoy ? "" : "ab-gone"}`} title={s.lifebuoy ? T.phases.buoyLeft : T.phases.buoyGone}><Icon n="buoy" size={26} label={s.lifebuoy ? T.phases.buoyLeft : T.phases.buoyGone} /></div>}
      <Cash />
    </div>
  );
}
/** Every change of the till flies up with the name of whoever did it. */
function Cash() {
  const list = useUi((u) => u.cash), players = useUi((u) => u.state!.players), [, tick] = useState(0);
  useEffect(() => { if (!list.length) return; const id = window.setTimeout(() => tick((n) => n + 1), 2700); return () => clearTimeout(id); }, [list]);
  const now = Date.now();
  return <ul className="ab-cash" aria-hidden="true">{list.filter((c) => now - c.at < 2600).map((c) => <li key={c.id} className={c.n > 0 ? "ab-plus" : "ab-minus"}><Dot color={players.find((p) => p.id === c.pid)?.color ?? 0} />{c.name}<b>{c.n > 0 ? "+" : "−"}{money(Math.abs(c.n))}</b></li>)}</ul>;
}

/** Right edge, with more than one aboard: what each person has won or lost at the tables this round. */
function Board() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you);
  if (s.players.length < 2) return null;
  const rows = s.players.map((p) => ({ p, net: s.day?.rows[p.id]?.net ?? 0 })).sort((a, b) => b.net - a.net);
  return (
    <aside className="ab-board" data-testid="board" aria-label={T.hud.board}>
      <h2>{T.hud.board}</h2>
      <ol>{rows.map(({ p, net }) => (
        <li key={p.id} data-testid="board-row" data-net={net} className={`${net > 0 ? "ab-plus" : net < 0 ? "ab-minus" : ""} ${p.id === you ? "ab-me" : ""}`}>
          <Dot color={p.color} /><span>{p.name}</span><b>{net > 0 ? "+" : net < 0 ? "−" : ""}{money(Math.abs(net))}</b>
        </li>))}</ol>
    </aside>
  );
}

export function QuestLine({ full, short: brief }: { full?: boolean; short?: boolean }) {
  const q = useUi((u) => u.state?.quest);
  if (!q?.taken) return null;
  const d = questById(q.id)!, [name, text] = questText(q.id), k = Math.min(1, q.progress / d.goal), share = questInPercent(d);
  if (brief) return <p className={`ab-now-on ${q.done ? "ab-done" : ""}`} data-testid="quest" data-progress={q.progress} title={text}><Icon n={q.done ? "check" : "mark"} size={16} /><span>{name}</span><b>{share ? `${Math.floor(q.progress)}/${d.goal} %` : `${short(Math.floor(q.progress))}/${short(d.goal)}`}</b></p>;
  return (
    <div className={`ab-quest ${q.done ? "ab-done" : ""}`} data-testid="quest" data-progress={q.progress}>
      <p><Icon n={q.done ? "check" : "mark"} size={18} /><b>{name}</b><span>{q.reward}</span></p>
      {(full || !q.done) && <small>{text}</small>}
      <div className="ab-bar"><i style={{ transform: `scaleX(${k})` }} /></div>
      <small className="ab-quest-n">{share ? `${Math.floor(q.progress)} / ${d.goal} %` : `${short(Math.floor(q.progress))} / ${short(d.goal)}`}</small>
    </div>
  );
}
/** Right edge: one short line at a time. What runs out soon comes first, then the order, then the small jobs in turn. */
function Side() {
  const s = useUi((u) => u.state)!, table = useUi((u) => u.table), [turn, set] = useState(0);
  useEffect(() => { const id = window.setInterval(() => set((n) => n + 1), 6000); return () => clearInterval(id); }, []);
  if (table || s.phase !== "round") return null;
  const left = (t: number) => <b>{Math.ceil(t - s.now)} s</b>, event = s.event && s.event.until > s.now ? s.event : null, happy = s.happyGame && s.happyUntil > s.now ? s.tables.find((t) => t.id === s.happyGame) : null;
  const now = [
    event && <p key="event" className="ab-now-on" data-testid="now-event"><span>{T.events[event.id]}</span>{left(event.until)}</p>,
    s.lockUntil > s.now && <p key="lock" className="ab-now-on"><ItemIcon id="lock" size={20} /><span>{thing("lock")[0]}</span>{left(s.lockUntil)}</p>,
    ...s.auras.filter((a) => a.until > s.now).map((a) => <p key={a.kind + a.pid} className="ab-now-on"><ItemIcon id={a.kind as OfferId} size={20} /><span>{thing(a.kind as OfferId)[0]}</span>{left(a.until)}</p>),
    happy && <p key="happy" className="ab-happy">{gameName(happy.game)} +{happyBonus()}</p>,
  ].filter(Boolean);
  if (now.length) return <aside className="ab-side">{now[turn % now.length]}</aside>;
  if (s.quest?.taken && (!s.quest.done || !s.tasks.some((t) => !t.done))) return <aside className="ab-side"><QuestLine short /></aside>;
  const open = s.tasks.filter((t) => !t.done), t = open[turn % Math.max(1, open.length)];
  return t ? <aside className="ab-side"><p className="ab-now-on"><Icon n="mark" size={16} /><span>{taskText(t)}</span>{t.goal > 1 && <b>{t.progress}/{t.goal}</b>}</p></aside> : null;
}

/** One line under the till: news first, otherwise a tip. Wins and losses are not repeated here, they fly past as numbers. */
function Notes() {
  const notes = useUi((s) => s.notes), hint = useHint();
  const [, tick] = useState(0);
  useEffect(() => { const id = window.setInterval(() => tick((n) => n + 1), 500); return () => clearInterval(id); }, []);
  const now = Date.now(), live = notes.filter((n) => now - n.at < 5200), chat = live.filter((n) => n.kind === "chat").at(-1), rest = live.filter((n) => n.kind !== "chat"), n = rest.filter((x) => x.kind === "bad" && now - x.at < 2600).at(-1) ?? rest.at(-1);
  return (
    <ul className="ab-notes" aria-live="polite">
      {chat && <li key={chat.id} className="ab-note-chat">{chat.text}</li>}
      {n ? <li key={n.id} className={`ab-note-${n.kind}`}>{n.text}</li> : hint && !chat && <li key="hint" className="ab-hint">{hint}</li>}
    </ul>
  );
}

/** Important sounds as words, with the side they come from. */
function Captions() {
  const on = useSettings((s) => s.captions), list = useUi((u) => u.captions), [, tick] = useState(0);
  useEffect(() => {
    const sound = game.sound; if (!sound || !on) return;
    let n = 0;
    sound.heard = (name, side) => {
      const text = T.captions[name], now = Date.now(), old = ui().captions.filter((c) => now - c.at < 3200);
      if (!text) return;
      const same = old.find((c) => c.text === text);
      setUi({ captions: same ? old.map((c) => (c === same ? { ...c, side, at: now } : c)) : [...old, { id: ++n, text, side, at: now }].slice(-3) });
    };
    const id = window.setInterval(() => tick((x) => x + 1), 500);
    return () => { sound.heard = null; clearInterval(id); setUi({ captions: [] }); };
  }, [on]);
  const now = Date.now(), live = list.filter((c) => now - c.at < 3200);
  if (!on || !live.length) return null;
  return <ul className="ab-captions" data-testid="captions" aria-live="polite">{live.map((c) => <li key={c.id}>{c.side === -1 && <i>◄</i>}{c.side === 2 && <i>▼</i>}{c.text}{c.side === 1 && <i>►</i>}</li>)}</ul>;
}

/** Bubbles that burst one by one while the head is under water. */
function Air() {
  const air = useUi((u) => me(u)?.air);
  if (air === undefined) return null;
  return <div className={`ab-air ${air < 0.4 ? "ab-low" : ""}`} role="meter" aria-label={T.prompts.air} aria-valuenow={Math.round(air * 100)} aria-valuemin={0} aria-valuemax={100} data-testid="air"><b>{T.prompts.air}</b><span>{Array.from({ length: 6 }, (_, i) => <i key={i} className={i < Math.ceil(air * 6) ? "ab-on" : ""} />)}</span></div>;
}
/** Health: only there while something is missing. */
function Health() {
  const hp = useUi((u) => me(u)?.hp);
  if (hp === undefined) return null; const n = Math.max(1, Math.round(hp));
  return <div className={`ab-hp ${n < 35 ? "ab-low" : ""}`} role="meter" aria-label={T.city.health} aria-valuenow={n} aria-valuemin={0} aria-valuemax={100} data-testid="hp"><Icon n="heart" size={18} /><span><i style={{ width: `${n}%` }} /></span></div>;
}
function Prompt() {
  const u = useUi(), { focus, table, choreHold, carrying, overlay, touch, pad, locked, state } = u, cap = useCaps(), key = cap("use");
  if (!state || table || overlay !== "none" || state.ask?.to === u.you) return null;
  if (me(u)?.out) return state.phase === "round" ? <p className="ab-prompt" data-testid="drowned"><b>{T.prompts.drowned}</b><span>{canWatch(u) ? T.prompts.drownedWatch : ""}</span></p> : null;
  if (u.down) return <p className="ab-prompt" data-testid="getup">{!touch && <kbd>{cap("jump")}</kbd>}<b>{T.prompts.getup}</b></p>;
  if (u.job) return <Job />;
  if (choreHold) return <ChoreBar />;
  if (u.watch) return null;
  if (!locked && !touch && !pad && walks(u) && !focus) return <p className="ab-prompt ab-soft">{T.prompts.click}</p>;
  if (isSnack(u.hand) && !touch) return <p className="ab-prompt" data-testid="snack"><kbd>{focus ? cap("hand") : key}</kbd>{SNACKS[u.hand].drink ? T.prompts.drink : T.prompts.eat}<kbd>{cap("throw")}</kbd>{T.prompts.throw}{focus && <><kbd>{key}</kbd><b>{focus.label}</b></>}</p>;
  if (carrying && !focus) return touch ? null : <p className="ab-prompt">{u.hand === "squeaky" && <><kbd>{cap("hand")}</kbd>{T.prompts.squeeze}</>}<kbd>{key}</kbd>{T.prompts.putdown}<kbd>{cap("throw")}</kbd>{T.prompts.throw}</p>;
  if (!focus) return null;
  return (
    <p className={`ab-prompt ${focus.blocked ? "ab-soft" : ""}`} data-testid="prompt" data-kind={focus.kind} data-id={focus.id}>
      {!touch && <kbd>{key}</kbd>}<b>{focus.label}</b>{focus.hint && <span>{focus.hold ? `${T.choreHold}, ` : ""}{focus.hint}</span>}
    </p>
  );
}
function ChoreBar() {
  const s = useUi((u) => u.state)!, you = useUi((u) => u.you), c = s.chores.find((x) => x.by === you);
  const [k, set] = useState(0);
  useEffect(() => {
    let id = 0, start = 0;
    const step = () => { const now = game.world?.serverNow() ?? 0; if (c?.until) { start ||= now; set(Math.max(0, Math.min(1, (now - start) / Math.max(0.1, c.until - start)))); } id = requestAnimationFrame(step); };
    step(); return () => cancelAnimationFrame(id);
  }, [c?.id, c?.until]);
  return <div className="ab-prompt ab-chore"><b>{c ? T.chores[c.kind] : T.choreHold}</b><div className="ab-bar"><i style={{ transform: `scaleX(${k})` }} /></div></div>;
}

function Countdown() {
  const left = useLeft(100), s = useUi((u) => u.state);
  if (s?.phase !== "round" || !s.rules.minutes || left > 10 || left <= 0) return null;
  return <div className="ab-count" key={Math.ceil(left)} role="timer" aria-label={fmt(T.hud.lastSeconds, { n: Math.ceil(left) })}>{Math.ceil(left)}</div>;
}

function Items() {
  const p = useUi(me), { touch, pad, hand, state, near } = useUi(), cap = useCaps(), use = (slot: 0 | 1 | 2) => game.world?.useItem(slot);
  if (!p || !state) return null;
  const now = state.now, aura = state.auras.find((a) => a.pid === p.id && a.kind === "mic" && a.until > now), held = hand.startsWith("i_") ? (hand.slice(2) as OfferId) : null;
  return (
    <div className="ab-belt">
      {aura && <button type="button" className="ab-sing" style={{ animationDelay: `${-(SONG.beat / 2 + (game.world?.beatAge() ?? 0))}s` }} data-testid="sing" onClick={() => game.world?.sing()}><Icon n="note" size={24} /><span>{pad || touch ? T.hud.singPad : fmt(T.hud.sing, { key: cap("repeat") })}</span></button>}
      {(p.armed.some((a) => T.hud.armed[a]) || p.pets.length > 0) && <p className="ab-armed">{p.armed.filter((a) => T.hud.armed[a]).map((a) => <span key={a} role="img" aria-label={T.hud.armed[a]} title={T.hud.armed[a]}><ItemIcon id={a as OfferId} size={22} /></span>)}{p.pets.map((id) => <span key={id} role="img" aria-label={T.hud.pets[id]} title={T.hud.pets[id]}><ItemIcon id={id} size={22} /></span>)}</p>}
      {p.carriedBy?.length ? <p className="ab-armed"><span>{T.hud.carried}</span></p> : null}
      <div className="ab-items">
        {p.items.map((id, i) => (
          <div key={i} className="ab-slot">
            <button type="button" className="ab-item" data-testid={`item-${i}`} title={thing(id)[1]} onClick={() => use(i as 0 | 1)}><ItemIcon id={id} size={30} />{!touch && <kbd>{near && !pad ? "⇧ " : ""}{cap(i ? "item2" : "item1")}</kbd>}<span>{thing(id)[0]}</span></button>
            {touch && !hand && <button type="button" className="ab-tohand" aria-label={`${thing(id)[0]}: ${T.hud.hand}`} onClick={() => send({ t: "hand", slot: i })}><Icon n="hand" size={18} /></button>}
          </div>))}
        {held && <div className="ab-slot"><button type="button" className="ab-item ab-held" data-testid="held" title={thing(held)[1]} onClick={() => use(2)}><ItemIcon id={held} size={30} />{!touch && <kbd>{pad ? cap("hand") : "◑"}</kbd>}<span>{thing(held)[0]}</span></button>
          {touch && <button type="button" className="ab-tohand" aria-label={T.prompts.stow} onClick={() => send({ t: "stow" })}><Icon n="stow" size={18} /></button>}</div>}
      </div>
      {held && <p className="ab-held-text">{thing(held)[1]}</p>}
    </div>
  );
}

function useHint(): string {
  const { state, touch, pad, table, overlay, watch, tour } = useUi(), cap = useCaps();
  const seen = useSettings((s) => s.hintsSeen), left = useLeft(1000), t0 = useRef({ round: "", at: 0 });
  if (!state || watch || tour || (state.phase !== "round" && state.phase !== "harbour") || table || overlay !== "none") return "";
  const key = `${state.phase}${state.round}`; if (t0.current.round !== key) t0.current = { round: key, at: state.now };
  const gone = state.now - t0.current.at, first = state.round === 1;
  const walk = pad ? T.hints.walkPad : touch ? T.hints.walkTouch : fmt(T.hints.walk, { keys: walkKeys() });
  const text = state.phase === "harbour" ? (!first || state.departAt ? "" : gone < 8 ? walk : gone < 24 ? T.hints.harbour : "")
    : !seen.includes("table") && first && gone < 60 ? (touch && !pad ? T.hints.tableTouch : fmt(T.hints.table, { key: cap("use") }))
    : state.money < 10 ? T.hints.chore
    : state.orders.length > 0 && gone < 14 ? T.hints.delivery
    : !seen.includes("water") && state.roundSeconds && left < state.roundSeconds * (TIMING.flood1At + 0.06) && left > state.roundSeconds * TIMING.flood1At ? T.hints.water : "";
  return text || (state.phase === "round" && gone < 6 ? `${sectionText(state.round)[0]}. ${state.rules.endless ? fmt(T.hud.roundEndless, { n: state.round }) : fmt(T.hud.round, { n: state.round, m: ROUNDS })}` : "");
}

/** A pawned window in the helmet: a plaster over the left half, or only a narrow edge with the mild setting. */
function Plaster() {
  const p = useUi(me), s = useUi((u) => u.state);
  if (!p?.off.includes("eye") || !s || !["round", "briefing", "harbour"].includes(s.phase)) return null;
  return <div className={`ab-plaster ${p.mild ? "ab-mild" : ""}`} aria-hidden="true"><i /><i /></div>;
}
const Grain = () => (useSettings((c) => c.grain) ? <div className="ab-grain" aria-hidden="true" /> : null);
/** You look through the camera: a frame with corners that waits for a win. */
function Finder() {
  const on = useUi((u) => !!me(u)?.armed.includes("camera") && !u.table && u.overlay === "none");
  return on ? <div className="ab-finder" aria-hidden="true"><i /><i /><i /><i /><b /></div> : null;
}
function Flash() { const at = useUi((u) => u.flash); return at ? <div className={`ab-flash ${settings().lessShake ? "ab-soft-flash" : ""}`} key={at} aria-hidden="true" /> : null; }

/** A feat drops in at the top like a coin on a ribbon; several wait for their turn. */
export function FeatCard() {
  const id = useUi((u) => u.feats[0]);
  useEffect(() => { if (!id) return; const t = setTimeout(() => setUi({ feats: ui().feats.slice(1) }), 5200); return () => clearTimeout(t); }, [id]);
  if (!id) return null;
  const [name, text] = featText(id);
  return <div className="ab-feat" key={id} role="status" data-testid="feat" data-id={id}><Icon n="medal" size={44} /><div><small>{T.medals.got}</small><b>{name}</b><p>{text}</p><p className="ab-reward"><Icon n="star" size={18} />{fmt(T.medals.gotReward, { name: rewardText(id) })}</p></div></div>;
}

function Talking() { const l = useUi((u) => u.micLevel); return <p className="ab-talk" data-testid="talking"><Icon n="mic" size={22} />{T.hud.talk}<i style={{ transform: `scaleX(${0.08 + Math.min(1, l * 1.6) * 0.92})` }} /></p>; }

export function Hud() {
  const { state, overlay, fps, underwater, talking, touch } = useUi();
  const showFps = useSettings((s) => s.fps);
  if (!state) return null;
  const scene = state.phase === "coin" || state.phase === "sinking", inGame = state.phase !== "lobby" && state.phase !== "result" && !scene, moving = state.phase === "round" || state.phase === "briefing" || state.phase === "harbour";
  return (
    <>
      <Plaster />
      <Grain />
      <div className={`ab-vignette ${underwater ? "ab-under" : ""}`} />
      <Finder />
      <Flash />
      {inGame && <Till />}
      {inGame && <Board />}
      <Side />
      <Countdown />
      {!scene && <Notes />}
      {moving && overlay === "none" && !touch && <i className="ab-cross" aria-hidden="true" />}
      <Captions />
      <Prompt />
      <Air />
      <Night />
      {moving && <Health />}
      {moving && <Items />}
      {talking && <Talking />}
      {inGame && <Btn kind="quiet" className="ab-gear" aria-label={T.hud.settings} onClick={() => { game.world?.input.unlock(); setUi({ overlay: overlay === "menu" ? "none" : "menu" }); }}><Icon n="gear" size={28} /></Btn>}
      {inGame && <PlayBadge />}
      {showFps && <p className="ab-fps">{fps}</p>}
    </>
  );
}
export const sectionText = (round: number) => T.sections[sectionOf(round)];
export const taskPay = MARKS.task;
