import { useEffect, useState, type ReactNode } from "react";
import { forgetTrouble } from "../graphics";
import { fmt, LANGUAGES, locale, money, T } from "../i18n";
import { ACTS, buttonName, keyName, keyOf, padOf, PADS, readKeyboard, setKey, setPad, useCaps, type Act } from "../keys";
import { FOLLOW, language, useSettings, type Quality } from "../settings";
import { me, setUi, ui, useUi } from "../store";
import { game, leave, send, startFresh } from "../game";
import { SLOTS, tripTitle, useTrips } from "../saves";
import { playerName } from "../../../lib/play-online";
import { Icon } from "./icons";
import { firstPad } from "./pad";
import { Btn, Dot, Plate } from "./parts";
import { Tasks } from "./Phases";
import { Bots, CrewTools, RoomLock } from "./Crew";

const close = () => { setUi({ overlay: "none", catching: false }); if (ui().screen === "game") game.world?.input.lock(); };

function Slider({ label, value, min = 0, max = 1, step = 0.05, unit, set }: { label: string; value: number; min?: number; max?: number; step?: number; unit?: (v: number) => string; set: (v: number) => void }) {
  return <label className="ab-slider"><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} /><output>{unit ? unit(value) : `${Math.round(value * 100)} %`}</output></label>;
}
/** The same value typed in as a number. */
function Exact({ label, value, min, max, set }: { label: string; value: number; min: number; max: number; set: (v: number) => void }) {
  const [text, setText] = useState<string | null>(null);
  const done = () => { const v = Number((text ?? "").replace(",", ".")); if (text !== null && v > 0) set(Math.round(Math.min(max, Math.max(min, v)) * 100) / 100); setText(null); };
  return <input className="ab-num" type="text" inputMode="decimal" aria-label={label} data-testid="mouse-exact" value={text ?? value.toLocaleString(locale())} onChange={(e) => setText(e.target.value.slice(0, 6))} onBlur={done} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />;
}
const Check = ({ label, hint, on, set, id }: { label: string; hint?: string; on: boolean; set: (v: boolean) => void; id?: string }) => <label className="ab-check"><input type="checkbox" checked={on} data-testid={id} onChange={(e) => set(e.target.checked)} /><i aria-hidden="true"><Icon n="check" size={18} /></i><span>{label}{hint && <small>{hint}</small>}</span></label>;
function Choice<V extends string | number>({ label, list, value, name, set, id }: { label: string; list: readonly V[]; value: V; name: (v: V, i: number) => string; set: (v: V) => void; id: string }) {
  return <div className="ab-choice-row"><span>{label}</span><div className={`ab-seg ab-seg-${list.length}`} role="radiogroup" aria-label={label}>{list.map((v, i) => <button key={v} type="button" role="radio" aria-checked={value === v} data-testid={`${id}-${v}`} onClick={() => { game.sound?.play("click"); set(v); }}>{name(v, i)}</button>)}</div></div>;
}

const TABS = ["save", "sound", "view", "controls", "aids", "language", "crew"] as const;
type Tab = (typeof TABS)[number];
let last: Tab | "" = "";

