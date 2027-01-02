import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { CLOTH_KINDS, CLOTHES, CODE_RX, COLORS, MAX_PLAYERS, RULE_CHOICES, sectionOf, type ClothKind, type Rules } from "../../shared/balance";
import { lookOf, type Look } from "../../shared/protocol";
import { playerName, setPlayerName } from "../../../lib/play-online";
import { CHIP_FEATS, FEATS, isSecret, type FeatId } from "../../shared/quests";
import { day, featText, fmt, locale, money, rewardText, T } from "../i18n";
import { forgetTrip, isFull, renameTrip, SLOTS, tripTitle, useTrips, type Crew, type Trip } from "../saves";
import { owns, useSettings } from "../settings";
import { me, setUi, useUi } from "../store";
import { game, join, leave, resume, send, startPlay, startTour, storyOnArrival } from "../game";
import { newCode } from "../net";
import { loadFilm } from "./Film";
import { Icon } from "./icons";
import { SavedLooks, Swatch } from "./Looks";
import { Btn, Dot, Plate } from "./parts";
import { Bots, CrewTools, RoomLock } from "./Crew";
import { goLandscape } from "./Turn";
import { inProgram } from "../download";
import { DownloadSheet } from "./Download";
import { Album } from "./Album";

export const inviteUrl = (code: string) => `${location.href.split("#")[0]}#/spiele/absaufen?raum=${code}`;
const clean = (s: string) => s.toUpperCase().replace(/[^A-HJKMNP-Z2-9]/g, "").slice(0, 5);

