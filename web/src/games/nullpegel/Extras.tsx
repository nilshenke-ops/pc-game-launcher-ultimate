// Around the match: warm-up, time-outs, votes, sets for the retake, the list of all modes and the custom game.
import { useState } from "react";
import { DRILL_KEYS } from "./client/engine";
import type { Engine, Hud } from "./client/engine";
import { goods } from "./client/infos";
import { icon } from "./client/icons";
import { keyName } from "./client/settings";
import type { Settings } from "./client/settings";
import { CARDS, RANGE, RULES, STORM_CARDS, cleanRules } from "./sim/rules";
import type { Rules } from "./sim/rules";
import type { Mode } from "./sim/game";
import { MODE_NAME, Seg, Tick } from "./ui";
import type { Lang } from "./ui";

export const MODES: { v: Mode; de: string; en: string }[] = [
  { v: "short", de: "bis 7 Runden, das schnelle Spiel", en: "first to 7, the quick game" },
  { v: "premier", de: "gewertet: Kartenwahl beider Teams, bis 13", en: "ranked: both teams pick the map, first to 13" },
  { v: "match", de: "gewertet: Rang je Karte, bis 13", en: "ranked: a rank per map, first to 13" },
  { v: "casual", de: "bis 8, Weste gratis, mehr Geld", en: "first to 8, free vest, more money" },
  { v: "duo", de: "2 gegen 2 um eine Station, bis 9", en: "2 vs 2 for one station, first to 9" },
  { v: "rescue", de: "Geisel herausholen und in Sicherheit bringen, bis 8", en: "bring a hostage out and to safety, first to 8" },
  { v: "storm", de: "3 gegen 3 um den Turm, Arena für Arena bis zur Festung", en: "3 vs 3 for the tower, arena by arena to the fortress" },
  { v: "retake", de: "Der Resonator läuft schon: 4 holen ihn zurück", en: "The resonator is running: 4 take it back" },
  { v: "dm", de: "10 Minuten, freie Waffen, Bonuswaffe", en: "10 minutes, free weapons, bonus weapon" },
  { v: "heads", de: "alle gegen alle, nur der Kopf zählt", en: "free for all, only heads count" },
  { v: "team", de: "5 gegen 5 ohne Runden, bis 60", en: "5 vs 5 without rounds, first to 60" },
  { v: "ladder", de: "26 Waffen, je ein Treffer, am Ende das Messer", en: "26 weapons, one kill each, the knife last" },
  { v: "custom", de: "alle Regeln selbst einstellen", en: "set every rule yourself" },
];
export const FFA: Mode[] = ["dm", "heads", "ladder"];
export const CAN_WARM: Mode[] = ["match", "premier", "casual", "duo", "rescue", "custom"];
export function ModePick({ L, value, onChange, train }: { L: Lang; value: Mode; onChange: (m: Mode) => void; train?: boolean }) {
  return <Seg value={value} onChange={onChange} options={[...MODES.map((m) => ({ v: m.v, label: L(...MODE_NAME[m.v]), sub: L(m.de, m.en) })), ...(train ? [{ v: "train" as Mode, label: L(...MODE_NAME.train), sub: L("Ziele, Bojenbahnen, unendlich Munition", "targets, grenade arcs, infinite ammo") }] : [])]} />;
}

/** What counts in a ranked mode, and the only rule one may change there. */
export function RankedNote({ L, mode, flood, onFlood }: { L: Lang; mode: Mode; flood: boolean; onFlood: (v: boolean) => void }) {
  return <div className="np-rankednote"><p>{mode === "premier" ? L("Vor dem Match wählen beide Teams vier Karten, das Los nimmt eine davon. Das Team, dessen Karte nicht gezogen wurde, wählt die Seite.", "Before the match both teams pick four maps and the lot takes one of them. The team whose map was not drawn chooses the side.") : L("Jede Karte hat ihren eigenen Rang mit 18 Stufen.", "Every map has its own rank with 18 steps.")} {L("Matches gegen Bots und gegen Menschen zählen getrennt. Wer das Match verlässt, verliert es.", "Matches against bots and against people count separately. Leaving the match means losing it.")}</p><Tick label={L("Flut in den letzten Sekunden", "Flood in the last seconds")} value={flood} onChange={onFlood} /></div>;
}

