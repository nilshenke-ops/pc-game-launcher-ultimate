import { useEffect, useRef, useState } from "react";
import { EMOTES, isDuet } from "../../shared/balance";
import { forgetTrouble } from "../graphics";
import { fmt, gameName, money, T } from "../i18n";
import { PARTS } from "../../shared/balance";
import { language, useSettings, type Quality } from "../settings";
import { canWatch, me, setUi, useUi } from "../store";
import { game, join, leave, send } from "../game";
import { savedSession } from "../net";
import { playerName } from "../../../lib/play-online";
import { EmoteIcon, Icon } from "./icons";
import { moveFocus } from "./pad";
import { Btn, Dot, Plate } from "./parts";
import { Tasks } from "./Phases";
import { CrewTools, RoomLock } from "./Crew";

const close = () => { setUi({ overlay: "none" }); game.world?.input.lock(); };

function Slider({ label, value, min = 0, max = 1, step = 0.05, unit, set }: { label: string; value: number; min?: number; max?: number; step?: number; unit?: (v: number) => string; set: (v: number) => void }) {
  return <label className="ab-slider"><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} /><output>{unit ? unit(value) : `${Math.round(value * 100)} %`}</output></label>;
}
const Check = ({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) => <label className="ab-check"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} /><i aria-hidden="true"><Icon n="check" size={18} /></i><span>{label}</span></label>;

