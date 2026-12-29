// Workshop and wardrobe: choose, place, compare. Everything shown here can be earned by playing; nothing costs money and nothing is left to luck.
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, MutableRefObject, PointerEvent as RPointer } from "react";
import { WEAPONS } from "./sim/data";
import type { WeaponId } from "./sim/data";
import { STICKERS_MAX, packDeco, packLook, readDeco, readLook } from "./sim/look";
import type { Deco, Look, Sticker } from "./sim/look";
import type { MapId } from "./sim/map";
import type { Engine } from "./client/engine";
import { icon } from "./client/icons";
import { emblemUrl } from "./client/emblems";
import { COLLECTIONS, FINISHES, finish } from "./client/finishes";
import { loadRec } from "./client/record";
import { TIER_COLOR, TIER_EN } from "./client/skins";
import { Stage, thumb, thumbDrop, thumbNow } from "./client/stage";
import type { Show } from "./client/stage";
import { CHARMS, FIGURES, GLOVES, KNIVES, MOTIFS, MUSIC, PAINTS, WEEK_STARS, buy, dayOf, offers, owns, price, take, weekly } from "./client/workshop";
import type { Profile, Thing } from "./client/workshop";
import { MAP_LIST } from "./ui";

type Tr = (d: string, e: string) => string;
type Tab = "guns" | "knife" | "glove" | "figure" | "patch" | "spray" | "music" | "shop";
type Target = WeaponId | "res";
const GUNS = (Object.keys(WEAPONS) as WeaponId[]).filter((w) => w !== "messer" && w !== "zitterrochen");
const PLAIN: Thing = { key: "f0", kind: "finish", id: 0, name: "Werkslack", en: "Factory paint", tier: "Einfach", xp: 0 };
const clone = (d: Deco): Deco => ({ ...d, st: d.st.map((s) => ({ ...s })) });

/** One thing on the shelf. Its picture is made when it comes into view. */
function Tile({ t, L, on, own, note, onPick, fav, onFav }: { t: Thing; L: Tr; on: boolean; own: boolean; note?: string; onPick: () => void; fav?: boolean; onFav?: () => void }) {
  const ref = useRef<HTMLDivElement>(null), [src, setSrc] = useState(() => thumbNow(t) ?? "");
  useEffect(() => { if (thumbNow(t)) { setSrc(thumbNow(t)!); return; } setSrc(""); const el = ref.current; if (!el) return; let live = true; const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) void thumb(t).then((u) => live && setSrc(u)); else thumbDrop(t); }, { rootMargin: "120px" }); io.observe(el); return () => { live = false; io.disconnect(); thumbDrop(t); }; }, [t]);
  return <div ref={ref} className={`np-tile ${on ? "on" : ""} ${own ? "" : "locked"} ${t.kind}`} style={{ "--tc": TIER_COLOR[t.tier] } as CSSProperties}>
    <button onClick={onPick} aria-pressed={on} title={`${L(t.name, t.en)} · ${L(t.tier, TIER_EN[t.tier])}`}><span className="np-tile-pic">{src ? <img src={src} alt="" draggable={false} /> : <i>{t.kind === "music" ? "♪" : ""}</i>}</span><b>{L(t.name, t.en)}</b><small>{note ?? (own ? L(t.tier, TIER_EN[t.tier]) : t.xp !== undefined ? L(`ab ${t.xp} XP`, `from ${t.xp} XP`) : `★ ${price(t)}`)}</small></button>
    {onFav && own && <button className={`np-heart ${fav ? "on" : ""}`} aria-pressed={!!fav} aria-label={L("Liebling", "Favourite")} onClick={onFav}>♥</button>}
  </div>;
}
function Range({ label, value, min, max, step = 1, show, onChange }: { label: string; value: number; min: number; max: number; step?: number; show?: string; onChange: (v: number) => void }) {
  return <label className="np-slider"><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /><b>{show ?? value}</b></label>;
}
const wearName = (w: number, L: Tr) => (w < 0.08 ? L("Neu", "New") : w < 0.2 ? L("Gepflegt", "Cared for") : w < 0.45 ? L("Im Einsatz", "In service") : w < 0.7 ? L("Abgenutzt", "Worn") : L("Vom Salz gezeichnet", "Salt-bitten"));

