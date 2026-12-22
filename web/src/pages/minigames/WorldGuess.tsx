// Welt-Raten (3.209): Google Street View, a map to guess on, five rounds. Classic, country streak and online with friends.
// After WorldGuessr (see lib/welt.ts for the licence notice). The street view is Google's own embed, the map is OpenStreetMap.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowRight, Check, ExternalLink, Eye, Footprints, Globe2, Home, Map as MapIcon, MapPin, Play, RotateCcw, Shuffle, Timer, Trophy, User, Users, X } from "lucide-react";
import { Button } from "../../components/ui";
import { getLanguage, locale, t } from "../../lib/i18n";
import { GEO_REGIONS, countryName, geoOptions, loadGeo, type GeoCountry } from "../../lib/geo";
import { useRoom } from "../../lib/play-online";
import { FULL, ROUNDS, areaBounds, areaCountries, areaMax, isRegion, km, loadWelt, mapsLink, nearLng, panoUrl, pickPlaces, placeId, validWelt, weltPoints, wrapLng, type LL, type Place, type WeltCfg, type WeltData, type WeltMsg } from "../../lib/welt";
import { OnlinePanel, Result, Seg, Stat, buzz, useStored } from "./shared";
import { confetti, sfx } from "./fx";
import "./welt.css";

type Mode = "solo" | "streak" | "online";
interface Pin { ll: LL; color: string; name: string }
interface Shown { answer: Place; pins: Pin[] }
const COLORS = ["#3b82f6", "#f43f5e", "#a855f7", "#f59e0b", "#06b6d4", "#ec4899", "#84cc16", "#f97316"];
const fmtKm = (d: number) => (d < 1 ? `${Math.round(d * 1000)} m` : `${d.toLocaleString(locale(), { maximumFractionDigits: d < 10 ? 1 : 0 })} km`);
const flag = (cc: string) => new URL(`flags/${cc.toLowerCase()}.svg`, location.href.split("#")[0]).href;

const pinIcon = (color: string, name: string, goal = false) => {
  const el = document.createElement("div"); el.style.setProperty("--pin", color);
  if (name) { const s = document.createElement("span"); s.textContent = name; el.append(s); }
  return L.divIcon({ className: `wt-pin ${goal ? "goal" : ""}`, html: el, iconSize: [26, 26], iconAnchor: [13, 26] });
};

/** The map: a click puts the pin; `shown` draws the answers with everybody's guess. */
function GuessMap({ bounds, guess, onGuess, shown, color }: { bounds: [LL, LL]; guess: LL | null; onGuess?: (p: LL) => void; shown?: Shown[]; color: string }) {
  const box = useRef<HTMLDivElement>(null), map = useRef<L.Map | null>(null), layer = useRef<L.LayerGroup | null>(null);
  const click = useRef(onGuess); click.current = onGuess;
  useEffect(() => {
    const m = L.map(box.current!, { zoomControl: false, minZoom: 1, maxZoom: 18, zoomSnap: 0.5, worldCopyJump: false, maxBounds: [[-88, -540], [88, 540]], maxBoundsViscosity: 1 });
    // German names on the German map; if that server has no answer, the international one takes over
    const attribution = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
    const opt: L.TileLayerOptions = { maxZoom: 18, attribution, referrerPolicy: "strict-origin-when-cross-origin" };
    const world = () => L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", opt);
    if (getLanguage() === "de") { const de = L.tileLayer("https://tile.openstreetmap.de/{z}/{x}/{y}.png", opt); let bad = 0; de.on("tileerror", () => { if (++bad === 3) { de.remove(); world().addTo(m); } }); de.addTo(m); } else world().addTo(m);
    m.attributionControl.setPrefix(false);
    L.control.zoom({ position: "topright", zoomInTitle: t("Vergrößern"), zoomOutTitle: t("Verkleinern") }).addTo(m);
    m.fitBounds(bounds, { animate: false });
    m.on("click", (e) => click.current?.([e.latlng.lat, wrapLng(e.latlng.lng)]));
    layer.current = L.layerGroup().addTo(m); map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize({ pan: false })); ro.observe(box.current!);
    return () => { ro.disconnect(); m.remove(); map.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const m = map.current, g = layer.current; if (!m || !g) return;
    g.clearLayers();
    if (!shown) { if (guess) L.marker([guess[0], nearLng(guess[1], m.getCenter().lng)], { icon: pinIcon(color, ""), interactive: false }).addTo(g); return; }
    const pts: LL[] = [];
    shown.forEach((s, i) => {
      const a: LL = [s.answer[0], s.answer[1]]; pts.push(a);
      for (const p of s.pins) {
        const q: LL = [p.ll[0], nearLng(p.ll[1], a[1])]; pts.push(q);
        L.polyline([a, q], { color: p.color, weight: 3, dashArray: "6 8", interactive: false }).addTo(g);
        L.marker(q, { icon: pinIcon(p.color, s.pins.length > 1 ? p.name : ""), interactive: false }).addTo(g);
      }
      L.marker(a, { icon: pinIcon("#16a34a", shown.length > 1 ? String(i + 1) : "", true), interactive: false, zIndexOffset: 500 }).addTo(g);
    });
    m.invalidateSize({ pan: false });
    m.fitBounds(L.latLngBounds(pts), { padding: [50, 50], maxZoom: 13, animate: false });
  }, [guess, shown, color]);
  return <div ref={box} className="wt-map" data-testid="wt-map" />;
}

