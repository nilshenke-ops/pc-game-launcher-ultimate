// Schiffe versenken (3.80, neu gestaltet in 3.81): against the computer or online. After a hit you may shoot again.
// The ships are pictures rendered with Blender (public/minigames/ships). The own fleet is placed by drag & drop
// (mouse, finger or pen), a tap turns a ship, "Selbst aufstellen" puts all ships into the harbour first.
// Online each side keeps its fleet to itself and only answers shots. At the start both send a fingerprint
// (SHA-256) of their fleet; at the end the fleets are revealed and every answer is checked against it.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { Anchor, Bot, Crosshair, Globe2, Hand, RotateCcw, Shuffle, ShieldCheck, ShieldAlert } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { BS, bsAi, bsAround, bsPlace, bsShoot, bsValid, type Know, type Lvl, type Ship } from "../../lib/minigames2";
import { useRoom } from "../../lib/play-online";
import { buzz, OnlinePanel, Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";

type Opp = "cpu" | "online";
type Phase = "setup" | "play" | "over";
type Msg =
  | { a: "ready"; h: string } | { a: "shot"; i: number } | { a: "res"; i: number; hit: boolean; sunk: Ship | null; over: boolean }
  | { a: "reveal"; ships: Ship[]; salt: string } | { a: "again" };
const N = BS * BS;
const empty = <T,>(v: T) => Array<T>(N).fill(v);
const COLS = "ABCDEFGHIJ";
const cellName = (i: number) => `${COLS[i % BS]}${Math.floor(i / BS) + 1}`;
const NONE = [false, false, false, false, false], ALL = [true, true, true, true, true];
const salt = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
async function fleetHash(ships: Ship[], s: string) {
  const norm = JSON.stringify(ships.map((x) => [...x].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]));
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${norm}:${s}`));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

// ------------------------------------------------------------ ship pictures
type Kind = "carrier" | "battleship" | "cruiser" | "submarine" | "patrol";
const KIND_NAME: Record<Kind, string> = { carrier: "Flugzeugträger", battleship: "Schlachtschiff", cruiser: "Kreuzer", submarine: "U-Boot", patrol: "Schnellboot" };
const FX = (f: string) => new URL(`minigames/fx/${f}.png`, location.href.split("#")[0]).href;
type Fx = { id: number; side: "enemy" | "own"; i: number; kind: "drop" | "boom" | "splash" };
const DROP_MS = 480, BOOM_MS = 760;
const sprite = (k: Kind, hor: boolean) => new URL(`minigames/ships/${k}-${hor ? "h" : "v"}.png`, location.href.split("#")[0]).href;
/** Which picture a ship gets: by its length; of the two ships of three, the first is a cruiser, the second a submarine. */
function kindsFor(ships: Ship[]): Kind[] {
  let threes = 0;
  return ships.map((s) => (s.length >= 5 ? "carrier" : s.length === 4 ? "battleship" : s.length === 3 ? (threes++ === 0 ? "cruiser" : "submarine") : "patrol"));
}
function shape(s: Ship) {
  const sorted = [...s].sort((a, b) => a - b), hor = sorted.length < 2 || sorted[1] - sorted[0] === 1;
  return { hor, r: Math.floor(sorted[0] / BS), c: sorted[0] % BS, len: sorted.length, sorted };
}
function ShipPic({ ship, kind, className = "" }: { ship: Ship; kind: Kind; className?: string }) {
  const { hor, r, c, len } = shape(ship);
  return (
    <div className={`bs-ship ${hor ? "h" : "v"} ${className}`} style={{ gridColumn: `${c + 1} / span ${hor ? len : 1}`, gridRow: `${r + 1} / span ${hor ? 1 : len}` }}>
      <img src={sprite(kind, hor)} alt="" draggable={false} />
    </div>
  );
}

// ------------------------------------------------------------ placement helpers
const rc = (i: number) => [Math.floor(i / BS), i % BS] as const;
/** Cells of a ship of length `len` with its first cell at row r, column c – or null if it sticks out of the sea. */
function cellsAt(r: number, c: number, len: number, hor: boolean): Ship | null {
  if (r < 0 || c < 0 || (hor ? c + len > BS || r >= BS : r + len > BS || c >= BS)) return null;
  return Array.from({ length: len }, (_, k) => (hor ? r * BS + c + k : (r + k) * BS + c));
}
/** A ship may not overlap or touch (not even at a corner) any of the other ships. */
function fits(cells: Ship, others: Ship[]) {
  return !others.some((o) => o.some((y) => cells.some((x) => { const [a, b] = rc(x), [p, q] = rc(y); return Math.abs(a - p) <= 1 && Math.abs(b - q) <= 1; })));
}

interface Drag { k: number; len: number; hor: boolean; grab: number; from: "board" | "dock"; x0: number; y0: number; x: number; y: number; moved: boolean; at: Ship | null; ok: boolean; out: boolean }

export default function Battleship() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.bs.opp", "cpu");
  const [level, setLevel] = useStored<Lvl>("pgl.mg.bs.level", "normal");
  const [phase, setPhase] = useState<Phase>("setup");
  const [ships, setShips] = useState<Ship[]>(() => bsPlace());
  const [docked, setDocked] = useState<boolean[]>(NONE);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hitOnMe, setHitOnMe] = useState<boolean[]>(() => empty(false));
  const [know, setKnow] = useState<Know[]>(() => empty<Know>(0));
  const [cpu, setCpu] = useState<{ ships: Ship[]; shot: boolean[]; know: Know[] }>(() => ({ ships: bsPlace(), shot: empty(false), know: empty<Know>(0) }));
  const [myTurn, setMyTurn] = useState(true);
  const [winner, setWinner] = useState<"me" | "them" | null>(null);
  const [wins, setWins] = useState({ me: 0, them: 0 });
  const [last, setLast] = useState<{ mine: number | null; theirs: number | null }>({ mine: null, theirs: null });
  const [shots, setShots] = useState(0);
  const [flash, setFlash] = useState<"" | "hit" | "sunk">("");
  // bombs in flight and explosions/splashes being shown; while a bomb falls nobody can shoot
  const [fx, setFx] = useState<Fx[]>([]);
  const [busy, setBusy] = useState(false);
  const fxId = useRef(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((x) => window.clearTimeout(x)), []);
  const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };
  /** A bomb falls onto cell i, then it explodes (hit) or splashes (miss); `land` runs when it lands. */
  const bombard = (side: Fx["side"], i: number, hit: boolean | null, land: () => void) => {
    const id = ++fxId.current;
    setBusy(true); setFx((f) => [...f, { id, side, i, kind: "drop" }]); sfx("tick");
    later(DROP_MS, () => {
      setFx((f) => f.filter((x) => x.id !== id));
      if (hit !== null) showImpact(side, i, hit);
      setBusy(false); land();
    });
  };
  const showImpact = (side: Fx["side"], i: number, hit: boolean) => {
    const id = ++fxId.current;
    setFx((f) => [...f, { id, side, i, kind: hit ? "boom" : "splash" }]);
    later(BOOM_MS, () => setFx((f) => f.filter((x) => x.id !== id)));
  };
  // online
  const [mySalt, setMySalt] = useState("");
  const [theirHash, setTheirHash] = useState("");
  const [theirShips, setTheirShips] = useState<Ship[] | null>(null);
  const [iAmReady, setIAmReady] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [fair, setFair] = useState<null | boolean>(null);
  const answers = useRef<{ i: number; hit: boolean; sunk: Ship | null }[]>([]);
  const st = useRef({ ships, hitOnMe, phase, mySalt }); st.current = { ships, hitOnMe, phase, mySalt };
  const seaRef = useRef<HTMLDivElement>(null);

  const resetAll = () => {
    setPhase("setup"); setShips(bsPlace()); setDocked(NONE); setDrag(null);
    setHitOnMe(empty(false)); setKnow(empty<Know>(0)); setWinner(null); setLast({ mine: null, theirs: null }); setShots(0);
    setCpu({ ships: bsPlace(), shot: empty(false), know: empty<Know>(0) }); setMyTurn(true);
    setTheirHash(""); setTheirShips(null); setIAmReady(false); setWaiting(false); setFair(null); answers.current = []; setMySalt("");
    timers.current.forEach((x) => window.clearTimeout(x)); timers.current = []; setFx([]); setBusy(false);
  };
  const finish = (w: "me" | "them") => { setWinner(w); setPhase("over"); setWins((x) => ({ ...x, [w]: x[w] + 1 })); };
  const boom = (hit: boolean, sunk: boolean) => {
    sfx(sunk ? "sunk" : hit ? "hit" : "miss");
    if (hit) { buzz(sunk ? [40, 40, 80] : 30); setFlash(sunk ? "sunk" : "hit"); window.setTimeout(() => setFlash(""), 450); }
  };

  const { room, join, leave, send } = useRoom<Msg>("schiffe", (d) => {
    if (!d || typeof d !== "object") return;
    if (d.a === "ready" && typeof d.h === "string") setTheirHash(d.h);
    else if (d.a === "again") resetAll();
    else if (d.a === "shot" && Number.isInteger(d.i) && d.i >= 0 && d.i < N && st.current.phase === "play") {
      const { ships: sh, hitOnMe: hm } = st.current;
      const i = d.i, r = bsShoot(sh, hm, i);
      send({ a: "res", i, hit: r.hit, sunk: r.sunk, over: r.over });
      bombard("own", i, r.hit, () => {
        setHitOnMe((h) => h.map((v, k) => v || k === i)); setLast((l) => ({ ...l, theirs: i }));
        boom(r.hit, !!r.sunk);
        if (r.over) { finish("them"); send({ a: "reveal", ships: st.current.ships, salt: st.current.mySalt }); }
        else if (!r.hit) setMyTurn(true);
      });
    } else if (d.a === "res" && Number.isInteger(d.i) && d.i >= 0 && d.i < N) {
      const sunk = Array.isArray(d.sunk) && d.sunk.length <= 5 && d.sunk.every((x) => Number.isInteger(x) && x >= 0 && x < N) ? d.sunk : null;
      answers.current.push({ i: d.i, hit: !!d.hit, sunk });
      const i = d.i, hit = !!d.hit, over = !!d.over;
      const land = () => {
        setWaiting(false); showImpact("enemy", i, hit); applyResult(i, hit, sunk);
        if (over) { finish("me"); send({ a: "reveal", ships: st.current.ships, salt: st.current.mySalt }); }
        else if (!hit) setMyTurn(false);
      };
      const left = DROP_MS - (performance.now() - shotAt.current);
      if (left > 0) later(left, land); else land();
    } else if (d.a === "reveal" && bsValid(d.ships) && typeof d.salt === "string") {
      setTheirShips(d.ships);
      void fleetHash(d.ships, d.salt).then((h) => {
        const honest = h === theirHashRef.current && answers.current.every((a) => bsShoot(d.ships, empty(false), a.i).hit === a.hit);
        setFair(honest);
      });
    }
  }, (_p, seat) => { if (seat >= 0 && iAmReadyRef.current && myHashRef.current) send({ a: "ready", h: myHashRef.current }); });
  const theirHashRef = useRef(""); theirHashRef.current = theirHash;
  const iAmReadyRef = useRef(false); iAmReadyRef.current = iAmReady;
  const myHashRef = useRef("");
  const online = opp === "online" && room.status === "open";
  const twoPlayers = online && room.peers.length >= 2 && room.seat <= 1;

  // online: the game starts when both fleets are ready; the room creator shoots first
  useEffect(() => {
    if (opp === "online" && phase === "setup" && iAmReady && theirHash) { setPhase("play"); setMyTurn(room.seat === 0); sfx("tap"); }
  }, [opp, phase, iAmReady, theirHash, room.seat]);

  function applyResult(i: number, hit: boolean, sunk: Ship | null) {
    setKnow((k) => { const n = [...k]; n[i] = hit ? 2 : 1; if (sunk) { for (const x of sunk) n[x] = 3; for (const x of bsAround(sunk)) if (!n[x]) n[x] = 1; } return n; });
    setLast((l) => ({ ...l, mine: i })); setShots((s) => s + 1);
    boom(hit, !!sunk);
  }

  const allPlaced = docked.every((d) => !d);
  const ready = async () => {
    if (!allPlaced) return;
    if (opp === "cpu") { setPhase("play"); setMyTurn(true); sfx("tap"); return; }
    if (!twoPlayers) return;
    const s = salt(), h = await fleetHash(ships, s);
    setMySalt(s); myHashRef.current = h; setIAmReady(true); send({ a: "ready", h });
  };
  const shotAt = useRef(0);
  const fire = (i: number) => {
    if (phase !== "play" || !myTurn || know[i] !== 0 || waiting || busy) return;
    if (opp === "online") {
      if (!twoPlayers) return;
      setWaiting(true); shotAt.current = performance.now(); send({ a: "shot", i });
      // the bomb falls while the answer travels; the impact is shown when the answer is there
      const id = ++fxId.current; setFx((f) => [...f, { id, side: "enemy", i, kind: "drop" }]); sfx("tick");
      later(DROP_MS, () => setFx((f) => f.filter((x) => x.id !== id)));
      return;
    }
    const r = bsShoot(cpu.ships, cpu.shot, i);
    setCpu((c) => ({ ...c, shot: c.shot.map((v, k) => v || k === i) }));
    bombard("enemy", i, r.hit, () => {
      applyResult(i, r.hit, r.sunk);
      if (r.over) finish("me"); else if (!r.hit) setMyTurn(false);
    });
  };
  // the computer shoots (again after each hit)
  useEffect(() => {
    if (opp !== "cpu" || phase !== "play" || myTurn) return;
    const id = window.setTimeout(() => {
      const i = bsAi(cpu.know, level);
      const r = bsShoot(ships, hitOnMe, i), hm = [...hitOnMe]; hm[i] = true;
      const k = [...cpu.know]; k[i] = r.hit ? 2 : 1; if (r.sunk) { for (const x of r.sunk) k[x] = 3; for (const x of bsAround(r.sunk)) if (!k[x]) k[x] = 1; }
      bombard("own", i, r.hit, () => {
        setHitOnMe(hm); setLast((l) => ({ ...l, theirs: i }));
        setCpu((c) => ({ ...c, know: k }));
        boom(r.hit, !!r.sunk);
        if (r.over) finish("them"); else if (!r.hit) setMyTurn(true);
      });
    }, 650);
    return () => window.clearTimeout(id);
  }, [opp, phase, myTurn, cpu, hitOnMe]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------------------------------------------------- placing the fleet
  const canPlace = phase === "setup" && !iAmReady;
  const others = (k: number) => ships.filter((_, j) => j !== k && !docked[j]);
  const shipAt = (i: number) => ships.findIndex((s, k) => !docked[k] && s.includes(i));
  /** Turns a placed ship by 90° around the tapped cell (or a neighbouring spot), if it then still fits. */
  const turn = (k: number, around?: number) => {
    const { hor, len, sorted } = shape(ships[k]);
    const pivot = around !== undefined && sorted.includes(around) ? around : sorted[0], g = sorted.indexOf(pivot), [pr, pc] = rc(pivot);
    const tries: [number, number][] = hor ? [[pr - g, pc], [pr, pc], [pr - len + 1, pc]] : [[pr, pc - g], [pr, pc], [pr, pc - len + 1]];
    for (let shift = 0; shift < len; shift++) tries.push(hor ? [pr - shift, pc] : [pr, pc - shift]);
    for (const [r, c] of tries) {
      const next = cellsAt(r, c, len, !hor);
      if (next && fits(next, others(k))) { setShips((s) => s.map((x, j) => (j === k ? next : x))); sfx("place"); return; }
    }
    sfx("wrong");
  };
  /** Where the dragged ship would land for the pointer at (x, y). */
  function aim(d: Drag, x: number, y: number): Pick<Drag, "at" | "ok" | "out"> {
    const box = seaRef.current?.getBoundingClientRect();
    if (!box || box.width === 0) return { at: null, ok: false, out: true };
    const cell = box.width / BS;
    if (x < box.left - cell * 0.6 || x > box.right + cell * 0.6 || y < box.top - cell * 0.6 || y > box.bottom + cell * 0.6) return { at: null, ok: false, out: true };
    const cx = Math.floor((x - box.left) / cell), cy = Math.floor((y - box.top) / cell);
    const r = d.hor ? cy : cy - d.grab, c = d.hor ? cx - d.grab : cx;
    // keep the ship inside the sea when the pointer is near an edge
    const rr = Math.max(0, Math.min(BS - (d.hor ? 1 : d.len), r)), cc = Math.max(0, Math.min(BS - (d.hor ? d.len : 1), c));
    const at = cellsAt(rr, cc, d.len, d.hor);
    return { at, ok: !!at && fits(at, others(d.k)), out: false };
  }
  const startDrag = (e: RPointerEvent, k: number, grab: number, from: Drag["from"], hor: boolean) => {
    if (!canPlace || e.button > 0) return;
    e.preventDefault();
    const d: Drag = { k, len: ships[k].length, hor, grab, from, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, moved: from === "dock", at: null, ok: false, out: true };
    setDrag({ ...d, ...aim(d, e.clientX, e.clientY) });
  };
  const dragRef = useRef<Drag | null>(null); dragRef.current = drag;
  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => {
      const d = dragRef.current; if (!d) return;
      const moved = d.moved || Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8;
      const n = { ...d, x: e.clientX, y: e.clientY, moved };
      setDrag({ ...n, ...aim(n, e.clientX, e.clientY) });
    };
    const up = () => {
      const d = dragRef.current; setDrag(null); if (!d) return;
      if (!d.moved) { if (d.from === "board") turn(d.k, shape(ships[d.k]).sorted[d.grab]); return; }
      if (d.at && d.ok) { const at = d.at; setShips((s) => s.map((x, j) => (j === d.k ? at : x))); setDocked((x) => x.map((v, j) => (j === d.k ? false : v))); sfx("place"); buzz(15); }
      else if (d.out) { setDocked((x) => x.map((v, j) => (j === d.k ? true : v))); sfx("drop"); }
      else sfx("wrong");
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
  }, [dragging]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); setWins({ me: 0, them: 0 }); resetAll(); };
  const again = () => { resetAll(); if (online) send({ a: "again" }); };
  const kinds = kindsFor(ships);
  const sunkMine = ships.filter((s) => s.every((x) => hitOnMe[x])).length;
  const enemyFleet = opp === "cpu" ? cpu.ships : theirShips;
  const enemySunk: Ship[] = opp === "cpu" ? cpu.ships.filter((s) => s.every((x) => know[x] === 3)) : answers.current.filter((a) => a.sunk).map((a) => a.sunk!);
  const isSunk = (s: Ship) => enemySunk.some((x) => x.length === s.length && x.every((c) => s.includes(c)));
  const theirName = opp === "cpu" ? t("Computer") : room.peers.find((p) => p.seat !== room.seat)?.name ?? t("Gegner");

  const status = phase === "setup"
    ? (opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : opp === "online" && !twoPlayers ? t("Warte auf Mitspieler …") : iAmReady ? t("Warte, bis {n} bereit ist …").replace("{n}", theirName)
      : !allPlaced ? t("Zieh die Schiffe aus dem Hafen ins Meer.") : t("Zieh Schiffe an ihren Platz – antippen dreht sie."))
    : phase === "play" ? (waiting || busy ? t("Schuss unterwegs …") : myTurn ? t("Du bist dran – tippe ins gegnerische Meer") : opp === "cpu" ? t("Der Computer zielt …") : t("{n} zielt …").replace("{n}", theirName)) : "";

  const labels = (
    <>
      <div className="bs-cols" aria-hidden>{[...COLS].map((c) => <span key={c}>{c}</span>)}</div>
      <div className="bs-rows" aria-hidden>{Array.from({ length: BS }, (_, r) => <span key={r}>{r + 1}</span>)}</div>
    </>
  );
  const marker = (hit: boolean, sunk: boolean) => (hit
    ? <i className={`bs-fire ${sunk ? "out" : ""}`} style={sunk ? undefined : { backgroundImage: `url(${FX("fire")})` }}><i /><i /></i>
    : <i className="bs-splash"><i /></i>);
  const fxLayer = (side: Fx["side"]) => (
    <div className="bs-fx" aria-hidden>
      {fx.filter((f) => f.side === side).map((f) => (
        <i key={f.id} className={`bs-fx-${f.kind}`} style={{ gridColumn: (f.i % BS) + 1, gridRow: Math.floor(f.i / BS) + 1, backgroundImage: `url(${FX(f.kind === "drop" ? "bomb" : f.kind === "boom" ? "explosion" : "splash")})` }} />
      ))}
    </div>
  );

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small disabled={phase === "play"} options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
      </div>
      <p className="mg-rule">{t("Flotte: Flugzeugträger (5), Schlachtschiff (4), Kreuzer (3), U-Boot (3), Schnellboot (2). Schiffe dürfen sich nicht berühren. Wer trifft, darf nochmal. Rund um ein versenktes Schiff ist automatisch Wasser.")}</p>
      {opp === "online" && <OnlinePanel path="/schiffe" room={room} join={join} leave={leave} />}

      <div className={`bs-wrap ${phase} ${flash ? `flash-${flash}` : ""}`}>
        <section className="bs-side enemy">
          <header><Crosshair size={16} /><b>{theirName}</b><span>{t("{n} von 5 versenkt").replace("{n}", String(enemySunk.length))}</span></header>
          <div className="bs-board">
            {labels}
            <div className={`bs-sea ${phase === "play" && myTurn && !waiting && !busy ? "aim" : ""}`}>
              <div className="bs-ships">
                {enemyFleet
                  ? enemyFleet.map((s, k) => (isSunk(s) || phase === "over" ? <ShipPic key={k} ship={s} kind={kindsFor(enemyFleet)[k]} className={isSunk(s) ? "wreck" : "ghost"} /> : null))
                  : enemySunk.map((s, k) => <ShipPic key={k} ship={s} kind={kindsFor(enemySunk)[k]} className="wreck" />)}
              </div>
              <div className="bs-cells">
                {know.map((k, i) => (
                  <button key={i} type="button" className={`bs-cell k${k} ${last.mine === i ? "last" : ""}`} disabled={phase !== "play" || !myTurn || k !== 0 || waiting || busy} onClick={() => fire(i)}
                    aria-label={`${cellName(i)}${k === 1 ? ` – ${t("Wasser")}` : k >= 2 ? ` – ${t("Treffer")}` : ""}`}>
                    {k === 1 && marker(false, false)}{k >= 2 && marker(true, k === 3)}
                  </button>
                ))}
              </div>
              {fxLayer("enemy")}
            </div>
          </div>
        </section>

        <section className="bs-side own">
          <header><ShieldCheck size={16} /><b>{t("Deine Flotte")}</b><span>{t("{n} von 5 verloren").replace("{n}", String(sunkMine))}</span></header>
          <div className="bs-board">
            {labels}
            <div className={`bs-sea own ${canPlace ? "placing" : ""} ${drag?.moved ? "dragging" : ""}`} ref={seaRef}>
              <div className="bs-ships">
                {ships.map((s, k) => (docked[k] ? null : (
                  <ShipPic key={k} ship={s} kind={kinds[k]} className={`${s.every((x) => hitOnMe[x]) ? "wreck" : ""} ${drag?.k === k && drag.moved ? "lifted" : ""}`} />
                )))}
                {drag && drag.moved && drag.at && <ShipPic ship={drag.at} kind={kinds[drag.k]} className={`preview ${drag.ok ? "ok" : "bad"}`} />}
              </div>
              <div className="bs-cells">
                {Array.from({ length: N }, (_, i) => {
                  const k = shipAt(i), hit = hitOnMe[i], ship = k >= 0 ? ships[k] : null;
                  return (
                    <button key={i} type="button" className={`bs-cell own ${ship ? "ship" : ""} ${hit ? (ship ? "hit" : "water") : ""} ${last.theirs === i ? "last" : ""}`}
                      disabled={!canPlace || k < 0}
                      onPointerDown={(e) => { if (k >= 0) startDrag(e, k, shape(ships[k]).sorted.indexOf(i), "board", shape(ships[k]).hor); }}
                      onClick={(e) => { if (e.detail === 0 && k >= 0) turn(k, i); /* keyboard: Enter/Space turns the ship */ }}
                      aria-label={`${cellName(i)}${ship ? ` – ${t(KIND_NAME[kinds[k]])}` : ""}`}>
                      {hit && marker(!!ship, !!ship && ship.every((x) => hitOnMe[x]))}
                    </button>
                  );
                })}
              </div>
              {fxLayer("own")}
            </div>
          </div>
          {phase === "setup" && (
            <>
              {!allPlaced && (
                <div className="bs-dock" aria-label={t("Hafen")}>
                  {ships.map((s, k) => docked[k] && (
                    <button key={k} type="button" className={`bs-dock-ship ${drag?.k === k ? "lifted" : ""}`} style={{ "--len": s.length } as CSSProperties}
                      onPointerDown={(e) => { const b = e.currentTarget.getBoundingClientRect(); startDrag(e, k, Math.max(0, Math.min(s.length - 1, Math.floor(((e.clientX - b.left) / b.width) * s.length))), "dock", true); }}
                      aria-label={t(KIND_NAME[kinds[k]])} title={t(KIND_NAME[kinds[k]])}>
                      <img src={sprite(kinds[k], true)} alt="" draggable={false} />
                    </button>
                  ))}
                </div>
              )}
              <div className="row bs-setup-actions">
                <Button size="sm" icon={<Shuffle size={15} />} disabled={iAmReady} onClick={() => { setShips(bsPlace()); setDocked(NONE); sfx("place"); }}>{t("Zufällig")}</Button>
                <Button size="sm" icon={<Hand size={15} />} disabled={iAmReady || docked.every(Boolean)} onClick={() => { setDocked(ALL); sfx("drop"); }}>{t("Selbst aufstellen")}</Button>
                <Button size="sm" variant="primary" icon={<Anchor size={15} />} disabled={iAmReady || !allPlaced || (opp === "online" && !twoPlayers)} onClick={() => void ready()}>{t("Bereit – los geht's")}</Button>
              </div>
            </>
          )}
        </section>
      </div>
      {drag && drag.moved && !drag.at && (
        <img className={`bs-float ${drag.hor ? "h" : "v"}`} src={sprite(kinds[drag.k], drag.hor)} alt="" style={{ left: drag.x, top: drag.y, "--len": drag.len } as CSSProperties} />
      )}

      {phase === "over" && winner ? (
        <Result kind={winner === "me" ? "win" : "lose"} title={winner === "me" ? t("Flotte versenkt – gewonnen!") : t("Deine Flotte ist gesunken")}
          text={<>{t("{n} Schüsse").replace("{n}", String(shots))} · {t("Siege")} {wins.me} : {wins.them}
            {opp === "online" && fair !== null && <span className={`bs-fair ${fair ? "ok" : "bad"}`}>{fair ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}{fair ? t("Fair geprüft") : t("Die Antworten des Gegners passen nicht zu seiner Flotte!")}</span>}</>}
          action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={again}>{t("Nochmal")}</Button>} />
      ) : <div className="mg-status">{phase === "play" && !myTurn && <span className="mg-dot" />}{status}</div>}
    </div>
  );
}
