import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { BACKS, CODE_RX, COLORS, HELMETS, MAX_PLAYERS, PATTERNS } from "../../shared/balance";
import type { Look } from "../../shared/protocol";
import { playerName, setPlayerName } from "../../../lib/play-online";
import { de, fmt } from "../i18n/de";
import { useSettings } from "../settings";
import { me, setUi, useUi } from "../store";
import { game, join, leave, send } from "../game";
import { newCode } from "../net";
import { Icon, Shape } from "./icons";
import { Btn, Dot, Plate } from "./parts";
import { goLandscape } from "./Turn";
import { DownloadSheet } from "./Download";

export const inviteUrl = (code: string) => `${location.href.split("#")[0]}#/spiele/absaufen?raum=${code}`;
const clean = (s: string) => s.toUpperCase().replace(/[^A-HJKMNP-Z2-9]/g, "").slice(0, 5);

export function Menu({ invited, onExit, download }: { invited: string; onExit: () => void; download: boolean }) {
  const { error, ready3d, loaded, screen } = useUi();
  const [name, setName] = useState(playerName), [code, setCode] = useState(invited), [how, setHow] = useState(false), [load, setLoad] = useState(download);
  useEffect(() => setCode(invited), [invited]);
  const go = (c: string, create: boolean, alone = false) => { void goLandscape(); const n = name.trim().slice(0, 16) || "Gast"; setPlayerName(n); void join(c, n, create, alone); };
  const busy = screen === "connecting" || !ready3d, valid = CODE_RX.test(code);
  return (
    <div className="ab-menu">
      <div className="ab-logo"><h1>{de.title}</h1><p>{de.subtitle}</p></div>
      <Plate className="ab-start">
        <form onSubmit={(e) => { e.preventDefault(); if (valid && !busy) go(code, false); }}>
          <label className="ab-field"><span>{de.menu.name}</span><input value={name} maxLength={16} placeholder={de.menu.namePh} autoComplete="nickname" onChange={(e) => setName(e.target.value)} data-testid="name" /></label>
          {invited && <p className="ab-invited">{fmt(de.menu.invited, { code: invited })}</p>}
          {!invited && <Btn kind="main" className="ab-wide" disabled={busy} data-testid="create" onClick={() => go(newCode(), true)}>{de.menu.create}</Btn>}
          {!invited && <Btn className="ab-wide" disabled={busy} data-testid="alone" onClick={() => go(newCode(), true, true)}>{de.menu.alone}</Btn>}
          {!invited && <p className="ab-or">{de.menu.or}</p>}
          <div className="ab-join">
            {!invited && <label className="ab-field"><span>{de.menu.code}</span><input className="ab-code" value={code} placeholder={de.menu.codePh} inputMode="text" autoCapitalize="characters" autoComplete="off" spellCheck={false} onChange={(e) => setCode(clean(e.target.value))} data-testid="code" /></label>}
            <Btn kind={invited ? "main" : "brass"} type="submit" className={invited ? "ab-wide" : ""} disabled={busy || !valid} data-testid="join" onClick={undefined}>{de.menu.join}</Btn>
          </div>
          {invited && <button type="button" className="ab-link" onClick={() => { location.hash = "#/spiele/absaufen"; }}>{de.menu.create}</button>}
        </form>
        <p className={`ab-status ${error ? "ab-bad" : ""}`} role="status">{error ? de.errors[error as keyof typeof de.errors] ?? de.errors.offline : !ready3d ? `${de.menu.loading} ${Math.round(loaded * 100)} %` : screen === "connecting" ? de.menu.connecting : ""}</p>
        {!ready3d && !error && <div className="ab-bar"><i style={{ transform: `scaleX(${loaded})` }} /></div>}
      </Plate>
      <div className="ab-menu-foot">
        <Btn kind="quiet" onClick={() => setHow(!how)} aria-expanded={how}>{de.menu.howto}</Btn>
        <Btn kind="quiet" data-testid="download" onClick={() => setLoad(true)}>{de.menu.download}</Btn>
        <Btn kind="quiet" onClick={onExit}>{de.menu.back}</Btn>
        <p>{de.chipsOnly}</p>
      </div>
      {how && <div className="ab-shade" onClick={() => setHow(false)}><div onClick={(e) => e.stopPropagation()}><Plate className="ab-how"><h2>{de.menu.howto}</h2><ol>{de.menu.steps.map((s) => <li key={s}>{s}</li>)}</ol><p>{de.menu.solo}</p><Btn kind="main" data-back onClick={() => setHow(false)}>{de.lobby.done}</Btn></Plate></div></div>}
      {load && <DownloadSheet close={() => setLoad(false)} />}
    </div>
  );
}