/** Google's street view. The strip at the top with the address is cut off while guessing – it would give the answer away. */
function Pano({ place, still, run }: { place: Place; still: boolean; run: number }) {
  const [ready, setReady] = useState(false);
  const src = panoUrl(place, getLanguage());
  useEffect(() => setReady(false), [src, run]);
  return (
    <div className="wt-pano">
      <iframe key={`${src}#${run}`} title={t("Straßenansicht")} src={src} allow="accelerometer; gyroscope; fullscreen" referrerPolicy="no-referrer-when-downgrade" onLoad={() => setReady(true)} />
      {still && <div className="wt-still" />}
      {!ready && <div className="wt-loading">{t("Lädt …")}</div>}
    </div>
  );
}

interface Game { places: Place[]; cfg: WeltCfg; online: boolean; seats: number[] }
type Guesses = Record<number, Record<number, LL | null>>;

export default function WorldGuess() {
  const [data, setData] = useState<WeltData | null>(null), [geo, setGeo] = useState<GeoCountry[]>([]), [failed, setFailed] = useState(false);
  const [mode, setMode] = useStored<Mode>("pgl.mg.wt.mode", "solo");
  const [area, setArea] = useStored<string>("pgl.mg.wt.area", "all");
  const [secs, setSecs] = useStored<string>("pgl.mg.wt.secs", "0");
  const [move, setMove] = useStored<"move" | "still">("pgl.mg.wt.move", "move");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.wt.best", {});
  const [game, setGame] = useState<Game | null>(null);
  const [r, setR] = useState(0), [guess, setGuess] = useState<LL | null>(null), [all, setAll] = useState<Guesses>({}), [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"play" | "reveal" | "end">("play"), [left, setLeft] = useState(0), [run, setRun] = useState(0);
  const [streak, setStreak] = useState(0), [options, setOptions] = useState<GeoCountry[]>([]), [picked, setPicked] = useState(""), [record, setRecord] = useState(false);
  const seen = useRef(new Set<string>());
  useEffect(() => { Promise.all([loadWelt(), loadGeo()]).then(([d, g]) => { setData(d); setGeo(g); }).catch(() => setFailed(true)); }, []);
  const lang = getLanguage();
  const names = useMemo(() => { try { return new Intl.DisplayNames([locale()], { type: "region" }); } catch { return null; } }, []);
  const nameOf = useCallback((cc: string) => { const c = geo.find((x) => x.a === cc); return c ? countryName(c, names, lang) : names?.of(cc) ?? cc; }, [geo, names, lang]);
  const countries = useMemo(() => (data ? Object.keys(data).filter((c) => data[c].places.length >= 40).map((c) => ({ c, n: nameOf(c) })).sort((a, b) => a.n.localeCompare(b.n, lang)) : []), [data, nameOf, lang]);

  // ---- online: everyone plays the same places; the player with the lowest seat leads
  const live = useRef({ r, phase, game }); live.current = { r, phase, game };
  const begin = useCallback((g: Game) => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    setGame(g); setR(0); setAll({}); setGuess(null); setPhase("play"); setOpen(false); setRun((x) => x + 1); setRecord(false); sfx("tap");
  }, []);
  const toRound = useCallback((n: number) => { setGuess(null); setOpen(false); setR(n); setPhase(n >= ROUNDS ? "end" : "play"); if (n >= ROUNDS) setR(ROUNDS - 1); }, []);
  const roomRef = useRef<{ peers: { seat: number; name: string }[]; seat: number }>({ peers: [], seat: -1 });
  const { room, join, leave, send } = useRoom<WeltMsg>("weltraten", (d, from) => {
    if (!validWelt(d)) return;
    const lead = Math.min(...roomRef.current.peers.map((p) => p.seat));
    if (d.a === "guess") { if (live.current.game?.online) setAll((x) => (x[d.r]?.[from] !== undefined ? x : { ...x, [d.r]: { ...x[d.r], [from]: d.g } })); return; }
    if (from !== lead) return;
    if (d.a === "start") begin({ places: d.places, cfg: d.cfg, online: true, seats: roomRef.current.peers.map((p) => p.seat) });
    else if (!live.current.game?.online) return;
    else if (d.a === "reveal" && d.r === live.current.r) setPhase((p) => (p === "play" ? "reveal" : p));
    else if (d.a === "next" && d.r === live.current.r + 1) toRound(d.r);
  });
  roomRef.current = room;
  const mySeat = game?.online ? room.seat : 0, lead = !game?.online || (room.peers.length > 0 && room.seat === Math.min(...room.peers.map((p) => p.seat)));
  const lost = !!game?.online && room.status !== "open";
  const waitingFor = game?.online ? game.seats.filter((s) => room.peers.some((p) => p.seat === s)) : [0];
  const mine = all[r]?.[mySeat] !== undefined, everybody = waitingFor.every((s) => all[r]?.[s] !== undefined);
  const nameSeat = useRef<Record<number, string>>({}); for (const p of room.peers) nameSeat.current[p.seat] = p.name;
  const label = (s: number) => (s === mySeat ? t("Du") : nameSeat.current[s] ?? t("Gast"));
  const colorOf = (s: number) => COLORS[s % COLORS.length];

  const submit = useCallback((g: LL | null) => {
    setAll((x) => (x[r]?.[mySeat] !== undefined ? x : { ...x, [r]: { ...x[r], [mySeat]: g } }));
    if (game?.online) send({ a: "guess", r, g }); buzz(30); setOpen(false);
  }, [r, mySeat, game, send]);
  useEffect(() => { if (game && mode !== "streak" && phase === "play" && mine && everybody) setPhase("reveal"); }, [game, mode, phase, mine, everybody]);
  // time limit: what is on the map counts; the leader closes the round for people who are gone
  const latest = useRef({ guess, mine, submit }); latest.current = { guess, mine, submit };
  const forced = useRef(-1);
  useEffect(() => {
    if (!game || phase !== "play" || !game.cfg.secs) return;
    const end = Date.now() + game.cfg.secs * 1000 + 1500; forced.current = -1; // a moment for the picture to load
    const tick = () => {
      const l = Math.ceil((end - Date.now()) / 1000); setLeft(Math.min(game.cfg.secs, Math.max(0, l)));
      if (l <= 0 && !latest.current.mine) { if (mode === "streak") setPicked((p) => p || "-"); else latest.current.submit(latest.current.guess); }
      if (l <= -4 && game.online && lead && forced.current !== r) { forced.current = r; send({ a: "reveal", r }); setPhase("reveal"); }
    };
    tick(); const i = window.setInterval(tick, 250); return () => window.clearInterval(i);
  }, [game, phase, r, run, lead, mode, send]);

  const place = game?.places[Math.min(r, game.places.length - 1)];
  const score = useCallback((s: number, n: number) => { const g = all[n]?.[s], p = game?.places[n]; if (!g || !p || !game) return { d: null, pts: 0 }; const d = km([p[0], p[1]], g); return { d, pts: weltPoints(d, game.cfg.max) }; }, [all, game]);
  const total = (s: number) => Array.from({ length: ROUNDS }, (_, n) => (n < r || (n === r && phase !== "play") ? score(s, n).pts : 0)).reduce((a, b) => a + b, 0);
  const seats = game?.online ? game.seats : [0];
  const ranking = [...seats].sort((a, b) => total(b) - total(a));

  const cfgNow = (): WeltCfg => ({ area, max: data ? areaMax(data, area) : 20000, secs: Number(secs) || 0, still: move === "still" });
  const fresh = (n: number) => { const list = areaCountries(data!, geo, mode === "streak" && !isRegion(area) ? "all" : area), p = pickPlaces(data!, mode === "streak" ? list.filter((c) => geo.some((x) => x.a === c)) : list, n, Math.random, seen.current); p.forEach((x) => seen.current.add(placeId(x))); return p; };
  const ask = (p: Place) => { const pool = geo.filter((c) => data![c.a]), right = pool.find((c) => c.a === p[3]); if (right) setOptions(geoOptions(pool, right, Math.random, 6)); setPicked(""); };
  const start = () => {
    if (!data) return;
    if (mode === "streak") { const p = fresh(1); setStreak(0); ask(p[0]); begin({ places: p, cfg: cfgNow(), online: false, seats: [0] }); return; }
    const places = fresh(ROUNDS), cfg = cfgNow();
    if (mode === "online") send({ a: "start", places, cfg });
    begin({ places, cfg, online: mode === "online", seats: mode === "online" ? room.peers.map((p) => p.seat) : [0] });
  };
  const next = () => { if (game?.online) send({ a: "next", r: r + 1 }); toRound(r + 1); };
  const quit = () => { setGame(null); if (game?.online) leave(); };
  /** No picture here? Another place – only when playing alone. */
  const swap = () => { const p = fresh(1)[0]; if (!p || !game) return; setGame({ ...game, places: game.places.map((x, i) => (i === r ? p : x)) }); setGuess(null); if (mode === "streak") ask(p); setRun((x) => x + 1); };

  // ---- country streak
  const right = !!place && picked === place[3];
  useEffect(() => {
    if (!game || mode !== "streak" || !picked || phase !== "play") return;
    setPhase("reveal"); sfx(right ? "win" : "lose"); buzz(right ? 40 : 160);
    if (right) setStreak((s) => s + 1); else if (streak > (best.streak ?? 0)) { setBest({ ...best, streak }); setRecord(true); }
  }, [picked]); // eslint-disable-line react-hooks/exhaustive-deps
  const nextStreak = () => { const p = fresh(1); ask(p[0]); setGame({ ...game!, places: p }); setPhase("play"); setRun((x) => x + 1); };

  // ---- sounds and the best result
  const key = `${game?.cfg.area}`;
  useEffect(() => {
    if (!game || mode === "streak") return;
    if (phase === "reveal") { const p = score(mySeat, r).pts; sfx(p >= 3000 ? "win" : "tap"); if (p === FULL) confetti(); }
    if (phase === "end" && !game.online) { const sum = total(0); if (sum > (best[key] ?? 0)) { setBest({ ...best, [key]: sum }); setRecord(true); } }
  }, [phase, r]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!game) return;
    document.body.classList.add("wt-on");
    const k = (e: KeyboardEvent) => { if (e.code === "Space" && phase === "play" && guess && !mine && mode !== "streak") { e.preventDefault(); submit(guess); } };
    window.addEventListener("keydown", k); return () => { document.body.classList.remove("wt-on"); window.removeEventListener("keydown", k); };
  }, [game, phase, guess, mine, mode, submit]);

  const shown = useMemo<Shown[] | undefined>(() => {
    if (!game || phase === "play") return undefined;
    const one = (n: number): Shown => ({ answer: game.places[n], pins: seats.flatMap((s) => { const g = all[n]?.[s]; return g ? [{ ll: g, color: colorOf(s), name: label(s) }] : []; }) });
    if (mode === "streak") return [{ answer: game.places[0], pins: [] }];
    return phase === "end" ? game.places.map((_, n) => one(n)) : [one(r)];
  }, [game, phase, r, all]); // eslint-disable-line react-hooks/exhaustive-deps

  if (failed) return <div className="mg-online off">{t("Die Orte konnten nicht geladen werden. Prüfe die Verbindung und lade die Seite neu.")}</div>;
  if (!data) return <div className="app-skel">{t("Lädt …")}</div>;

  const me = score(mySeat, r), areaName = (a: string) => (isRegion(a) ? t(GEO_REGIONS.find((x) => x.id === a)!.label) : nameOf(a));
  const ready = mode !== "online" || (room.status === "open" && room.peers.length >= 2), leads = room.peers.length > 0 && room.seat === Math.min(...room.peers.map((p) => p.seat));
  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg<Mode> label={t("Spielart")} value={mode} onChange={(m) => { if (m !== "online") leave(); setMode(m); }} options={[{ id: "solo", label: t("Klassisch"), icon: <User size={16} /> }, { id: "streak", label: t("Länder-Serie"), icon: <Trophy size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
      </div>
      {mode === "online" && <OnlinePanel path="/welt-raten" room={room} join={join} leave={leave} />}
      <div className="wt-setup">
        <p>{mode === "streak" ? t("Schau dich um und tippe das richtige Land an. Ein Fehler beendet die Serie.") : t("Du stehst irgendwo auf der Welt. Schau dich um, geh die Straße entlang und tippe auf der Karte an, wo du bist. Fünf Runden, bis zu 25.000 Punkte.")}</p>
        {(mode !== "online" || leads || room.status !== "open") && <div className="wt-opts">
          <label className="mg-field"><span>{t("Gebiet")}</span>
            <select className="input" value={mode === "streak" && !isRegion(area) ? "all" : area} onChange={(e) => setArea(e.target.value)}>
              <optgroup label={t("Kontinente")}>{GEO_REGIONS.map((x) => <option key={x.id} value={x.id}>{t(x.label)}</option>)}</optgroup>
              {mode !== "streak" && <optgroup label={t("Länder")}>{countries.map((x) => <option key={x.c} value={x.c}>{x.n}</option>)}</optgroup>}
            </select></label>
          <div className="mg-field"><span>{t("Zeit pro Runde")}</span><Seg label={t("Zeit pro Runde")} small value={secs} onChange={setSecs} options={[{ id: "0", label: t("Ohne") }, { id: "30", label: "30 s" }, { id: "60", label: "1 min" }, { id: "120", label: "2 min" }]} /></div>
          <div className="mg-field"><span>{t("Bewegung")}</span><Seg label={t("Bewegung")} small value={move} onChange={setMove} options={[{ id: "move", label: t("Herumlaufen"), icon: <Footprints size={15} /> }, { id: "still", label: t("Nur schauen"), icon: <Eye size={15} /> }]} /></div>
        </div>}
        <div className="wt-go">
          {mode === "online" && room.status === "open" && !leads ? <p className="muted">{t("{n} startet das Spiel.", { n: room.peers.find((p) => p.seat === Math.min(...room.peers.map((x) => x.seat)))?.name ?? t("Gast") })}</p>
            : <Button variant="primary" icon={<Play size={17} />} disabled={!ready} onClick={start}>{t("Spiel starten")}</Button>}
          {mode !== "online" && <Stat label={t("Bestes Ergebnis")} value={mode === "streak" ? best.streak ?? 0 : (best[area] ?? 0).toLocaleString(locale())} />}
        </div>
      </div>
      <p className="tiny muted wt-credit">{t("Nach dem Vorbild von")} <a href="https://www.worldguessr.com" target="_blank" rel="noopener">WorldGuessr</a>: {t("Orte und Punkteregel stammen aus dem öffentlichen Quellcode")} (© Gautam Anand, <a href="https://polyformproject.org/licenses/noncommercial/1.0.0" target="_blank" rel="noopener">PolyForm Noncommercial 1.0.0</a>). {t("Straßenbilder: Google, Karte: OpenStreetMap. Beide werden beim Spielen direkt geladen, dabei sehen sie deine IP-Adresse.")}</p>

      {game && place && createPortal(
        <div className={`wt-stage ${phase}`} role="dialog" aria-label={t("Welt-Raten")}>
          <Pano place={place} still={game.cfg.still} run={run} />
          <div className="wt-top">
            <button type="button" className="wt-btn" onClick={quit} aria-label={t("Spiel beenden")}><X size={19} /></button>
            {mode === "streak" ? <span className="wt-chip"><Trophy size={15} /> {t("Serie")} <b>{streak}</b></span> : <><span className="wt-chip">{t("Runde")} <b>{r + 1}/{ROUNDS}</b></span><span className="wt-chip">{t("Punkte")} <b>{total(mySeat).toLocaleString(locale())}</b></span></>}
            {phase === "play" && game.cfg.secs > 0 && <span className={`wt-chip ${left <= 10 ? "hot" : ""}`} role="timer"><Timer size={15} /> <b>{left}</b></span>}
            {phase === "play" && <button type="button" className="wt-btn" onClick={() => setRun((x) => x + 1)} title={t("Zurück zum Start")} aria-label={t("Zurück zum Start")}><RotateCcw size={18} /></button>}
            {phase === "play" && !game.online && <button type="button" className="wt-btn" onClick={swap} title={t("Kein Bild? Anderer Ort")} aria-label={t("Kein Bild? Anderer Ort")}><Shuffle size={18} /></button>}
          </div>
          {lost && <div className="wt-lost" role="alert">{t("Verbindung getrennt.")} <Button size="sm" onClick={quit}>{t("Zum Menü")}</Button></div>}

          {phase === "play" && mode === "streak" && <div className="wt-answers">{options.map((c) => <button key={c.a} type="button" onClick={() => setPicked(c.a)}><img src={flag(c.a)} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />{nameOf(c.a)}</button>)}</div>}
          {phase === "play" && mode !== "streak" && (mine
            ? <div className="wt-wait"><Check size={18} /> {t("Geraten! Warte auf die anderen …")} {waitingFor.filter((s) => all[r]?.[s] === undefined).map(label).join(", ")}{lead && <Button size="sm" onClick={() => { send({ a: "reveal", r }); setPhase("reveal"); }}>{t("Jetzt auflösen")}</Button>}</div>
            : <div className={`wt-panel ${open ? "open" : ""}`}>
                <GuessMap key={`${r}-${run}`} bounds={areaBounds(data, game.cfg.area)} guess={guess} onGuess={(g) => { setGuess(g); sfx("tap"); }} color={colorOf(mySeat)} />
                <div className="wt-panel-row"><button type="button" className="wt-guess" disabled={!guess} onClick={() => submit(guess)}><MapPin size={18} /> {guess ? t("Raten") : t("Tippe auf die Karte")}</button><button type="button" className="wt-btn wt-close" onClick={() => setOpen(false)} aria-label={t("Karte schließen")}><X size={18} /></button></div>
              </div>)}
          {phase === "play" && mode !== "streak" && !mine && !open && <button type="button" className="wt-open" onClick={() => setOpen(true)}><MapIcon size={19} /> {t("Karte öffnen")}</button>}

          {phase !== "play" && <div className="wt-reveal">
            <GuessMap key={`s-${r}-${phase}-${run}`} bounds={areaBounds(data, game.cfg.area)} guess={null} shown={shown} color={colorOf(mySeat)} />
            <div className="wt-card">
              {mode === "streak" ? <>
                <Result kind={right ? "win" : "lose"} silent title={right ? t("Richtig!") : t("Leider falsch")} text={<span className="wt-land"><img src={flag(place[3])} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />{t("Das war {n}.", { n: nameOf(place[3]) })}{!right && <> {t("Deine Serie: {n}", { n: streak })}{record && ` · ${t("Neuer Rekord!")}`}</>}</span>} />
                <div className="wt-acts">{right ? <Button variant="primary" icon={<ArrowRight size={17} />} onClick={nextStreak}>{t("Weiter")}</Button> : <Button variant="primary" icon={<RotateCcw size={17} />} onClick={start}>{t("Nochmal")}</Button>}<Button icon={<Home size={16} />} onClick={quit}>{t("Zum Menü")}</Button><a className="btn ghost" href={mapsLink(place)} target="_blank" rel="noopener noreferrer"><ExternalLink size={15} /> Google Maps</a></div>
              </> : phase === "reveal" ? <>
                <div className="wt-land"><img src={flag(place[3])} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /><b>{nameOf(place[3])}</b></div>
                {game.online ? <Table rows={[...seats].sort((a, b) => score(b, r).pts - score(a, r).pts).map((s) => ({ s, name: label(s), color: colorOf(s), d: score(s, r).d, pts: score(s, r).pts, sum: total(s) }))} />
                  : <><p className="wt-dist">{me.d === null ? t("Keine Antwort") : t("Du lagst {d} daneben.", { d: fmtKm(me.d) })} <b>{me.pts.toLocaleString(locale())}</b> / 5.000</p><i className="wt-bar"><u style={{ width: `${(me.pts / FULL) * 100}%` }} /></i></>}
                <div className="wt-acts">{lead ? <Button variant="primary" icon={<ArrowRight size={17} />} onClick={next}>{r + 1 >= ROUNDS ? t("Ergebnis ansehen") : t("Nächste Runde")}</Button> : <span className="muted">{t("Gleich geht es weiter …")}</span>}<a className="btn ghost" href={mapsLink(place)} target="_blank" rel="noopener noreferrer"><ExternalLink size={15} /> Google Maps</a></div>
              </> : <>
                {game.online ? <><Result kind={total(ranking[0]) === total(ranking[1]) && total(mySeat) === total(ranking[0]) ? "draw" : ranking[0] === mySeat ? "win" : "lose"} title={total(ranking[0]) === total(ranking[1]) ? t("Unentschieden") : ranking[0] === mySeat ? t("Du gewinnst!") : t("{n} gewinnt!", { n: label(ranking[0]) })} />
                  <Table rows={ranking.map((s) => ({ s, name: label(s), color: colorOf(s), d: null, pts: null, sum: total(s) }))} /></>
                  : <><Result kind={record ? "win" : "info"} title={t("{n} Punkte", { n: total(0).toLocaleString(locale()) })} text={record ? t("Neuer Rekord!") : areaName(game.cfg.area)} />
                    <ol className="wt-list">{game.places.map((p, n) => <li key={n}><img src={flag(p[3])} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /><span>{nameOf(p[3])}</span><small>{score(0, n).d === null ? "–" : fmtKm(score(0, n).d!)}</small><b>{score(0, n).pts.toLocaleString(locale())}</b></li>)}</ol></>}
                <div className="wt-acts">{lead && <Button variant="primary" icon={<RotateCcw size={17} />} onClick={start}>{t("Nochmal")}</Button>}<Button icon={game.online ? <Users size={16} /> : <Home size={16} />} onClick={() => setGame(null)}>{t("Zum Menü")}</Button></div>
              </>}
            </div>
          </div>}
        </div>, document.body)}
    </div>
  );
}

function Table({ rows }: { rows: { s: number; name: string; color: string; d: number | null; pts: number | null; sum: number }[] }) {
  return <ol className="wt-list">{rows.map((x) => <li key={x.s}><i style={{ background: x.color }} /><span>{x.name}</span>{x.pts !== null && <small>{x.d === null ? t("Keine Antwort") : fmtKm(x.d)} · +{x.pts.toLocaleString(locale())}</small>}<b>{x.sum.toLocaleString(locale())}</b></li>)}</ol>;
}