export function Menu({ invited, onExit, download }: { invited: string; onExit: () => void; download: boolean }) {
  const { error, ready3d, loaded, screen } = useUi();
  const [name, setName] = useState(playerName), [code, setCode] = useState(invited), [load, setLoad] = useState(download), [medals, setMedals] = useState(false), [saves, setSaves] = useState(false);
  const trips = useTrips((t) => t.list), crews = useTrips((t) => t.crews), full = !invited && isFull() && trips.length >= SLOTS;
  useEffect(() => setCode(invited), [invited]);
  // new here: the film comes in while the name is being typed
  useEffect(() => { if (!useSettings.getState().filmSeen) loadFilm().catch(() => undefined); }, []);
  // the first time somebody starts, the film with the story comes before it
  const first = (then: () => void) => { void goLandscape(); if (useSettings.getState().filmSeen) then(); else setUi({ film: { then } }); };
  const go = (c: string, create: boolean, alone = false) => { const n = name.trim().slice(0, 16) || T.menu.guest; setPlayerName(n); // with a crew the story film comes once the lobby stands (it can be skipped); alone before the very first run
    if (alone) first(() => void join(c, n, create, alone)); else { void goLandscape(); void join(c, n, create); storyOnArrival(); } };
  const sail = (t: Pick<Trip, "code" | "token" | "solo">) => { void goLandscape(); const n = name.trim().slice(0, 16) || T.menu.guest; setPlayerName(n); resume(t, n); };
  const done = useSettings((x) => x.tourDone || x.hintsSeen.includes("table"));
  const tour = () => { const n = name.trim().slice(0, 16) || T.menu.guest; setPlayerName(n); first(() => void startTour(n)); };
  const sandbox = () => { void goLandscape(); const n = name.trim().slice(0, 16) || T.menu.guest; setPlayerName(n); void startPlay(n); };
  const latest = [...trips].sort((a, b) => b.at - a.at)[0];
  const busy = screen === "connecting" || !ready3d, valid = CODE_RX.test(code);
  return (
    <div className="ab-menu">
      <div className="ab-logo"><h1>{T.title}</h1><p>{T.subtitle}</p><Btn kind="brass" data-testid="film-open" onClick={() => setUi({ film: {} })}><Icon n="play" size={22} />{T.film.name}</Btn></div>
      <Plate className="ab-start">
        <form onSubmit={(e) => { e.preventDefault(); if (valid && !busy) go(code, false); }}>
          <label className="ab-field"><span>{T.menu.name}</span><input value={name} maxLength={16} placeholder={T.menu.namePh} autoComplete="nickname" onChange={(e) => setName(e.target.value)} data-testid="name" /></label>
          {invited && <p className="ab-invited">{fmt(T.menu.invited, { code: invited })}</p>}
          {!invited && latest && <Btn kind="main" className="ab-wide" disabled={busy} data-testid="continue" onClick={() => sail(latest)}><span className="ab-two">{fmt(T.saves.go, { name: tripTitle(latest) })}<small>{latest.finale ? T.saves.finale : fmt(T.saves.round, { n: latest.round })}</small></span></Btn>}
          {!invited && <Btn className="ab-wide" data-testid="trips" onClick={() => setSaves(true)}><Icon n="buoy" size={22} />{T.saves.title} <small>{trips.length}/{SLOTS}</small></Btn>}
          {!invited && <div className="ab-begin">
          <Btn kind={latest ? "plain" : "main"} className="ab-wide" disabled={busy || full} data-testid="create" onClick={() => go(newCode(), true)}><Icon n="boat" size={22} />{T.menu.create}</Btn>
          <Btn className="ab-wide" disabled={busy || full} data-testid="alone" onClick={() => go(newCode(), true, true)}><Icon n="smile" size={22} />{T.menu.alone}</Btn>
          <Bots short />
          </div>}
          {!invited && !done && <Btn kind="brass" className="ab-wide" disabled={busy} data-testid="tour-start" onClick={tour}><Icon n="map" size={22} />{T.tour.offer}</Btn>}
          {full && <p className="ab-small">{T.saves.full}</p>}
          {!invited && <p className="ab-or">{T.menu.or}</p>}
          <div className="ab-join">
            {!invited && <label className="ab-field"><span>{T.menu.code}</span><input className="ab-code" value={code} placeholder={T.menu.codePh} inputMode="text" autoCapitalize="characters" autoComplete="off" spellCheck={false} onChange={(e) => setCode(clean(e.target.value))} data-testid="code" /></label>}
            <Btn kind={invited ? "main" : "brass"} type="submit" className={invited ? "ab-wide" : ""} disabled={busy || !valid} data-testid="join" onClick={undefined}>{T.menu.join}</Btn>
          </div>
          {invited && <button type="button" className="ab-link" onClick={() => { location.hash = "#/spiele/absaufen"; }}>{T.menu.create}</button>}
        </form>
        <p className={`ab-status ${error ? "ab-bad" : ""}`} role="status">{error ? error === "gone" ? T.saves.gone : T.errors[error as keyof typeof T.errors] ?? T.errors.offline : !ready3d ? `${T.menu.loading} ${Math.round(loaded * 100)} %` : screen === "connecting" ? T.menu.connecting : ""}</p>
        {!ready3d && !error && <div className="ab-bar"><i style={{ transform: `scaleX(${loaded})` }} /></div>}
      </Plate>
      {saves && <Trips list={trips} crews={crews} busy={busy} close={() => setSaves(false)} go={sail} fresh={(alone) => { setSaves(false); go(newCode(), true, alone); }} />}
      <div className="ab-menu-foot">
        <Btn kind="quiet" data-testid="medals" onClick={() => setMedals(true)}><Icon n="medal" size={20} />{T.menu.medals}</Btn>
        {!invited && <Btn kind="quiet" disabled={busy} title={T.play.hint} data-testid="playground" onClick={sandbox}><Icon n="star" size={20} />{T.play.name}</Btn>}
        {done && <Btn kind="quiet" disabled={busy} data-testid="tour-start" onClick={tour}>{T.tour.again}</Btn>}
        <Btn kind="quiet" data-testid="menu-help" onClick={() => setUi({ overlay: "book", folder: "help" })}><Icon n="book" size={20} />{T.menu.help}</Btn>
        <Btn kind="quiet" data-testid="menu-settings" onClick={() => setUi({ overlay: "menu" })}><Icon n="gear" size={20} />{T.menu.settings}</Btn>
        <Btn kind="quiet" data-testid="download" onClick={() => setLoad(true)}><Icon n="stow" size={20} />{T.menu.download}</Btn>
        <Btn kind="quiet" onClick={onExit}><Icon n="door" size={20} />{inProgram() ? T.download.quit : T.menu.back}</Btn>
        <p>{T.chipsOnly}</p>
      </div>
      {medals && <Medals close={() => setMedals(false)} />}
      {load && <DownloadSheet close={() => setLoad(false)} />}
    </div>
  );
}