export function Workshop({ L, eng, profile: p, setProfile, onBack, map }: { L: Tr; eng: MutableRefObject<Engine | null>; profile: Profile; setProfile: (p: Profile) => void; onBack: () => void; map: MapId }) {
  const [tab, setTab] = useState<Tab>("guns"), [gun, setGun] = useState<Target>("lotse"), [side, setSide] = useState<-1 | 0 | 1>(-1), [part, setPart] = useState<"paint" | "stick" | "charm">("paint"), [col, setCol] = useState(-1), [mine, setMine] = useState(false), [favs, setFavs] = useState(false);
  const [light, setLight] = useState<MapId>(map), [sel, setSel] = useState(-1), [pin, setPin] = useState<Show | null>(null), [body, setBody] = useState(false), [wait, setWait] = useState(false), [try_, setTry] = useState<Thing | null>(null), [day] = useState(() => dayOf());
  const cv = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), fingers = useRef(new Map<number, [number, number]>()), stick = useRef(false);
  const target: Target = tab === "knife" ? "messer" : gun, own = useCallback((t: Thing) => t.key === "f0" || owns(p, t), [p]);
  // what is on the weapon now, for the chosen side
  const key = side < 0 || target === "res" ? target : `${side}:${target}`, raw = p.equipped[key] ?? p.equipped[target] ?? 0, look = readLook(raw), deco = readDeco(p.deco[key] ?? p.deco[target] ?? "");
  const put = <T,>(o: Partial<Record<string, T>>, v: T | undefined) => { const n = { ...o }; if (side < 0) { delete n[`0:${target}`]; delete n[`1:${target}`]; } if (v === undefined) delete n[key]; else n[key] = v; return n; };
  const setLook = (l: Partial<Look>) => { const n = { ...look, ...l }; setProfile({ ...p, equipped: put(p.equipped, packLook(n)) }); };
  const setDeco = (d: Deco) => { const t = packDeco(d); setProfile({ ...p, deco: put(p.deco, t || (side < 0 ? undefined : "0,-1")) }); };
  // a thing one does not own yet is only tried on
  const shownLook = packLook({ ...look, ...(try_?.kind === "finish" ? { id: try_.id } : {}), ...(try_?.kind === "knife" ? { form: try_.id } : {}) }), kills = target === "res" ? 0 : loadRec().guns[target]?.kills ?? 0;
  const dd = clone(deco); if (dd.count >= 0) dd.count = kills; if (try_?.kind === "charm") dd.charm = try_.id; if (try_?.kind === "motif" && tab === "guns" && dd.st.length < STICKERS_MAX) dd.st.push({ e: try_.id, z: -30, y: 40, r: 0, s: 110, side: 0, off: 0 });
  const decoText = packDeco(dd), fs = (tab === "figure" ? (try_?.kind === "figure" ? try_.side! : side === 1 ? 1 : 0) : side === 1 ? 1 : 0) as 0 | 1, glove = try_?.kind === "glove" ? try_.id : p.glove, patch = tab === "patch" && try_?.kind === "motif" ? try_.id + 1 : p.patch, v = try_?.kind === "figure" ? try_.id % 5 : Math.max(0, p.figure[fs]);
  const fgun: WeaponId = fs ? "brecher" : "lotse", held: WeaponId = target === "res" || target === "messer" ? fgun : target;
  const show: Show = tab === "glove" ? { k: "hands", side: fs, glove, patch } : tab === "spray" ? { k: "spray", e: try_?.kind === "motif" ? try_.id : p.spray } : tab === "figure" || tab === "patch" || body ? { k: "figure", side: fs, v, patch, id: tab === "guns" ? held : fgun, look: tab === "guns" && target !== "res" ? shownLook : p.equipped[`${fs}:${fgun}`] ?? p.equipped[fgun] ?? 0, deco: tab === "guns" && target !== "res" ? decoText : "" } : target === "res" ? { k: "res", deco: decoText } : { k: "weapon", id: target, look: shownLook, deco: decoText };
  const live = useRef({ show, pin }); live.current = { show, pin };
  useEffect(() => { let s: Stage; try { s = new Stage(cv.current!); } catch { return; } stage.current = s; s.show(live.current.show, live.current.pin); const id = setInterval(() => setWait(s.waiting), 150); return () => { clearInterval(id); s.dispose(); stage.current = null; }; }, []);
  useEffect(() => stage.current?.map(light), [light]);
  const sk = JSON.stringify([show, pin]); useEffect(() => stage.current?.show(live.current.show, live.current.pin?.k === live.current.show.k ? live.current.pin : null), [sk]);
  useEffect(() => { setTry(null); setSel(-1); }, [tab, gun, side, part]);
  useEffect(() => { if (tab === "knife") stage.current?.play(); }, [tab, look.form, try_]);

  const pick = (t: Thing) => {
    if (!own(t)) { setTry((o) => (o === t ? null : t)); if (t.kind === "music") eng.current?.audition(t.id); return; } setTry(null);
    if (t.kind === "finish") setLook({ id: t.id }); else if (t.kind === "knife") setLook({ form: t.id }); else if (t.kind === "glove") setProfile({ ...p, glove: t.id }); else if (t.kind === "music") setProfile({ ...p, music: t.id });
    else if (t.kind === "figure") { const f = [...p.figure] as [number, number]; f[t.side!] = t.id % 5; setProfile({ ...p, figure: f }); if (side !== t.side) setSide(t.side!); } else if (t.kind === "charm") setDeco({ ...deco, charm: deco.charm === t.id ? 0 : t.id });
    else if (tab === "patch") setProfile({ ...p, patch: p.patch === t.id + 1 ? 0 : t.id + 1 }); else if (tab === "spray") setProfile({ ...p, spray: t.id });
    else if (sel >= 0 && deco.st[sel]) edit({ e: t.id }); else if (deco.st.length < STICKERS_MAX) { const n = deco.st.length; setDeco({ ...deco, st: [...deco.st, { e: t.id, z: target === "res" ? 0 : -20 - n * 30, y: target === "res" ? 60 : 40, r: 0, s: 100, side: 0, off: 0 }] }); setSel(n); stage.current?.face(0); }
  };
  const edit = (c: Partial<Sticker>) => { if (sel < 0 || !deco.st[sel]) return; const d = clone(deco); Object.assign(d.st[sel], c); setDeco(d); };
  const down = (e: RPointer) => { (e.target as Element).setPointerCapture(e.pointerId); fingers.current.set(e.pointerId, [e.clientX, e.clientY]); const s = stage.current; if (!s) return; stick.current = false; if (fingers.current.size === 1 && tab === "guns" && part === "stick" && sel >= 0 && !body) { const h = s.pick(e.clientX, e.clientY); if (h) { stick.current = true; edit(h); } } s.hold(true); };
  const move = (e: RPointer) => { const f = fingers.current, o = f.get(e.pointerId), s = stage.current; if (!o || !s) return; const n: [number, number] = [e.clientX, e.clientY]; if (f.size === 2) { const q = [...f].find(([id]) => id !== e.pointerId)![1], a = Math.hypot(o[0] - q[0], o[1] - q[1]), b = Math.hypot(n[0] - q[0], n[1] - q[1]); if (a > 8) s.scale(b / a); } else if (stick.current) { const h = s.pick(...n); if (h) edit(h); } else s.turn(n[0] - o[0], n[1] - o[1]); f.set(e.pointerId, n); };
  const up = (e: RPointer) => { fingers.current.delete(e.pointerId); if (!fingers.current.size) stage.current?.hold(false); };
  useEffect(() => { const c = cv.current, f = (e: WheelEvent) => { e.preventDefault(); stage.current?.scale(e.deltaY < 0 ? 1.1 : 0.9); }; c?.addEventListener("wheel", f, { passive: false }); return () => c?.removeEventListener("wheel", f); }, []);

  const day8 = offers(p, day), wk = weekly(p, day), f = finish(readLook(shownLook).id), title = tab === "shop" ? L("Werkstatt", "Workshop") : tab === "guns" ? `${target === "res" ? L("Resonator", "Resonator") : WEAPONS[target].name}${f && target !== "res" ? ` | ${L(f.name, f.en)}` : ""}` : tab === "knife" ? `${L(KNIVES[readLook(shownLook).form].name, KNIVES[readLook(shownLook).form].en)}${f ? ` | ${L(f.name, f.en)}` : ""}` : tab === "glove" ? L(GLOVES[glove].name, GLOVES[glove].en) : tab === "figure" ? L(FIGURES[fs * 5 + v].name, FIGURES[fs * 5 + v].en) : tab === "music" ? L(MUSIC[p.music].name, MUSIC[p.music].en) : tab === "spray" ? L("Sprühbild", "Spray picture") : L("Aufnäher", "Patch");
  const paints = [PLAIN, ...PAINTS].filter((t) => (col < 0 || t.id === 0 || finish(t.id)?.col === col) && (!mine || own(t)) && (!favs || p.fav.includes(t.key)));
  const shelf = (l: Thing[], on: (t: Thing) => boolean, heart = false) => <div className="np-tiles">{l.map((t) => <Tile key={t.key} t={t} L={L} own={own(t)} on={try_ ? try_ === t : on(t)} onPick={() => pick(t)} fav={p.fav.includes(t.key)} onFav={heart && t.id ? () => setProfile({ ...p, fav: p.fav.includes(t.key) ? p.fav.filter((k) => k !== t.key) : [...p.fav, t.key] }) : undefined} />)}</div>;
  const inShop = (t: Thing) => day8.includes(t), st = sel >= 0 ? deco.st[sel] : undefined;
  const TABS: [Tab, string][] = [["guns", L("Waffen", "Weapons")], ["knife", L("Messer", "Knife")], ["glove", L("Handschuhe", "Gloves")], ["figure", L("Figuren", "Figures")], ["patch", L("Aufnäher", "Patch")], ["spray", L("Sprühbild", "Spray")], ["music", L("Musik", "Music")], ["shop", L("Werkstatt", "Workshop")]];
  const finishes = <><div className="np-ws-filter"><select value={col} onChange={(e) => setCol(Number(e.target.value))} aria-label={L("Sammlung", "Collection")}><option value={-1}>{L(`Alle Sammlungen (${FINISHES.length})`, `All collections (${FINISHES.length})`)}</option>{COLLECTIONS.map((c, i) => <option key={c[0]} value={i}>{L(c[0], c[1])}</option>)}</select><button className={mine ? "on" : ""} aria-pressed={mine} onClick={() => setMine(!mine)}>{L("Nur meine", "Only mine")}</button><button className={favs ? "on" : ""} aria-pressed={favs} onClick={() => setFavs(!favs)}>♥ {L("Lieblinge", "Favourites")}</button></div>
    {readLook(shownLook).id > 0 && <><Range label={L("Abnutzung", "Wear")} value={Math.round(look.wear * 100)} min={0} max={100} show={`${look.wear.toFixed(2)} · ${wearName(look.wear, L)}`} onChange={(x) => setLook({ wear: x / 100 })} /><Range label={L("Muster", "Pattern")} value={look.seed} min={0} max={999} onChange={(x) => setLook({ seed: x })} /></>}
    {shelf(paints, (t) => t.id === look.id, true)}
    {!paints.length && <p className="np-muted">{L("Hier ist noch nichts dabei.", "Nothing here yet.")}</p>}
    <label className="np-toggle"><span>{L("Zufällig aus den Lieblingen", "Random from the favourites")}<small>{L("Für jedes Match andere Lackierungen", "Different finishes for every match")}</small></span><button role="switch" aria-checked={p.shuffle} className={p.shuffle ? "on" : ""} onClick={() => setProfile({ ...p, shuffle: !p.shuffle })}><i /></button></label></>;
  return <div className="np-screen"><div className="np-panel np-ws">
    <header><h2>{L("Inventar", "Inventory")}</h2><span className="np-chip gold" title={L("Sterne gibt es für jedes beendete Match", "Stars come from every finished match")}>★ {p.stars}</span><span className="np-chip">{p.xp} XP</span><button className="np-btn primary sm" data-back onClick={onBack}>{L("Fertig", "Done")}</button></header>
    <nav className="np-ws-tabs" role="tablist">{TABS.map(([id, n]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => { setTab(id); setBody(false); setPin(null); }}>{n}{id === "shop" && wk.open && wk.left > 0 && <i className="dot" />}</button>)}</nav>
    <div className={`np-ws-body ${tab === "guns" ? "" : "wide"}`}>
      {tab === "guns" && <div className="np-inv-list">{GUNS.map((w) => <button key={w} className={w === gun ? "on" : ""} onClick={() => setGun(w)}>{icon(w) && <img className="np-ico" src={icon(w)} alt="" />}{WEAPONS[w].name}<small>{L(finish(readLook(p.equipped[`${side}:${w}`] ?? p.equipped[w] ?? 0).id)?.name ?? PLAIN.name, finish(readLook(p.equipped[`${side}:${w}`] ?? p.equipped[w] ?? 0).id)?.en ?? PLAIN.en)}</small></button>)}<button className={gun === "res" ? "on" : ""} onClick={() => { setGun("res"); setPart("stick"); }}>Resonator<small>{L("Aufkleber", "Stickers")}</small></button></div>}
      <div className="np-inv-stage np-ws-stage">
        <canvas ref={cv} className="np-inv-canvas" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        {wait && <span className="np-ws-wait">{L("Modell wird geholt …", "Fetching the model …")}</span>}
        <div className="np-ws-top"><select value={light} onChange={(e) => setLight(e.target.value as MapId)} aria-label={L("Licht der Karte", "Light of the map")}>{MAP_LIST.map((m) => <option key={m.v} value={m.v}>{L("Licht", "Light")}: {m.name}</option>)}</select>
          {tab === "guns" && target !== "res" && <button className={body ? "on" : ""} aria-pressed={body} onClick={() => { setBody(!body); setPin(null); }}>{L("An der Figur", "On the figure")}</button>}
          {tab === "knife" && <button onClick={() => stage.current?.play()}>{L("Vorführen", "Show off")}</button>}
          {tab !== "music" && tab !== "shop" && tab !== "spray" && <button className={pin ? "on" : ""} aria-pressed={!!pin} title={L("Hält dieses Aussehen zum Vergleich fest", "Keeps this look for comparison")} onClick={() => setPin(pin ? null : show)}>{pin ? L("Vergleich beenden", "End comparison") : L("Vergleichen", "Compare")}</button>}</div>
        <div className="np-inv-info"><b>{title}</b>{try_ ? <><span style={{ color: TIER_COLOR[try_.tier] }}>{L("Anprobe", "Trying on")}</span>{inShop(try_) ? <button className="np-btn primary sm" disabled={p.stars < price(try_)} onClick={() => { const n = buy(p, try_.key, day); if (n) { setProfile(n); setTry(null); } }}>{L(`Für ★ ${price(try_)} nehmen`, `Take for ★ ${price(try_)}`)}</button> : <small className="np-muted">{try_.xp !== undefined ? L(`Offen ab ${try_.xp} XP oder über die Werkstatt`, `Open from ${try_.xp} XP or through the workshop`) : L("Kommt in der Werkstatt an die Reihe", "Will come up in the workshop")}</small>}</> : f && (tab === "guns" || tab === "knife") && target !== "res" ? <span style={{ color: TIER_COLOR[f.tier] }}>{L(f.tier, TIER_EN[f.tier])} · {L(...COLLECTIONS[f.col])}</span> : null}</div>
      </div>
      <div className="np-ws-side">
        {tab !== "shop" && tab !== "music" && tab !== "spray" && target !== "res" && tab !== "patch" && tab !== "glove" && <div className="np-ws-filter">{([[-1, L("Beide Seiten", "Both sides")], [0, "Deichwacht"], [1, "Brandung"]] as [-1 | 0 | 1, string][]).filter(([s]) => tab !== "figure" || s >= 0).map(([s, n]) => <button key={s} className={(tab === "figure" ? fs : side) === s ? "on" : ""} aria-pressed={side === s} onClick={() => setSide(s)}>{n}</button>)}</div>}
        {tab === "guns" && <>
          <div className="np-ws-filter parts">{([["paint", L("Lackierung", "Finish")], ["stick", L(`Aufkleber ${deco.st.length}/${STICKERS_MAX}`, `Stickers ${deco.st.length}/${STICKERS_MAX}`)], ["charm", L("Anhänger", "Charm")]] as ["paint" | "stick" | "charm", string][]).filter(([k]) => target !== "res" || k === "stick").map(([k, n]) => <button key={k} className={part === k ? "on" : ""} aria-pressed={part === k} onClick={() => setPart(k)}>{n}</button>)}</div>
          {part === "paint" && target !== "res" && finishes}
          {(part === "stick" || target === "res") && <>
            <div className="np-ws-stickers">{Array.from({ length: STICKERS_MAX }, (_, i) => { const x = deco.st[i], m = x && MOTIFS[x.e]; return <button key={i} className={sel === i ? "on" : ""} disabled={!x} onClick={() => { setSel(sel === i ? -1 : i); if (x) stage.current?.face(x.side); }}>{m ? <img src={emblemUrl(m.id)} alt={L(m.name, m.en)} /> : <span>＋</span>}</button>; })}</div>
            {st ? <><p className="np-muted">{L("Auf die Waffe tippen oder darauf ziehen, um den Aufkleber zu setzen.", "Tap the weapon or drag on it to place the sticker.")}</p><Range label={L("Drehen", "Rotate")} value={st.r} min={-180} max={180} show={`${st.r}°`} onChange={(x) => edit({ r: x })} /><Range label={L("Größe", "Size")} value={st.s} min={40} max={200} show={`${st.s} %`} onChange={(x) => edit({ s: x })} /><Range label={L("Abkratzen", "Scrape")} value={st.off} min={0} max={100} show={`${st.off} %`} onChange={(x) => edit({ off: x })} /><div className="np-ws-filter"><button onClick={() => { const s = (1 - st.side) as 0 | 1; edit({ side: s }); stage.current?.face(s); }}>{L("Andere Seite", "Other side")}</button><button onClick={() => { setDeco({ ...deco, st: deco.st.filter((_, i) => i !== sel) }); setSel(-1); }}>{L("Entfernen", "Remove")}</button></div></> : <p className="np-muted">{deco.st.length < STICKERS_MAX ? L("Ein Motiv wählen, dann auf der Waffe platzieren.", "Pick a motif, then place it on the weapon.") : L("Alle fünf Plätze sind belegt.", "All five places are taken.")}</p>}
            {shelf(MOTIFS, (t) => (st ? st.e === t.id : false))}</>}
          {part === "charm" && target !== "res" && <><label className="np-toggle"><span>{L("Zähler für Abschüsse", "Kill counter")}<small>{L(`Bisher ${kills} mit dieser Waffe`, `So far ${kills} with this weapon`)}</small></span><button role="switch" aria-checked={deco.count >= 0} className={deco.count >= 0 ? "on" : ""} onClick={() => setDeco({ ...deco, count: deco.count >= 0 ? -1 : 0 })}><i /></button></label>{shelf(CHARMS, (t) => t.id === deco.charm)}</>}
        </>}
        {tab === "knife" && <>{shelf(KNIVES, (t) => t.id === look.form)}<div className="np-kicker">{L("Lackierung", "Finish")}</div>{finishes}</>}
        {tab === "glove" && shelf(GLOVES, (t) => t.id === p.glove)}
        {tab === "figure" && <>{shelf(FIGURES.filter((t) => t.side === fs), (t) => p.figure[fs] === t.id % 5)}<p className="np-muted">{L("Beide Seiten bleiben an Farbe und Umriss sofort zu erkennen.", "Both sides stay recognisable at once by colour and outline.")}</p></>}
        {tab === "patch" && shelf(MOTIFS, (t) => p.patch === t.id + 1)}
        {tab === "spray" && <><p className="np-muted">{L("Im Match vor einer Wand die Sprühtaste drücken, alle 15 Sekunden einmal.", "Press the spray key in front of a wall during a match, once every 15 seconds.")}</p>{shelf(MOTIFS, (t) => p.spray === t.id)}</>}
        {tab === "music" && <><p className="np-muted">{L("Jedes Paket hat acht Stücke: Menü, Kaufzeit, Rundenbeginn, letzte zehn Sekunden, laufender Resonator, Sieg, Niederlage und beste Person.", "Every pack has eight pieces: menu, buy time, round start, last ten seconds, resonator running, victory, defeat and best person.")}</p>{shelf(MUSIC, (t) => p.music === t.id)}<div className="np-ws-filter">{([["buy", L("Kaufzeit", "Buy time")], ["start", L("Rundenbeginn", "Round start")], ["win", L("Sieg", "Victory")], ["fuse", L("Resonator läuft", "Resonator running")], ["loss", L("Niederlage", "Defeat")], ["mvp", L("Beste Person", "Best person")]] as ["buy" | "start" | "fuse" | "win" | "loss" | "mvp", string][]).map(([k, n]) => <button key={k} onClick={() => eng.current?.audition(try_?.id ?? p.music, k)}>♪ {n}</button>)}</div></>}
        {tab === "shop" && <>
          <div className="np-kicker">{L("Diese Woche: zwei von vier", "This week: two out of four")}</div>
          <p className="np-muted">{!wk.open ? L("Nach dem ersten beendeten Match der Woche darfst du dir zwei davon aussuchen.", "After the first finished match of the week you may choose two of these.") : wk.left ? L(`Noch ${wk.left} aussuchen, ein Tipp nimmt das Stück.`, `Choose ${wk.left} more, one tap takes the item.`) : L("Beides ausgesucht. Montag gibt es neue.", "Both chosen. New ones on Monday.")}</p>
          <div className="np-tiles">{wk.things.map((t) => typeof t === "number" ? <div key="*" className={`np-tile ${wk.stars ? "on" : ""}`} style={{ "--tc": "var(--np-yellow)" } as CSSProperties}><button disabled={!wk.open || !wk.left || wk.stars} onClick={() => { const n = take(p, null, day); if (n) setProfile(n); }}><span className="np-tile-pic"><i>★</i></span><b>{WEEK_STARS} {L("Sterne", "stars")}</b><small>{wk.stars ? L("Genommen", "Taken") : L("Zum Aussuchen", "To choose")}</small></button></div>
            : <Tile key={t.key} t={t} L={L} own on={wk.got.includes(t.key)} note={wk.got.includes(t.key) ? L("Genommen", "Taken") : L(t.tier, TIER_EN[t.tier])} onPick={() => { const n = take(p, t.key, day); if (n) setProfile(n); else peek(t); }} />)}</div>
          <div className="np-kicker">{L("Heute im Regal", "On the shelf today")}</div>
          <div className="np-tiles">{day8.map((t) => <Tile key={t.key} t={t} L={L} own on={try_ === t} note={owns(p, t) ? L("Gehört dir", "Yours") : `★ ${price(t)}`} onPick={() => peek(t)} />)}</div>
          <p className="np-muted">{L("Antippen zeigt das Stück an. Um Mitternacht wechselt das Regal. Sterne: 1 bis 4 fürs Spielen, 2 für den Sieg, 1 für die beste Leistung im Team. Kein Geld, kein Zufall.", "Tap to see the item. The shelf changes at midnight. Stars: 1 to 4 for playing, 2 for winning, 1 for the best of the team. No money, no luck.")}</p></>}
      </div>
    </div></div></div>;

  /** From the workshop to the place where the thing can be seen on. */
  function peek(t: Thing) { const to: Tab = t.kind === "finish" || t.kind === "charm" || t.kind === "motif" ? "guns" : t.kind === "knife" ? "knife" : t.kind === "glove" ? "glove" : t.kind === "figure" ? "figure" : "music"; setTab(to); if (to === "guns") { if (gun === "res" && t.kind !== "motif") setGun("lotse"); setPart(t.kind === "charm" ? "charm" : t.kind === "motif" ? "stick" : "paint"); } setTimeout(() => { if (!owns(p, t)) setTry(t); if (t.kind === "music") eng.current?.audition(t.id); }, 0); }
}
