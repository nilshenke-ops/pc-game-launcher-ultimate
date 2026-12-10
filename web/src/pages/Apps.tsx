// "Apps" (3.78): weather, aim trainer and reaction test, world clock with session planner, sketch pad, habit tracker and
// colour studio. Each has its own page and menu entry; all run in the browser and keep their data on this device.
// Only the weather app goes online – to Open-Meteo (free, no key, no account) with the place you searched for.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import {
  Check, Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, Copy, Download, Droplets, Eraser,
  Grid3x3, Highlighter, LocateFixed, MapPin, Moon, Pen, Plus, Redo2, RotateCcw, Search, Star, Sun, Sunrise, Sunset, Thermometer, Trash2, Trophy, Undo2, Wind, X, Zap,
} from "lucide-react";
import { readJson, writeJson } from "../lib/rpc";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { Button, Card, confirmDialog, Empty, PageHead } from "../components/ui";
import { APPS, type AppId } from "../lib/apps-meta";
import {
  addDays, aimStats, bestStreak, contrast, dayKey, fmtOffsetDiff, harmony, hexToRgb, hslToRgb, rate, reactionRating, rgbToHex, rgbToHsl,
  sparkPoints, streak, weatherInfo, zoneOffset, zoneParts, ZONES, type AimResult, type Harmony, type Sky,
} from "../lib/apps-logic";
import "./apps.css";

function useStored<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(() => readJson<T>(key) ?? initial);
  const set = (n: T | ((p: T) => T)) => setV((p) => { const next = typeof n === "function" ? (n as (p: T) => T)(p) : n; writeJson(key, next); return next; });
  return [v, set];
}
const uid = () => Math.random().toString(36).slice(2, 10);
async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); toast(t("Kopiert: {x}").replace("{x}", text), "success"); }
  catch { toast(t("Kopieren ist hier nicht erlaubt."), "error"); }
}

export default function Apps({ app }: { app: AppId }) {
  const m = APPS[app];
  return (
    <div className="stack app-page" style={{ "--app-c": m.color } as CSSProperties}>
      <PageHead eyebrow={t("Apps")} title={t(m.label)} text={t(m.text)} />
      {app === "weather" && <Weather />}{app === "aim" && <Aim />}{app === "clock" && <WorldClock />}
      {app === "sketch" && <Sketch />}{app === "habits" && <Habits />}{app === "colors" && <Colors />}
    </div>
  );
}

// ================================================================== weather
interface Place { name: string; region: string; lat: number; lon: number }
interface Wx {
  current: { time: string; temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; weather_code: number; wind_speed_10m: number; is_day: number };
  hourly: { time: string[]; temperature_2m: number[]; precipitation_probability: number[]; weather_code: number[] };
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[]; sunrise: string[]; sunset: string[] };
  at?: number;
}
const SKY_ICON: Record<Sky, [typeof Sun, typeof Sun]> = {
  clear: [Sun, Moon], partly: [CloudSun, CloudMoon], cloudy: [Cloud, Cloud], fog: [CloudFog, CloudFog], drizzle: [CloudDrizzle, CloudDrizzle],
  rain: [CloudRain, CloudRain], snow: [CloudSnow, CloudSnow], storm: [CloudLightning, CloudLightning],
};
const skyIcon = (code: number, day = true) => SKY_ICON[weatherInfo(code).sky][day ? 0 : 1];
const wxKey = (p: Place) => `pgl.apps.wx.${p.lat.toFixed(2)},${p.lon.toFixed(2)}`;
const hhmm = (iso: string) => iso.slice(11, 16);
const WEEKDAY = (iso: string, i: number) => i === 0 ? t("Heute") : new Date(iso + "T12:00").toLocaleDateString(undefined, { weekday: "short" });

