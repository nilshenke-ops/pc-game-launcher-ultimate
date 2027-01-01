// The map of the harbour town: as wide as the page, to be scrolled from the quay in the south to the park with the big rides in the north.
import { BALLOONS, CAVE, CLIMBS, DECK, HEDGES, MOUNT, OAKS, PLACES, SHROOMS, STARS, TERRACES, WOOD, WOOD_WAYS } from "../../shared/explore";
import { placeName } from "../places";
import { COURTS, SPORTS } from "../../shared/sport";
import { useEffect, useRef, useState } from "react";
import { COLORS } from "../../shared/balance";
import { CITY, CITY_HOUSES, CLOCK, FLATS, LANDMARKS, POND, TREES } from "../../shared/city";
import { HARBOUR, HOUSES } from "../../shared/level";
import { PARK_GATE, PARK_TREES } from "../../shared/park";
import { CABLE, CAROUSEL, COASTER_TRACK, FLUME_TRACK, KRAKEN, SHIP, TOWER, WHEEL } from "../../shared/rides";
import { DEALER } from "../../shared/vehicles";
import { ROADS } from "../../shared/traffic";
import type { Track } from "../../shared/track";
import { fmt, T } from "../i18n";
import { setUi, useUi } from "../store";
import { game } from "../game";
import { Shape } from "./icons";
import { inkOn } from "./parts";