/** The own trip: save it, leave it in its slot and go home, or start another one beside it. */
function SaveBox({ code }: { code: string }) {
  const list = useTrips((x) => x.list), at = useUi((u) => u.savedAt), i = list.findIndex((x) => x.code === code), trip = list[i], S = T.saves, full = list.length >= SLOTS;
  if (!trip) return null;
  return <div className="ab-savebox">
    <div className="ab-savecard" data-testid="save-card"><b>{fmt(S.slot, { n: i + 1 })}</b><strong>{tripTitle(trip)}</strong><span>{trip.finale ? S.finale : fmt(S.round, { n: trip.round })}, {fmt(S.money, { money: money(trip.money) })}</span>
      <small role="status" data-testid="save-time" data-at={at}>{at > 0 && <><Icon n="check" size={18} />{fmt(S.savedAt, { time: new Date(at).toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit", second: "2-digit" }) })}</>}</small></div>
    <div className="ab-saveways">
      <Btn kind="main" data-testid="save-now" onClick={() => send({ t: "save" })}>{S.now}</Btn>
      <Btn kind="brass" data-testid="save-fresh" disabled={full} onClick={() => { send({ t: "save" }); close(); startFresh(playerName() || T.menu.guest); }}>{S.fresh}</Btn>
      <Btn data-testid="save-quit" onClick={() => { send({ t: "save" }); leave(); }}><Icon n="door" size={20} />{S.quit}</Btn>
    </div>
    <ol className="ab-slots" aria-label={S.title}>{Array.from({ length: SLOTS }, (_, k) => <li key={k} className={k === i ? "ab-on" : list[k] ? "" : "ab-off"}><b>{k + 1}</b><span>{list[k] ? tripTitle(list[k]) : S.empty}</span>{list[k] && <span>{list[k].finale ? S.finale : fmt(S.round, { n: list[k].round })}</span>}</li>)}</ol>
    <p className="ab-small">{full ? S.full : S.note}</p>
  </div>;
}

export function SettingsMenu() {
  const c = useSettings(), { state, code, solo, screen, tour, tourSkip } = useUi(), [sure, setSure] = useState(false), [tab, setTab] = useState<Tab>(last || "save"), t = T.settings, p = useUi(me);
  const inRun = !!state && state.phase !== "lobby" && state.phase !== "result", crew = !!state && (inRun || state.players.length > 1), own = useTrips((x) => x.list.some((q) => q.code === code)) && inRun && !tour && !state?.rules.play, tabs = TABS.filter((x) => (x !== "crew" || crew) && (x !== "save" || own)), now = tabs.includes(tab) ? tab : "sound";
  const go = (x: Tab) => { last = x; game.sound?.play("click"); setUi({ catching: false }); setTab(x); };
  useEffect(() => {
    if (screen === "game") return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !ui().catching) close(); };
    window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc);
  }, [screen]);
  const pages: Record<Tab, () => ReactNode> = {
    save: () => <SaveBox code={code} />,
    sound: () => <>
      <Slider label={t.music} value={c.music} set={(v) => c.set({ music: v })} /><Slider label={t.effects} value={c.effects} set={(v) => { c.set({ effects: v }); game.sound?.play("chips"); }} /><Slider label={t.voices} value={c.voices} set={(v) => c.set({ voices: v })} />
      {state && !solo && <Voice />}
    </>,
    view: () => <>
      <Choice id="quality" label={t.quality} list={["auto", "low", "medium", "high"] as (Quality | "auto")[]} value={c.quality} name={(q) => t.qualities[q]} set={(q) => { forgetTrouble(); c.set({ quality: q, ...FOLLOW }); }} />
      <p className="ab-small">{t.follow}</p>
      <Choice id="sharp" label={t.sharp} list={[0, 0.5, 0.75, 1, 1.5] as const} value={c.sharp} name={(v) => (v ? `${Math.round(v * 100)} %` : t.qualities.auto)} set={(v) => c.set({ sharp: v })} />
      <Choice id="shadows" label={t.shadows} list={["auto", "off", "simple", "fine"] as const} value={c.shadows} name={(v, i) => (i ? t.shadowNames[i - 1] : t.qualities[v as "auto"])} set={(v) => c.set({ shadows: v })} />
      <Choice id="particles" label={t.particles} list={["auto", "few", "normal", "many"] as const} value={c.particles} name={(v, i) => (i ? t.particleNames[i - 1] : t.qualities[v as "auto"])} set={(v) => c.set({ particles: v })} />
      <Choice id="smooth" label={t.smooth} list={["auto", "off", "on"] as const} value={c.smooth} name={(v, i) => (i ? t.smoothNames[i - 1] : t.qualities[v as "auto"])} set={(v) => c.set({ smooth: v })} />
      <Choice id="limit" label={t.limit} list={[0, 30, 60] as const} value={c.limit} name={(v) => (v ? String(v) : t.limitOff)} set={(v) => c.set({ limit: v })} />
      <Slider label={t.bright} value={c.bright} min={0.6} max={1.6} set={(v) => c.set({ bright: v })} />
      <Slider label={t.fov} value={c.fov} min={60} max={110} step={1} unit={(v) => `${v}°`} set={(v) => c.set({ fov: v })} />
      <Choice id="slant" label={t.slant} list={[1, 4, 8, 16] as const} value={c.slant} name={(v) => `×${v}`} set={(v) => c.set({ slant: v })} />
      <Check id="grain" label={t.grain} on={c.grain} set={(v) => c.set({ grain: v })} />
      <Check label={t.showTime} on={c.showTime} set={(v) => c.set({ showTime: v })} /><Check label={t.fps} on={c.fps} set={(v) => { c.set({ fps: v }); setUi({ fps: 0 }); }} />
      <Btn kind="quiet" data-testid="graphics-reset" onClick={() => { forgetTrouble(); c.set({ quality: "auto", ...FOLLOW, bright: 1, limit: 0, fov: 80, slant: 8, grain: false }); }}>{t.graphicsReset}</Btn>
    </>,
    controls: () => <>
      <div className="ab-exact"><Slider label={t.mouse} value={c.mouse} min={0.1} max={10} step={0.1} unit={() => ""} set={(v) => c.set({ mouse: v })} /><Exact label={t.mouse} value={c.mouse} min={0.05} max={20} set={(v) => c.set({ mouse: v })} /></div>
      <Slider label={t.wheel} value={c.wheel} min={0.2} max={4} step={0.1} unit={(v) => `×${v.toLocaleString(locale(), { minimumFractionDigits: 1 })}`} set={(v) => c.set({ wheel: v })} />
      <Choice id="simple" label={t.simple} list={["auto", "on", "off"] as const} value={c.simple} name={(_, i) => t.simples[i]} set={(v) => { c.set({ simple: v }); game.world?.closeTable(); }} />
      <p className="ab-small">{t.simpleHint}</p>
      <Bots />
      <Check label={t.invert} on={c.invert} set={(v) => c.set({ invert: v })} />
      <Keys />
    </>,
    aids: () => <>
      <Choice id="text" label={t.textSize} list={[1, 1.2, 1.4] as const} value={c.textSize} name={(_, i) => t.textSizes[i]} set={(v) => c.set({ textSize: v })} />
      <Check id="captions" label={t.captions} hint={t.captionsHint} on={c.captions} set={(v) => c.set({ captions: v })} />
      <Check id="color-aid" label={t.colorAid} on={c.colorAid} set={(v) => c.set({ colorAid: v })} />
      <Check id="less-shake" label={t.shake} hint={t.shakeHint} on={c.lessShake} set={(v) => c.set({ lessShake: v })} />
      <Check id="toggles" label={t.toggles} hint={t.togglesHint} on={c.toggles} set={(v) => c.set({ toggles: v, talkToggle: v })} />
      <Check id="easy-jobs" label={t.easyJobs} on={c.easyJobs} set={(v) => c.set({ easyJobs: v })} />
      <Check label={t.mild} on={c.mild} set={(v) => { c.set({ mild: v }); if (p) send({ t: "mild", on: v }); }} />
    </>,
    language: () => <div className="ab-langs" role="radiogroup" aria-label={t.language}>{LANGUAGES.map(([id, name]) => <button key={id} type="button" role="radio" lang={id} aria-checked={language() === id} data-testid={`lang-${id}`} onClick={() => { game.sound?.play("click"); c.set({ lang: id }); }}>{name}</button>)}</div>,
    crew: () => <>{inRun && <Tasks />}<CrewList /></>,
  };
  return (
    <div className="ab-shade"><Plate className="ab-settings" label={t.title}>
      <header><h2>{t.title}</h2>{state?.sports?.some((m) => m.phase !== "wait" && m.seats.some((q) => q.pid === p?.id)) && <Btn kind="main" data-testid="menu-sport" onClick={() => { send({ t: "sport", do: "leave" }); close(); }}>{T.sport.leave}</Btn>}{state?.rules.play && state.phase !== "lobby" && <Btn kind="brass" data-testid="menu-tools" onClick={() => setUi({ overlay: "tools" })}>{T.play.box}</Btn>}{tour && tourSkip && <Btn kind="quiet" data-testid="menu-skip" onClick={() => { window.dispatchEvent(new Event("ab-skip")); close(); }}>{T.tour.skipStep}</Btn>}{p && <Btn kind="quiet" data-testid="leave-game" onClick={() => { if (tour) c.set({ tourDone: true }); if (sure || tour) leave(); else setSure(true); }}><Icon n="door" size={20} />{tour ? T.tour.stop : sure ? t.leaveSure : t.leave}</Btn>}<Btn kind="quiet" data-testid="open-help" onClick={() => setUi({ overlay: "book", folder: "help" })}><Icon n="book" size={20} />{T.folder.help}</Btn><Btn kind="main" data-testid="resume" onClick={close}>{screen === "game" ? t.resume : T.lobby.done}</Btn></header>
      <nav className="ab-tabs" aria-label={t.title}>{tabs.map((x) => <button key={x} type="button" aria-current={now === x ? "page" : undefined} data-testid={`set-${x}`} onClick={() => go(x)}>{x === "save" ? T.saves.tab : t.tabs[x]}</button>)}</nav>
      <div className="ab-page" key={now} data-page={now}>{pages[now]()}</div>
    </Plate></div>
  );
}

function CrewList() {
  const { state, voice, links, muted, volumes, you } = useUi(), t = T.settings;
  if (!state || state.players.length < 2) return null;
  return <><h3>{t.crew}</h3><RoomLock /><ul className="ab-list">{state.players.filter((x) => x.id !== you).map((x) => { const m = muted.includes(x.id); return <li key={x.id}><Dot color={x.color} size={20} /><b>{x.name}</b>{voice === "on" && links[x.id] && <small className={links[x.id] === "failed" ? "ab-bad" : ""}>{t.voiceState[links[x.id]]}</small>}<Btn kind="quiet" aria-pressed={m} aria-label={`${m ? t.unmute : t.mute}: ${x.name}`} onClick={() => setUi({ muted: m ? muted.filter((i) => i !== x.id) : [...muted, x.id] })}><Icon n={m ? "mute" : "sound"} size={20} />{m ? t.unmute : t.mute}</Btn><CrewTools p={x} />{voice === "on" && !m && <Slider label={fmt(t.loud, { name: x.name })} value={volumes[x.id] ?? 1} max={2} set={(v) => setUi({ volumes: { ...volumes, [x.id]: v } })} />}</li>; })}</ul></>;
}

function Voice() {
  const c = useSettings(), t = T.settings, { voice, links } = useUi(), cap = useCaps(), key = cap("talk");
  return <>
    <h3>{t.voice}</h3>
    <p>{voice === "on" ? (c.openMic ? t.voiceOnOpen : fmt(t.voiceOn, { key })) : voice === "denied" ? t.voiceDenied : t.voiceOff}</p>
    <Btn kind={voice === "on" ? "plain" : "brass"} onClick={() => { if (voice === "on") game.world?.voice.disable(); else void game.world?.voice.enable(); }}><Icon n="mic" size={20} />{voice === "on" ? t.voiceDisable : t.voiceEnable}</Btn>
    {voice === "on" && <Mic />}
    {voice === "on" && Object.values(links).includes("failed") && <p className="ab-bad" role="status" data-testid="voice-help">{fmt(t.voiceHelp, { key: keyName(keyOf("chat")) })}</p>}
  </>;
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

/** Every key and every controller button; a click on one waits for the new one. */
export function Keys({ still }: { still?: boolean }) {
  const c = useSettings(), t = T.settings, { pad, touch } = useUi(), [mode, setMode] = useState<"key" | "pad">(pad || touch ? "pad" : "key"), [wait, setWait] = useState<Act | null>(null), [bad, setBad] = useState(false), [, drawn] = useState(0);
  useEffect(() => { void readKeyboard().then(() => drawn((n) => n + 1)); }, []);
  useEffect(() => {
    setUi({ catching: !!wait });
    if (!wait) return;
    let id = 0;
    const done = (ok: boolean) => { setBad(!ok); if (ok) setWait(null); };
    const key = (e: KeyboardEvent) => {
      e.preventDefault(); e.stopPropagation();
      if (e.code === "Escape") { setWait(null); return; }
      if (mode === "key" && !e.repeat) done(setKey(wait, e.code));
    };
    // the button that chose the line has to come up first
    let free = false;
    const frame = () => {
      id = requestAnimationFrame(frame);
      const b = firstPad()?.buttons ?? [], on = b.findIndex((x) => x.pressed);
      if (on < 0) { free = true; return; }
      if (!free) return;
      free = false;
      if (on === 9) setWait(null); else done(setPad(wait, on));
    };
    window.addEventListener("keydown", key, true);
    if (mode === "pad") frame();
    return () => { window.removeEventListener("keydown", key, true); cancelAnimationFrame(id); setUi({ catching: false }); };
  }, [wait, mode]);
  const list = ACTS.filter((a) => mode === "key" || PADS[a] !== undefined), changed = Object.keys(mode === "key" ? c.keys : c.pads).length > 0;
  const label = (a: Act) => (mode === "key" ? keyName(keyOf(a)) : buttonName(padOf(a)));
  return (
    <div className="ab-bindings">
      <div className="ab-seg ab-seg-2" role="radiogroup" aria-label={t.controls}>{(["key", "pad"] as const).map((m) => <button key={m} type="button" role="radio" aria-checked={mode === m} data-testid={`bind-${m}`} onClick={() => { setWait(null); setMode(m); }}>{m === "key" ? t.keyboard : t.pad}</button>)}</div>
      {!still && <p className="ab-small" role="status">{bad ? t.taken : mode === "key" ? t.rebindHint : `${t.padHint} ${t.rebindPadHint}`}</p>}
      <dl className="ab-keys">
        {list.map((a) => <div key={a}><dt>{still ? <kbd>{label(a)}</kbd> : <button type="button" className={wait === a ? "ab-wait" : ""} data-testid={`bind-${mode}-${a}`} aria-label={fmt(t.rebind, { what: T.acts[a], key: label(a) })} onClick={() => { setBad(false); setWait(wait === a ? null : a); }}>{wait === a ? (mode === "key" ? t.press : t.pressPad) : label(a)}</button>}</dt><dd>{T.acts[a]}</dd></div>)}
        {(mode === "key" ? t.fixed : t.fixedPad).map(([k, v]) => <div key={k}><dt><kbd>{k}</kbd></dt><dd>{v}</dd></div>)}
      </dl>
      {!still && <Btn disabled={!changed} data-testid="bind-reset" onClick={() => c.set(mode === "key" ? { keys: {} } : { pads: {} })}>{t.reset}</Btn>}
    </div>
  );
}