export function SettingsMenu() {
  const c = useSettings(), { state, voice, links, muted, volumes, touch, you, solo } = useUi(), [sure, setSure] = useState(false), t = T.settings, p = useUi(me);
  const inRun = state && state.phase !== "lobby" && state.phase !== "result";
  return (
    <div className="ab-shade"><Plate className="ab-settings" label={t.title}>
      <header><h2>{t.title}</h2>{p && <Btn kind="quiet" onClick={() => { if (sure) leave(); else setSure(true); }}><Icon n="door" size={20} />{sure ? t.leaveSure : t.leave}</Btn>}<Btn kind="main" data-testid="resume" onClick={close}>{t.resume}</Btn></header>
      <div className="ab-cols">
        <div>
          {inRun && <Tasks />}
          <h3>{t.sound}</h3>
          <Slider label={t.music} value={c.music} set={(v) => c.set({ music: v })} /><Slider label={t.effects} value={c.effects} set={(v) => { c.set({ effects: v }); game.sound?.play("chips"); }} /><Slider label={t.voices} value={c.voices} set={(v) => c.set({ voices: v })} />
          <h3>{t.view}</h3>
          <div className="ab-seg" role="radiogroup" aria-label={t.quality}>{(["auto", "low", "medium", "high"] as (Quality | "auto")[]).map((q) => <button key={q} type="button" role="radio" aria-checked={c.quality === q} onClick={() => { forgetTrouble(); c.set({ quality: q }); }}>{t.qualities[q]}</button>)}</div>
          <Slider label={t.fov} value={c.fov} min={65} max={100} step={1} unit={(v) => `${v}°`} set={(v) => c.set({ fov: v })} />
          <Slider label={t.mouse} value={c.mouse} min={0.2} max={3} step={0.1} unit={(v) => v.toLocaleString(language() === "en" ? "en-GB" : "de-DE", { minimumFractionDigits: 1 })} set={(v) => c.set({ mouse: v })} />
          <div className="ab-seg ab-seg-2" role="radiogroup" aria-label={t.language}>{(["de", "en"] as const).map((l) => <button key={l} type="button" role="radio" lang={l} aria-checked={language() === l} data-testid={`lang-${l}`} onClick={() => c.set({ lang: l })}>{t.languages[l]}</button>)}</div>
          <Check label={t.showTime} on={c.showTime} set={(v) => c.set({ showTime: v })} /><Check label={t.mild} on={c.mild} set={(v) => { c.set({ mild: v }); if (p) send({ t: "mild", on: v }); }} />
          <Check label={t.easyJobs} on={c.easyJobs} set={(v) => c.set({ easyJobs: v })} />
          <Check label={t.shake} on={c.lessShake} set={(v) => c.set({ lessShake: v })} /><Check label={t.colorAid} on={c.colorAid} set={(v) => c.set({ colorAid: v })} /><Check label={t.invert} on={c.invert} set={(v) => c.set({ invert: v })} /><Check label={t.fps} on={c.fps} set={(v) => { c.set({ fps: v }); setUi({ fps: 0 }); }} />
        </div>
        <div>
          {!solo && <><h3>{t.voice}</h3>
          <p>{voice === "on" ? (c.openMic ? t.voiceOnOpen : t.voiceOn) : voice === "denied" ? t.voiceDenied : t.voiceOff}</p>
          <Btn kind={voice === "on" ? "plain" : "brass"} onClick={() => { if (voice === "on") game.world?.voice.disable(); else void game.world?.voice.enable(); }}><Icon n="mic" size={20} />{voice === "on" ? t.voiceDisable : t.voiceEnable}</Btn>
          {voice === "on" && <Mic />}
          {voice === "on" && Object.values(links).includes("failed") && <p className="ab-bad" role="status" data-testid="voice-help">{t.voiceHelp}</p>}</>}
          {state && state.players.length > 1 && <><h3>{t.crew}</h3><RoomLock /><ul className="ab-list">{state.players.filter((x) => x.id !== you).map((x) => { const m = muted.includes(x.id); return <li key={x.id}><Dot color={x.color} size={20} /><b>{x.name}</b>{voice === "on" && links[x.id] && <small className={links[x.id] === "failed" ? "ab-bad" : ""}>{t.voiceState[links[x.id]]}</small>}<Btn kind="quiet" aria-pressed={m} onClick={() => setUi({ muted: m ? muted.filter((i) => i !== x.id) : [...muted, x.id] })}><Icon n={m ? "mute" : "sound"} size={20} />{m ? t.unmute : t.mute}</Btn><CrewTools p={x} />{voice === "on" && !m && <Slider label={fmt(t.loud, { name: x.name })} value={volumes[x.id] ?? 1} max={2} set={(v) => setUi({ volumes: { ...volumes, [x.id]: v } })} />}</li>; })}</ul></>}
          {!touch && <><h3>{t.controls}</h3><dl className="ab-keys">{t.keys.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></>}
          <h3>{t.pad}</h3><p>{t.padHint}</p><dl className="ab-keys">{t.padKeys.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </div>
    </Plate></div>
  );
}

/** Level, choice of microphone and how it opens. */
function Mic() {
  const c = useSettings(), t = T.settings, { micLevel, mics, talking } = useUi();
  return (
    <div className="ab-mic">
      <div className="ab-level" role="meter" aria-label={t.micLevel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(micLevel * 100)} data-testid="mic-level"><Icon n="mic" size={18} /><i className={talking ? "ab-on" : ""} style={{ transform: `scaleX(${Math.min(1, micLevel * 1.6)})` }} /></div>
      {mics.length > 0 && <label className="ab-pick"><span>{t.micWhich}</span><select value={c.mic} data-testid="mic-pick" onChange={(e) => void game.world?.voice.choose(e.target.value)}>{!mics.some((m) => m.id === "") && <option value="">{t.micUsual}</option>}{mics.map((m, i) => <option key={m.id || "usual"} value={m.id}>{m.name || `${t.micWhich} ${i + 1}`}</option>)}</select></label>}
      <Check label={t.micOpen} on={c.openMic} set={(v) => { c.set({ openMic: v }); game.world?.voice.talk(false); }} />
      {!c.openMic && <Check label={t.micToggle} on={c.talkToggle} set={(v) => c.set({ talkToggle: v })} />}
      <p className="ab-small">{t.voicePrivate}</p>
    </div>
  );
}

/** Twenty gestures and the pointer. Arrow keys, Tab, the controller cross and tapping all work. */
export function EmoteWheel() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!useUi.getState().touch) box.current?.querySelector("button")?.focus({ preventScroll: true }); }, []);
  const arrow = (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { e.preventDefault(); e.stopPropagation(); moveFocus(box.current!, d[0], d[1]); }
  };
  return (
    <div className="ab-shade ab-clear" onClick={close}><div className="ab-gestures" ref={box} role="menu" aria-label={T.emoteWheel.title} onKeyDown={arrow} onClick={(e) => e.stopPropagation()}>
      {EMOTES.map((e) => <button key={e} type="button" role="menuitem" className={isDuet(e) ? "ab-duet" : ""} data-testid={`emote-${e}`} title={isDuet(e) ? T.duet.two : undefined} onClick={() => game.world?.emote(e)}><EmoteIcon id={e} size={34} /><span>{T.emotes[e]}</span></button>)}
      <button type="button" role="menuitem" className="ab-ping" onClick={() => { game.world?.action("ping"); close(); }}><Icon n="ping" size={34} /><span>{T.emoteWheel.ping}</span></button>
      <p>{T.duet.two}</p>
    </div></div>
  );
}

