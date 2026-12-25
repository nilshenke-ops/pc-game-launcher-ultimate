// Rank, statistics, the last matches and the awards: only numbers from matches that were really played.
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { WEAPONS } from "./sim/data";
import type { WeaponId } from "./sim/data";
import { RATING } from "./sim/data";
import { RANKED } from "./sim/map";
import { bandOf, parts, stepName, stepOf } from "./sim/rank";
import { AWARDS, YEAR, loadRec, yearStage } from "./client/record";
import type { Entry, Pool, Rate, Rec, Result } from "./client/record";
import { loadProfile } from "./client/workshop";
import { icon } from "./client/icons";
import { TapeShelf } from "./Tv";
import type { Replay } from "./sim/replay";
import { MAP_LIST, MODE_NAME, Seg, level } from "./ui";
import type { Lang } from "./ui";

const BAND = ["#9fb2b8", "#6fd3a0", "#3fd0dc", "#5b9dff", "#a98bff", "#ff8a5c", "#f2c230"], TIER = ["#8f9aa0", "#6fae9a", "#3fb6c4", "#5b8dff", "#b58bff", "#f2c230"];
const num = (v: number, L: Lang, d = 0) => v.toLocaleString(L("de-DE", "en-GB"), { minimumFractionDigits: d, maximumFractionDigits: d });
/** The Premier number on its colour. */
export function PremTag({ r, L }: { r: Rate; L: Lang }) { const c = BAND[bandOf(r.r)]; return <span className="np-prem" style={{ "--c": c } as React.CSSProperties}><i />{r.n ? num(r.r, L) : "– – –"}</span>; }
/** Rank badge: a gauge whose water stands higher with every tier, with one to three marks. */
export function RankBadge({ step, size = 56, title }: { step: number; size?: number; title?: string }) {
  const tier = step ? Math.floor((step - 1) / 3) : 0, marks = step ? (step - 1) % 3 + 1 : 0, c = step ? TIER[tier] : "#5d6d72", y = 47 - tier * 6.2;
  return <svg className="np-badge" width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={title ?? ""}><path d="M32 3 56 12v20c0 14-10 23-24 29C18 55 8 46 8 32V12Z" fill="#0a2228" stroke={c} strokeWidth="3" />
    {step > 0 && <><clipPath id={`np-b${step}`}><path d="M32 7 52 14.500v17.500c0 12-8.500 19.500-20 24.700C20.500 51.500 12 44 12 32V14.500Z" /></clipPath><g clipPath={`url(#np-b${step})`}><path d={`M6 ${y}q6.500-5 13 0t13 0 13 0 13 0V64H6Z`} fill={c} opacity="0.55" /></g>
      {Array.from({ length: marks }, (_, i) => <rect key={i} x={32 - marks * 5 + i * 10 + 1.5} y={16} width="7" height="15" rx="2" fill="#f4f7f8" />)}</>}
    {!step && <text x="32" y="40" textAnchor="middle" fontSize="24" fontWeight="800" fill="#9fb2b8">?</text>}</svg>;
}
export const rankStep = (r: Rate | undefined) => (r && r.n >= RATING.comp.show ? stepOf(r.r) : 0);
const rankText = (r: Rate | undefined, L: Lang) => { const s = rankStep(r); if (s) return stepName(s, L("de", "en") === "en"); const n = RATING.comp.show - (r?.n ?? 0); return n > 1 ? L(`noch ${n} Matches`, `${n} more matches`) : L("noch 1 Match", "1 more match"); };