/** Five slots for own trips, and below them the trips of other people one was part of. */
function Trips({ list, crews, busy, close, go, fresh }: { fresh: (alone: boolean) => void; list: Trip[]; crews: Crew[]; busy: boolean; close: () => void; go: (t: Pick<Trip, "code" | "token" | "solo">) => void }) {
  const [sure, setSure] = useState(""), [edit, setEdit] = useState(""), S = T.saves;
  return (
    <div className="ab-shade" onClick={close}><div onClick={(e) => e.stopPropagation()}><Plate className="ab-how ab-trips" label={S.title}>
      <header><h2>{S.title}</h2><Btn kind="main" data-back data-testid="trips-close" onClick={close}>{T.lobby.done}</Btn></header>
      <ul className="ab-log">{Array.from({ length: SLOTS }, (_, i) => list[i]).map((t, i) => (t ? <li key={t.code} data-testid={`trip-${t.code}`}>
        {edit === t.code
          ? <form onSubmit={(e) => { e.preventDefault(); renameTrip(t.code, String(new FormData(e.currentTarget).get("name") ?? "")); setEdit(""); }}><input name="name" autoFocus maxLength={24} defaultValue={tripTitle(t)} aria-label={S.name} data-testid="trip-name" onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setEdit(""); } }} /><Btn kind="brass" type="submit" onClick={undefined} data-testid="trip-name-ok">{S.keep}</Btn></form>
          : <h3><b>{i + 1}</b> <button type="button" data-testid="trip-rename" aria-label={fmt(S.rename, { name: tripTitle(t) })} onClick={() => setEdit(t.code)}>{tripTitle(t)}</button></h3>}
        <p>{t.finale ? S.finale : `${T.sections[sectionOf(t.round)][0]}, ${fmt(S.round, { n: t.round })}`}{t.endless ? <><br />{S.endless}</> : null}</p>
        <p>{fmt(S.money, { money: money(t.money) })}<br />{fmt(S.marks, { n: t.marks })}</p>
        <p>{t.solo ? S.solo : t.names.length ? fmt(S.with, { names: t.names.join(", ") }) : fmt(S.crew, { code: t.code })}{t.at ? <><br />{day(t.at)}, {new Date(t.at).toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" })}</> : null}</p>
        <div className="ab-row"><Btn kind="brass" disabled={busy} data-testid="trip-resume" onClick={() => go(t)}>{S.resume}</Btn><Btn kind="quiet" data-testid="trip-remove" onClick={() => { if (sure !== t.code) { setSure(t.code); return; } forgetTrip(t.code); setSure(""); }}>{sure === t.code ? S.removeSure : S.remove}</Btn></div>
      </li> : <li key={i} className="ab-off"><b>{i + 1}</b>{S.empty}{i === list.length && <div className="ab-row"><Btn disabled={busy} data-testid="slot-alone" onClick={() => fresh(true)}>{T.menu.alone}</Btn><Btn disabled={busy} data-testid="slot-create" onClick={() => fresh(false)}>{T.menu.create}</Btn></div>}</li>))}</ul>
      {crews.length > 0 && <><h3>{S.others}</h3><ul className="ab-list">{crews.slice(0, 5).map((c) => <li key={c.code} data-testid={`crew-trip-${c.code}`}><b>{fmt(S.of, { name: c.host || c.code })}</b><small>{fmt(S.round, { n: c.round })}, {day(c.at)}</small><div className="ab-row"><Btn disabled={busy} onClick={() => go({ code: c.code, token: c.token, solo: false })}>{S.back}</Btn><Btn kind="quiet" aria-label={fmt(S.forget, { name: c.host || c.code })} onClick={() => forgetTrip(c.code)}><Icon n="close" size={18} /></Btn></div></li>)}</ul></>}
      <p className="ab-small">{S.hint}</p></Plate></div></div>
  );
}
function Medal({ id }: { id: FeatId }) {
  const at = useSettings((s) => s.feats[id]), life = useSettings((s) => s.life), secret = isSecret(id) && !at, [name, text] = secret ? [T.medals.secret, T.medals.secretText] : featText(id);
  const goal = CHIP_FEATS.find(([x]) => x === id)?.[1];
  return (
    <li className={at ? "ab-on" : ""} data-testid={`medal-${id}`}><Icon n="medal" size={34} label={at ? "" : T.medals.hidden} /><div><b>{name}</b><p>{text}</p>
      {goal && !at && <div className="ab-bar"><i style={{ transform: `scaleX(${Math.min(1, life / goal)})` }} /></div>}
      <small className="ab-reward"><Icon n="star" size={15} />{fmt(at ? T.medals.gotReward : T.medals.reward, { name: rewardText(id) })}</small>
      {at ? <small>{fmt(T.medals.on, { date: day(at) })}</small> : goal ? <small>{fmt(T.medals.chips, { a: money(life), b: money(goal) })}</small> : null}</div></li>
  );
}
const MEDAL_PARTS: ((id: FeatId) => boolean)[] = [(id) => id.startsWith("game:"), (id) => id.startsWith("quest:"), (id) => id.startsWith("chips"), (id) => ["saved", "rich", "sunk", "secret"].includes(id), isSecret];
export function Medals({ close }: { close: () => void }) {
  const got = useSettings((s) => s.feats), n = (l: FeatId[]) => l.filter((id) => got[id]).length;
  return (
    <div className="ab-shade" onClick={close}><div onClick={(e) => e.stopPropagation()}><Plate className="ab-how ab-medals" label={T.medals.title}>
      <header><h2>{T.medals.title}</h2><p data-testid="medals-count">{fmt(T.medals.count, { a: n(FEATS), b: FEATS.length })}</p><Btn kind="main" data-back data-testid="medals-close" onClick={close}>{T.lobby.done}</Btn></header>
      {MEDAL_PARTS.map((is, i) => { const list = FEATS.filter(is); return <section key={i}><h3>{T.medals.parts[i]} <small>{fmt(T.medals.count, { a: n(list), b: list.length })}</small></h3><ul>{list.map((id) => <Medal key={id} id={id} />)}</ul></section>; })}
      <Album />
    </Plate></div></div>
  );
}