function Weather() {
  const [places, setPlaces] = useStored<Place[]>("pgl.apps.places", []);
  const [active, setActive] = useStored<number>("pgl.apps.place", 0);
  const place = places[Math.min(active, places.length - 1)];
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Place[]>([]);
  const [wx, setWx] = useState<Wx | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (q.trim().length < 2) { setHits([]); return; }
    const ac = new AbortController();
    const id = setTimeout(async () => {
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=6&language=de&format=json`, { signal: ac.signal });
        const j = await r.json() as { results?: { name: string; admin1?: string; country?: string; latitude: number; longitude: number }[] };
        setHits((j.results ?? []).map((x) => ({ name: x.name, region: [x.admin1, x.country].filter(Boolean).join(", "), lat: x.latitude, lon: x.longitude })));
      } catch { /* typing on, or offline */ }
    }, 320);
    return () => { clearTimeout(id); ac.abort(); };
  }, [q]);

  const load = async (p: Place) => {
    const cached = readJson<Wx>(wxKey(p));
    setWx(cached); setErr(""); setLoading(true);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day`
        + `&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7`;
      const r = await fetch(url);
      const j = await r.json() as Wx & { error?: boolean; reason?: string };
      if (!r.ok || j.error || !j.current) throw new Error(j.reason || `HTTP ${r.status}`);
      const next = { ...j, at: Date.now() };
      setWx(next); writeJson(wxKey(p), next);
    } catch (e) {
      setErr(cached ? t("Keine Verbindung zum Wetterdienst – du siehst den letzten Stand.") : t("Der Wetterdienst ist gerade nicht erreichbar.") + ` (${(e as Error).message})`);
    } finally { setLoading(false); }
  };
  useEffect(() => { if (place) void load(place); else setWx(null); }, [place?.lat, place?.lon]); // eslint-disable-line react-hooks/exhaustive-deps

  const add = (p: Place) => {
    const i = places.findIndex((x) => Math.abs(x.lat - p.lat) < 0.01 && Math.abs(x.lon - p.lon) < 0.01);
    if (i >= 0) setActive(i); else { setPlaces([...places, p].slice(-8)); setActive(Math.min(places.length, 7)); }
    setQ(""); setHits([]);
  };
  const locate = () => {
    if (!navigator.geolocation) { toast(t("Dein Browser gibt den Standort nicht frei."), "error"); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => add({ name: t("Mein Standort"), region: `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`, lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => toast(t("Standort nicht freigegeben – such den Ort einfach oben."), "warning"), { timeout: 10000 });
  };
  const remove = (i: number) => { setPlaces(places.filter((_, k) => k !== i)); setActive(0); };

  const hours = useMemo(() => {
    if (!wx) return [];
    const now = wx.current.time.slice(0, 13);
    const start = Math.max(0, wx.hourly.time.findIndex((x) => x.slice(0, 13) >= now));
    return wx.hourly.time.slice(start, start + 24).map((time, i) => ({ time, temp: wx.hourly.temperature_2m[start + i], rain: wx.hourly.precipitation_probability[start + i] ?? 0, code: wx.hourly.weather_code[start + i] }));
  }, [wx]);
  const range = useMemo(() => wx ? [Math.min(...wx.daily.temperature_2m_min), Math.max(...wx.daily.temperature_2m_max)] : [0, 1], [wx]);

  const search = (
    <div className="wx-search">
      <div className="wx-input"><Search size={17} /><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Stadt oder Ort suchen …")} aria-label={t("Ort suchen")} />
        <button type="button" className="app-icon-btn" onClick={locate} title={t("Mein Standort")} aria-label={t("Mein Standort")}><LocateFixed size={17} /></button></div>
      {hits.length > 0 && <ul className="wx-hits" role="listbox">{hits.map((h) => (
        <li key={`${h.lat},${h.lon}`}><button type="button" onClick={() => add(h)}><MapPin size={15} /><b>{h.name}</b><small>{h.region}</small></button></li>
      ))}</ul>}
    </div>
  );

  if (!place) return (
    <div className="stack">
      {search}
      <Card><Empty icon={<CloudSun size={30} />} title={t("Noch kein Ort")} text={t("Such oben nach deiner Stadt oder nimm deinen Standort. Die Daten kommen kostenlos von Open-Meteo, ohne Konto.")} /></Card>
    </div>
  );

  const info = wx ? weatherInfo(wx.current.weather_code) : null;
  const day = wx ? wx.current.is_day === 1 : true;
  const NowIcon = wx ? skyIcon(wx.current.weather_code, day) : Cloud;
  return (
    <div className="stack">
      {search}
      <div className="app-chips">{places.map((p, i) => (
        <span key={i} className={`app-chip ${p === place ? "on" : ""}`}>
          <button type="button" onClick={() => setActive(i)}>{p.name}</button>
          <button type="button" className="x" onClick={() => remove(i)} aria-label={t("Entfernen")}><X size={13} /></button>
        </span>
      ))}</div>
      {err && <div className="app-note">{err}</div>}
      {!wx ? <Card><div className="app-skel" aria-busy="true">{t("Wetter wird geladen …")}</div></Card> : <>
        <section className={`wx-hero sky-${info!.sky} ${day ? "day" : "night"}`} aria-live="polite">
          <div className="wx-glow" aria-hidden="true" />
          <div className="wx-main">
            <div className="wx-place"><MapPin size={15} />{place.name}<small>{place.region}</small></div>
            <div className="wx-temp">{Math.round(wx.current.temperature_2m)}<sup>°</sup></div>
            <div className="wx-cond"><NowIcon size={22} />{t(info!.label)}</div>
            <div className="wx-hl">{t("H")} {Math.round(wx.daily.temperature_2m_max[0])}° · {t("T")} {Math.round(wx.daily.temperature_2m_min[0])}°</div>
          </div>
          <NowIcon className="wx-big" size={150} strokeWidth={1.1} aria-hidden="true" />
          <div className="wx-stats">
            <span><Thermometer size={16} />{t("Gefühlt")}<b>{Math.round(wx.current.apparent_temperature)}°</b></span>
            <span><Droplets size={16} />{t("Feuchte")}<b>{wx.current.relative_humidity_2m}%</b></span>
            <span><Wind size={16} />{t("Wind")}<b>{Math.round(wx.current.wind_speed_10m)} km/h</b></span>
            <span><Sunrise size={16} />{t("Aufgang")}<b>{hhmm(wx.daily.sunrise[0])}</b></span>
            <span><Sunset size={16} />{t("Untergang")}<b>{hhmm(wx.daily.sunset[0])}</b></span>
          </div>
          {loading && <span className="wx-sync" aria-hidden="true" />}
        </section>

        <Card title={t("Nächste 24 Stunden")}>
          <div className="wx-hours">
            <svg className="wx-curve" style={{ width: hours.length * 64 }} viewBox={`0 0 ${hours.length * 64} 60`} preserveAspectRatio="none" aria-hidden="true">
              <defs><linearGradient id="wxfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--app-c)" stopOpacity=".35" /><stop offset="1" stopColor="var(--app-c)" stopOpacity="0" /></linearGradient></defs>
              {hours.length > 1 && <>
                <polygon fill="url(#wxfill)" points={`32,60 ${sparkPoints(hours.map((h) => h.temp), hours.length * 64 - 64, 60, 8).split(" ").map((pt) => { const [x, y] = pt.split(","); return `${+x + 32},${y}`; }).join(" ")} ${hours.length * 64 - 32},60`} />
                <polyline fill="none" stroke="var(--app-c)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={sparkPoints(hours.map((h) => h.temp), hours.length * 64 - 64, 60, 8).split(" ").map((pt) => { const [x, y] = pt.split(","); return `${+x + 32},${y}`; }).join(" ")} />
              </>}
            </svg>
            <div className="wx-hour-row">{hours.map((h, i) => { const I = skyIcon(h.code, +h.time.slice(11, 13) >= 7 && +h.time.slice(11, 13) < 18); return (
              <div key={h.time} className="wx-hour">
                <small>{i === 0 ? t("Jetzt") : hhmm(h.time)}</small>
                <I size={20} />
                <b>{Math.round(h.temp)}°</b>
                <span className="wx-rain" title={t("Regenwahrscheinlichkeit")}>{h.rain > 0 && <i style={{ height: `${Math.max(8, h.rain)}%` }} />}{h.rain > 0 ? `${h.rain}%` : ""}</span>
              </div>
            ); })}</div>
          </div>
        </Card>

        <Card title={t("7 Tage")} meta={wx.at ? t("Stand {t}").replace("{t}", new Date(wx.at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })) : undefined}>
          <ul className="wx-days">{wx.daily.time.map((d, i) => {
            const I = skyIcon(wx.daily.weather_code[i]); const lo = wx.daily.temperature_2m_min[i], hi = wx.daily.temperature_2m_max[i], span = range[1] - range[0] || 1;
            return (
              <li key={d}>
                <b className="wx-day">{WEEKDAY(d, i)}</b>
                <span className="wx-dicon"><I size={22} />{wx.daily.precipitation_probability_max[i] >= 20 && <small>{wx.daily.precipitation_probability_max[i]}%</small>}</span>
                <span className="wx-lo">{Math.round(lo)}°</span>
                <span className="wx-range"><i style={{ left: `${((lo - range[0]) / span) * 100}%`, width: `${Math.max(6, ((hi - lo) / span) * 100)}%` }} /></span>
                <span className="wx-hi">{Math.round(hi)}°</span>
              </li>
            );
          })}</ul>
        </Card>
        <p className="tiny muted">{t("Wetterdaten: Open-Meteo.com (CC BY 4.0). Gesendet wird nur der gesuchte Ort bzw. seine Koordinaten.")}</p>
      </>}
    </div>
  );
}

// ================================================================== aim trainer + reaction test
type AimMode = "tempo" | "praezision";
interface Target { id: number; x: number; y: number }
interface Fx { id: number; x: number; y: number; hit: boolean }
const ROUND = 30;
function Aim() {
  const [tab, setTab] = useState<"aim" | "react">("aim");
  return (
    <div className="stack">
      <div className="app-seg" role="tablist">
        <button role="tab" aria-selected={tab === "aim"} onClick={() => setTab("aim")}><Zap size={16} />{t("Aim-Trainer")}</button>
        <button role="tab" aria-selected={tab === "react"} onClick={() => setTab("react")}><Trophy size={16} />{t("Reaktionstest")}</button>
      </div>
      {tab === "aim" ? <AimGame /> : <Reaction />}
    </div>
  );
}
function AimGame() {
  const [mode, setMode] = useStored<AimMode>("pgl.apps.aim.mode", "tempo");
  const [best, setBest] = useStored<Record<AimMode, number>>("pgl.apps.aim.best", { tempo: 0, praezision: 0 });
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");
  const [target, setTarget] = useState<Target | null>(null);
  const [fx, setFx] = useState<Fx[]>([]);
  const [left, setLeft] = useState(ROUND);
  const [, setTick] = useState(0);
  const res = useRef<AimResult>({ hits: 0, misses: 0, times: [] });
  const spawnAt = useRef(0), life = useRef<number | undefined>(undefined), clock = useRef<number | undefined>(undefined), arena = useRef<HTMLDivElement>(null), seq = useRef(0);
  const size = mode === "tempo" ? 66 : 38, lifetime = mode === "tempo" ? 1500 : 1150;

  const stop = () => { window.clearTimeout(life.current); window.clearInterval(clock.current); };
  useEffect(() => stop, []);
  const spawn = () => {
    window.clearTimeout(life.current);
    const id = ++seq.current;
    setTarget({ id, x: 6 + Math.random() * 88, y: 8 + Math.random() * 84 });
    spawnAt.current = performance.now();
    life.current = window.setTimeout(() => { res.current.misses++; setTick((n) => n + 1); spawn(); }, lifetime);
  };
  const finish = () => {
    stop(); setTarget(null); setPhase("done");
    const s = aimStats(res.current).score;
    setBest((b) => s > (b[mode] ?? 0) ? { ...b, [mode]: s } : b);
  };
  const start = () => {
    res.current = { hits: 0, misses: 0, times: [] }; setFx([]); setLeft(ROUND); setPhase("run");
    const t0 = performance.now();
    clock.current = window.setInterval(() => { const l = ROUND - (performance.now() - t0) / 1000; if (l <= 0) finish(); else setLeft(l); }, 100);
    spawn();
  };
  const burst = (e: RPointerEvent, hit: boolean) => {
    const r = arena.current!.getBoundingClientRect(), id = ++seq.current;
    setFx((f) => [...f.slice(-6), { id, x: e.clientX - r.left, y: e.clientY - r.top, hit }]);
    window.setTimeout(() => setFx((f) => f.filter((x) => x.id !== id)), 450);
  };
  const hit = (e: RPointerEvent) => {
    e.stopPropagation(); if (phase !== "run") return;
    res.current.hits++; res.current.times.push(Math.round(performance.now() - spawnAt.current)); burst(e, true); spawn();
  };
  const miss = (e: RPointerEvent) => { if (phase !== "run") return; res.current.misses++; burst(e, false); setTick((n) => n + 1); };

  const st = aimStats(res.current);
  return (
    <div className="stack">
      <div className="aim-hud">
        <div className="app-seg sm" role="group" aria-label={t("Modus")}>
          {(["tempo", "praezision"] as AimMode[]).map((m) => <button key={m} aria-pressed={mode === m} disabled={phase === "run"} onClick={() => setMode(m)}>{m === "tempo" ? t("Tempo") : t("Präzision")}</button>)}
        </div>
        <div className="aim-stat"><small>{t("Zeit")}</small><b>{phase === "run" ? left.toFixed(1) : ROUND}s</b></div>
        <div className="aim-stat"><small>{t("Treffer")}</small><b>{res.current.hits}</b></div>
        <div className="aim-stat"><small>{t("Genauigkeit")}</small><b>{Math.round(st.accuracy * 100)}%</b></div>
        <div className="aim-stat"><small>{t("Bestwert")}</small><b>{best[mode] ?? 0}</b></div>
      </div>
      <div ref={arena} className={`aim-arena ${phase}`} onPointerDown={miss}>
        {phase === "run" && <i className="aim-time" style={{ width: `${(left / ROUND) * 100}%` }} />}
        {target && <button key={target.id} type="button" className="aim-target" aria-label={t("Ziel")}
          style={{ left: `${target.x}%`, top: `${target.y}%`, width: size, height: size, animationDuration: `${lifetime}ms` }} onPointerDown={hit}><span /></button>}
        {fx.map((f) => <span key={f.id} className={`aim-fx ${f.hit ? "hit" : "miss"}`} style={{ left: f.x, top: f.y }} />)}
        {phase !== "run" && (
          <div className="aim-overlay">
            {phase === "done" ? <>
              <div className="aim-score">{st.score}</div>
              <p>{t("{h} Treffer · {a}% genau · Ø {ms} ms").replace("{h}", String(res.current.hits)).replace("{a}", String(Math.round(st.accuracy * 100))).replace("{ms}", String(st.avgMs))}</p>
              {st.score > 0 && st.score >= (best[mode] ?? 0) && <p className="aim-best"><Star size={16} />{t("Neuer Bestwert!")}</p>}
            </> : <p className="aim-lead">{t("Triff so viele Ziele wie möglich in 30 Sekunden. Daneben klicken kostet Genauigkeit.")}</p>}
            <Button variant="primary" size="lg" onClick={start} icon={phase === "done" ? <RotateCcw size={18} /> : <Zap size={18} />}>{phase === "done" ? t("Nochmal") : t("Start")}</Button>
          </div>
        )}
      </div>
    </div>
  );
}
function Reaction() {
  const [best, setBest] = useStored<number>("pgl.apps.react.best", 0);
  const [phase, setPhase] = useState<"idle" | "wait" | "go" | "early" | "shown" | "done">("idle");
  const [times, setTimes] = useState<number[]>([]);
  const goAt = useRef(0), timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const arm = () => { setPhase("wait"); timer.current = window.setTimeout(() => { goAt.current = performance.now(); setPhase("go"); }, 1400 + Math.random() * 2600); };
  const press = () => {
    if (phase === "idle" || phase === "done") { setTimes([]); arm(); return; }
    if (phase === "wait") { window.clearTimeout(timer.current); setPhase("early"); return; }
    if (phase === "early" || phase === "shown") { arm(); return; }
    if (phase === "go") {
      const ms = Math.round(performance.now() - goAt.current), next = [...times, ms];
      setTimes(next);
      if (next.length >= 5) {
        const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length);
        if (!best || avg < best) setBest(avg);
        setPhase("done");
      } else setPhase("shown");
    }
  };
  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
  const last = times[times.length - 1];
  return (
    <div className="stack">
      <button type="button" className={`react-pad ${phase}`} onPointerDown={press} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); press(); } }}>
        {phase === "idle" && <><Zap size={42} /><b>{t("Reaktionstest")}</b><span>{t("Klicke, sobald die Fläche grün wird. 5 Versuche.")}</span><em>{t("Klicken zum Starten")}</em></>}
        {phase === "wait" && <><b>{t("Warten …")}</b><span>{t("Noch nicht klicken")}</span></>}
        {phase === "go" && <b className="react-go">{t("JETZT!")}</b>}
        {phase === "early" && <><b>{t("Zu früh!")}</b><em>{t("Klicken für einen neuen Versuch")}</em></>}
        {phase === "shown" && <><b className="react-ms">{last} ms</b><span>{t("Versuch {n} von 5").replace("{n}", String(times.length))}</span><em>{t("Klicken für den nächsten")}</em></>}
        {phase === "done" && <><b className="react-ms">{avg} ms</b><span>{t(reactionRating(avg))}</span><em>{t("Klicken für eine neue Runde")}</em></>}
      </button>
      <div className="react-dots">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={times[i] ? "on" : ""}>{times[i] ? `${times[i]}` : "–"}</span>)}</div>
      <p className="tiny muted center">{t("Dein Bestwert (Durchschnitt aus 5)")}: <b>{best ? `${best} ms` : "–"}</b> · {t("Die Zeit enthält auch die Verzögerung von Bildschirm und Maus.")}</p>
    </div>
  );
}

