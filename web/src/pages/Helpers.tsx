// "Helfer" (3.198): a searchable box of small calculators and text tools. All logic lives in lib/helpers.ts (unit-tested);
// this page is only inputs and results. Favourites and the last used inputs stay on this device.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Copy, Search, Star } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { readJson, writeJson } from "../lib/rpc";
import { Button, PageHead } from "../components/ui";
import * as H from "../lib/helpers";
import "./helpers.css";

function useStored<T>(key: string, initial: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => readJson<T>(key) ?? initial);
  return [v, (n: T) => { setV(n); writeJson(key, n); }];
}
const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toLocaleString("de-DE", { maximumFractionDigits: d }) : "–");
const num = (s: string) => parseFloat(s.replace(",", "."));
const copy = (s: string) => { void navigator.clipboard?.writeText(s).then(() => toast(t("Kopiert"), "success"), () => toast(t("Kopieren nicht möglich"), "error")); };
const today = () => new Date().toISOString().slice(0, 10);

function In({ label, value, onChange, type = "text", step, wide }: { label: string; value: string; onChange: (v: string) => void; type?: string; step?: string; wide?: boolean }) {
  return <label className={`hp-in ${wide ? "wide" : ""}`}><span>{label}</span><input type={type} inputMode={type === "number" ? "decimal" : undefined} step={step} value={value} onChange={(e) => onChange(e.target.value)} /></label>;
}
function Out({ label, value, big, copyable }: { label: string; value: ReactNode; big?: boolean; copyable?: string }) {
  return <div className={`hp-out ${big ? "big" : ""}`}><span>{label}</span><b>{value}</b>{copyable && <button type="button" className="hp-copy" aria-label={t("Kopieren")} onClick={() => copy(copyable)}><Copy size={14} /></button>}</div>;
}
function Area({ label, value, onChange, rows = 4 }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return <label className="hp-in wide"><span>{label}</span><textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} /></label>;
}
function Pick<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return <label className="hp-in"><span>{label}</span><select value={value} onChange={(e) => onChange(e.target.value as T)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
}

