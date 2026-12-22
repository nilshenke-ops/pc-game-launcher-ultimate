// Geografie (3.88): country outlines to guess and to draw, "find it on the map", capitals and a population duel.
// A few well-known sites (GeoGuessr, Geotravia) can't be shown inside another page, so these modes are built here instead.
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, Building2, Check, Crosshair, Eraser, Flag, Map as MapIcon, Minus, PencilLine, Plus, RotateCcw, Scaling, Shapes, Star, Trophy, Undo2, Users, X } from "lucide-react";
import { getLanguage, locale, t } from "../../lib/i18n";
import { ScoreDuel } from "./ScoreDuel";
import { readJson, writeJson } from "../../lib/rpc";
import { Button } from "../../components/ui";
import {
  GEO_REGIONS, REGION_BOX, countryName, drawScore, fitUnit, fmtBig, geoOptions, geoPoints, geoPool, higherLowerPair, kmBetween, loadGeo, nextCountry, outlineShape, ringPath, shapePath, worldPath,
  type GeoCountry, type GeoRegion, type Pt, type Stat as StatKey,
} from "../../lib/geo";
import { seeded } from "../../lib/minigames";
import { Result, Seg, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import "./geo.css";

type Mode = "outline" | "draw" | "map" | "capital" | "duel";
const MODES: { id: Mode; label: string; text: string; icon: typeof Flag }[] = [
  { id: "outline", label: "Umrisse erraten", text: "Nur die Form ist zu sehen – welches Land ist es?", icon: Shapes },
  { id: "draw", label: "Umrisse zeichnen", text: "Zeichne ein Land aus dem Gedächtnis, wir vergleichen es mit der Wirklichkeit.", icon: PencilLine },
  { id: "map", label: "Karte: Land finden", text: "Tippe das gesuchte Land auf der Weltkarte an – mit Zoom.", icon: Crosshair },
  { id: "capital", label: "Hauptstädte", text: "Land zur Stadt und Stadt zum Land.", icon: Building2 },
  { id: "duel", label: "Höher oder tiefer", text: "Wer hat mehr Einwohner oder die größere Fläche? So lange wie möglich.", icon: Scaling },
];
const ROUND = 10;
const flagSrc = (a: string) => new URL(`flags/${a.toLowerCase()}.svg`, location.href.split("#")[0]).href;

interface Env { all: GeoCountry[]; pool: GeoCountry[]; region: GeoRegion; name: (c: GeoCountry) => string; best: number; saveBest: (score: number) => void; menu: () => void; /** online duel: the same countries for everybody */ seed: number | null; report: (score: number, over: boolean) => void }

export default function Geography() {
  const [mode, setMode] = useStored<Mode | "">("pgl.mg.geo.mode", "");
  const [region, setRegion] = useStored<GeoRegion>("pgl.mg.geo.region", "all");
  const [bests, setBests] = useStored<Record<string, number>>("pgl.mg.geo.best", {});
  const [all, setAll] = useState<GeoCountry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [run, setRun] = useState(0);
  useEffect(() => { loadGeo().then(setAll).catch(() => setFailed(true)); }, []);
  const lang = getLanguage();
  const names = useMemo(() => { try { return new Intl.DisplayNames([locale()], { type: "region" }); } catch { return null; } }, []);
  const name = useCallback((c: GeoCountry) => countryName(c, names, lang), [names, lang]);
  const pool = useMemo(() => (all ? geoPool(all, region) : []), [all, region]);
  const key = `${mode}:${region}`;
  const [seed, setSeed] = useState<number | null>(null), [rep, setRep] = useState({ s: 0, over: false }), report = useCallback((s: number, over: boolean) => setRep((x) => (x.s === s && x.over === over ? x : { s, over })), []);

  if (failed) return <div className="mg-online off">{t("Die Länderdaten konnten nicht geladen werden. Prüfe die Verbindung und lade die Seite neu.")}</div>;
  if (!all) return <div className="app-skel">{t("Lädt …")}</div>;
  const env: Env = { all, pool, region, name, best: bests[key] ?? 0, saveBest: (s) => setBests((b) => (s > (b[key] ?? 0) ? { ...b, [key]: s } : b)), menu: () => { setSeed(null); setMode(""); }, seed, report };
  const m = MODES.find((x) => x.id === mode);

  return (
    <div className="stack geo">
      <ScoreDuel game="geo" path="/geografie" score={rep.s} over={rep.over} rule={t("Alle bekommen dieselben Länder – die meisten Punkte gewinnen.")} cfg={{ mode: mode || "outline", region, stat: readJson<string>("pgl.mg.geo.stat") ?? "pop" }}
        onStart={(x, c) => { const o = c as { mode: Mode; region: GeoRegion; stat: string }; writeJson("pgl.mg.geo.stat", o.stat); setRep({ s: 0, over: false }); setRegion(o.region); setMode(o.mode); setSeed(x); setRun((r) => r + 1); }} />
      {!m ? (
        <>
          <div className="geo-hero" aria-hidden="true"><Globe all={all} /></div>
          <div className="mg-controls">
            <Seg label={t("Region")} value={region} onChange={setRegion} small options={GEO_REGIONS.map((r) => ({ id: r.id, label: t(r.label) }))} />
          </div>
          <div className="geo-modes">
            {MODES.map((x) => (
              <button key={x.id} type="button" className="geo-mode" onClick={() => { setSeed(null); setMode(x.id); setRun((r) => r + 1); }}>
                <span className="geo-mode-ico"><x.icon size={22} /></span>
                <b>{t(x.label)}</b>
                <p>{t(x.text)}</p>
                <small><Trophy size={13} /> {bests[`${x.id}:${region}`] ?? 0}</small>
              </button>
            ))}
            <Link to="/flaggen" className="geo-mode link">
              <span className="geo-mode-ico"><Flag size={22} /></span>
              <b>{t("Flaggen-Quiz")}</b>
              <p>{t("196 Flaggen erkennen – gleich nebenan.")}</p>
              <small>{t("Öffnen")} →</small>
            </Link>
          </div>
          <p className="tiny muted">{t("Umrisse: Natural Earth (gemeinfrei) · Namen, Hauptstädte und Flächen: mledoze/countries (ODbL). Sehr kleine Länder fehlen in den Umrissen.")}</p>
        </>
      ) : (
        <div className="geo-run" key={`${run}:${key}`}>
          <div className="geo-bar">
            <Button size="sm" variant="ghost" icon={<ArrowDown size={15} style={{ transform: "rotate(90deg)" }} />} onClick={env.menu}>{t("Alle Modi")}</Button>
            <b><m.icon size={16} /> {t(m.label)}</b>
            <span className="muted tiny">{t(GEO_REGIONS.find((r) => r.id === region)?.label ?? "Welt")} · {t("Bestwert")} {env.best}</span>
          </div>
          {pool.length < 5 ? <p className="muted">{t("Zu wenige Länder in dieser Region.")}</p>
            : mode === "outline" ? <Choice env={env} kind="outline" />
            : mode === "capital" ? <Choice env={env} kind="capital" />
            : mode === "draw" ? <Draw env={env} />
            : mode === "map" ? <MapFind env={env} />
            : <Duel env={env} />}
        </div>
      )}
    </div>
  );
}

function Globe({ all }: { all: GeoCountry[] }) {
  const paths = useMemo(() => all.map((c) => worldPath(c)).join(""), [all]);
  return <svg viewBox="0 -4 360 150" className="geo-world" preserveAspectRatio="xMidYMid slice"><path d={paths} /></svg>;
}

// ---------- shared pieces ----------

function Outline({ c, glow = true, className = "" }: { c: GeoCountry; glow?: boolean; className?: string }) {
  const s = useMemo(() => outlineShape(c), [c]);
  const pad = 6;
  return (
    <svg className={`geo-outline ${className}`} viewBox={`${-pad} ${-pad} ${s.w + pad * 2} ${s.h + pad * 2}`} role="img" aria-label={t("Umriss eines Landes")}>
      {glow && <path d={shapePath(s)} className="geo-glow" />}
      <path d={shapePath(s)} className="geo-land" />
    </svg>
  );
}

function useKeys(n: number, on: (i: number) => void) {
  const ref = useRef(on); ref.current = on;
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey) return; const i = "123456789".indexOf(e.key); if (i >= 0 && i < n) ref.current(i); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [n]);
}