const STORE = "nullpegel.rules.v1";
interface Saved { name: string; rules: Partial<Rules> }
const loadSaved = (): Saved[] => { try { const x = JSON.parse(localStorage.getItem(STORE) ?? "[]"); return Array.isArray(x) ? x.slice(0, 8).map((s) => ({ name: String(s?.name ?? "").slice(0, 24), rules: cleanRules(s?.rules) })) : []; } catch { return []; } };
const save = (l: Saved[]) => { try { localStorage.setItem(STORE, JSON.stringify(l)); } catch { /* blocked */ } };
/** All rules of the custom game, with own templates. */
export function RulesForm({ L, value, onChange }: { L: Lang; value: Partial<Rules>; onChange: (r: Partial<Rules>) => void }) {
  const [saved, setSaved] = useState(loadSaved), [name, setName] = useState(""), r = { ...RULES.custom, ...value }, put = (x: Partial<Rules>) => onChange(cleanRules({ ...r, ...x }));
  const num = (k: keyof typeof RANGE, de: string, en: string, unit = "") => { const [lo, hi, st] = RANGE[k], id = `np-r-${k}`; return <label className="np-rule" htmlFor={id}><span>{L(de, en)}</span><input id={id} type="range" min={lo} max={hi} step={st} value={r[k]} onChange={(e) => put({ [k]: Number(e.target.value) })} /><b>{r[k].toLocaleString("de-DE")}{unit}</b></label>; };
  const flag = (k: "armour" | "headOnly" | "ammo" | "friendly" | "flood" | "takeover", de: string, en: string) => <button type="button" className={`np-flag ${r[k] ? "on" : ""}`} aria-pressed={r[k]} onClick={() => put({ [k]: !r[k] })}><i />{L(de, en)}</button>;
  const keep = () => { const n = name.trim() || L(`Vorlage ${saved.length + 1}`, `Template ${saved.length + 1}`), l = [...saved.filter((s) => s.name !== n), { name: n, rules: cleanRules(r) }].slice(-8); setSaved(l); save(l); setName(""); };
  return <div className="np-rules">
    <div className="np-rule-cols">
      <div>{num("def", "Verteidiger", "Defenders")}{num("att", "Angreifer", "Attackers")}{num("target", "Runden zum Sieg", "Rounds to win")}{num("start", "Startgeld", "Starting money")}{num("max", "Höchstgeld", "Money limit")}</div>
      <div>{num("buy", "Kaufzeit", "Buy time", " s")}{num("round", "Rundenzeit", "Round time", " s")}{num("fuse", "Zünder", "Fuse", " s")}
        <div className="np-flags">{flag("armour", "Weste gratis", "Free vest")}{flag("headOnly", "Nur Kopftreffer", "Headshots only")}{flag("ammo", "Unendlich Munition", "Infinite ammo")}{flag("friendly", "Team treffbar", "Friendly fire")}{flag("flood", "Flut", "Flood")}{flag("takeover", "Bots übernehmen", "Take over bots")}</div></div>
    </div>
    <div className="np-rule-segs"><Seg value={r.sites} onChange={(sites) => put({ sites })} options={[{ v: "AB", label: L("Stationen A und B", "Stations A and B") }, { v: "A", label: L("Nur A", "Only A") }, { v: "B", label: L("Nur B", "Only B") }]} />
      <Seg value={r.even} onChange={(even) => put({ even })} options={[{ v: "overtime", label: L("Verlängerung", "Overtime") }, { v: "draw", label: L("Unentschieden", "Draw") }, { v: "last", label: L("Eine letzte Runde", "One last round") }]} /></div>
    <div className="np-templates"><input className="np-input" value={name} maxLength={24} placeholder={L("Name der Vorlage", "Name of the template")} aria-label={L("Name der Vorlage", "Name of the template")} onChange={(e) => setName(e.target.value)} /><button type="button" className="np-btn sm" onClick={keep}>{L("Als Vorlage speichern", "Save as template")}</button>
      {saved.map((s) => <span key={s.name} className="np-chip"><button type="button" onClick={() => onChange(cleanRules(s.rules))}>{s.name}</button><button type="button" aria-label={L(`${s.name} löschen`, `Delete ${s.name}`)} onClick={() => { const l = saved.filter((x) => x !== s); setSaved(l); save(l); }}>×</button></span>)}</div>
  </div>;
}

