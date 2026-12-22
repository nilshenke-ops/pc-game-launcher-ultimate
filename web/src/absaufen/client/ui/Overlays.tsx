import { useEffect, useRef, useState } from "react";
import { EMOTES } from "../../shared/balance";
import { forgetTrouble } from "../graphics";
import { de, fmt } from "../i18n/de";
import { useSettings, type Quality } from "../settings";
import { me, setUi, useUi } from "../store";
import { game, join, leave, send } from "../game";
import { savedSession } from "../net";
import { playerName } from "../../../lib/play-online";
import { EmoteIcon, Icon } from "./icons";
import { Btn, Dot, Plate } from "./parts";
import { Tasks } from "./Phases";

const close = () => { setUi({ overlay: "none" }); game.world?.input.lock(); };

function Slider({ label, value, min = 0, max = 1, step = 0.05, unit, set }: { label: string; value: number; min?: number; max?: number; step?: number; unit?: (v: number) => string; set: (v: number) => void }) {
  return <label className="ab-slider"><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} /><output>{unit ? unit(value) : `${Math.round(value * 100)} %`}</output></label>;
}
const Check = ({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) => <label className="ab-check"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} /><i aria-hidden="true"><Icon n="check" size={18} /></i><span>{label}</span></label>;

export function SettingsMenu() {
  const c = useSettings(), { state, voice, muted, touch, you, solo } = useUi(), [sure, setSure] = useState(false), t = de.settings, p = useUi(me);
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
          <Slider label={t.mouse} value={c.mouse} min={0.2} max={3} step={0.1} unit={(v) => v.toLocaleString("de-DE", { minimumFractionDigits: 1 })} set={(v) => c.set({ mouse: v })} />
          <Check label={t.shake} on={c.lessShake} set={(v) => c.set({ lessShake: v })} /><Check label={t.colorAid} on={c.colorAid} set={(v) => c.set({ colorAid: v })} /><Check label={t.invert} on={c.invert} set={(v) => c.set({ invert: v })} /><Check label={t.fps} on={c.fps} set={(v) => { c.set({ fps: v }); setUi({ fps: 0 }); }} />
        </div>
        <div>
          {!solo && <><h3>{t.voice}</h3>
          <p>{voice === "on" ? t.voiceOn : voice === "denied" ? t.voiceDenied : t.voiceOff}</p>
          <Btn kind={voice === "on" ? "plain" : "brass"} onClick={() => { if (voice === "on") game.world?.voice.disable(); else void game.world?.voice.enable(); }}><Icon n="mic" size={20} />{voice === "on" ? t.voiceDisable : t.voiceEnable}</Btn></>}
          {state && state.players.length > 1 && <><h3>{t.crew}</h3><ul className="ab-list">{state.players.filter((x) => x.id !== you).map((x) => { const m = muted.includes(x.id); return <li key={x.id}><Dot color={x.color} size={20} /><b>{x.name}</b><Btn kind="quiet" aria-pressed={m} onClick={() => setUi({ muted: m ? muted.filter((i) => i !== x.id) : [...muted, x.id] })}><Icon n={m ? "mute" : "sound"} size={20} />{m ? t.unmute : t.mute}</Btn></li>; })}</ul></>}
          {!touch && <><h3>{t.controls}</h3><dl className="ab-keys">{t.keys.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></>}
          <h3>{t.pad}</h3><p>{t.padHint}</p><dl className="ab-keys">{t.padKeys.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </div>
    </Plate></div>
  );
}

export function EmoteWheel() {
  const all = [...EMOTES];
  return (
    <div className="ab-shade ab-clear" onClick={close}><div className="ab-wheel" role="menu" aria-label={de.emoteWheel.title} onClick={(e) => e.stopPropagation()}>
      {all.map((e, i) => { const a = (i / all.length) * Math.PI * 2 - Math.PI / 2; return <button key={e} type="button" role="menuitem" style={{ left: `${50 + Math.cos(a) * 37}%`, top: `${50 + Math.sin(a) * 37}%` }} onClick={() => game.world?.emote(e)}><EmoteIcon id={e} size={34} /><span>{de.emotes[e]}</span></button>; })}
      <button type="button" role="menuitem" className="ab-ping" onClick={() => { game.world?.action("ping"); close(); }}><Icon n="ping" size={34} /><span>{de.emoteWheel.ping}</span></button>
    </div></div>
  );
}

export function Chat() {
  const [text, set] = useState(""), ref = useRef<HTMLInputElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <form className="ab-chat" onSubmit={(e) => { e.preventDefault(); if (text.trim()) send({ t: "chat", text: text.trim() }); close(); }}>
      <input ref={ref} value={text} maxLength={200} placeholder={de.chat.placeholder} aria-label={de.chat.placeholder} onChange={(e) => set(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") close(); }} onBlur={() => window.setTimeout(() => setUi({ overlay: "none" }), 150)} />
      <Btn kind="main" type="submit" onClick={undefined}>{de.chat.send}</Btn>
    </form>
  );
}

/** The browser dropped the 3D picture: it is being started again, or that failed for good. */
export function PictureNotice({ failed, never, chip, onRetry }: { failed: boolean; never: boolean; chip: string; onRetry: () => void }) {
  return (
    <div className="ab-shade" data-testid="picture"><Plate className="ab-net"><h2>{failed ? de.gfx.failed : de.gfx.title}</h2>
      <p role="status">{never ? de.errors.nogl : failed ? de.gfx.help : de.gfx.text}</p>
      {failed ? <><div className="ab-row"><Btn kind="main" onClick={onRetry}>{de.gfx.retry}</Btn><Btn onClick={() => location.reload()}>{de.errors.reload}</Btn></div>{chip && <small>{fmt(de.gfx.chip, { chip })}</small>}</> : <div className="ab-bubbles" aria-hidden="true"><i /><i /><i /></div>}
    </Plate></div>
  );
}

export function NetNotice() {
  const { net, tries, code } = useUi();
  if (net === "ok") return null;
  return (
    <div className="ab-shade"><Plate className="ab-net"><h2>{net === "gone" ? de.net.gone : de.net.lost}</h2>
      {net === "lost" ? <><div className="ab-bubbles" aria-hidden="true"><i /><i /><i /></div><p role="status">{fmt(de.net.tries, { n: tries })}</p></> : <div className="ab-row"><Btn kind="main" onClick={() => void join(savedSession()?.code ?? code, playerName() || "Gast", false)}>{de.net.rejoin}</Btn><Btn onClick={leave}>{de.net.menu}</Btn></div>}
    </Plate></div>
  );
}