/** After a counted match: what the number did. */
export function RankChange({ L, res }: { L: Lang; res: Result }) {
  const x = res.rate; if (!x) return null; const d = x.after.r - x.before.r, sign = `${d >= 0 ? "+" : "−"}${num(Math.abs(d), L)}`, up = rankStep(x.after) > rankStep(x.before) && rankStep(x.before) > 0;
  return <div className="np-ratechange">{x.ladder === "prem" ? <PremTag r={x.after} L={L} /> : <RankBadge step={rankStep(x.after)} title={rankText(x.after, L)} />}
    <div><b>{x.ladder === "prem" ? L("Premier-Wertung", "Premier rating") : `${rankText(x.after, L)}${up ? ` · ${L("aufgestiegen!", "promoted!")}` : ""}`}</b><small>{x.ladder === "comp" ? `${MAP_LIST.find((m) => m.v === x.map)!.name} · ` : ""}{x.pool === "bots" ? L("gegen Bots", "against bots") : L("gegen Menschen", "against people")}</small></div><strong className={d >= 0 ? "up" : "down"}>{sign}</strong></div>;
}

/** Course of a number over the last matches. */
function Line({ v, label }: { v: number[]; label: string }) {
  if (v.length < 2) return null; const lo = Math.min(...v), hi = Math.max(...v), k = hi - lo || 1, pts = v.map((y, i) => `${(i / (v.length - 1) * 300).toFixed(1)},${(54 - (y - lo) / k * 46).toFixed(1)}`);
  return <svg className="np-line" viewBox="0 0 300 60" preserveAspectRatio="none" role="img" aria-label={label}><polyline points={pts.join(" ")} fill="none" stroke="#f2c230" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>;
}