/** Everybody in the match beside the clock: own team with health, the others only in or out. */
export function Crew({ h, enemy }: { h: Hud; enemy?: boolean }) {
  const l = h.crew.filter((p) => p.mine !== !!enemy), side = enemy ? 1 - h.mySide : h.mySide;
  return <div className={`np-heads ${side === 0 ? "dw" : "br"} ${enemy ? "foe" : ""}`} aria-hidden="true">{l.map((p) => <span key={p.id} className={`${p.alive ? "" : "out"} ${p.me ? "me" : ""}`}>
    <i>{p.name.slice(0, 2)}{p.res && <u />}</i>{!enemy && <><em><b style={{ width: `${p.hp}%` }} className={p.hp <= 30 ? "low" : ""} /></em>{p.w && icon(p.w) ? <img src={icon(p.w)} alt="" /> : null}</>}</span>)}</div>;
}
/** Storm run: the row of arenas, where the front stands, and the tower of this round. */
export function Row({ L, h }: { L: Lang; h: Hud }) {
  const r = h.storm!, col = (q: number) => (q === 0 ? "dw" : q === 1 ? "br" : "");
  return <div className="np-row">
    <div className="np-row-line" role="img" aria-label={r.final ? L("Letzte Runde in der Sonderarena", "Last round in the special arena") : L(`Arena ${r.front + 1} von ${r.of}`, `Arena ${r.front + 1} of ${r.of}`)}>{Array.from({ length: r.of }, (_, i) => <i key={i} className={`${i === 0 || i === r.of - 1 ? "keep" : ""} ${!r.final && i === r.front ? "on" : i < r.front ? "dw" : i > r.front ? "br" : ""}`} />)}</div>
    <div className={`np-row-tower ${col(r.owner)}`}><b>{r.name}</b><span className={r.both ? "both" : col(r.by)}><i style={{ width: `${Math.round((r.both || r.by < 0 ? r.take : r.take) * 100)}%` }} /></span><small>{r.both ? L("umkämpft", "contested") : r.owner < 0 ? L("Turm frei", "tower free") : r.owner === r.mine ? L("Turm gehört euch", "tower is yours") : L("Turm beim Gegner", "tower is theirs")}</small></div>
  </div>;
}
const ORDER_TEXT: [string, string][] = [["Folgt mir", "Follow me"], ["Haltet A", "Hold A"], ["Haltet B", "Hold B"], ["Werft Nebel", "Throw a smoke"], ["Macht euer Ding", "Do your own thing"]];
/** Bars and questions above the game that ask for something. */
export function Asks({ L, h, s, eng, touch }: { L: Lang; h: Hud; s: Settings; eng: Engine | null; touch: boolean }) {
  const k = (a: "ready" | "yes" | "no") => (touch ? null : <kbd>{keyName(s.keys[a])}</kbd>), en = s.lang === "en";
  return <div className={`np-asks ${h.storm ? "storm" : ""}`}>
    {h.warm && <div className="np-ask"><b>{L("Einspielen", "Warm-up")}</b><span>{L(`${h.warm.ready} von ${h.warm.of} bereit · Start in ${Math.ceil(h.left)} s`, `${h.warm.ready} of ${h.warm.of} ready · starts in ${Math.ceil(h.left)} s`)}</span><button className={h.warm.me ? "on" : ""} onClick={() => eng?.team("ready")}>{k("ready")} {h.warm.me ? L("Bereit ✓", "Ready ✓") : L("Bereit", "Ready")}</button></div>}
    {h.takeover && <div className="np-ask"><span>{L(`${h.takeover} lebt noch.`, `${h.takeover} is still alive.`)}</span><button onClick={() => eng?.team("takeover", eng.spectate)}>{!touch && <kbd>{h.pad ? "RB / R1" : keyName(s.keys.use)}</kbd>}{L("Weiterspielen", "Take over")}</button></div>}
    {h.pause > 0 && <div className="np-ask"><b>{L("Auszeit", "Time-out")}</b><span>{L(`weiter in ${Math.ceil(h.pause)} s`, `resumes in ${Math.ceil(h.pause)} s`)}</span></div>}
    {h.bonus && <div className="np-ask"><img src={icon(h.bonus.id)} alt="" /><b>{goods(h.bonus.id, en)}</b><span>{L(`anderthalbfache Punkte · ${Math.ceil(h.bonus.left)} s`, `half again as many points · ${Math.ceil(h.bonus.left)} s`)}</span>{!h.bonus.have && h.alive && <button onClick={() => eng?.team("bonus")}>{k("ready")} {L("Nehmen", "Take")}</button>}</div>}
    {h.vote && <div className="np-ask vote" role="alert"><b>{h.vote.kind === "giveUp" ? L("Aufgeben?", "Give up?") : L(`${h.vote.target} entfernen?`, `Remove ${h.vote.target}?`)}</b><span>{L(`von ${h.vote.by} · ${h.vote.yes} dafür, ${h.vote.no} dagegen · ${Math.ceil(h.vote.left)} s`, `by ${h.vote.by} · ${h.vote.yes} for, ${h.vote.no} against · ${Math.ceil(h.vote.left)} s`)}</span>{h.vote.can && <><button onClick={() => eng?.team("yes")}>{k("yes")} {L("Ja", "Yes")}</button><button onClick={() => eng?.team("no")}>{k("no")} {L("Nein", "No")}</button></>}</div>}
    {h.orders?.open && <div className="np-orders" role="group" aria-label={L("Befehl an die Bots", "Order to the bots")}>{h.orders.list.map((n, i) => <button key={n} className={h.pad && h.orders!.on === i ? "on" : ""} onClick={() => eng?.giveOrder(i)}>{!touch && !h.pad && <kbd>{i + 1}</kbd>}{h.orders!.list.length < 5 && n === 1 ? L("Haltet die Station", "Hold the station") : L(...ORDER_TEXT[n])}</button>)}</div>}
    {h.cards && <div className="np-cards">{h.cards.of.map((i, n) => { const c = (h.mode === "storm" ? STORM_CARDS : CARDS[h.mySide])[i]; return c && <button key={n} className={h.cards!.on === n ? "on" : ""} aria-pressed={h.cards!.on === n} onClick={() => eng?.team("card", n)}>
      <b>{!touch && <kbd>{n + 1}</kbd>}{L(c.de, c.en)}</b><img src={icon((c.w ?? c.s)!)} alt="" /><span>{goods((c.w ?? c.s)!, en)}</span><small>{[...c.n.map((x) => goods(x, en)), ...(c.kit ? [L("Werkzeug", "Tool kit")] : [])].join(" · ") || L("keine Bojen", "no buoys")}</small></button>; })}</div>}
  </div>;
}
/** In the pause menu: what concerns the whole team. */
export function TeamActs({ L, h, eng, online, done }: { L: Lang; h: Hud | null; eng: Engine | null; online: boolean; done: () => void }) {
  const [out, setOut] = useState(false); if (!h || h.arena || h.mode === "train" || !eng) return null; const people = h.crew.filter((p) => p.mine && !p.me && p.person), go = (f: () => void) => { done(); f(); };
  return <div className="np-acts">
    <button className="np-btn sm" disabled={!h.breaks} onClick={() => go(() => eng.team("timeout"))}>{L(`Auszeit · noch ${h.breaks}`, `Time-out · ${h.breaks} left`)}</button>
    <button className="np-btn sm" onClick={() => go(() => eng.team("giveUp"))}>{online ? L("Aufgeben (Abstimmung)", "Give up (vote)") : L("Aufgeben", "Give up")}</button>
    {online && people.length > 0 && <button className="np-btn sm" aria-expanded={out} onClick={() => setOut(!out)}>{L("Person entfernen", "Remove a person")}</button>}
    {out && people.map((p) => <button key={p.id} className="np-btn sm ghost" onClick={() => go(() => eng.team("kick", p.id))}>{p.name}</button>)}
  </div>;
}