// ================================================================== world clock
const LOCAL_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const cityOf = (z: string) => ZONES.find((x) => x.zone === z)?.city ?? z.split("/").pop()!.replace(/_/g, " ");
function dayPart(h: number): { label: string; cls: string } {
  if (h < 6) return { label: "Nachts", cls: "night" };
  if (h < 10) return { label: "Morgens", cls: "morning" };
  if (h < 18) return { label: "Tagsüber", cls: "day" };
  if (h < 22) return { label: "Abends", cls: "evening" };
  return { label: "Nachts", cls: "night" };
}
function Analog({ h, m, s }: { h: number; m: number; s: number }) {
  const night = h < 6 || h >= 20;
  return (
    <svg className={`clock-face ${night ? "night" : ""}`} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="47" className="clock-rim" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1="50" y1={i % 3 ? 8 : 7} x2="50" y2={i % 3 ? 12 : 15} className={i % 3 ? "tick" : "tick big"} transform={`rotate(${i * 30} 50 50)`} />)}
      <line x1="50" y1="50" x2="50" y2="27" className="hand h" transform={`rotate(${(h % 12) * 30 + m / 2} 50 50)`} />
      <line x1="50" y1="50" x2="50" y2="16" className="hand m" transform={`rotate(${m * 6 + s / 10} 50 50)`} />
      <line x1="50" y1="58" x2="50" y2="13" className="hand s" transform={`rotate(${s * 6} 50 50)`} />
      <circle cx="50" cy="50" r="2.6" className="hub" />
    </svg>
  );
}
function WorldClock() {
  const [zones, setZones] = useStored<string[]>("pgl.apps.zones", ["America/New_York", "Europe/London", "Asia/Tokyo"]);
  const [now, setNow] = useState(() => new Date());
  const [plan, setPlan] = useState(() => new Date().getHours());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  const all = [LOCAL_ZONE, ...zones.filter((z) => z !== LOCAL_ZONE)];
  const localOff = zoneOffset(now, LOCAL_ZONE);
  const planDate = useMemo(() => { const d = new Date(); d.setHours(plan, 0, 0, 0); return d; }, [plan]);
  const free = ZONES.filter((z) => !all.includes(z.zone));
  return (
    <div className="stack">
      <div className="clock-grid">
        {all.map((z, i) => {
          const p = zoneParts(now, z), dp = dayPart(p.h);
          return (
            <div key={z} className={`clock-card tod-${dp.cls} ${i === 0 ? "home" : ""}`}>
              <Analog h={p.h} m={p.m} s={p.s} />
              <div className="clock-text">
                <small>{i === 0 ? t("Hier") : t(fmtOffsetDiff(zoneOffset(now, z) - localOff))}</small>
                <b>{t(cityOf(z))}</b>
                <span className="clock-digital">{String(p.h).padStart(2, "0")}:{String(p.m).padStart(2, "0")}</span>
                <span className="clock-day">{p.day} · {t(dp.label)}</span>
              </div>
              {i > 0 && <button type="button" className="app-icon-btn clock-x" onClick={() => setZones(zones.filter((x) => x !== z))} aria-label={t("Entfernen")}><X size={15} /></button>}
            </div>
          );
        })}
        {free.length > 0 && (
          <label className="clock-card clock-add">
            <Plus size={26} /><span>{t("Stadt hinzufügen")}</span>
            <select className="input" value="" onChange={(e) => e.target.value && setZones([...zones, e.target.value])} aria-label={t("Stadt hinzufügen")}>
              <option value="">{t("Wählen …")}</option>
              {free.map((z) => <option key={z.zone} value={z.zone}>{t(z.city)}</option>)}
            </select>
          </label>
        )}
      </div>
      <Card title={t("Session-Planer")} meta={t("Wann passt es für alle?")}>
        <div className="plan-head"><span>{t("Bei dir")}</span><b>{String(plan).padStart(2, "0")}:00</b></div>
        <input type="range" min={0} max={23} value={plan} onChange={(e) => setPlan(+e.target.value)} className="plan-range" aria-label={t("Uhrzeit bei dir")} />
        <ul className="plan-list">{all.slice(1).map((z) => {
          const p = zoneParts(planDate, z), dp = dayPart(p.h);
          return <li key={z}><span>{t(cityOf(z))}</span><b>{String(p.h).padStart(2, "0")}:00</b><em className={`dp dp-${dp.cls}`}>{p.day} · {t(dp.label)}</em></li>;
        })}{all.length < 2 && <li className="muted">{t("Füge oben Städte hinzu, um Zeiten zu vergleichen.")}</li>}</ul>
      </Card>
    </div>
  );
}

