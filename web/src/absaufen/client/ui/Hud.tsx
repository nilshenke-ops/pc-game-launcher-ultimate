import { useEffect, useRef, useState } from "react";
import { TIMING } from "../../shared/balance";
import { clock, de, fmt, money } from "../i18n/de";
import { useSettings } from "../settings";
import { me, setUi, useUi } from "../store";
import { game, send } from "../game";
import { Icon, ItemIcon } from "./icons";
import { Btn, useCount, useLeft } from "./parts";

/** Water height inside the drawing: 0 = dry, 1 = lowest deck full. */
const fill = (left: number, phase: string) => (phase !== "round" ? (phase === "payday" ? 1 : 0) : left > TIMING.flood1At ? 0.12 * (1 - (left - 240) / 120) : left > TIMING.flood2At ? 0.12 + 0.4 * (1 - (left - 120) / 120) : 0.52 + 0.48 * Math.min(1, (120 - left) / 60));

function ShipGauge() {
  const phase = useUi((s) => s.state?.phase ?? "lobby"), aid = useSettings((s) => s.colorAid);
  const left = useLeft(400), f = fill(left, phase), y = 58 - f * 17;
  const [deck, setDeck] = useState(0);
  useEffect(() => { const id = window.setInterval(() => { const p = game.world?.position().y ?? 0; setDeck(p > 12 ? 3 : p > 6 ? 2 : p > 2.6 ? 1 : 0); }, 400); return () => clearInterval(id); }, []);
  const danger = phase === "round" && left < 120;
  return (
    <div className={`ab-ship ${danger ? "ab-danger" : ""}`} role="img" aria-label={`${de.hud.water}. ${phase === "round" ? fmt(de.hud.timeText, { t: clock(left) }) : ""}`}>
      <svg viewBox="0 0 120 66">
        <defs><clipPath id="ab-hull"><path d="M4 26h112l-9 27c-1.500 4-4 6-8 6H22c-4 0-7-2-9-6z" /></clipPath></defs>
        <path d="M30 26V9h60v17M42 9V2h9v7M66 9V2h9v7" fill="#D9A441" stroke="#10202B" strokeWidth="2.500" strokeLinejoin="round" />
        <g clipPath="url(#ab-hull)">
          <rect width="120" height="66" fill="#F6E7C8" />
          <g style={{ transform: `translateY(${y}px)`, transition: "transform .5s linear" }}><path className="ab-wave" d="M-20 2q5-4 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0V66H-20z" fill={danger ? "#F2694B" : "#2F7F79"} /></g>
        </g>
        <path d="M8 41h104" stroke="#10202B" strokeWidth="2" />
        <path d="M4 26h112l-9 27c-1.500 4-4 6-8 6H22c-4 0-7-2-9-6z" fill="none" stroke="#10202B" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="60" cy={[50, 33.5, 17.5, 5][deck]} r="4.500" fill="#10202B" stroke="#F6E7C8" strokeWidth="2" style={{ transition: "cy .3s" }} />
      </svg>
      {aid && phase === "round" && <b>{clock(left)}</b>}
    </div>
  );
}

function Till() {
  const s = useUi((u) => u.state)!;
  const shown = useCount(s.money), [dir, setDir] = useState("");
  const last = useRef(s.money);
  useEffect(() => { if (s.money === last.current) return; setDir(s.money > last.current ? "up" : "down"); last.current = s.money; const id = window.setTimeout(() => setDir(""), 900); return () => clearTimeout(id); }, [s.money]);
  const enough = s.money >= s.bill, locked = s.lockUntil > s.now;
  return (
    <div className="ab-till" data-testid="till" data-money={s.money} data-bill={s.bill} data-round={s.round} data-phase={s.phase}>
      <ShipGauge />
      <div className="ab-till-main">
        <div className={`ab-till-box ab-${dir || "still"}`}><span>{de.hud.box}</span><strong>{money(shown)}</strong>{locked && <Icon n="crown" size={16} label={de.hud.locked} />}</div>
        <div className={`ab-till-bill ${enough ? "ab-enough" : ""}`}><span className="ab-if-wide">{fmt(de.hud.round, { n: s.round })}</span><span className="ab-if-narrow">{fmt(de.hud.roundShort, { n: s.round })}</span><span>{de.hud.bill}</span><strong>{money(s.bill)}</strong>{enough && <Icon n="check" size={18} label={de.lobby.ready1} />}</div>
      </div>
      <div className={`ab-buoy ${s.lifebuoy ? "" : "ab-gone"}`} title={s.lifebuoy ? de.phases.buoyLeft : de.phases.buoyGone}><Icon n="buoy" size={30} label={s.lifebuoy ? de.phases.buoyLeft : de.phases.buoyGone} /></div>
    </div>
  );
}