type Tab = "rank" | "stats" | "guns" | "log" | "tapes" | "awards";
export function CareerView({ L, onBack, onWatch, first }: { L: Lang; onBack: () => void; onWatch: (r: Replay) => void; first: Tab }) {
  const rec = useMemo(loadRec, []), [tab, setTab] = useState<Tab>(first), [pool, setPool] = useState<Pool>("bots"), xp = useMemo(() => loadProfile().xp, []);
  const pages: Record<Tab, () => ReactNode> = { rank: () => <Ranks L={L} rec={rec} pool={pool} setPool={setPool} xp={xp} />, stats: () => <Sums L={L} rec={rec} />, guns: () => <Guns L={L} rec={rec} />, log: () => <Log L={L} rec={rec} />, tapes: () => <TapeShelf L={L} onWatch={onWatch} />, awards: () => <Awards L={L} rec={rec} /> };
  return <div className="np-screen"><div className="np-panel np-setup np-career">
    <header><h2>{L("Karriere", "Career")}</h2><button className="np-btn sm" data-back onClick={onBack}>{L("Zurück", "Back")}</button></header>
    <div className="np-tabs2" role="tablist">{([["rank", L("Rang", "Rank")], ["stats", L("Statistik", "Statistics")], ["guns", L("Waffen", "Weapons")], ["log", L("Verlauf", "History")], ["tapes", L("Aufnahmen", "Recordings")], ["awards", L("Erfolge", "Awards")]] as [Tab, string][]).map(([k, n]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{n}</button>)}</div>
    <div className="np-career-body" role="tabpanel">{pages[tab]()}</div>
  </div></div>;
}
function Ranks({ L, rec, pool, setPool, xp }: { L: Lang; rec: Rec; pool: Pool; setPool: (p: Pool) => void; xp: number }) {
  const p = rec.prem[pool], now = String(new Date().getFullYear()), lv = level(xp), years = Object.entries({ [now]: 0, ...rec.years }).sort((a, b) => Number(b[0]) - Number(a[0])), course = rec.log.filter((e) => e.mode === "premier" && e.people === (pool === "people") && e.r !== undefined).map((e) => e.r!).reverse();
  return <>
    <Seg value={pool} onChange={setPool} options={[{ v: "bots", label: L("Gegen Bots", "Against bots"), sub: L("dein Team gegen fünf Bots", "your team against five bots") }, { v: "people", label: L("Gegen Menschen", "Against people"), sub: L("mindestens eine Person im anderen Team", "at least one person in the other team") }]} />
    <section className="np-card np-premrow"><div><div className="np-kicker">Premier</div><PremTag r={p} L={L} /><small>{p.n ? L(`${p.n} Matches · Bestwert ${num(p.best, L)}`, `${p.n} matches · best ${num(p.best, L)}`) : L("Noch kein Match gespielt", "No match played yet")}</small></div>{course.length > 1 ? <Line v={course} label={L("Verlauf der Premier-Wertung", "Course of the Premier rating")} /> : <p>{L("Sieben Karten, beide Teams wählen, das Los entscheidet. Siege gegen Stärkere bringen mehr, die ersten 8 Matches zählen doppelt.", "Seven maps, both teams pick, the lot decides. Wins against stronger opponents give more, the first 8 matches count double.")}</p>}</section>
    <div className="np-kicker np-gap">{L("Wettkampf · Rang je Karte", "Competitive · rank per map")}</div>
    <div className="np-ranks">{RANKED.map((m) => { const r = rec.comp[pool][m], s = rankStep(r); return <div key={m} className="np-card"><RankBadge step={s} title={rankText(r, L)} /><div><b>{MAP_LIST.find((x) => x.v === m)!.name}</b><small>{rankText(r, L)}</small>{s > 0 && <div className="np-bar"><i style={{ width: `${s === 18 ? 100 : Math.round(r!.r % 100)}%` }} /></div>}</div></div>; })}</div>
    <div className="np-kicker np-gap">{L("Profilstufe", "Profile level")}</div>
    <div className="np-card np-lvl"><b>{lv.lvl}</b><div><div className="np-bar"><i style={{ width: `${Math.round(lv.k * 100)}%` }} /></div><small>{num(xp, L)} XP · {lv.max ? L("höchste Stufe erreicht", "highest level reached") : L(`noch ${num(lv.next, L)} bis Stufe ${lv.lvl + 1} von 40`, `${num(lv.next, L)} to level ${lv.lvl + 1} of 40`)}</small></div></div>
    <div className="np-years">{years.map(([y, v]) => { const s = yearStage(v), next = YEAR[s]; return <div key={y} className={`np-card s${s}`}><span className="np-medal" aria-hidden="true">{y.slice(2)}</span><div><b>{L(`Jahrgang ${y}`, `Class of ${y}`)}: {[L("noch ohne Abzeichen", "no badge yet"), L("Bronze", "Bronze"), L("Silber", "Silver"), L("Gold", "Gold")][s]}</b><small>{num(v, L)} XP{next && y === now ? L(` · nächste Stufe bei ${num(next, L)}`, ` · next step at ${num(next, L)}`) : ""}</small></div></div>; })}</div>
  </>;
}
const pct = (a: number, b: number, L: Lang) => (b ? `${num(a / b * 100, L)} %` : "–");
function Sums({ L, rec }: { L: Lang; rec: Rec }) {
  const s = rec.sum, shots = Object.values(rec.guns).reduce((a, g) => a + g!.shots, 0), hits = Object.values(rec.guns).reduce((a, g) => a + g!.hits, 0);
  // only matches with rounds: in free modes a round has no meaning
  const l = rec.log.filter((e) => e.rounds > 0), w = l.length ? l.reduce((a, e) => a + e.w * e.rounds, 0) / l.reduce((a, e) => a + e.rounds, 0) : 0;
  const cards: [string, string, string?][] = [
    [num(w, L, 2), L("Wertung je Runde", "Rating per round"), L("letzte 50 Matches", "last 50 matches")], [num(s.deaths ? s.kills / s.deaths : s.kills, L, 2), L("Abschüsse je Tod", "Kills per death"), `${num(s.kills, L)} / ${num(s.deaths, L)}`], [pct(s.heads, s.kills, L), L("Kopfquote", "Headshot share"), num(s.heads, L)], [pct(hits, shots, L), L("Genauigkeit", "Accuracy"), L(`${num(shots, L)} Schüsse`, `${num(shots, L)} shots`)],
    [pct(s.won, s.n, L), L("Matches gewonnen", "Matches won"), `${s.won} / ${s.n}`], [pct(s.roundsWon, s.rounds, L), L("Runden gewonnen", "Rounds won"), `${num(s.roundsWon, L)} / ${num(s.rounds, L)}`], [pct(s.firstWon, s.firstWon + s.firstLost, L), L("Erster Kontakt gewonnen", "First contact won"), `${s.firstWon} / ${s.firstWon + s.firstLost}`], [pct(s.solo, s.soloTry, L), L("Als letzte Person gewonnen", "Won as last one standing"), `${s.solo} / ${s.soloTry}`],
    [num(s.nadeDmg, L), L("Schaden mit Bojen", "Grenade damage"), L(`${s.nade} ausgeschaltet`, `${s.nade} kills`)], [num(s.flashed, L), L("Gegner geblendet", "Enemies blinded")], [num(s.mvp, L), L("Wichtigste Person", "Most valuable")], [`${s.plants} · ${s.defuses}`, L("Angebracht · abgeschaltet", "Planted · shut down")],
  ];
  const P = (e: Entry) => parts({ rounds: e.rounds, kills: e.k, deaths: e.d, dmg: e.dmg, use: 0 }), k = l.length ? l.reduce((a, e) => a + P(e).kills, 0) / l.length : 0;
  return <>
    {!s.n && <p className="np-warn">{L("Noch keine Matches gezählt. Training, Einspielen und eigene Spiele zählen nicht mit.", "No matches counted yet. Training, warm-up and custom games do not count.")}</p>}
    <div className="np-stats np-stats4">{cards.map(([v, n, x]) => <div key={n}><b>{v}</b><small>{n}{x && <em>{x}</em>}</small></div>)}</div>
    <div className="np-kicker np-gap">{L("Karten", "Maps")}</div>
    <div className="np-table"><table><thead><tr><th>{L("Karte", "Map")}</th><th>{L("Matches", "Matches")}</th><th>{L("Siege", "Wins")}</th><th>{L("Quote", "Share")}</th></tr></thead><tbody>{MAP_LIST.filter((m) => rec.maps[m.v]).map((m) => { const [n, won] = rec.maps[m.v]!; return <tr key={m.v}><td>{m.name}</td><td>{n}</td><td>{won}</td><td>{pct(won, n, L)}</td></tr>; })}</tbody></table></div>
    <details className="np-formula"><summary>{L("So wird die Wertung berechnet", "How the rating is calculated")}</summary><p>{L(`Vier Teile, jeder verglichen mit dem Durchschnitt eines Bots auf „Normal“: Abschüsse je Runde (${num(RATING.mean.kills, L, 2)}, zählt ${RATING.weight.kills * 100} %), Schaden je Runde (${RATING.mean.dmg}, ${RATING.weight.dmg * 100} %), überlebte Runden (${RATING.mean.alive * 100} %, ${RATING.weight.alive * 100} %) und Runden mit Abschuss, Vorlage oder Überleben (${RATING.mean.use * 100} %, ${RATING.weight.use * 100} %). 1,00 ist genau dieser Durchschnitt.`, `Four parts, each compared with the average of a bot on “normal”: kills per round (${num(RATING.mean.kills, L, 2)}, counts ${RATING.weight.kills * 100} %), damage per round (${RATING.mean.dmg}, ${RATING.weight.dmg * 100} %), rounds survived (${RATING.mean.alive * 100} %, ${RATING.weight.alive * 100} %) and rounds with a kill, an assist or survival (${RATING.mean.use * 100} %, ${RATING.weight.use * 100} %). 1.00 is exactly that average.`)}</p>{k > 0 && <p>{L(`Bei dir liegen die Abschüsse je Runde beim ${num(k, L, 2)}-Fachen des Durchschnitts.`, `Your kills per round are ${num(k, L, 2)} times the average.`)}</p>}</details>
  </>;
}
function Guns({ L, rec }: { L: Lang; rec: Rec }) {
  const l = (Object.entries(rec.guns) as [WeaponId, NonNullable<Rec["guns"][WeaponId]>][]).filter(([, g]) => g.shots || g.kills).sort((a, b) => b[1].kills - a[1].kills || b[1].shots - a[1].shots);
  if (!l.length) return <p className="np-warn">{L("Hier stehen deine Waffen, sobald du ein Match zu Ende gespielt hast.", "Your weapons appear here as soon as you finish a match.")}</p>;
  return <div className="np-table np-guns"><table><thead><tr><th>{L("Waffe", "Weapon")}</th><th>{L("Aus", "Kills")}</th><th>{L("Kopf", "Head")}</th><th>{L("Treffer", "Hits")}</th><th>{L("Genau", "Acc.")}</th><th>{L("Schaden", "Damage")}</th></tr></thead><tbody>{l.map(([id, g]) => <tr key={id}><td><span className="np-gunname">{icon(id) && <img src={icon(id)} alt="" />}{WEAPONS[id].name}</span></td><td>{g.kills}</td><td>{pct(g.heads, g.hits, L)}</td><td>{num(g.hits, L)}</td><td>{WEAPONS[id].kind === "knife" ? "–" : pct(g.hits, g.shots, L)}</td><td>{num(g.dmg, L)}</td></tr>)}</tbody></table></div>;
}
function Log({ L, rec }: { L: Lang; rec: Rec }) {
  if (!rec.log.length) return <p className="np-warn">{L("Noch kein Match gespielt.", "No match played yet.")}</p>;
  const w = rec.log.filter((e) => e.rounds > 0).map((e) => e.w).reverse();
  return <>{w.length > 1 && <><div className="np-kicker">{L("Wertung der letzten Matches", "Rating of the last matches")}</div><Line v={w} label={L("Verlauf der Wertung", "Course of the rating")} /></>}
    <ul className="np-log">{rec.log.map((e) => <li key={e.t} className={e.got === 1 ? "win" : e.got === 0 ? "loss" : "draw"}><b>{e.foe && !e.rounds && ["dm", "heads", "ladder"].includes(e.mode) ? L(`Platz ${e.own}`, `Place ${e.own}`) : `${e.own} : ${e.foe}`}</b><span>{MAP_LIST.find((m) => m.v === e.map)?.name ?? e.map}<small>{L(...(MODE_NAME[e.mode] ?? MODE_NAME.short))} · {e.people ? L("Menschen", "people") : "Bots"}{e.left ? ` · ${L("verlassen", "left")}` : ""}</small></span><span className="kda">{e.k} / {e.d} / {e.a}<small>{e.rounds ? L(`Wertung ${num(e.w, L, 2)}`, `rating ${num(e.w, L, 2)}`) : L(`${num(e.dmg, L)} Schaden`, `${num(e.dmg, L)} damage`)}</small></span><span className="when">{new Date(e.t).toLocaleDateString(L("de-DE", "en-GB"), { day: "2-digit", month: "2-digit" })}{e.by !== undefined && <small className={e.by >= 0 ? "up" : "down"}>{e.by >= 0 ? "+" : "−"}{num(Math.abs(e.by), L)}</small>}</span></li>)}</ul></>;
}
function Awards({ L, rec }: { L: Lang; rec: Rec }) {
  const l = AWARDS.map((a) => ({ a, n: a.now(rec), t: rec.got[a.id] })), done = l.filter((x) => x.t).length;
  return <><div className="np-kicker">{L(`${done} von ${AWARDS.length} erreicht`, `${done} of ${AWARDS.length} reached`)}</div>
    <ul className="np-awards">{l.sort((x, y) => Number(!!y.t) - Number(!!x.t) || y.n / y.a.need - x.n / x.a.need).map(({ a, n, t }) => <li key={a.id} className={t ? "done" : ""}><span>{L(a.de, a.en)}</span><small>{t ? new Date(t).toLocaleDateString(L("de-DE", "en-GB")) : `${num(Math.min(n, a.need), L, a.need % 1 ? 2 : 0)} / ${num(a.need, L, a.need % 1 ? 2 : 0)}`}</small><div className="np-bar"><i style={{ width: `${t ? 100 : Math.round(Math.min(1, n / a.need) * 100)}%` }} /></div></li>)}</ul></>;
}
export const awardName = (id: string, L: Lang) => { const a = AWARDS.find((x) => x.id === id); return a ? L(a.de, a.en) : id; };