function Finish({ env, score, right, total, again }: { env: Env; score: number; right?: number; total?: number; again: () => void }) {
  const fresh = score > 0 && score >= env.best;
  useEffect(() => { env.saveBest(score); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  return (
    <div className="geo-done">
      <div className="fq-score"><small>{t("Punkte")}</small><b>{score}</b>{right !== undefined && total !== undefined && <span>{t("{r} von {n} richtig", { r: right, n: total })}</span>}</div>
      {fresh && <Result kind="win" title={t("Neuer Bestwert!")} />}
      <div className="mg-online-row"><Button variant="primary" icon={<RotateCcw size={17} />} onClick={again}>{t("Nochmal")}</Button><Button variant="ghost" onClick={env.menu}>{t("Alle Modi")}</Button></div>
    </div>
  );
}

// ---------- outline and capital quizzes (multiple choice) ----------

interface Q { answer: GeoCountry; opts: GeoCountry[]; rev: boolean }
function Choice({ env, kind }: { env: Env; kind: "outline" | "capital" }) {
  const rng = useRef(env.seed === null ? Math.random : seeded(env.seed)), recent = useRef<string[]>([]), askedAt = useRef(0);
  const capPool = useMemo(() => env.pool.filter((c) => c.cap), [env.pool]);
  const pool = kind === "capital" ? capPool : env.pool;
  const make = useCallback((): Q => {
    const answer = nextCountry(pool, rng.current, recent.current);
    recent.current.push(answer.a);
    let opts = geoOptions(pool, answer, rng.current);
    if (kind === "capital") { // two countries never share a capital name in the answers
      const seen = new Set<string>(); opts = opts.filter((o) => (seen.has(o.cap) ? false : (seen.add(o.cap), true)));
      if (opts.length < 4) opts = geoOptions(pool, answer, rng.current);
    }
    return { answer, opts, rev: kind === "capital" && rng.current() < 0.4 };
  }, [pool, kind]);
  const [q, setQ] = useState<Q>(() => make());
  const [picked, setPicked] = useState<string | null>(null);
  const [n, setN] = useState(0), [right, setRight] = useState(0), [points, setPoints] = useState(0), [streak, setStreak] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => { askedAt.current = performance.now(); }, [q]);

  useEffect(() => env.report(points, done), [points, done]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (a: string) => {
    if (picked || done) return;
    setPicked(a);
    const good = a === q.answer.a, ms = performance.now() - askedAt.current;
    sfx(good ? "right" : "wrong"); if (!good) buzz(120);
    const nn = n + 1; setN(nn);
    if (good) { setRight((r) => r + 1); setStreak((s) => s + 1); setPoints((p) => p + geoPoints(ms, streak)); } else setStreak(0);
    window.setTimeout(() => { if (nn >= ROUND) setDone(true); else { setQ(make()); setPicked(null); } }, good ? 700 : 1400);
  };
  useKeys(q.opts.length, (i) => pick(q.opts[i].a));
  const again = () => { rng.current = Math.random; recent.current = []; setN(0); setRight(0); setPoints(0); setStreak(0); setDone(false); setPicked(null); setQ(make()); };
  if (done) return <Finish env={env} score={points} right={right} total={ROUND} again={again} />;

  const label = (c: GeoCountry) => (kind === "capital" && !q.rev ? c.cap : env.name(c));
  return (
    <div className="fq-play">
      <div className="mg-side row">
        <Stat label={t("Frage")} value={`${Math.min(n + 1, ROUND)}/${ROUND}`} /><Stat label={t("Punkte")} value={points} /><Stat label={t("Serie")} value={streak ? `🔥 ${streak}` : "0"} />
      </div>
      <div className="geo-card" key={q.answer.a + n}>
        {kind === "outline" ? <><Outline c={q.answer} /><p className="muted">{t("Welches Land ist das?")}</p></>
          : q.rev ? <><div className="geo-cap"><Building2 size={22} /><b>{q.answer.cap}</b></div><p className="muted">{t("Von welchem Land ist das die Hauptstadt?")}</p></>
          : <><img className="geo-flag" src={flagSrc(q.answer.a)} alt="" /><div className="geo-cap"><b>{env.name(q.answer)}</b></div><p className="muted">{t("Wie heißt die Hauptstadt?")}</p></>}
      </div>
      <div className="fq-options names">
        {q.opts.map((c, i) => {
          const state = !picked ? "" : c.a === q.answer.a ? "right" : c.a === picked ? "wrong" : "dim";
          return (
            <button key={c.a} type="button" className={`fq-opt ${state}`} onClick={() => pick(c.a)} disabled={!!picked}>
              <kbd>{i + 1}</kbd><span>{label(c)}</span>{state === "right" && <Check size={18} />}{state === "wrong" && <X size={18} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------- drawing ----------

const DRAW_ROUNDS = 5;
function Draw({ env }: { env: Env }) {
  const rng = useRef(env.seed === null ? Math.random : seeded(env.seed)), recent = useRef<string[]>([]);
  const [easy, setEasy] = useStored<boolean>("pgl.mg.geo.easy", false);
  const [target, setTarget] = useState(() => nextCountry(env.pool, rng.current, []));
  const [strokes, setStrokes] = useState<Pt[][]>([]);
  const cur = useRef<Pt[] | null>(null), svg = useRef<SVGSVGElement>(null);
  const [live, setLive] = useState<Pt[]>([]);
  const [shown, setShown] = useState<null | { overlap: number; points: number; stars: number }>(null);
  const [round, setRound] = useState(1), [total, setTotal] = useState(0);
  const [done, setDone] = useState(false);
  const truth = useMemo(() => outlineShape(target), [target]);

  const at = (e: RPointerEvent): Pt => { const r = svg.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]; };
  const down = (e: RPointerEvent) => { if (shown) return; (e.currentTarget as Element).setPointerCapture(e.pointerId); cur.current = [at(e)]; setLive([...cur.current]); };
  const move = (e: RPointerEvent) => { if (!cur.current) return; const p = at(e), l = cur.current[cur.current.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.7) { cur.current.push(p); setLive([...cur.current]); } };
  const up = () => { if (!cur.current) return; const s = cur.current; cur.current = null; setLive([]); if (s.length > 2) { setStrokes((x) => [...x, s]); sfx("tap"); } };

  useEffect(() => env.report(total, done), [total, done]); // eslint-disable-line react-hooks/exhaustive-deps
  const submit = () => {
    const r = drawScore(truth, strokes), pts = easy ? Math.round(r.points / 2) : r.points;
    setShown({ overlap: r.overlap, points: pts, stars: r.stars }); setTotal((x) => x + pts); sfx(r.stars >= 2 ? "win" : r.stars === 1 ? "right" : "wrong");
  };
  const next = () => {
    if (round >= DRAW_ROUNDS) { setDone(true); return; }
    recent.current.push(target.a); setTarget(nextCountry(env.pool, rng.current, recent.current)); setStrokes([]); setShown(null); setRound((r) => r + 1);
  };
  const again = () => { recent.current = []; setTarget(nextCountry(env.pool, rng.current, [])); setStrokes([]); setShown(null); setRound(1); setTotal(0); setDone(false); };
  if (done) return <Finish env={env} score={total} again={again} />;

  const poly = (p: Pt[]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  const reveal = shown ? { t: fitUnit(truth.rings), d: fitUnit(strokes) } : null;
  return (
    <div className="geo-draw">
      <div className="mg-side row">
        <Stat label={t("Runde")} value={`${round}/${DRAW_ROUNDS}`} /><Stat label={t("Punkte")} value={total} />
      </div>
      <div className="geo-ask"><img className="geo-flag sm" src={flagSrc(target.a)} alt="" /><div><small>{t("Zeichne den Umriss von")}</small><b>{env.name(target)}</b></div></div>
      <svg ref={svg} className={`geo-pad ${shown ? "locked" : ""}`} viewBox="0 0 100 100" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="img" aria-label={t("Zeichenfläche")}>
        <defs><pattern id="geo-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" className="geo-gridline" /></pattern></defs>
        <rect width="100" height="100" fill="url(#geo-grid)" />
        {easy && !shown && <path d={fitUnit(truth.rings, 0.07).map((r) => ringPath(r, ([x, y]) => [x * 100, y * 100])).join("")} className="geo-ghost" />}
        {reveal && <>
          <path d={reveal.t.map((r) => ringPath(r, ([x, y]) => [x * 100, y * 100])).join("")} className="geo-land reveal" />
          {reveal.d.map((r, i) => <path key={i} d={poly(r.map(([x, y]) => [x * 100, y * 100] as Pt))} className="geo-stroke mine" />)}
        </>}
        {!reveal && strokes.map((s, i) => <path key={i} d={poly(s)} className="geo-stroke" />)}
        {!reveal && live.length > 1 && <path d={poly(live)} className="geo-stroke live" />}
      </svg>
      {shown ? (
        <div className="geo-score">
          <div className="geo-stars">{[1, 2, 3].map((i) => <Star key={i} size={26} className={i <= shown.stars ? "on" : ""} />)}</div>
          <b>{Math.round(shown.overlap * 100)} % {t("Übereinstimmung")}</b><span className="muted">+{shown.points} {t("Punkte")}</span>
          <Button variant="primary" onClick={next}>{round >= DRAW_ROUNDS ? t("Ergebnis") : t("Weiter")}</Button>
        </div>
      ) : (
        <div className="mg-online-row">
          <Button icon={<Undo2 size={16} />} disabled={!strokes.length} onClick={() => setStrokes((s) => s.slice(0, -1))}>{t("Zurück")}</Button>
          <Button icon={<Eraser size={16} />} disabled={!strokes.length} onClick={() => setStrokes([])}>{t("Löschen")}</Button>
          <label className="geo-check"><input type="checkbox" checked={easy} onChange={(e) => setEasy(e.target.checked)} />{t("Hilfslinie (halbe Punkte)")}</label>
          <Button variant="primary" icon={<Check size={16} />} disabled={!strokes.length} onClick={submit}>{t("Fertig")}</Button>
        </div>
      )}
      <p className="tiny muted">{!shown ? t("Mit Maus oder Finger malen – auch mit mehreren Strichen (Inseln). Größe und Ort sind egal, nur die Form zählt.") : t("Grün ist der echte Umriss, die Linie ist deine Zeichnung – beide gleich groß übereinandergelegt.")}</p>
    </div>
  );
}

// ---------- find on the map ----------

function MapFind({ env }: { env: Env }) {
  const rng = useRef(env.seed === null ? Math.random : seeded(env.seed)), recent = useRef<string[]>([]), askedAt = useRef(0);
  const frame = REGION_BOX[env.region];
  const [view, setView] = useState<[number, number, number, number]>(frame);
  const [target, setTarget] = useState(() => nextCountry(env.pool, rng.current, []));
  const [guess, setGuess] = useState<GeoCountry | null>(null);
  const [n, setN] = useState(0), [right, setRight] = useState(0), [points, setPoints] = useState(0), [streak, setStreak] = useState(0), [done, setDone] = useState(false);
  const [hint, setHint] = useState(false);
  const drag = useRef<{ x: number; y: number; v: [number, number, number, number]; moved: boolean; pid: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const paths = useMemo(() => env.all.map((c) => ({ c, d: worldPath(c) })), [env.all]);
  const inRegion = useMemo(() => new Set(env.pool.map((c) => c.a)), [env.pool]);
  useEffect(() => { askedAt.current = performance.now(); setHint(false); }, [target]);

  const zoom = (f: number, cx?: number, cy?: number) => setView(([x, y, w, h]) => {
    const nw = Math.min(360, Math.max(6, w * f)), nh = nw * (142 / 360), px = cx ?? x + w / 2, py = cy ?? y + h / 2;
    const nx = px - ((px - x) / w) * nw, ny = py - ((py - y) / h) * nh;
    return [Math.max(-20, Math.min(380 - nw, nx)), Math.max(-10, Math.min(152 - nh, ny)), nw, nh];
  });
  useEffect(() => {
    const el = svg.current; if (!el) return;
    const w = (e: WheelEvent) => { e.preventDefault(); const r = el.getBoundingClientRect(); setView((v) => { const px = v[0] + ((e.clientX - r.left) / r.width) * v[2], py = v[1] + ((e.clientY - r.top) / r.height) * v[3]; const f = e.deltaY > 0 ? 1.18 : 1 / 1.18; const nw = Math.min(360, Math.max(6, v[2] * f)), nh = nw * (142 / 360); return [Math.max(-20, Math.min(380 - nw, px - ((px - v[0]) / v[2]) * nw)), Math.max(-10, Math.min(152 - nh, py - ((py - v[1]) / v[3]) * nh)), nw, nh]; }); };
    el.addEventListener("wheel", w, { passive: false }); return () => el.removeEventListener("wheel", w);
  }, []);

  const down = (e: RPointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, v: view, moved: false, pid: e.pointerId }; };
  const move = (e: RPointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) > 6) { d.moved = true; try { (e.currentTarget as Element).setPointerCapture(d.pid); } catch { /* gone */ } }
    if (d.moved) { const r = svg.current!.getBoundingClientRect(); setView([Math.max(-20, Math.min(380 - d.v[2], d.v[0] - (dx / r.width) * d.v[2])), Math.max(-10, Math.min(152 - d.v[3], d.v[1] - (dy / r.height) * d.v[3])), d.v[2], d.v[3]]); }
  };
  const up = () => { window.setTimeout(() => { drag.current = null; }, 0); };

  useEffect(() => env.report(points, done), [points, done]); // eslint-disable-line react-hooks/exhaustive-deps
  const choose = (c: GeoCountry) => {
    if (drag.current?.moved || guess || done) return;
    const good = c.a === target.a, ms = performance.now() - askedAt.current;
    setGuess(c); sfx(good ? "right" : "wrong"); if (!good) buzz(120);
    const nn = n + 1; setN(nn);
    if (good) { setRight((r) => r + 1); setStreak((s) => s + 1); setPoints((p) => p + geoPoints(ms, streak)); } else setStreak(0);
  };
  const next = () => {
    if (n >= ROUND) { setDone(true); return; }
    recent.current.push(target.a); setTarget(nextCountry(env.pool, rng.current, recent.current)); setGuess(null);
    setView(frame);
  };
  const again = () => { recent.current = []; setN(0); setRight(0); setPoints(0); setStreak(0); setDone(false); setGuess(null); setView(frame); setTarget(nextCountry(env.pool, rng.current, [])); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (guess && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); next(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });
  if (done) return <Finish env={env} score={points} right={right} total={ROUND} again={again} />;

  const km = guess && guess.a !== target.a ? kmBetween([guess.ll[1], guess.ll[0]], [target.ll[1], target.ll[0]]) : 0;
  const find = (a: string) => paths.find((p) => p.c.a === a);
  return (
    <div className="geo-map">
      <div className="mg-side row">
        <Stat label={t("Frage")} value={`${Math.min(n + (guess ? 0 : 1), ROUND)}/${ROUND}`} /><Stat label={t("Punkte")} value={points} /><Stat label={t("Serie")} value={streak ? `🔥 ${streak}` : "0"} />
      </div>
      <div className="geo-ask"><img className="geo-flag sm" src={flagSrc(target.a)} alt="" /><div><small>{t("Wo liegt …")}</small><b>{env.name(target)}</b>{hint && <span className="muted tiny"> · {t("Hauptstadt")}: {target.cap}</span>}</div>
        {!guess && !hint && <Button size="sm" variant="ghost" onClick={() => setHint(true)}>{t("Tipp")}</Button>}</div>
      <div className="geo-map-wrap">
        <svg ref={svg} className="geo-world-map" viewBox={`${view[0]} ${view[1]} ${view[2]} ${view[3]}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="application" aria-label={t("Weltkarte")}>
          <rect x="-40" y="-20" width="440" height="190" className="geo-sea" />
          {[-60, -30, 0, 30, 60].map((l) => <line key={l} x1="-40" x2="400" y1={84 - l} y2={84 - l} className="geo-gridline" />)}
          {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map((l) => <line key={l} y1="-20" y2="170" x1={180 + l} x2={180 + l} className="geo-gridline" />)}
          {paths.map(({ c, d }) => {
            const st = guess ? (c.a === target.a ? "right" : c.a === guess.a ? "wrong" : "") : "";
            return <path key={c.a} d={d} className={`geo-c ${inRegion.has(c.a) ? "" : "out"} ${st}`} onClick={() => inRegion.has(c.a) && choose(c)} vectorEffect="non-scaling-stroke" />;
          })}
          {guess && (() => { const p = find(target.a); return p ? <path d={p.d} className="geo-c right top" vectorEffect="non-scaling-stroke" /> : null; })()}
          {guess && guess.a !== target.a && (() => { const [x1, y1] = [guess.ll[1] + 180, 84 - guess.ll[0]], [x2, y2] = [target.ll[1] + 180, 84 - target.ll[0]]; return <g className="geo-line"><line x1={x1} y1={y1} x2={x2} y2={y2} vectorEffect="non-scaling-stroke" /><circle cx={x1} cy={y1} r={view[2] / 120} /><circle cx={x2} cy={y2} r={view[2] / 120} className="ok" /></g>; })()}
        </svg>
        <div className="geo-zoom">
          <button type="button" onClick={() => zoom(1 / 1.5)} aria-label={t("Hineinzoomen")}><Plus size={16} /></button>
          <button type="button" onClick={() => zoom(1.5)} aria-label={t("Herauszoomen")}><Minus size={16} /></button>
          <button type="button" onClick={() => setView(frame)} aria-label={t("Ansicht zurücksetzen")}><MapIcon size={15} /></button>
        </div>
      </div>
      <div className="mg-status">
        {guess ? (
          <>
            <span>{guess.a === target.a ? t("Richtig!") : t("Das war {c} – {km} km daneben.", { c: env.name(guess), km: new Intl.NumberFormat(locale()).format(km) })}</span>
            <Button variant="primary" onClick={next}>{n >= ROUND ? t("Ergebnis") : t("Weiter")}</Button>
          </>
        ) : <span className="muted">{t("Ziehen zum Verschieben, Mausrad oder + / − zum Zoomen, Land antippen.")}</span>}
      </div>
    </div>
  );
}

// ---------- higher or lower ----------

function Duel({ env }: { env: Env }) {
  const [stat, setStat] = useStored<StatKey>("pgl.mg.geo.stat", "pop");
  const rng = useRef(seeded(env.seed ?? Math.floor(Math.random() * 2 ** 31)));
  const lang = getLanguage();
  const [pair, setPair] = useState(() => higherLowerPair(env.pool, stat, rng.current));
  const [reveal, setReveal] = useState<null | boolean>(null);
  const [score, setScore] = useState(0), [over, setOver] = useState(false);
  const unit = stat === "pop" ? t("Einwohner") : "km²";
  const show = (c: GeoCountry) => (stat === "pop" ? fmtBig(c.pop, lang) : `${new Intl.NumberFormat(locale()).format(c.ar)} km²`);
  const restart = (s: StatKey = stat) => { rng.current = seeded(Math.floor(Math.random() * 2 ** 31)); setPair(higherLowerPair(env.pool, s, rng.current)); setScore(0); setOver(false); setReveal(null); };

  useEffect(() => env.report(score, over), [score, over]); // eslint-disable-line react-hooks/exhaustive-deps
  const guess = (higher: boolean) => {
    if (reveal !== null) return;
    const [a, b] = pair, good = higher ? b[stat] > a[stat] : b[stat] < a[stat];
    setReveal(good); sfx(good ? "right" : "wrong"); if (!good) buzz(150);
    window.setTimeout(() => {
      if (good) { setScore((s) => s + 1); setPair((p) => higherLowerPair(env.pool, stat, rng.current, p[1])); setReveal(null); } else setOver(true);
    }, good ? 1100 : 1700);
  };
  useKeys(2, (i) => guess(i === 0));
  if (over) return <Finish env={env} score={score} again={() => restart()} />;
  const [a, b] = pair;
  return (
    <div className="geo-duel">
      <div className="mg-controls">
        <Seg label={t("Vergleich")} value={stat} onChange={(s) => { setStat(s); restart(s); }} small options={[{ id: "pop", label: t("Einwohner") }, { id: "ar", label: t("Fläche") }]} />
        <Stat label={t("Serie")} value={score} accent />
      </div>
      <div className="geo-vs">
        <div className="geo-side"><img className="geo-flag" src={flagSrc(a.a)} alt="" /><b>{env.name(a)}</b><span className="geo-val">{show(a)}</span><small>{unit}</small></div>
        <div className="geo-vs-mid">VS</div>
        <div className={`geo-side ${reveal === true ? "good" : reveal === false ? "bad" : ""}`}>
          <img className="geo-flag" src={flagSrc(b.a)} alt="" /><b>{env.name(b)}</b>
          {reveal === null ? <span className="geo-val q">?</span> : <span className="geo-val">{show(b)}</span>}<small>{unit}</small>
        </div>
      </div>
      <div className="mg-online-row geo-hl">
        <Button size="lg" icon={<ArrowUp size={18} />} disabled={reveal !== null} onClick={() => guess(true)}>{t("Mehr")}</Button>
        <Button size="lg" icon={<ArrowDown size={18} />} disabled={reveal !== null} onClick={() => guess(false)}>{t("Weniger")}</Button>
      </div>
      <p className="tiny muted"><Users size={13} /> {t("Hat {b} mehr oder weniger als {a}?", { a: env.name(a), b: env.name(b) })}</p>
    </div>
  );
}