// ================================================================== sketch pad
type Tool = "pen" | "marker" | "eraser";
interface Stroke { tool: Tool; color: string; size: number; pts: number[] } // x,y,pressure triples in canvas pixels
const SW = 1600, SH = 1000;
const INK = ["#f8fafc", "#0f172a", "#f43f5e", "#fb923c", "#facc15", "#34d399", "#38bdf8", "#a78bfa", "#f472b6"];
function drawStroke(c: CanvasRenderingContext2D, s: Stroke) {
  const p = s.pts; if (p.length < 3) return;
  c.save();
  c.globalCompositeOperation = s.tool === "eraser" ? "destination-out" : "source-over";
  c.globalAlpha = s.tool === "marker" ? 0.35 : 1;
  c.strokeStyle = s.color; c.fillStyle = s.color; c.lineCap = "round"; c.lineJoin = "round";
  const w = s.tool === "marker" ? s.size * 2.6 : s.tool === "eraser" ? s.size * 3 : s.size;
  if (p.length === 3) { c.beginPath(); c.arc(p[0], p[1], w / 2, 0, Math.PI * 2); c.fill(); c.restore(); return; }
  if (s.tool === "marker") { // one path, so the transparency does not stack up
    c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]);
    for (let i = 3; i < p.length - 3; i += 3) c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 3]) / 2, (p[i + 1] + p[i + 4]) / 2);
    c.lineTo(p[p.length - 3], p[p.length - 2]); c.stroke(); c.restore(); return;
  }
  for (let i = 3; i < p.length; i += 3) { // segment by segment, so pen pressure can change the width
    c.lineWidth = w * (0.45 + p[i + 2] * 0.9);
    c.beginPath(); c.moveTo(p[i - 3], p[i - 2]); c.lineTo(p[i], p[i + 1]); c.stroke();
  }
  c.restore();
}
function Sketch() {
  const [strokes, setStrokes] = useState<Stroke[]>(() => readJson<Stroke[]>("pgl.apps.sketch") ?? []);
  const [redo, setRedo] = useState<Stroke[]>([]);
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useStored("pgl.apps.sketch.color", "#38bdf8");
  const [size, setSize] = useStored("pgl.apps.sketch.size", 6);
  const [paper, setPaper] = useStored<"dark" | "light">("pgl.apps.sketch.paper", "dark");
  const [grid, setGrid] = useStored("pgl.apps.sketch.grid", true);
  const cv = useRef<HTMLCanvasElement>(null), cur = useRef<Stroke | null>(null);

  const redraw = (list: Stroke[]) => { const c = cv.current?.getContext("2d"); if (!c) return; c.clearRect(0, 0, SW, SH); list.forEach((s) => drawStroke(c, s)); if (cur.current) drawStroke(c, cur.current); };
  useEffect(() => { redraw(strokes); try { writeJson("pgl.apps.sketch", strokes); } catch { /* too big for local storage – it stays on the page */ } }, [strokes]); // eslint-disable-line react-hooks/exhaustive-deps

  const pos = (e: RPointerEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * SW, ((e.clientY - r.top) / r.height) * SH, e.pointerType === "pen" ? e.pressure || 0.5 : 0.5]; };
  const down = (e: RPointerEvent<HTMLCanvasElement>) => { e.currentTarget.setPointerCapture(e.pointerId); cur.current = { tool, color, size, pts: pos(e) }; redraw(strokes); };
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!cur.current) return;
    const evs = (e.nativeEvent as PointerEvent).getCoalescedEvents?.() ?? [];
    if (evs.length) for (const ev of evs) cur.current.pts.push(...pos({ ...e, clientX: ev.clientX, clientY: ev.clientY, pressure: ev.pressure } as RPointerEvent<HTMLCanvasElement>));
    else cur.current.pts.push(...pos(e));
    redraw(strokes);
  };
  const up = () => { if (!cur.current) return; const s = cur.current; cur.current = null; setStrokes((l) => [...l, s]); setRedo([]); };
  const undo = () => { if (!strokes.length) return; setRedo((r) => [...r, strokes[strokes.length - 1]]); setStrokes(strokes.slice(0, -1)); };
  const again = () => { if (!redo.length) return; setStrokes([...strokes, redo[redo.length - 1]]); setRedo(redo.slice(0, -1)); };
  const clear = async () => { if (strokes.length && await confirmDialog(t("Alles löschen?"), t("Die Skizze wird geleert. Mit „Rückgängig“ geht das nicht zurück."), { danger: true, ok: t("Löschen") })) { setStrokes([]); setRedo([]); } };
  const save = () => {
    const out = document.createElement("canvas"); out.width = SW; out.height = SH;
    const c = out.getContext("2d")!; c.fillStyle = paper === "dark" ? "#0d1117" : "#fbfaf7"; c.fillRect(0, 0, SW, SH); c.drawImage(cv.current!, 0, 0);
    out.toBlob((b) => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `skizze-${dayKey(new Date())}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, "image/png");
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) again(); else undo(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  const TOOLS: { id: Tool; icon: typeof Pen; label: string }[] = [{ id: "pen", icon: Pen, label: "Stift" }, { id: "marker", icon: Highlighter, label: "Marker" }, { id: "eraser", icon: Eraser, label: "Radierer" }];
  return (
    <div className="stack">
      <div className="sk-bar" role="toolbar" aria-label={t("Werkzeuge")}>
        <div className="sk-group">{TOOLS.map((x) => <button key={x.id} type="button" className="sk-btn" aria-pressed={tool === x.id} onClick={() => setTool(x.id)} title={t(x.label)} aria-label={t(x.label)}><x.icon size={18} /></button>)}</div>
        <div className="sk-group sk-colors">{INK.map((c) => <button key={c} type="button" className="sk-swatch" aria-pressed={color === c} style={{ background: c }} onClick={() => { setColor(c); if (tool === "eraser") setTool("pen"); }} aria-label={c} />)}
          <label className="sk-swatch sk-custom" title={t("Eigene Farbe")}><input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label={t("Eigene Farbe")} /></label></div>
        <label className="sk-size"><span style={{ width: Math.min(22, size + 4), height: Math.min(22, size + 4), background: tool === "eraser" ? "transparent" : color }} /><input type="range" min={1} max={30} value={size} onChange={(e) => setSize(+e.target.value)} aria-label={t("Stärke")} /></label>
        <div className="sk-group">
          <button type="button" className="sk-btn" onClick={undo} disabled={!strokes.length} title={t("Rückgängig")} aria-label={t("Rückgängig")}><Undo2 size={18} /></button>
          <button type="button" className="sk-btn" onClick={again} disabled={!redo.length} title={t("Wiederholen")} aria-label={t("Wiederholen")}><Redo2 size={18} /></button>
          <button type="button" className="sk-btn" aria-pressed={grid} onClick={() => setGrid(!grid)} title={t("Raster")} aria-label={t("Raster")}><Grid3x3 size={18} /></button>
          <button type="button" className="sk-btn" onClick={() => setPaper(paper === "dark" ? "light" : "dark")} title={t("Papier hell/dunkel")} aria-label={t("Papier hell/dunkel")}>{paper === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
          <button type="button" className="sk-btn" onClick={() => void clear()} title={t("Alles löschen")} aria-label={t("Alles löschen")}><Trash2 size={18} /></button>
          <button type="button" className="sk-btn primary" onClick={save} title={t("Als Bild speichern")} aria-label={t("Als Bild speichern")}><Download size={18} /></button>
        </div>
      </div>
      <div className={`sk-paper ${paper} ${grid ? "grid" : ""}`}>
        <canvas ref={cv} width={SW} height={SH} className={`sk-canvas t-${tool}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label={t("Zeichenfläche")} />
        {!strokes.length && <div className="sk-hint" aria-hidden="true"><Pen size={22} />{t("Einfach losmalen – mit Maus, Finger oder Stift")}</div>}
      </div>
      <p className="tiny muted">{t("Strg+Z macht rückgängig, Strg+Umschalt+Z wiederholt. Die Skizze bleibt auf diesem Gerät gespeichert.")}</p>
    </div>
  );
}