const POSE: Record<string, [string, string]> = { stand: ["stehend", "standing"], duck: ["geduckt", "crouching"], walk: ["vor und zurück", "back and forth"], strafe: ["seitlich", "sideways"] };
/** Training aids: always listed with their keys, on touch screens behind one button. */
export function DrillPanel({ L, h, eng, touch }: { L: Lang; h: Hud; eng: Engine | null; touch: boolean }) {
  const [open, setOpen] = useState(!touch), d = h.drill; if (!d || !eng) return null; const r = d.react, ms = (v: number) => `${Math.round(v * 1000)} ms`, mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length);
  return <div className={`np-drill ${touch ? "touch" : ""}`}>
    {touch && <button className="np-drill-open" aria-expanded={open} onClick={() => setOpen(!open)}>{L("Übungen", "Drills")}</button>}
    {r && <div className="np-drill-react" role="status"><b>{r.state === "done" ? L("Reaktionstest fertig", "Reaction test done") : L(`Ziel ${Math.min(5, r.n + 1)} von 5`, `Target ${Math.min(5, r.n + 1)} of 5`)}</b>
      {r.hits.length > 0 && <span>{L(`Schuss nach ${ms(mean(r.shots))}, Treffer nach ${ms(mean(r.hits))}`, `Shot after ${ms(mean(r.shots))}, hit after ${ms(mean(r.hits))}`)}</span>}{r.state === "done" && <span>{L(`Bester Treffer ${ms(Math.min(...r.hits))}`, `Best hit ${ms(Math.min(...r.hits))}`)}{r.early > 0 && L(` · ${r.early} zu früh`, ` · ${r.early} too early`)}</span>}{r.state === "wait" && !r.n && <span>{L("Schieß, sobald ein Ziel erscheint.", "Fire as soon as a target appears.")}</span>}</div>}
    {open && <div className="np-drill-list">{DRILL_KEYS.map(([act, code, de, en]) => <button key={act} className={(act === "fly" && d.fly) || (act === "react" && r && r.state !== "done") ? "on" : ""} onClick={() => { eng.train(act); if (touch && act !== "pose") setOpen(false); }}>{!touch && <kbd>{keyName(code)}</kbd>}<span>{L(de, en)}{act === "pose" && <em>{L(...POSE[d.pose])}</em>}{act === "place" && d.own > 0 && <em>{d.own}</em>}</span></button>)}</div>}
  </div>;
}