function Notes() {
  const notes = useUi((s) => s.notes);
  const [, tick] = useState(0);
  useEffect(() => { const id = window.setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(id); }, []);
  const now = Date.now();
  return <ul className="ab-notes" aria-live="polite">{notes.filter((n) => now - n.at < 7000).map((n) => <li key={n.id} className={`ab-note-${n.kind}`}>{n.text}</li>)}</ul>;
}

function Prompt() {
  const { focus, table, choreHold, carrying, overlay, touch, pad, locked, state, explore } = useUi(), key = pad === "ps" ? "□" : pad ? "X" : de.prompts.key;
  if (!state || table || overlay !== "none") return null;
  if (choreHold) return <ChoreBar />;
  const seen = !locked && !touch && !pad && (state.phase === "round" || state.phase === "briefing" || (state.phase === "lobby" && explore));
  if (seen && !focus) return <p className="ab-prompt ab-soft">{de.prompts.click}</p>;
  if (carrying) return touch ? null : <p className="ab-prompt"><kbd>{pad === "ps" ? "L2" : pad ? "LT" : de.prompts.key}</kbd>{de.prompts.throw}</p>;
  if (!focus) return null;
  return (
    <p className={`ab-prompt ${focus.kind === "chore" && focus.blocked ? "ab-soft" : ""}`}>
      {!touch && <kbd>{key}</kbd>}<b>{focus.label}</b>{focus.kind === "chore" && <span>{focus.blocked ? focus.hint : `${touch ? "" : `${de.choreHold}, `}${focus.hint}`}</span>}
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
  return <div className="ab-prompt ab-chore"><b>{c ? de.chores[c.kind] : de.choreHold}</b><div className="ab-bar"><i style={{ transform: `scaleX(${k})` }} /></div></div>;
}

function Countdown() {
  const left = useLeft(100), phase = useUi((s) => s.state?.phase);
  if (phase !== "round" || left > 10 || left <= 0) return null;
  return <div className="ab-count" key={Math.ceil(left)} role="timer">{Math.ceil(left)}</div>;
}

function Items() {
  const p = useUi(me), touch = useUi((s) => s.touch), pad = useUi((s) => s.pad);
  if (!p?.items.length) return null;
  return (
    <div className="ab-items">{p.items.map((id, i) => (
      <button key={i} type="button" className="ab-item" title={de.items[id][1]} onClick={() => { const w = game.world; if (w) send({ t: "use", slot: i, yaw: w.input.yaw, pitch: w.input.pitch }); }}>
        <ItemIcon id={id} size={30} />{!touch && <kbd>{pad ? ["◂", "▸"][i] : i + 1}</kbd>}<span>{de.items[id][0]}</span>
      </button>))}
    </div>
  );
}

function Hint() {
  const { state, touch, pad, table, overlay } = useUi();
  const seen = useSettings((s) => s.hintsSeen), left = useLeft(1000);
  if (!state || state.phase !== "round" || table || overlay !== "none") return null;
  const gone = TIMING.round - left;
  const text = !seen.includes("walk") && gone < 9 ? (pad ? de.hints.walkPad : touch ? de.hints.walkTouch : de.hints.walk)
    : !seen.includes("table") && gone < 60 ? (pad ? fmt(de.hints.tablePad, { key: pad === "ps" ? "□" : "X" }) : touch ? de.hints.tableTouch : de.hints.table)
    : state.money < 10 ? de.hints.chore
    : !seen.includes("water") && left < 262 && left > 244 ? de.hints.water : "";
  return text ? <p className="ab-hint">{text}</p> : null;
}

export function Hud() {
  const { state, overlay, fps, underwater, talking, touch } = useUi();
  const showFps = useSettings((s) => s.fps);
  if (!state) return null;
  const inGame = state.phase !== "lobby" && state.phase !== "result";
  return (
    <>
      <div className={`ab-vignette ${underwater ? "ab-under" : ""}`} />
      {inGame && <Till />}
      {inGame && <Hint />}
      <Countdown />
      <Notes />
      {inGame && overlay === "none" && !touch && <i className="ab-cross" aria-hidden="true" />}
      <Prompt />
      {(state.phase === "round" || state.phase === "briefing") && <Items />}
      {talking && <p className="ab-talk"><Icon n="mic" size={22} />{de.hud.talk}</p>}
      {inGame && <Btn kind="quiet" className="ab-gear" aria-label={de.hud.settings} onClick={() => { game.world?.input.unlock(); setUi({ overlay: overlay === "menu" ? "none" : "menu" }); }}><Icon n="gear" size={28} /></Btn>}
      {showFps && <p className="ab-fps">{fps}</p>}
    </>
  );
}