// ================================================================== habits
interface Habit { id: string; name: string; emoji: string; color: string; done: string[] }
const EMOJI = ["💧", "🏃", "📚", "🧘", "🎮", "🥗", "😴", "💪", "🎸", "🧠", "🚭", "✍️"];
const HUES = ["#fb923c", "#f43f5e", "#a78bfa", "#38bdf8", "#34d399", "#facc15", "#f472b6"];
function Ring({ value, size = 120, stroke = 10, children }: { value: number; size?: number; stroke?: number; children?: React.ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div className="ring-in">{children}</div>
    </div>
  );
}
function Habits() {
  const [list, setList] = useStored<Habit[]>("pgl.apps.habits", []);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(EMOJI[0]);
  const [hue, setHue] = useState(HUES[0]);
  const today = new Date(), tk = dayKey(today);
  const doneToday = list.filter((h) => h.done.includes(tk)).length;
  const toggle = (id: string, key: string) => setList(list.map((h) => h.id !== id ? h : { ...h, done: h.done.includes(key) ? h.done.filter((d) => d !== key) : [...h.done, key].slice(-800) }));
  const add = () => { const n = name.trim(); if (!n) return; setList([...list, { id: uid(), name: n.slice(0, 60), emoji, color: hue, done: [] }]); setName(""); };
  const remove = async (h: Habit) => { if (await confirmDialog(t("Gewohnheit löschen?"), `${h.emoji} ${h.name}`, { danger: true, ok: t("Löschen") })) setList(list.filter((x) => x.id !== h.id)); };
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const WEEKS = 17;
  const heatStart = addDays(today, -(WEEKS * 7 - 1) - ((today.getDay() + 6) % 7) + 6); // Monday-aligned columns ending this week
  return (
    <div className="stack">
      <div className="hb-top">
        <Ring value={list.length ? doneToday / list.length : 0} size={132} stroke={11}>
          <b>{doneToday}<small>/{list.length}</small></b><span>{t("heute")}</span>
        </Ring>
        <div className="hb-add">
          <b>{t("Neue Gewohnheit")}</b>
          <div className="row" style={{ gap: 8 }}>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder={t("z. B. 2 Liter trinken")} aria-label={t("Name")} style={{ flex: "1 1 200px" }} />
            <Button variant="primary" onClick={add} icon={<Plus size={17} />} disabled={!name.trim()}>{t("Hinzufügen")}</Button>
          </div>
          <div className="hb-pick">{EMOJI.map((e) => <button key={e} type="button" aria-pressed={emoji === e} onClick={() => setEmoji(e)}>{e}</button>)}</div>
          <div className="hb-pick">{HUES.map((c) => <button key={c} type="button" className="hb-hue" aria-pressed={hue === c} style={{ background: c }} onClick={() => setHue(c)} aria-label={c} />)}</div>
        </div>
      </div>
      {!list.length ? <Card><Empty icon={<Star size={28} />} title={t("Noch keine Gewohnheiten")} text={t("Leg oben deine erste an – zum Beispiel Wasser trinken, lesen oder Sport.")} /></Card> : (
        <div className="hb-grid">{list.map((h) => {
          const s = streak(h.done, today), on = h.done.includes(tk), set = new Set(h.done);
          return (
            <section key={h.id} className={`hb-card ${on ? "done" : ""}`} style={{ "--hb": h.color } as CSSProperties}>
              <div className="hb-head">
                <span className="hb-emoji">{h.emoji}</span>
                <div className="grow"><b>{h.name}</b><small>{t("{n} Tage Serie").replace("{n}", String(s))} · {t("Rekord {n}").replace("{n}", String(bestStreak(h.done)))} · {Math.round(rate(h.done, today) * 100)}% {t("in 30 Tagen")}</small></div>
                <button type="button" className="app-icon-btn" onClick={() => void remove(h)} aria-label={t("Löschen")}><Trash2 size={15} /></button>
                <button type="button" className="hb-check" aria-pressed={on} onClick={() => toggle(h.id, tk)} aria-label={on ? t("Heute erledigt – zurücknehmen") : t("Heute erledigt")}><Check size={22} strokeWidth={3} /></button>
              </div>
              <div className="hb-week">{week.map((d) => { const k = dayKey(d); return (
                <button key={k} type="button" aria-pressed={set.has(k)} onClick={() => toggle(h.id, k)} title={d.toLocaleDateString()}>
                  <small>{d.toLocaleDateString(undefined, { weekday: "narrow" })}</small><span>{d.getDate()}</span>
                </button>
              ); })}</div>
              <div className="hb-heat" aria-label={t("Verlauf der letzten Wochen")}>{Array.from({ length: WEEKS * 7 }, (_, i) => {
                const d = addDays(heatStart, Math.floor(i % 7) + Math.floor(i / 7) * 7), k = dayKey(d);
                return <i key={i} className={d > today ? "future" : set.has(k) ? "on" : ""} title={d.toLocaleDateString()} />;
              })}</div>
            </section>
          );
        })}</div>
      )}
    </div>
  );
}