function RulesBox({ rules, host }: { rules: Rules; host: boolean }) {
  const [open, setOpen] = useState(false), R = T.rules, change = (p: Partial<Rules>) => send({ t: "rules", ...rules, ...p });
  const time = (n: number) => (n ? fmt(R.minute, { n }) : R.noClock);
  const row = (label: string, key: "risk" | "crazy" | "minutes" | "difficulty" | "money" | "marks" | "harbour", name: (n: number, i: number) => string) => (
    <div className="ab-rule-row"><span>{label}</span><div className={`ab-seg ab-seg-${RULE_CHOICES[key].length}`} role="radiogroup" aria-label={label}>{RULE_CHOICES[key].map((n, i) => <button key={n} type="button" role="radio" aria-checked={(rules[key] ?? 0) === n} data-testid={`rule-${key}-${n}`} onClick={() => { game.sound?.play("click"); change({ [key]: n }); }}>{name(n, i)}</button>)}</div></div>
  );
  const level = R.levels[Math.max(0, RULE_CHOICES.difficulty.indexOf(rules.difficulty))];
  const check = (key: "noLimit" | "endless" | "own" | "grab" | "play" | "last" | "spy", hint?: string) => <label className="ab-check"><input type="checkbox" data-testid={`rule-${key}`} checked={!!rules[key]} onChange={(e) => change({ [key]: e.target.checked })} /><i aria-hidden="true"><Icon n="check" size={18} /></i><span>{R[key]}{hint && <small>{hint}</small>}</span></label>;
  return (
    <div className="ab-rules"><p><b>{R.title}</b> <span data-testid="rules">{fmt(R.summary, { time: time(rules.minutes), level })}, {fmt(R.riskLine, { level: R.risks[rules.risk ?? 0] })}{rules.noLimit ? `, ${R.noLimit}` : ""}{rules.endless ? `, ${T.saves.endless}` : ""}{rules.play ? `, ${R.play}` : ""}</span></p>
      {host && <Btn kind="quiet" data-testid="rules-edit" aria-expanded={open} onClick={() => setOpen(true)}>{R.edit}</Btn>}
      {open && host && <div className="ab-shade" onClick={() => setOpen(false)}><div onClick={(e) => e.stopPropagation()}><Plate className="ab-how ab-rulesheet" label={R.title}><h2>{R.title}</h2><p>{R.fixed}</p>
        {row(R.risk, "risk", (_, i) => R.risks[i])}<p className="ab-small">{R.riskHint}</p>{!rules.play && <>{row(R.crazy, "crazy", (_, i) => R.crazys[i])}<p className="ab-small">{R.crazyHint}</p>{check("last", R.lastHint)}{check("spy", R.spyHint)}</>}{row(R.minutes, "minutes", time)}{row(R.difficulty, "difficulty", (_, i) => R.levels[i])}{row(R.money, "money", (_, i) => R.moneys[i])}{row(R.marks, "marks", String)}{row(R.harbour, "harbour", (n) => (n ? fmt(R.seconds, { n }) : R.unlimited))}
        {!rules.minutes && <p className="ab-small">{R.tide}</p>}
        {check("noLimit")}{check("endless")}{check("own", R.ownHint)}{check("grab")}{check("play", R.playHint)}
        <Btn kind="main" data-back data-testid="rules-done" onClick={() => setOpen(false)}>{T.lobby.done}</Btn></Plate></div></div>}
    </div>
  );
}