function Swatches({ look, set }: { look: Look; set: (l: Look) => void }) {
  const aid = useSettings((s) => s.colorAid);
  const row = (key: "helmet" | "back" | "pattern", n: number, names: string[], label: string) => (
    <div className="ab-cycle"><span>{label}</span><Btn kind="plain" aria-label={`${label}: ${de.lobby.prev}`} onClick={() => set({ ...look, [key]: (look[key] + n - 1) % n })}>‹</Btn><b>{names[look[key]]}</b><Btn kind="plain" aria-label={`${label}: ${de.lobby.next}`} onClick={() => set({ ...look, [key]: (look[key] + 1) % n })}>›</Btn></div>
  );
  return (
    <div className="ab-look">
      <div className="ab-colors" role="radiogroup" aria-label={de.lobby.color}>{COLORS.map((c, i) => <button key={c} type="button" role="radio" aria-checked={look.color === i} aria-label={de.lobby.colors[i]} style={{ background: c, color: [0, 1, 3, 4, 6].includes(i) ? "#10202B" : "#F6E7C8" }} onClick={() => { game.sound?.play("click"); set({ ...look, color: i }); }}>{aid && <Shape n={i} size={20} />}</button>)}</div>
      {row("helmet", HELMETS, de.lobby.helmets, de.lobby.helmet)}
      {row("back", BACKS, de.lobby.backs, de.lobby.back)}
      {row("pattern", PATTERNS, de.lobby.patterns, de.lobby.pattern)}
    </div>
  );
}

export function Lobby() {
  const { state, code, explore, touch, solo } = useUi();
  const s = state!, p = useUi(me)!, [copied, setCopied] = useState(false), [qr, setQr] = useState(""), [edit, setEdit] = useState(false);
  const url = useMemo(() => inviteUrl(code), [code]), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!p) return null;
  if (explore) return <div className="ab-explore"><Btn kind="brass" onClick={() => { setUi({ explore: false }); game.world?.input.unlock(); }}>{de.lobby.done}</Btn>{!solo && <span>{de.lobby.code}: <b>{code}</b></span>}</div>;
  const others = s.players.filter((x) => !x.asleep && !x.host), all = others.every((x) => x.ready), host = s.players.find((x) => x.host);
  const look: Look = { color: p.color, helmet: p.helmet, back: p.back, pattern: p.pattern };
  const set = (l: Look) => { useSettings.getState().set({ look: l }); send({ t: "look", ...l }); game.world?.preview("cheer"); };
  const copy = async () => {
    try { if (touch && navigator.share) await navigator.share({ title: de.title, url }); else await navigator.clipboard.writeText(url); setCopied(true); timer.current = window.setTimeout(() => setCopied(false), 2000); } catch { /* the code stays readable */ }
  };
  return (
    <div className="ab-lobby">
      <Plate className="ab-crew">
        {!solo && <div className="ab-codeplate"><small>{de.lobby.code}</small><strong data-testid="room-code">{code}</strong></div>}
        {!solo && <div className="ab-row ab-share"><Btn onClick={copy}><Icon n="link" size={20} />{copied ? de.lobby.copied : de.lobby.copy}</Btn><Btn aria-expanded={!!qr} aria-label={de.lobby.qr} onClick={async () => setQr(qr ? "" : await QRCode.toDataURL(url, { margin: 1, width: 360, color: { dark: "#10202B", light: "#F6E7C8" } }))}><Icon n="qr" size={20} /></Btn></div>}
        {qr && <figure className="ab-qr"><img src={qr} alt={de.lobby.qr} width={180} height={180} /><figcaption>{de.lobby.qrHint}</figcaption></figure>}
        {!edit && <h2>{de.lobby.crew}</h2>}
        {!edit && <ul className="ab-list">
          {s.players.map((x) => <li key={x.id} className={x.asleep ? "ab-off" : ""}><Dot color={x.color} size={22} /><b>{x.name}</b>{x.id === p.id && <small>({de.lobby.you})</small>}<span className={x.ready || x.host ? "ab-good" : ""}>{x.asleep ? de.lobby.asleep : x.host ? de.lobby.host : x.ready ? de.lobby.ready1 : de.lobby.waiting}</span></li>)}
          {!solo && s.players.length < MAX_PLAYERS && <li className="ab-off"><i className="ab-dot ab-hole" /><b>{de.lobby.empty}</b></li>}
        </ul>}
        {edit ? <><Swatches look={look} set={set} /><Btn kind="main" className="ab-wide" data-testid="look-done" data-back onClick={() => setEdit(false)}>{de.lobby.done}</Btn></>
          : <div className="ab-row"><Btn data-testid="edit-look" onClick={() => setEdit(true)}>{de.lobby.look}</Btn><Btn onClick={() => { setUi({ explore: true }); game.world?.input.lock(); }}>{de.lobby.explore}</Btn></div>}
        {edit ? null : p.host ? <Btn kind="main" className="ab-wide" disabled={!all} data-testid="start" onClick={() => send({ t: "start" })}>{all ? de.lobby.start : de.lobby.startWait}</Btn>
          : <><Btn kind={p.ready ? "brass" : "main"} className="ab-wide" aria-pressed={p.ready} data-testid="ready" onClick={() => send({ t: "ready", ready: !p.ready })}>{p.ready ? <><Icon n="check" size={22} />{de.lobby.ready}</> : de.lobby.ready}</Btn><p className="ab-small">{fmt(de.lobby.waitHost, { name: host?.name ?? "" })}</p></>}
        <div className="ab-row ab-corner"><Btn kind="quiet" aria-label={de.hud.settings} onClick={() => setUi({ overlay: "menu" })}><Icon n="gear" size={22} />{de.hud.settings}</Btn><Btn kind="quiet" onClick={leave}><Icon n="door" size={22} />{de.settings.leave}</Btn></div>
      </Plate>
    </div>
  );
}