// ================================================================== colour studio
const HARMONIES: { id: Harmony; label: string }[] = [{ id: "analog", label: "Analog" }, { id: "komplementär", label: "Komplementär" }, { id: "triade", label: "Triade" }, { id: "töne", label: "Abstufungen" }];
function Colors() {
  const [hex, setHex] = useStored("pgl.apps.color", "#7c5cff");
  const [text, setText] = useState(hex);
  const [kind, setKind] = useState<Harmony>("analog");
  const [fg, setFg] = useStored("pgl.apps.color.fg", "#ffffff");
  const [saved, setSaved] = useStored<string[]>("pgl.apps.color.saved", []);
  useEffect(() => setText(hex), [hex]);
  const rgb = hexToRgb(hex) ?? { r: 0, g: 0, b: 0 }, hsl = rgbToHsl(rgb);
  const setHsl = (h: number, s: number, l: number) => setHex(rgbToHex(hslToRgb(h, s, l)));
  const ratio = contrast(hexToRgb(fg) ?? rgb, rgb);
  const onDark = contrast(rgb, { r: 255, g: 255, b: 255 }) >= contrast(rgb, { r: 0, g: 0, b: 0 });
  const formats = [hex.toUpperCase(), `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`];
  const pal = harmony(hex, kind);
  const badge = (ok: boolean, l: string) => <span className={`co-badge ${ok ? "ok" : ""}`}>{ok ? <Check size={13} /> : <X size={13} />}{l}</span>;
  return (
    <div className="stack">
      <div className="co-top">
        <label className="co-swatch" style={{ background: hex, color: onDark ? "#fff" : "#111" }}>
          <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} aria-label={t("Farbe wählen")} />
          <b>{hex.toUpperCase()}</b><small>{t("Tippen zum Wählen")}</small>
        </label>
        <div className="co-panel">
          <input className="input co-hex" value={text} onChange={(e) => { setText(e.target.value); const r = hexToRgb(e.target.value); if (r) setHex(rgbToHex(r)); }} aria-label="HEX" spellCheck={false} />
          {formats.map((f) => <button key={f} type="button" className="co-format" onClick={() => void copy(f)}><code>{f}</code><Copy size={15} /></button>)}
          {[{ l: t("Farbton"), v: hsl.h, max: 360, set: (v: number) => setHsl(v, hsl.s, hsl.l), bg: "linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" },
            { l: t("Sättigung"), v: hsl.s, max: 100, set: (v: number) => setHsl(hsl.h, v, hsl.l), bg: `linear-gradient(90deg,hsl(${hsl.h},0%,${hsl.l}%),hsl(${hsl.h},100%,${hsl.l}%))` },
            { l: t("Helligkeit"), v: hsl.l, max: 100, set: (v: number) => setHsl(hsl.h, hsl.s, v), bg: `linear-gradient(90deg,#000,hsl(${hsl.h},${hsl.s}%,50%),#fff)` }].map((x) => (
            <label key={x.l} className="co-slider"><span>{x.l}<b>{x.v}</b></span><input type="range" min={0} max={x.max} value={x.v} onChange={(e) => x.set(+e.target.value)} style={{ background: x.bg }} /></label>
          ))}
          <Button size="sm" icon={<Star size={15} />} onClick={() => setSaved([hex, ...saved.filter((s) => s !== hex)].slice(0, 24))}>{t("Merken")}</Button>
        </div>
      </div>
      <Card title={t("Paletten")} actions={<div className="app-seg sm">{HARMONIES.map((h) => <button key={h.id} aria-pressed={kind === h.id} onClick={() => setKind(h.id)}>{t(h.label)}</button>)}</div>}>
        <div className="co-pal">{pal.map((c, i) => (
          <button key={i} type="button" style={{ background: c, color: contrast(hexToRgb(c)!, { r: 255, g: 255, b: 255 }) >= 3 ? "#fff" : "#111" }} onClick={() => void copy(c.toUpperCase())} onDoubleClick={() => setHex(c)} title={t("Klick kopiert, Doppelklick übernimmt")}>
            <span>{c.toUpperCase()}</span>
          </button>
        ))}</div>
        <p className="tiny muted">{t("Klick kopiert, Doppelklick übernimmt")}</p>
      </Card>
      <Card title={t("Kontrast prüfen")} meta={`${ratio.toFixed(2)} : 1`}>
        <div className="co-contrast">
          <div className="co-preview" style={{ background: hex, color: fg }}><b>{t("Überschrift Aa")}</b><span>{t("So liest sich normaler Text auf dieser Farbe.")}</span></div>
          <div className="stack" style={{ gap: 10 }}>
            <label className="row" style={{ gap: 10 }}><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} aria-label={t("Textfarbe")} className="co-mini" />{t("Textfarbe")} <code>{fg.toUpperCase()}</code></label>
            <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>{badge(ratio >= 4.5, "AA")}{badge(ratio >= 7, "AAA")}{badge(ratio >= 3, t("AA groß"))}</div>
            <p className="tiny muted" style={{ margin: 0 }}>{t("AA braucht 4,5 : 1 für normalen Text, AAA 7 : 1. Große Schrift reicht ab 3 : 1.")}</p>
          </div>
        </div>
      </Card>
      {saved.length > 0 && <Card title={t("Gemerkte Farben")} actions={<Button size="sm" variant="ghost" onClick={() => setSaved([])}>{t("Leeren")}</Button>}>
        <div className="co-saved">{saved.map((c) => <button key={c} type="button" style={{ background: c }} onClick={() => setHex(c)} title={c.toUpperCase()} aria-label={c} />)}</div>
      </Card>}
    </div>
  );
}