export function Chat() {
  const [text, set] = useState(""), ref = useRef<HTMLInputElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <form className="ab-chat" onSubmit={(e) => { e.preventDefault(); if (text.trim()) send({ t: "chat", text: text.trim() }); close(); }}>
      <input ref={ref} value={text} maxLength={200} placeholder={T.chat.placeholder} aria-label={T.chat.placeholder} onChange={(e) => set(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") close(); }} onBlur={() => window.setTimeout(() => setUi({ overlay: "none" }), 150)} />
      <Btn kind="main" type="submit" onClick={undefined}>{T.chat.send}</Btn>
    </form>
  );
}

/** Who staked where and what came of it, newest first, and everybody's balance. */
export function Book() {
  const s = useUi((u) => u.state)!, sums = Object.entries(s.sums).map(([id, n]) => ({ p: s.players.find((x) => x.id === id), n })).filter((x) => x.p).sort((a, b) => b.n - a.n), sign = (n: number) => `${n > 0 ? "+" : ""}${money(n)}`;
  const you = useUi((u) => u.you), others = canWatch() ? s.players.filter((p) => p.id !== you && !p.asleep) : [];
  const eyes = others.length > 0 && <div className="ab-row ab-eyes"><b>{T.watch.start}</b>{others.map((p) => <Btn key={p.id} kind="quiet" data-testid={`watch-${p.name}`} onClick={() => { close(); game.world?.watch(p.id); }}><Dot color={p.color} size={18} />{p.name}</Btn>)}</div>;
  if (!s.book.length && !sums.length) return <>{eyes}<p>{T.hud.bookEmpty}</p></>;
  return (
    <div className="ab-book" data-testid="book">
      {eyes}
      {sums.length > 0 && <><h3>{T.hud.bookSums}</h3><ul className="ab-list">{sums.map(({ p, n }) => <li key={p!.id}><Dot color={p!.color} size={18} /><b>{p!.name}</b><span className={n >= 0 ? "ab-good" : "ab-bad"}>{sign(n)}</span></li>)}</ul></>}
      <table><tbody>{s.book.map((b) => <tr key={b.n}><td>{Math.floor(b.at / 60)}:{String(b.at % 60).padStart(2, "0")}</td><td>{b.name}</td><td>{gameName(b.game)}</td><td className={b.net > 0 ? "ab-good" : b.net < 0 ? "ab-bad" : ""}>{sign(b.net)}</td></tr>)}</tbody></table>
    </div>
  );
}
export function BookSheet() {
  return <div className="ab-shade" onClick={close}><div onClick={(e) => e.stopPropagation()}><Plate className="ab-how ab-booksheet" label={T.hud.bigBooks}><header><h2>{T.hud.bigBooks}</h2><Btn kind="main" data-back data-testid="book-close" onClick={close}>{T.harbour.close}</Btn></header><Book /></Plate></div></div>;
}
/** Somebody aims the pawn harpoon at you. Without a clear yes nothing happens. */
export function Ask() {
  const { state: s, you } = useUi(), a = s?.ask, [left, set] = useState(0);
  useEffect(() => { if (!a) return; const f = () => set(Math.max(0, Math.ceil(a.until - (game.world?.serverNow() ?? 0)))); f(); const id = window.setInterval(f, 200); return () => clearInterval(id); }, [a?.until]);
  if (!s || !a || a.to !== you) return null;
  const say = (yes: boolean) => { send({ t: "consent", yes }); game.world?.input.lock(); };
  return (
    <div className="ab-shade"><Plate className="ab-net ab-ask" label={T.parts[a.part][0]}><h2>{fmt(T.ask.title, { name: s.players.find((p) => p.id === a.from)?.name ?? "" })}</h2>
      <p>{fmt(T.ask.text, { part: T.parts[a.part][0], amount: money(Math.round(s.bill * PARTS[a.part].bill)) })}</p><p className="ab-small" role="timer">{fmt(T.ask.left, { n: left })}</p>
      <div className="ab-row"><Btn kind="main" data-back data-testid="ask-no" onClick={() => say(false)}>{T.ask.no}</Btn><Btn data-testid="ask-yes" onClick={() => say(true)}>{T.ask.yes}</Btn></div></Plate></div>
  );
}

/** The browser dropped the 3D picture: it is being started again, or that failed for good. */
export function PictureNotice({ failed, never, chip, onRetry }: { failed: boolean; never: boolean; chip: string; onRetry: () => void }) {
  return (
    <div className="ab-shade" data-testid="picture"><Plate className="ab-net"><h2>{failed ? T.gfx.failed : T.gfx.title}</h2>
      <p role="status">{never ? T.errors.nogl : failed ? T.gfx.help : T.gfx.text}</p>
      {failed ? <><div className="ab-row"><Btn kind="main" onClick={onRetry}>{T.gfx.retry}</Btn><Btn onClick={() => location.reload()}>{T.errors.reload}</Btn></div>{chip && <small>{fmt(T.gfx.chip, { chip })}</small>}</> : <div className="ab-bubbles" aria-hidden="true"><i /><i /><i /></div>}
    </Plate></div>
  );
}

export function NetNotice() {
  const { net, tries, code } = useUi();
  if (net === "ok") return null;
  return (
    <div className="ab-shade"><Plate className="ab-net"><h2>{net === "gone" ? T.net.gone : T.net.lost}</h2>
      {net === "lost" ? <><div className="ab-bubbles" aria-hidden="true"><i /><i /><i /></div><p role="status">{fmt(T.net.tries, { n: tries })}</p></> : <div className="ab-row"><Btn kind="main" onClick={() => void join(savedSession()?.code ?? code, playerName() || T.menu.guest, false)}>{T.net.rejoin}</Btn><Btn onClick={leave}>{T.net.menu}</Btn></div>}
    </Plate></div>
  );
}