/* ---------- the tools ---------- */
function Percent() {
  const [a, setA] = useState("20"), [b, setB] = useState("80");
  return <><div className="hp-row"><In label={t("Wert A")} type="number" value={a} onChange={setA} /><In label={t("Wert B")} type="number" value={b} onChange={setB} /></div>
    <Out label={t("A % von B")} value={fmt(H.percentOf(num(a), num(b)))} /><Out label={t("A ist so viel % von B")} value={`${fmt(H.shareOf(num(a), num(b)))} %`} /><Out label={t("Änderung von A nach B")} value={`${fmt(H.changePct(num(a), num(b)))} %`} /></>;
}
function Dates() {
  const [a, setA] = useState(today()), [b, setB] = useState(`${new Date().getFullYear()}-12-31`);
  const d = H.daysBetween(a, b);
  return <><div className="hp-row"><In label={t("Von")} type="date" value={a} onChange={setA} /><In label={t("Bis")} type="date" value={b} onChange={setB} /></div>
    <Out big label={t("Tage dazwischen")} value={fmt(d, 0)} /><Out label={t("Wochen")} value={fmt(d / 7, 1)} /></>;
}
function Countdown() {
  const [m, setM] = useStored("pgl.hp.cd", "12-24");
  const [mm, dd] = m.split("-").map(Number), d = mm && dd ? H.daysUntilNext(mm, dd, new Date()) : NaN;
  return <><div className="hp-row"><In label={t("Datum (MM-TT)")} value={m} onChange={setM} /></div>
    <div className="hp-chips">{[["12-24", t("Weihnachten")], ["12-31", t("Silvester")], ["07-01", t("Sommer")]].map(([v, l]) => <button key={v} type="button" className={`chip ${m === v ? "on" : ""}`} onClick={() => setM(v)}>{l}</button>)}</div>
    <Out big label={t("Noch Tage")} value={Number.isFinite(d) ? (d === 0 ? t("Heute! 🎉") : fmt(d, 0)) : "–"} /></>;
}
function Age() {
  const [b, setB] = useStored("pgl.hp.age", "2005-06-15");
  const a = H.age(b, today()), [, bm, bd] = b.split("-").map(Number), next = bm && bd ? H.daysUntilNext(bm, bd, new Date()) : NaN;
  return <><In label={t("Geburtstag")} type="date" value={b} onChange={setB} /><Out big label={t("Alter")} value={Number.isFinite(a) ? t("{n} Jahre", { n: a }) : "–"} /><Out label={t("Tage bis zum Geburtstag")} value={fmt(next, 0)} /><Out label={t("Gelebte Tage")} value={fmt(H.daysBetween(b, today()), 0)} /></>;
}
function Bmi() {
  const [kg, setKg] = useState("70"), [cm, setCm] = useState("175"); const r = H.bmi(num(kg), num(cm));
  return <><div className="hp-row"><In label={t("Gewicht (kg)")} type="number" value={kg} onChange={setKg} /><In label={t("Größe (cm)")} type="number" value={cm} onChange={setCm} /></div><Out big label="BMI" value={fmt(r.value, 1)} /><Out label={t("Einordnung")} value={r.label ? t(r.label) : "–"} /><p className="tiny muted">{t("Nur ein grober Richtwert für Erwachsene.")}</p></>;
}
function Bill() {
  const [s, setS] = useState("48,50"), [tip, setTip] = useState("10"), [p, setP] = useState("3"); const r = H.splitBill(num(s), num(tip), num(p));
  return <><div className="hp-row"><In label={t("Rechnung (€)")} value={s} onChange={setS} /><In label={t("Trinkgeld (%)")} type="number" value={tip} onChange={setTip} /><In label={t("Personen")} type="number" value={p} onChange={setP} /></div>
    <Out label={t("Trinkgeld")} value={`${fmt(r.tip)} €`} /><Out label={t("Gesamt")} value={`${fmt(r.sum)} €`} /><Out big label={t("Pro Person")} value={`${fmt(r.each)} €`} /></>;
}
function Vat() {
  const [a, setA] = useState("100"), [r, setR] = useState<"19" | "7">("19"), [g, setG] = useState<"net" | "gross">("net"); const v = H.vat(num(a), num(r), g === "gross");
  return <><div className="hp-row"><In label={t("Betrag (€)")} value={a} onChange={setA} /><Pick label={t("Steuersatz")} value={r} onChange={setR} options={[["19", "19 %"], ["7", "7 %"]]} /><Pick label={t("Betrag ist")} value={g} onChange={setG} options={[["net", t("Netto")], ["gross", t("Brutto")]]} /></div>
    <Out label={t("Netto")} value={`${fmt(v.net)} €`} /><Out label={t("Steuer")} value={`${fmt(v.tax)} €`} /><Out big label={t("Brutto")} value={`${fmt(v.gross)} €`} /></>;
}
function Fuel() {
  const [km, setKm] = useState("300"), [l, setL] = useState("6,5"), [pr, setPr] = useState("1,79"), [p, setP] = useState("1"); const r = H.fuelCost(num(km), num(l), num(pr), num(p));
  return <><div className="hp-row"><In label={t("Strecke (km)")} value={km} onChange={setKm} /><In label={t("Verbrauch (l/100 km)")} value={l} onChange={setL} /><In label={t("Preis pro Liter (€)")} value={pr} onChange={setPr} /><In label={t("Personen")} type="number" value={p} onChange={setP} /></div>
    <Out label={t("Liter")} value={fmt(r.liters)} /><Out big label={t("Kosten")} value={`${fmt(r.cost)} €`} /><Out label={t("Pro Person")} value={`${fmt(r.each)} €`} /></>;
}
function Interest() {
  const [s, setS] = useState("1000"), [r, setR] = useState("3"), [y, setY] = useState("10"), [m, setM] = useState("50"); const v = H.compound(num(s), num(r), num(y), num(m) || 0);
  return <><div className="hp-row"><In label={t("Startbetrag (€)")} value={s} onChange={setS} /><In label={t("Zins pro Jahr (%)")} value={r} onChange={setR} /><In label={t("Jahre")} value={y} onChange={setY} /><In label={t("Monatlich sparen (€)")} value={m} onChange={setM} /></div>
    <Out big label={t("Endbetrag")} value={`${fmt(v.end)} €`} /><Out label={t("Eingezahlt")} value={`${fmt(v.paid)} €`} /><Out label={t("Davon Zinsen")} value={`${fmt(v.interest)} €`} /></>;
}
function Goal() {
  const [g, setG] = useState("60"), [h, setH] = useState("10"), [m, setM] = useState("15"); const n = H.monthsToGoal(num(g), num(h) || 0, num(m) || 0);
  return <><div className="hp-row"><In label={t("Ziel (€)")} value={g} onChange={setG} /><In label={t("Schon gespart (€)")} value={h} onChange={setH} /><In label={t("Pro Monat (€)")} value={m} onChange={setM} /></div>
    <Out big label={t("Dauer")} value={n === Infinity ? t("Nie – leg etwas zur Seite") : n === 0 ? t("Schon geschafft!") : t("{n} Monate", { n })} /></>;
}
function Grades() {
  const [rows, setRows] = useStored<{ grade: string; weight: string }[]>("pgl.hp.grades", [{ grade: "2", weight: "1" }, { grade: "3", weight: "1" }, { grade: "1", weight: "2" }]);
  const avg = H.gradeAverage(rows.map((r) => ({ grade: num(r.grade), weight: num(r.weight) })));
  const set = (i: number, k: "grade" | "weight", v: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return <>{rows.map((r, i) => <div key={i} className="hp-row"><In label={t("Note")} type="number" value={r.grade} onChange={(v) => set(i, "grade", v)} /><In label={t("Gewicht")} type="number" value={r.weight} onChange={(v) => set(i, "weight", v)} /><Button size="sm" variant="ghost" onClick={() => setRows(rows.filter((_, j) => j !== i))}>{t("Entfernen")}</Button></div>)}
    <Button size="sm" onClick={() => setRows([...rows, { grade: "", weight: "1" }])}>{t("Note hinzufügen")}</Button><Out big label={t("Durchschnitt")} value={fmt(avg)} /></>;
}
function Speed() {
  const [km, setKm] = useState("120"), [h, setH] = useState("1,5"), [v, setV] = useState(""); const r = H.sdt(km ? num(km) : undefined, h ? num(h) : undefined, v ? num(v) : undefined);
  return <><p className="tiny muted">{t("Zwei Felder ausfüllen, das dritte wird berechnet.")}</p><div className="hp-row"><In label={t("Strecke (km)")} value={km} onChange={setKm} /><In label={t("Zeit (h)")} value={h} onChange={setH} /><In label="km/h" value={v} onChange={setV} /></div>
    {r ? <><Out label={t("Strecke")} value={`${fmt(r.km)} km`} /><Out label={t("Zeit")} value={`${fmt(r.h, 2)} h (${Math.floor(r.h)} h ${Math.round((r.h % 1) * 60)} min)`} /><Out big label={t("Tempo")} value={`${fmt(r.kmh)} km/h`} /></> : <Out label={t("Ergebnis")} value="–" />}</>;
}
function Temp() {
  const [c, setC] = useState("21");
  return <><In label={t("Grad Celsius")} type="number" value={c} onChange={setC} /><Out big label="°F" value={fmt(H.cToF(num(c)), 1)} /><Out label={t("Umgekehrt: {c} °F sind", { c })} value={`${fmt(H.fToC(num(c)), 1)} °C`} /></>;
}
function Fps() {
  const [f, setF] = useState("144");
  return <><In label="FPS / Hz" type="number" value={f} onChange={setF} /><Out big label={t("Zeit pro Bild")} value={`${fmt(H.frameTime(num(f)))} ms`} />
    <div className="hp-chips">{[30, 60, 120, 144, 165, 240, 360].map((v) => <button key={v} type="button" className={`chip ${num(f) === v ? "on" : ""}`} onClick={() => setF(String(v))}>{v}</button>)}</div></>;
}
function Screen() {
  const [w, setW] = useState(String(window.screen?.width * (window.devicePixelRatio || 1) || 1920)), [h, setH] = useState(String(window.screen?.height * (window.devicePixelRatio || 1) || 1080)), [i, setI] = useState("27"), [nw, setNw] = useState("1280");
  return <><div className="hp-row"><In label={t("Breite (px)")} type="number" value={w} onChange={setW} /><In label={t("Höhe (px)")} type="number" value={h} onChange={setH} /><In label={t("Diagonale (Zoll)")} value={i} onChange={setI} /></div>
    <Out label={t("Seitenverhältnis")} value={H.aspect(num(w), num(h)) || "–"} /><Out big label="PPI" value={fmt(H.ppi(num(w), num(h), num(i)), 1)} />
    <div className="hp-row"><In label={t("Neue Breite (px)")} type="number" value={nw} onChange={setNw} /><Out label={t("Passende Höhe")} value={`${fmt(H.scaleTo(num(w), num(h), num(nw)), 0)} px`} /></div></>;
}
function Sens() {
  const games = Object.entries(H.SENS_GAMES).map(([k, g]) => [k, g.label] as [string, string]);
  const [s, setS] = useStored("pgl.hp.sens", "1.2"), [from, setFrom] = useStored("pgl.hp.sensf", "cs2"), [to, setTo] = useStored("pgl.hp.senst", "valorant"), [dpi, setDpi] = useStored("pgl.hp.dpi", "800");
  return <><div className="hp-row"><In label={t("Empfindlichkeit")} value={s} onChange={setS} /><Pick label={t("Aus Spiel")} value={from} onChange={setFrom} options={games} /><Pick label={t("In Spiel")} value={to} onChange={setTo} options={games} /><In label="DPI" type="number" value={dpi} onChange={setDpi} /></div>
    <Out big label={t("Empfindlichkeit in {g}", { g: H.SENS_GAMES[to]?.label ?? "" })} value={fmt(H.convertSens(num(s), from, to), 3)} copyable={String(H.convertSens(num(s), from, to))} />
    <Out label={t("cm für eine 360°-Drehung")} value={`${fmt(H.cm360(num(s), num(dpi), from), 1)} cm`} /><Out label="eDPI" value={fmt(num(s) * num(dpi), 0)} /></>;
}
function Cps() {
  const [clicks, setClicks] = useState(0), [start, setStart] = useState(0), [left, setLeft] = useState(0), [best, setBest] = useStored("pgl.hp.cps", 0), [res, setRes] = useState<number | null>(null);
  useEffect(() => {
    if (!start) return;
    const id = window.setInterval(() => { const l = 5000 - (Date.now() - start); if (l <= 0) { window.clearInterval(id); setStart(0); setLeft(0); setClicks((c) => { const v = H.cps(c, 5000); setRes(v); if (v > best) setBest(v); return c; }); } else setLeft(l); }, 50);
    return () => window.clearInterval(id);
  }, [start]); // eslint-disable-line react-hooks/exhaustive-deps
  const hit = () => { if (!start) { setStart(Date.now()); setClicks(1); setRes(null); setLeft(5000); } else setClicks((c) => c + 1); };
  return <><button type="button" className="hp-pad" onPointerDown={(e) => { e.preventDefault(); hit(); }}>{start ? <><b>{clicks}</b><small>{(left / 1000).toFixed(1)} s</small></> : res !== null ? <><b>{fmt(res)}</b><small>{t("Klicks pro Sekunde – nochmal tippen")}</small></> : <small>{t("Tippen zum Starten (5 Sekunden)")}</small>}</button>
    <Out label={t("Bestwert")} value={best ? `${fmt(best)} CPS` : "–"} /></>;
}
function Keys() {
  const [keys, setKeys] = useState<string[]>([]), [last, setLast] = useState(""), box = useRef<HTMLDivElement>(null);
  return <div ref={box} tabIndex={0} className="hp-keys" onKeyDown={(e) => { e.preventDefault(); setLast(`${e.key === " " ? "Leertaste" : e.key} · ${e.code}`); setKeys((k) => (k.includes(e.code) ? k : [...k, e.code])); }}>
    <p className="tiny muted">{t("Hier hineinklicken und Tasten drücken – jede erkannte Taste wird gesammelt.")}</p>
    <Out big label={t("Zuletzt")} value={last || "–"} /><div className="hp-chips">{keys.map((k) => <span key={k} className="chip on">{k}</span>)}</div>
    {keys.length > 0 && <Button size="sm" variant="ghost" onClick={() => { setKeys([]); setLast(""); }}>{t("Zurücksetzen")}</Button>}</div>;
}
function Breath() {
  const [on, setOn] = useState(false), [t0, setT0] = useState(0), [now, setNow] = useState(0);
  useEffect(() => { if (!on) return; const id = window.setInterval(() => setNow(Date.now()), 200); return () => window.clearInterval(id); }, [on]);
  const p = H.breathPhase((now - t0) / 1000, 4), scale = !on ? 0.7 : p.phase === "Einatmen" ? 1 : p.phase === "Halten" ? 1 : 0.7;
  return <div className="hp-breath"><div className={`hp-ball ${on ? "on" : ""}`} style={{ transform: `scale(${scale})` }}><b>{on ? t(p.phase) : t("Bereit")}</b>{on && <small>{p.left}</small>}</div>
    <Button variant="primary" onClick={() => { setOn(!on); setT0(Date.now()); setNow(Date.now()); }}>{on ? t("Stopp") : t("Box-Atmung starten")}</Button><p className="tiny muted">{t("4 Sekunden einatmen, halten, ausatmen, Pause – hilft vor wichtigen Matches.")}</p></div>;
}
function Sleep() {
  const [hm, setHm] = useStored("pgl.hp.sleep", "07:00"), [mode, setMode] = useState<"wake" | "bed">("wake");
  return <><div className="hp-row"><Pick label={t("Ich will")} value={mode} onChange={setMode} options={[["wake", t("um diese Zeit aufwachen")], ["bed", t("jetzt / um diese Zeit schlafen")]]} /><In label={t("Uhrzeit")} type="time" value={hm} onChange={setHm} /></div>
    <Out big label={mode === "wake" ? t("Ins Bett gehen um") : t("Aufwachen um")} value={H.sleepTimes(hm, mode).join(" · ") || "–"} /><p className="tiny muted">{t("Rechnet mit 90-Minuten-Schlafzyklen und 15 Minuten zum Einschlafen.")}</p></>;
}
function Random() {
  const [a, setA] = useState("1"), [b, setB] = useState("100"), [r, setR] = useState<number | null>(null);
  return <><div className="hp-row"><In label={t("Von")} type="number" value={a} onChange={setA} /><In label={t("Bis")} type="number" value={b} onChange={setB} /></div><Button variant="primary" onClick={() => setR(H.randomInt(num(a), num(b)))}>{t("Zufallszahl")}</Button><Out big label={t("Ergebnis")} value={r ?? "–"} /></>;
}
function Decide() {
  const [list, setList] = useStored("pgl.hp.decide", "Pizza\nBurger\nSushi"), [r, setR] = useState<string | null>(null), [spin, setSpin] = useState(false);
  const go = () => { const opts = H.splitList(list); if (!opts.length) return; setSpin(true); let n = 0; const id = window.setInterval(() => { setR(H.pickOne(opts) ?? null); if (++n > 12) { window.clearInterval(id); setSpin(false); } }, 70); };
  return <><Area label={t("Möglichkeiten (eine pro Zeile)")} value={list} onChange={setList} /><Button variant="primary" onClick={go} disabled={spin}>{t("Entscheiden!")}</Button><Out big label={t("Entscheidung")} value={<span className={spin ? "hp-spin" : "hp-pop"}>{r ?? "–"}</span>} /></>;
}
function DiceNote() {
  const [e, setE] = useState("2d6+3"), [r, setR] = useState<ReturnType<typeof H.rollNotation>>(null), [bad, setBad] = useState(false);
  const roll = () => { const v = H.rollNotation(e); setBad(!v); setR(v); };
  return <><div className="hp-row"><In label={t("Würfel (z. B. 2d6+3, d20)")} value={e} onChange={setE} /></div><div className="hp-chips">{["d20", "2d6", "3d6", "4d6-1", "d100"].map((v) => <button key={v} type="button" className="chip" onClick={() => { setE(v); const x = H.rollNotation(v); setR(x); setBad(!x); }}>{v}</button>)}</div>
    <Button variant="primary" onClick={roll}>{t("Würfeln")}</Button>{bad ? <p className="tiny" style={{ color: "var(--danger, #f87171)" }}>{t("Das Format verstehe ich nicht – z. B. 2d6+1")}</p> : <Out big label={r ? `${r.rolls.join(" + ")}${r.mod ? (r.mod > 0 ? ` + ${r.mod}` : ` − ${-r.mod}`) : ""}` : t("Ergebnis")} value={r?.total ?? "–"} />}</>;
}
function Bracket() {
  const [names, setNames] = useStored("pgl.hp.bracket", "Anna\nBen\nCem\nDana\nEli"), [pairs, setPairs] = useState<[string, string][]>([]);
  return <><Area label={t("Spieler oder Teams (eine pro Zeile)")} value={names} onChange={setNames} /><Button variant="primary" onClick={() => setPairs(H.bracket(H.splitList(names)))}>{t("Turnier auslosen")}</Button>
    {pairs.length > 0 && <ol className="hp-bracket">{pairs.map(([a, b], i) => <li key={i}><b>{a}</b><span>vs</span><b className={b === "Freilos" ? "muted" : ""}>{b === "Freilos" ? t("Freilos") : b}</b></li>)}</ol>}</>;
}
function Score() {
  const [players, setPlayers] = useStored<{ name: string; pts: number }[]>("pgl.hp.score", [{ name: "Spieler 1", pts: 0 }, { name: "Spieler 2", pts: 0 }]);
  const set = (i: number, p: Partial<{ name: string; pts: number }>) => setPlayers(players.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const top = Math.max(...players.map((p) => p.pts));
  return <><div className="hp-score">{players.map((p, i) => <div key={i} className={`hp-pl ${p.pts === top && top > 0 ? "lead" : ""}`}><input aria-label={t("Name")} value={p.name} onChange={(e) => set(i, { name: e.target.value })} /><Button size="sm" onClick={() => set(i, { pts: p.pts - 1 })}>−</Button><b>{p.pts}</b><Button size="sm" variant="primary" onClick={() => set(i, { pts: p.pts + 1 })}>+</Button></div>)}</div>
    <div className="hp-row"><Button size="sm" onClick={() => setPlayers([...players, { name: t("Spieler {n}", { n: players.length + 1 }), pts: 0 }])} disabled={players.length >= 8}>{t("Spieler hinzufügen")}</Button><Button size="sm" variant="ghost" onClick={() => setPlayers(players.map((p) => ({ ...p, pts: 0 })))}>{t("Auf null")}</Button>{players.length > 2 && <Button size="sm" variant="ghost" onClick={() => setPlayers(players.slice(0, -1))}>{t("Letzten entfernen")}</Button>}</div></>;
}
function Tag() {
  const [tags, setTags] = useState<string[]>(() => Array.from({ length: 5 }, () => H.gamerTag()));
  return <><ul className="hp-list">{tags.map((g, i) => <li key={i}><b>{g}</b><button type="button" className="hp-copy" aria-label={t("Kopieren")} onClick={() => copy(g)}><Copy size={14} /></button></li>)}</ul><Button variant="primary" onClick={() => setTags(Array.from({ length: 5 }, () => H.gamerTag()))}>{t("Neue Namen")}</Button></>;
}
function TextStats() {
  const [s, setS] = useState(""); const r = H.textStats(s);
  return <><Area label={t("Text")} value={s} onChange={setS} rows={5} /><div className="hp-grid2"><Out label={t("Wörter")} value={r.words} /><Out label={t("Zeichen")} value={r.chars} /><Out label={t("Ohne Leerzeichen")} value={r.noSpace} /><Out label={t("Sätze")} value={r.sentences} /><Out label={t("Zeilen")} value={r.lines} /><Out label={t("Lesezeit")} value={r.readMin ? `~${r.readMin} min` : "–"} /></div></>;
}
function Case() {
  const [s, setS] = useState("Hallo Welt"), [k, setK] = useState<H.CaseKind>("upper"); const out = H.changeCase(s, k);
  return <><Area label={t("Text")} value={s} onChange={setS} rows={3} /><Pick label={t("Umwandeln in")} value={k} onChange={setK} options={[["upper", t("GROSSBUCHSTABEN")], ["lower", t("kleinbuchstaben")], ["title", t("Wörter Groß")], ["sentence", t("Satzanfang groß")], ["reverse", t("Rückwärts")], ["alternating", t("aBwEcHsElNd")]]} /><Out label={t("Ergebnis")} value={out} copyable={out} /></>;
}
function Morse() {
  const [s, setS] = useState("SOS"); const isM = H.looksMorse(s), out = isM ? H.fromMorse(s) : H.toMorse(s);
  return <><Area label={t("Text oder Morsecode")} value={s} onChange={setS} rows={3} /><Out label={isM ? t("Klartext") : t("Morsecode")} value={out || "–"} copyable={out} /></>;
}
function Base64() {
  const [s, setS] = useState("Hallo"), [mode, setMode] = useState<"enc" | "dec" | "url" | "unurl">("enc");
  const out = mode === "enc" ? H.b64encode(s) : mode === "dec" ? H.b64decode(s) : mode === "url" ? encodeURIComponent(s) : H.urlDecode(s);
  return <><Area label={t("Eingabe")} value={s} onChange={setS} rows={3} /><Pick label={t("Aktion")} value={mode} onChange={setMode} options={[["enc", t("Base64 kodieren")], ["dec", t("Base64 dekodieren")], ["url", t("URL kodieren")], ["unurl", t("URL dekodieren")]]} />
    <Out label={t("Ergebnis")} value={out ?? t("Ungültige Eingabe")} copyable={out ?? undefined} /></>;
}
function Bases() {
  const [s, setS] = useState("255"), [b, setB] = useState<"10" | "2" | "8" | "16">("10"); const r = H.baseConvert(s, Number(b) as 2 | 8 | 10 | 16);
  return <><div className="hp-row"><In label={t("Zahl")} value={s} onChange={setS} /><Pick label={t("Eingabe ist")} value={b} onChange={setB} options={[["10", t("Dezimal")], ["2", t("Binär")], ["8", t("Oktal")], ["16", "Hex"]]} /></div>
    {r ? <><Out label={t("Dezimal")} value={r.dec} copyable={r.dec} /><Out label={t("Binär")} value={r.bin} copyable={r.bin} /><Out label="Hex" value={r.hex} copyable={r.hex} /><Out label={t("Oktal")} value={r.oct} /></> : <Out label={t("Ergebnis")} value={t("Ungültige Eingabe")} />}</>;
}
function Roman() {
  const [s, setS] = useState("2026"); const isNum = /^\d+$/.test(s.trim()), out = isNum ? H.toRoman(+s) : String(H.fromRoman(s));
  return <><In label={t("Zahl oder römische Zahl")} value={s} onChange={setS} /><Out big label={isNum ? t("Römisch") : t("Zahl")} value={out && out !== "NaN" ? out : t("Ungültig (1–3999)")} copyable={out} /></>;
}
function Words() {
  const [s, setS] = useState("2026"); const w = H.numberWords(Number(s));
  return <><In label={t("Zahl (0–999 999)")} type="number" value={s} onChange={setS} /><Out label={t("In Worten")} value={w || "–"} copyable={w} /></>;
}
function Contrast() {
  const [a, setA] = useStored("pgl.hp.ca", "#ffffff"), [b, setB] = useStored("pgl.hp.cb", "#6d28d9"); const c = H.contrast(a, b);
  return <><div className="hp-row"><In label={t("Schrift")} type="color" value={a} onChange={setA} /><In label={t("Hintergrund")} type="color" value={b} onChange={setB} /></div>
    <div className="hp-sample" style={{ color: a, background: b }}>{t("Beispieltext Aa")}</div><Out big label={t("Kontrast")} value={`${fmt(c)} : 1`} /><Out label={t("Bewertung")} value={c >= 7 ? "AAA ✓" : c >= 4.5 ? "AA ✓" : c >= 3 ? t("Nur große Schrift") : t("Zu schwach")} /></>;
}
function Hash() {
  const [s, setS] = useState(""), [h, setH] = useState("");
  useEffect(() => { let live = true; if (!crypto?.subtle) { setH(""); return; } void H.sha256(s).then((v) => { if (live) setH(v); }); return () => { live = false; }; }, [s]);
  return <><Area label={t("Text")} value={s} onChange={setS} rows={3} /><Out label="SHA-256" value={<code className="hp-code">{h || "–"}</code>} copyable={h} /></>;
}
function Json() {
  const [s, setS] = useState('{"spiel":"Minigolf","punkte":[3,2,1]}'); const r = H.formatJson(s);
  return <><Area label="JSON" value={s} onChange={setS} rows={4} />{r.ok ? <><pre className="hp-pre">{r.text}</pre><div className="hp-row"><Button size="sm" onClick={() => copy(r.text)}>{t("Kopieren")}</Button><Button size="sm" variant="ghost" onClick={() => setS(r.text)}>{t("Übernehmen")}</Button></div></> : <p className="tiny" style={{ color: "var(--danger, #f87171)" }}>{t("Fehler")}: {r.error}</p>}</>;
}
function Pw() {
  const [p, setP] = useState(""); const r = H.passwordStrength(p);
  return <><In label={t("Passwort testen (wird nirgends gespeichert)")} type="password" value={p} onChange={setP} wide /><div className="hp-meter"><i style={{ width: `${(r.score + (p ? 1 : 0)) * 20}%`, background: ["#ef4444", "#f97316", "#eab308", "#22c55e", "#10b981"][r.score] }} /></div>
    <Out label={t("Stärke")} value={p ? `${t(r.label)} (~${r.bits} Bit)` : "–"} /></>;
}
function Recipe() {
  const [s, setS] = useStored("pgl.hp.recipe", "250 g Mehl\n2 Eier\n1/2 TL Salz\n300 ml Milch"), [a, setA] = useState("2"), [b, setB] = useState("4");
  return <><Area label={t("Zutaten")} value={s} onChange={setS} rows={4} /><div className="hp-row"><In label={t("Rezept für (Portionen)")} type="number" value={a} onChange={setA} /><In label={t("Ich brauche (Portionen)")} type="number" value={b} onChange={setB} /></div><pre className="hp-pre">{H.scaleRecipe(s, num(a), num(b))}</pre></>;
}
function Laps() {
  const [t0, setT0] = useState(0), [now, setNow] = useState(0), [laps, setLaps] = useState<number[]>([]), [lapStart, setLapStart] = useState(0);
  useEffect(() => { if (!t0) return; const id = window.setInterval(() => setNow(Date.now()), 50); return () => window.clearInterval(id); }, [t0]);
  const s = H.lapStats(laps), f = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms / 1000) % 60)).padStart(2, "0")}.${String(Math.floor((ms % 1000) / 10)).padStart(2, "0")}`;
  return <><Out big label={t("Runde")} value={t0 ? f(now - lapStart) : "0:00.00"} /><div className="hp-row">{!t0 ? <Button variant="primary" onClick={() => { const n = Date.now(); setT0(n); setLapStart(n); setNow(n); setLaps([]); }}>{t("Start")}</Button> : <><Button variant="primary" onClick={() => { const n = Date.now(); setLaps([...laps, n - lapStart]); setLapStart(n); }}>{t("Runde")}</Button><Button onClick={() => setT0(0)}>{t("Stopp")}</Button></>}</div>
    {s && <><Out label={t("Beste Runde")} value={f(s.best)} /><Out label={t("Schnitt")} value={f(s.avg)} /><ol className="hp-laps">{laps.map((l, i) => <li key={i} className={l === s.best ? "best" : l === s.worst && laps.length > 1 ? "worst" : ""}>{f(l)}</li>)}</ol></>}</>;
}

type Cat = "rechnen" | "alltag" | "gaming" | "text" | "zufall";
const TOOLS: { id: string; title: string; cat: Cat; icon: string; C: () => ReactNode }[] = [
  { id: "percent", title: "Prozentrechner", cat: "rechnen", icon: "％", C: Percent },
  { id: "dates", title: "Tage zwischen zwei Daten", cat: "alltag", icon: "📅", C: Dates },
  { id: "countdown", title: "Countdown bis …", cat: "alltag", icon: "⏳", C: Countdown },
  { id: "age", title: "Alter & Geburtstag", cat: "alltag", icon: "🎂", C: Age },
  { id: "bmi", title: "BMI-Rechner", cat: "alltag", icon: "⚖️", C: Bmi },
  { id: "bill", title: "Rechnung teilen & Trinkgeld", cat: "alltag", icon: "🧾", C: Bill },
  { id: "vat", title: "Mehrwertsteuer", cat: "rechnen", icon: "💶", C: Vat },
  { id: "fuel", title: "Spritkosten", cat: "alltag", icon: "⛽", C: Fuel },
  { id: "interest", title: "Zinseszins & Sparplan", cat: "rechnen", icon: "📈", C: Interest },
  { id: "goal", title: "Sparziel (z. B. neues Spiel)", cat: "gaming", icon: "🎯", C: Goal },
  { id: "grades", title: "Notendurchschnitt", cat: "rechnen", icon: "📝", C: Grades },
  { id: "speed", title: "Strecke, Zeit, Tempo", cat: "rechnen", icon: "🚗", C: Speed },
  { id: "temp", title: "Celsius ↔ Fahrenheit", cat: "rechnen", icon: "🌡️", C: Temp },
  { id: "fps", title: "FPS ↔ Frametime", cat: "gaming", icon: "🎞️", C: Fps },
  { id: "screen", title: "Bildschirm: PPI & Seitenverhältnis", cat: "gaming", icon: "🖥️", C: Screen },
  { id: "sens", title: "Maus-Empfindlichkeit umrechnen", cat: "gaming", icon: "🖱️", C: Sens },
  { id: "cps", title: "Klick-Test (CPS)", cat: "gaming", icon: "👆", C: Cps },
  { id: "keys", title: "Tastatur-Tester", cat: "gaming", icon: "⌨️", C: Keys },
  { id: "laps", title: "Rundenzeiten (Speedrun)", cat: "gaming", icon: "⏱️", C: Laps },
  { id: "breath", title: "Box-Atmung", cat: "alltag", icon: "🫁", C: Breath },
  { id: "sleep", title: "Schlafrechner", cat: "alltag", icon: "😴", C: Sleep },
  { id: "random", title: "Zufallszahl", cat: "zufall", icon: "🔢", C: Random },
  { id: "decide", title: "Entscheidungshelfer", cat: "zufall", icon: "🎡", C: Decide },
  { id: "dice", title: "Würfel-Notation (2d6+3)", cat: "zufall", icon: "🎲", C: DiceNote },
  { id: "bracket", title: "Turnierbaum auslosen", cat: "zufall", icon: "🏆", C: Bracket },
  { id: "score", title: "Punktezähler", cat: "gaming", icon: "🔟", C: Score },
  { id: "tag", title: "Gamertag-Generator", cat: "zufall", icon: "🏷️", C: Tag },
  { id: "textstats", title: "Wörter & Zeichen zählen", cat: "text", icon: "🔤", C: TextStats },
  { id: "case", title: "Groß-/Kleinschreibung", cat: "text", icon: "Aa", C: Case },
  { id: "morse", title: "Morsecode", cat: "text", icon: "📡", C: Morse },
  { id: "base64", title: "Base64 & URL", cat: "text", icon: "🔐", C: Base64 },
  { id: "bases", title: "Binär, Dezimal, Hex", cat: "rechnen", icon: "💻", C: Bases },
  { id: "roman", title: "Römische Zahlen", cat: "rechnen", icon: "🏛️", C: Roman },
  { id: "words", title: "Zahl in Worten", cat: "text", icon: "✍️", C: Words },
  { id: "contrast", title: "Farbkontrast prüfen", cat: "text", icon: "🎨", C: Contrast },
  { id: "hash", title: "SHA-256-Prüfsumme", cat: "text", icon: "#️⃣", C: Hash },
  { id: "json", title: "JSON formatieren", cat: "text", icon: "{ }", C: Json },
  { id: "pw", title: "Passwort-Stärke", cat: "text", icon: "🛡️", C: Pw },
  { id: "recipe", title: "Rezept umrechnen", cat: "alltag", icon: "🍰", C: Recipe },
];
const CATS: [Cat | "all" | "fav", string][] = [["all", "Alle"], ["fav", "Favoriten"], ["gaming", "Gaming"], ["rechnen", "Rechnen"], ["alltag", "Alltag"], ["text", "Text"], ["zufall", "Zufall"]];

export default function Helpers() {
  const [q, setQ] = useState(""), [cat, setCat] = useStored<Cat | "all" | "fav">("pgl.hp.cat", "all"), [fav, setFav] = useStored<string[]>("pgl.hp.fav", []), [open, setOpen] = useStored<string>("pgl.hp.open", "sens");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return TOOLS.filter((x) => (cat === "all" ? true : cat === "fav" ? fav.includes(x.id) : x.cat === cat) && (!s || t(x.title).toLowerCase().includes(s) || x.title.toLowerCase().includes(s)))
      .sort((a, b) => Number(fav.includes(b.id)) - Number(fav.includes(a.id)));
  }, [q, cat, fav]);
  const toggleFav = (id: string) => setFav(fav.includes(id) ? fav.filter((x) => x !== id) : [...fav, id]);
  return (
    <div className="stack">
      <PageHead eyebrow={t("Werkzeuge")} title={t("Helfer")} text={t("{n} kleine Rechner und Werkzeuge für Gaming, Schule und Alltag – mit Suche und Favoriten. Alles läuft nur hier im Browser.", { n: TOOLS.length })} />
      <div className="hp-bar">
        <label className="hp-search"><Search size={16} /><input type="search" placeholder={t("Werkzeug suchen …")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("Werkzeug suchen …")} /></label>
        <div className="hp-chips" role="tablist">{CATS.map(([id, l]) => <button key={id} type="button" role="tab" aria-selected={cat === id} className={`chip ${cat === id ? "on" : ""}`} onClick={() => setCat(id)}>{t(l)}{id === "fav" && fav.length ? ` (${fav.length})` : ""}</button>)}</div>
      </div>
      {list.length === 0 && <p className="muted">{cat === "fav" ? t("Noch keine Favoriten – tippe bei einem Werkzeug auf den Stern.") : t("Nichts gefunden.")}</p>}
      <div className="hp-grid">
        {list.map(({ id, title, icon, C }) => {
          const isOpen = open === id || list.length === 1;
          return (
            <section key={id} className={`card hp-card ${isOpen ? "open" : ""}`}>
              <header>
                <button type="button" className="hp-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? "" : id)}><span className="hp-ico" aria-hidden="true">{icon}</span><b>{t(title)}</b></button>
                <button type="button" className={`hp-star ${fav.includes(id) ? "on" : ""}`} aria-label={fav.includes(id) ? t("Aus Favoriten entfernen") : t("Zu Favoriten")} aria-pressed={fav.includes(id)} onClick={() => toggleFav(id)}><Star size={17} /></button>
              </header>
              {isOpen && <div className="hp-body"><C /></div>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