function Swatches({ look, set }: { look: Look; set: (l: Look) => void }) {
  const mine = useSettings();
  const row = (kind: ClothKind) => {
    const have = CLOTHES[kind].map((_, i) => i).filter((i) => owns(mine, kind, i)), now = Math.max(0, have.indexOf(look[kind])), label = T.lobby.kinds[kind];
    const step = (d: number) => { game.sound?.play("click"); set({ ...look, [kind]: have[(now + d + have.length) % have.length] }); };
    return <div className="ab-cycle" key={kind} data-testid={`look-${kind}`}><span>{label}</span><Btn kind="plain" disabled={have.length < 2} aria-label={`${label}: ${T.lobby.prev}`} onClick={() => step(-1)}>‹</Btn><b>{T.clothes[kind][have[now]]}</b><Btn kind="plain" disabled={have.length < 2} aria-label={`${label}: ${T.lobby.next}`} onClick={() => step(1)}>›</Btn></div>;
  };
  return (
    <div className="ab-look">
      <SavedLooks look={look} set={set} />
      <div className="ab-colors" role="radiogroup" aria-label={T.lobby.kinds.color}>{COLORS.map((c, i) => owns(mine, "color", i) && <Swatch key={c} i={i} on={look.color === i} onClick={() => { game.sound?.play("click"); set({ ...look, color: i }); }} />)}</div>
      {CLOTH_KINDS.filter((k) => k !== "color").map(row)}
      {CLOTH_KINDS.some((k) => CLOTHES[k].some((_, i) => !owns(mine, k, i))) && <p className="ab-small">{T.lobby.locked}</p>}
    </div>
  );
}