const line = (t: Track) => { let d = ""; for (let s = 0; s < t.length; s += 1.2) { const q = t.spot(s, { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, roll: 0 }); d += `${s ? "L" : "M"}${q.x.toFixed(1)} ${q.z.toFixed(1)}`; } return `${d}Z`; };
const COASTER = line(COASTER_TRACK), FLUME = line(FLUME_TRACK), TOP = CITY.north, LOW = CITY.south + 9;
/** A long name goes on two lines. */
const Name = ({ x, z, children, big, wide = 12 }: { x: number; z: number; children: string; big?: boolean; wide?: number }) => {
  const words = children.split(" "), long = children.length > wide && words.length > 1, half = Math.ceil(words.length / 2), l = long ? [words.slice(0, half).join(" "), words.slice(half).join(" ")] : [children];
  return <text x={x} y={z - (l.length - 1) * 0.9} className={big ? "ab-town-area" : "ab-town-name"}>{l.map((q, i) => <tspan key={i} x={x} dy={i ? 1.8 : 0}>{q}</tspan>)}</text>;
};
export function TownMap() {
  const you = useUi((u) => u.you), box = useRef<HTMLDivElement>(null), [, tick] = useState(0), t = T.folder, f = T.fair;
  const go = (z: number, smooth: boolean) => { const b = box.current; if (!b) return; const top = ((z - TOP) / (LOW - TOP)) * b.scrollHeight - b.clientHeight / 2; b.scrollTo({ top, behavior: smooth ? "smooth" : "auto" }); };
  useEffect(() => { go(game.world?.position().z ?? 10, false); const id = window.setInterval(() => tick((n) => n + 1), 200); return () => clearInterval(id); }, []);
  const crew = game.world?.crew() ?? [], goal = game.world?.goal() ?? null, areas: [string, number][] = [[t.shore[0], 8], [t.shore[1], -30], [f.title, -64], [f.park, -112], [T.sport.title, -186], [T.ex.title, -262], [T.ex.mount, -350]];
  const mid = (h: { x0: number; x1: number }) => (h.x0 + h.x1) / 2;
  const find = useUi((u) => u.state?.explore), last = useUi((u) => u.flyFrom), me = game.world?.position(), from = last >= 0 && me && Math.hypot(BALLOONS[last][0] - me.x, BALLOONS[last][1] - me.z) < 3.4 ? last : -1; // only while one stands at the balloon
  const fly = (i: number) => { if (from < 0 || from === i) return; game.net?.send({ t: "interact", target: `ex:fly:${i}` }); setUi({ overlay: "none", flyFrom: -1 }); game.world?.input.lock(); };
  return (
    <div className="ab-map ab-town">
      <div className="ab-map-bar">{find && <p className="ab-finds" data-testid="finds"><b>★ {find.stars.length}/{STARS.length}</b> {T.ex.stars} <b>{find.seen.length}/{PLACES.length}</b> {T.ex.spots}</p>}{from >= 0 && <p className="ab-finds ab-fly" role="status">{T.ex.fly}</p>}<div className="ab-seg ab-seg-4" role="group" aria-label={t.map}>{areas.map(([name, z], i) => <button key={i} type="button" data-testid={`area-${i}`} onClick={() => go(z, true)}>{name}</button>)}</div></div>
      <div className="ab-town-box" ref={box} tabIndex={0} role="region" aria-label={t.map} data-testid="town-map">
        <svg viewBox={`${-CITY.x} ${TOP} ${CITY.x * 2} ${LOW - TOP}`} role="img" aria-label={fmt("{a}", { a: areas.map((a) => a[0]).join(", ") })}>
          <rect x={-CITY.x} y={TOP} width={CITY.x * 2} height={LOW - TOP} className="ab-town-sea" /><rect x={-CITY.x} y={-86} width={CITY.x * 2} height={106} className="ab-town-ground" /><rect x={-CITY.x} y={TOP} width={CITY.x * 2} height={-86 - TOP} className="ab-town-green" /><rect x={-43} y={-2} width={22} height={15.6} rx={1.4} className="ab-town-green" /><circle cx={POND.x} cy={POND.z} r={POND.r} className="ab-town-sea" />
          <path d="M0-85.400V-91M0-90.400L-14-93.600H-38M-27-93.600V-97M0-90.400L12-92 17-96.600 21.400-97.400V-100M16-94L22-90.400 32-87M-11.400-93L-12.600-104.400-2-109.600H10L13.200-100" className="ab-town-path" />
          {ROADS.map(([a, b, c, d], i) => <rect key={i} x={a} y={c} width={b - a} height={d - c} className="ab-town-road" />)}
          {[...TREES, ...PARK_TREES].map(([x, z], i) => <circle key={i} cx={x} cy={z} r={1.1} className="ab-town-tree" />)}
          {FLATS.map(([a, b, c, d], i) => <rect key={i} x={a} y={c} width={b - a} height={d - c} rx={0.4} className="ab-town-flat" />)}{LANDMARKS.map((l) => <rect key={l.id} x={l.x - l.w / 2} y={l.z - l.d / 2} width={l.w} height={l.d} rx={0.8} className="ab-town-flat" />)}
          {[...HOUSES, ...CITY_HOUSES].map((h) => <g key={h.id}><rect x={h.x0} y={h.z0} width={h.x1 - h.x0} height={h.z1 - h.z0} rx={0.5} fill={h.wall} className="ab-town-house" /><path d={`M${mid(h) - 1.1} ${h.z1}h2.200`} className="ab-town-door" /></g>)}
          <path d={`M${CABLE.x} ${CABLE.z0}V${CABLE.z1}`} className="ab-town-rope" /><path d={COASTER} className="ab-town-rail" /><path d={FLUME} className="ab-town-flume" />
          <circle cx={CLOCK.x} cy={CLOCK.z} r={1.7} className="ab-town-ride" /><circle cx={HARBOUR.lighthouse.x} cy={HARBOUR.lighthouse.z} r={1.9} className="ab-town-ride" /><circle cx={HARBOUR.fountain.x} cy={HARBOUR.fountain.z} r={1.9} className="ab-town-pool" />
          <rect x={WHEEL.x - WHEEL.r} y={WHEEL.z - 1.4} width={WHEEL.r * 2} height={2.8} rx={1.4} className="ab-town-ride" /><circle cx={CAROUSEL.x} cy={CAROUSEL.z} r={CAROUSEL.r} className="ab-town-ride" /><rect x={TOWER.x - 2.2} y={TOWER.z - 2.2} width={4.4} height={4.4} rx={0.6} className="ab-town-ride" /><rect x={SHIP.x - 6} y={SHIP.z - 1.6} width={12} height={3.2} rx={1.6} className="ab-town-ride" /><circle cx={KRAKEN.x} cy={KRAKEN.z} r={KRAKEN.r} className="ab-town-ride" />
          <rect x={HARBOUR.boat.x0} y={20.4} width={2.4} height={5} rx={1.2} className="ab-town-boat" />
          {[...HOUSES, ...CITY_HOUSES].map((h, i) => { const k = h.id === "shop" || h.id === "wardrobe" ? T.harbour[h.id === "shop" ? "shop" : "wardrobe"] : T.city.places[h.id]; return <Name key={h.id} x={mid(h)} z={h.z1 + 2.5 + (i < HOUSES.length && i % 2 ? 1.9 : 0)}>{k}</Name>; })}
          <Name x={(DEALER.bike.x + DEALER.car.x) / 2} z={DEALER.bike.z + 0.6} wide={40}>{`${T.wheels.names.bike} / ${T.wheels.names.car}`}</Name><Name x={CLOCK.x} z={CLOCK.z + 4}>{T.city.places.clock}</Name><Name x={HARBOUR.lighthouse.x} z={HARBOUR.lighthouse.z + 4}>{T.city.places.lighthouse}</Name>
          <Name x={WHEEL.x} z={WHEEL.z + 3.6}>{f.wheel}</Name><Name x={CAROUSEL.x} z={CAROUSEL.z + 0.6}>{f.carousel}</Name><Name x={TOWER.x} z={TOWER.z + 4.2}>{f.tower}</Name><Name x={CABLE.x - 4} z={CABLE.z0 + 2.5}>{f.cable}</Name><Name x={CABLE.x} z={CABLE.z1 + 3}>{f.cable}</Name><Name x={SHIP.x} z={SHIP.z + 4}>{f.ship}</Name><Name x={KRAKEN.x} z={KRAKEN.z + 0.6}>{f.kraken}</Name><Name x={-22} z={-113.4} wide={30}>{f.coaster}</Name><Name x={26.4} z={-122} wide={30}>{f.flume}</Name>
          <Name x={0} z={18.4} big>{t.shore[0]}</Name><Name x={0} z={-49.6} big wide={40}>{f.title}</Name><Name x={PARK_GATE.x} z={-83.6} big wide={40}>{f.park}</Name>
          <g className="ab-town-sport"><rect x={-34.2} y={-190} width={12.4} height={22} rx={0.6} fill="#C9694A" /><rect x={-15.6} y={-189} width={12.2} height={20} rx={0.6} fill="#EBD3A0" /><rect x={2.7} y={-183} width={9.6} height={11.2} rx={0.6} fill="#18A999" /><rect x={20} y={-189.6} width={14} height={22.4} rx={0.6} fill="#3D6FB5" /><rect x={-33.9} y={-215} width={11.8} height={18.6} rx={0.6} fill="#E8604C" /><rect x={-5.6} y={-219.6} width={13.2} height={23} rx={0.6} fill="#6FB46A" /><rect x={20.9} y={-206.6} width={14.2} height={8} rx={0.6} fill="#F2B84B" /></g>
          <path d="M11.800-110L12.400-134 11.800-153V-164M-38-164H38M-18.700-164V-193.800M15.400-164V-193.800M-38-193.800H38" className="ab-town-path" />
          {SPORTS.map((k) => <Name key={k} x={k === "basket" ? 27 : COURTS[k].x} z={(k === "bowling" || k === "archery" || k === "cans" ? COURTS[k].z - 6 : k === "basket" ? -185 : k === "hoops" ? -174 : COURTS[k].z)}>{T.sport.names[k]}</Name>)}<Name x={0} z={-154.6} big wide={40}>{T.sport.title}</Name>
          <path d={WOOD_WAYS.map((w) => `M${w.map(([x, z]) => `${x} ${z}`).join("L")}`).join("")} className="ab-town-path" />
          <g className="ab-town-wood">{OAKS.map(([x, z, k, c], i) => <circle key={i} cx={x} cy={z} r={1.5 * k} fill={c === 2 ? "#C98A3A" : "#4E8B4F"} />)}{HEDGES.map(([a, b, c, d], i) => <rect key={i} x={a} y={c} width={b - a} height={d - c} fill="#2F6B3A" />)}<circle cx={WOOD.pond.x} cy={WOOD.pond.z} r={WOOD.pond.r} className="ab-town-pool" /><circle cx={WOOD.stones.x} cy={WOOD.stones.z} r={4.6} fill="#A3A0A8" /><rect x={CAVE.x0 - 1.4} y={CAVE.z0 - 1.4} width={10.8} height={14.5} rx={3} fill="#77747F" /><rect x={DECK.x0} y={DECK.z0} width={5.8} height={5.8} rx={1} fill="#B87344" /><circle cx={WOOD.fire.x} cy={WOOD.fire.z} r={1.2} fill="#F2803A" />{SHROOMS.map(([x, z], i) => <circle key={i} cx={x} cy={z} r={1.1} fill="#E0503F" />)}</g>
          <g className="ab-town-mount">{TERRACES.map(([a, b, c, d], i) => <rect key={i} x={a} y={c} width={b - a} height={d - c} rx={2.5} fill={["#7FA867", "#8FB074", "#A7A3A0", "#DCE6F0", "#FFFFFF"][i]} />)}{CLIMBS.map((c, i) => <rect key={i} x={c.x0} y={c.z0} width={c.x1 - c.x0} height={3} className="ab-town-road" />)}<rect x={MOUNT.hut.x - 3} y={MOUNT.hut.z - 2.6} width={6} height={5} rx={0.5} fill="#E8604C" /></g>
          {PLACES.map((p, i) => i < 8 ? null : <Name key={p.id} x={p.at[0]} z={p.at[1] + (p.id === "peak" ? -1 : p.id === "maze" ? 12 : 3.4)}>{find?.seen.includes(i) ? placeName(p.id) : "???"}</Name>)}<Name x={-18} z={-227} big wide={40}>{T.ex.title}</Name><Name x={-22} z={-314} big wide={40}>{T.ex.mount}</Name>
          {find?.stars.map((i) => <path key={i} transform={`translate(${STARS[i][0]} ${STARS[i][1]}) scale(.9)`} d="M0-1.600l.5 1.050 1.100.15-.8.8.2 1.150L0 1-1 1.550l.2-1.150-.8-.8 1.100-.15z" fill="#FFD04A" stroke="#17303C" strokeWidth={0.2} />)}
          {BALLOONS.map(([x, z], i) => { const on = find?.fly.includes(i), here = from === i; return on ? <g key={i} transform={`translate(${x} ${z})`} className={`ab-town-balloon${from >= 0 && !here ? " ab-can" : ""}`} role={from >= 0 && !here ? "button" : undefined} tabIndex={from >= 0 && !here ? 0 : undefined} aria-label={from >= 0 && !here ? T.ex.fly : undefined} data-testid={`fly-${i}`} onClick={() => fly(i)} onKeyDown={(e) => { if (e.key === "Enter") fly(i); }}><circle r={from >= 0 ? 3 : 1.9} cy={-1} /><path d="M-.5 1.200h1v.9h-1z" /></g> : null; })}
          {goal && <g transform={`translate(${goal.x} ${goal.z})`} className="ab-town-goal" data-testid="map-goal"><circle r={2.2} /><path d="M0 0L-1.300-2.600A1.700 1.700 0 1 1 1.300-2.600Z" /></g>}
          {[...crew].sort((a) => (a.id === you ? 1 : -1)).map((p) => <g key={p.id} transform={`translate(${p.x} ${p.z})`} className={p.id === you ? "ab-map-you" : "ab-map-mate"} data-testid={p.id === you ? "map-you" : `map-${p.name}`}>
            {p.id === you && <path transform={`rotate(${(-p.yaw * 180) / Math.PI})`} d="M0-2.700l1.300 1.700h-2.600z" />}<circle r={1.15} fill={COLORS[p.color]} /><g color={inkOn(p.color)}><svg x={-0.75} y={-0.75} width={1.5} height={1.5} viewBox="0 0 24 24"><Shape n={p.color} size={24} /></svg></g><text y={-2.9}>{p.id === you ? t.you : p.name}</text></g>)}
        </svg>
      </div>
    </div>
  );
}