export function Lobby() {
  const { state, code, explore, touch, solo } = useUi();
  const s = state!, p = useUi(me)!, [copied, setCopied] = useState(false), [qr, setQr] = useState(""), [edit, setEdit] = useState(false);
  const url = useMemo(() => inviteUrl(code), [code]), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!p) return null;
  if (explore) return <div className="ab-explore"><Btn kind="brass" onClick={() => { setUi({ explore: false }); game.world?.input.unlock(); }}>{T.lobby.done}</Btn>{!solo && <span>{T.lobby.code}: <b>{code}</b></span>}</div>;
  const others = s.players.filter((x) => !x.asleep && !x.host), all = others.every((x) => x.ready), host = s.players.find((x) => x.host);
  const look = lookOf(p);
  const set = (l: Look) => { useSettings.getState().set({ look: l }); send({ t: "look", ...l }); game.world?.preview("cheer"); };
  const copy = async () => {
    try { if (touch && navigator.share) await navigator.share({ title: T.title, url }); else await navigator.clipboard.writeText(url); setCopied(true); timer.current = window.setTimeout(() => setCopied(false), 2000); } catch { /* the code stays readable */ }
  };
  return (
    <div className="ab-lobby">
      <Plate className="ab-crew">
        {/* what does not fit scrolls in here; the rules of the trip and the way out to sea always stay in sight */}
        <div className="ab-crewscroll">
        {!solo && !edit && <div className="ab-codeplate"><small>{T.lobby.code}</small><strong data-testid="room-code">{code}</strong></div>}
        {!solo && !edit && <div className="ab-row ab-share"><Btn onClick={copy}><Icon n="link" size={20} />{copied ? T.lobby.copied : T.lobby.copy}</Btn><Btn aria-expanded={!!qr} aria-label={T.lobby.qr} onClick={async () => setQr(qr ? "" : await QRCode.toDataURL(url, { margin: 1, width: 360, color: { dark: "#10202B", light: "#F6E7C8" } }))}><Icon n="qr" size={20} /></Btn></div>}
        {qr && !edit && <figure className="ab-qr"><img src={qr} alt={T.lobby.qr} width={180} height={180} /><figcaption>{T.lobby.qrHint}</figcaption></figure>}
        {!edit && <h2>{T.lobby.crew}</h2>}
        {!edit && <ul className="ab-list">
          {s.players.map((x) => <li key={x.id} className={x.asleep ? "ab-off" : ""}><Dot color={x.color} size={22} /><b>{x.name}</b>{x.id === p.id && <small>({T.lobby.you})</small>}<span className={x.ready || x.host ? "ab-good" : ""}>{x.asleep ? T.lobby.asleep : x.host ? T.lobby.host : x.ready ? T.lobby.ready1 : T.lobby.waiting}</span><CrewTools p={x} /></li>)}
          {!solo && s.players.length < MAX_PLAYERS && <li className="ab-off"><i className="ab-dot ab-hole" /><b>{T.lobby.empty}</b></li>}
        </ul>}
        {edit ? <><Swatches look={look} set={set} /><Btn kind="main" className="ab-wide" data-testid="look-done" data-back onClick={() => setEdit(false)}>{T.lobby.done}</Btn></>
          : <div className="ab-row"><Btn data-testid="edit-look" onClick={() => setEdit(true)}>{T.lobby.look}</Btn><Btn onClick={() => { setUi({ explore: true }); game.world?.input.lock(); }}>{T.lobby.explore}</Btn></div>}
        {solo && !edit && <Bots />}
        {!edit && <RoomLock />}
        </div>
        {!edit && <RulesBox rules={s.rules} host={p.host} />}
        {edit ? null : p.host ? <Btn kind="main" className="ab-wide" disabled={!all} data-testid="start" onClick={() => send({ t: "start" })}>{all ? T.lobby.start : T.lobby.startWait}</Btn>
          : <><Btn kind={p.ready ? "brass" : "main"} className="ab-wide" aria-pressed={p.ready} data-testid="ready" onClick={() => send({ t: "ready", ready: !p.ready })}>{p.ready ? <><Icon n="check" size={22} />{T.lobby.ready}</> : T.lobby.ready}</Btn><p className="ab-small">{fmt(T.lobby.waitHost, { name: host?.name ?? "" })}</p></>}
        <div className="ab-row ab-corner"><Btn kind="quiet" aria-label={T.hud.settings} onClick={() => setUi({ overlay: "menu" })}><Icon n="gear" size={22} />{T.hud.settings}</Btn><Btn kind="quiet" onClick={leave}><Icon n="door" size={22} />{T.settings.leave}</Btn></div>
      </Plate>
    </div>
  );
}
