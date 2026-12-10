// Schiffe versenken (3.80): against the computer or online. After a hit you may shoot again.
// Online each side keeps its fleet to itself and only answers shots. At the start both send a fingerprint
// (SHA-256) of their fleet; at the end the fleets are revealed and every answer is checked against it.
import { useEffect, useRef, useState } from "react";
import { Bot, Crosshair, Globe2, RotateCcw, RotateCw, Shuffle, ShieldCheck, ShieldAlert } from "lucide-react";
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
const salt = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
async function fleetHash(ships: Ship[], s: string) {
  const norm = JSON.stringify(ships.map((x) => [...x].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]));
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${norm}:${s}`));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}
/** Turns a ship by 90° around its first cell, if it then still fits. */
function rotate(ships: Ship[], k: number): Ship[] | null {
  const s = [...ships[k]].sort((a, b) => a - b), hor = s.length > 1 && s[1] - s[0] === 1, r = Math.floor(s[0] / BS), c = s[0] % BS;
  const next = s.map((_, j) => (hor ? (r + j) * BS + c : r * BS + c + j));
  if (hor ? r + s.length > BS : c + s.length > BS) return null;
  const all = ships.map((x, j) => (j === k ? next : x));
  return bsValid(all) ? all : null;
}

export default function Battleship() {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.bs.opp", "cpu");
  const [level, setLevel] = useStored<Lvl>("pgl.mg.bs.level", "normal");
  const [phase, setPhase] = useState<Phase>("setup");
  const [ships, setShips] = useState<Ship[]>(() => bsPlace());
  const [hitOnMe, setHitOnMe] = useState<boolean[]>(() => empty(false));
  const [know, setKnow] = useState<Know[]>(() => empty<Know>(0));
  const [cpu, setCpu] = useState<{ ships: Ship[]; shot: boolean[]; know: Know[] }>(() => ({ ships: bsPlace(), shot: empty(false), know: empty<Know>(0) }));
  const [myTurn, setMyTurn] = useState(true);
  const [winner, setWinner] = useState<"me" | "them" | null>(null);
  const [wins, setWins] = useState({ me: 0, them: 0 });
  const [last, setLast] = useState<{ mine: number | null; theirs: number | null }>({ mine: null, theirs: null });
  const [shots, setShots] = useState(0);
  // online
  const [mySalt, setMySalt] = useState("");
  const [theirHash, setTheirHash] = useState("");
  const [iAmReady, setIAmReady] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [fair, setFair] = useState<null | boolean>(null);
  const answers = useRef<{ i: number; hit: boolean; sunk: Ship | null }[]>([]);
  const st = useRef({ ships, hitOnMe, phase, mySalt }); st.current = { ships, hitOnMe, phase, mySalt };

  const resetAll = (o: Opp = opp) => {
    setPhase("setup"); setShips(bsPlace()); setHitOnMe(empty(false)); setKnow(empty<Know>(0)); setWinner(null); setLast({ mine: null, theirs: null }); setShots(0);
    setCpu({ ships: bsPlace(), shot: empty(false), know: empty<Know>(0) }); setMyTurn(true);
    setTheirHash(""); setIAmReady(false); setWaiting(false); setFair(null); answers.current = []; setMySalt("");
    if (o !== "online") return;
  };
  const finish = (w: "me" | "them") => { setWinner(w); setPhase("over"); setWins((x) => ({ ...x, [w]: x[w] + 1 })); };

  const { room, join, leave, send } = useRoom<Msg>("schiffe", (d) => {
    if (!d || typeof d !== "object") return;
    if (d.a === "ready" && typeof d.h === "string") setTheirHash(d.h);
    else if (d.a === "again") resetAll("online");
    else if (d.a === "shot" && Number.isInteger(d.i) && d.i >= 0 && d.i < N && st.current.phase === "play") {
      const { ships: sh, hitOnMe: hm } = st.current;
      const r = bsShoot(sh, hm, d.i), next = [...hm]; next[d.i] = true; setHitOnMe(next); setLast((l) => ({ ...l, theirs: d.i }));
      send({ a: "res", i: d.i, hit: r.hit, sunk: r.sunk, over: r.over });
      sfx(r.sunk ? "sunk" : r.hit ? "hit" : "miss"); if (r.hit) buzz(r.sunk ? [40, 40, 80] : 30);
      if (r.over) { finish("them"); send({ a: "reveal", ships: sh, salt: st.current.mySalt }); }
      else if (!r.hit) setMyTurn(true);
    } else if (d.a === "res" && Number.isInteger(d.i)) {
      answers.current.push({ i: d.i, hit: !!d.hit, sunk: Array.isArray(d.sunk) ? d.sunk : null });
      setWaiting(false); applyResult(d.i, !!d.hit, Array.isArray(d.sunk) ? d.sunk : null);
      if (d.over) { finish("me"); send({ a: "reveal", ships: st.current.ships, salt: st.current.mySalt }); }
      else if (!d.hit) setMyTurn(false);
    } else if (d.a === "reveal" && bsValid(d.ships) && typeof d.salt === "string") {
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
    sfx(sunk ? "sunk" : hit ? "hit" : "miss"); if (hit) buzz(sunk ? [40, 40, 80] : 25);
  }

  const ready = async () => {
    if (opp === "cpu") { setPhase("play"); setMyTurn(true); sfx("tap"); return; }
    if (!twoPlayers) return;
    const s = salt(), h = await fleetHash(ships, s);
    setMySalt(s); myHashRef.current = h; setIAmReady(true); send({ a: "ready", h });
  };
  const fire = (i: number) => {
    if (phase !== "play" || !myTurn || know[i] !== 0 || waiting) return;
    if (opp === "online") { if (!twoPlayers) return; setWaiting(true); send({ a: "shot", i }); return; }
    const r = bsShoot(cpu.ships, cpu.shot, i);
    setCpu((c) => ({ ...c, shot: c.shot.map((v, k) => v || k === i) }));
    applyResult(i, r.hit, r.sunk);
    if (r.over) finish("me"); else if (!r.hit) setMyTurn(false);
  };
  // the computer shoots (again after each hit)
  useEffect(() => {
    if (opp !== "cpu" || phase !== "play" || myTurn) return;
    const id = window.setTimeout(() => {
      const i = bsAi(cpu.know, level);
      const r = bsShoot(ships, hitOnMe, i), hm = [...hitOnMe]; hm[i] = true; setHitOnMe(hm); setLast((l) => ({ ...l, theirs: i }));
      const k = [...cpu.know]; k[i] = r.hit ? 2 : 1; if (r.sunk) { for (const x of r.sunk) k[x] = 3; for (const x of bsAround(r.sunk)) if (!k[x]) k[x] = 1; }
      setCpu((c) => ({ ...c, know: k }));
      sfx(r.sunk ? "sunk" : r.hit ? "hit" : "miss"); if (r.hit) buzz(r.sunk ? [40, 40, 80] : 30);
      if (r.over) finish("them"); else if (!r.hit) setMyTurn(true);
    }, 700);
    return () => window.clearTimeout(id);
  }, [opp, phase, myTurn, cpu, hitOnMe]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); setWins({ me: 0, them: 0 }); resetAll(o); };
  const again = () => { resetAll(); if (online) send({ a: "again" }); };
  const shipAt = (i: number) => ships.findIndex((s) => s.includes(i));
  const sunkMine = ships.filter((s) => s.every((x) => hitOnMe[x])).length;
  const sunkTheirs = (opp === "cpu" ? cpu.ships.filter((s) => s.every((x) => know[x] === 3)).length : new Set(answers.current.filter((a) => a.sunk).map((a) => a.i)).size);
  const theirName = opp === "cpu" ? t("Computer") : room.peers.find((p) => p.seat !== room.seat)?.name ?? t("Gegner");

  const status = phase === "setup"
    ? (opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : opp === "online" && !twoPlayers ? t("Warte auf Mitspieler …") : iAmReady ? t("Warte, bis {n} bereit ist …").replace("{n}", theirName) : t("Stell deine Flotte auf – tippe ein Schiff an, um es zu drehen."))
    : phase === "play" ? (waiting ? t("Schuss unterwegs …") : myTurn ? t("Du bist dran – tippe ins gegnerische Meer") : opp === "cpu" ? t("Der Computer zielt …") : t("{n} zielt …").replace("{n}", theirName)) : "";

  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
        {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small disabled={phase === "play"} options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
      </div>
      <p className="mg-rule">{t("Flotte: 1× 5, 1× 4, 2× 3, 1× 2 Felder. Schiffe dürfen sich nicht berühren. Wer trifft, darf nochmal. Rund um ein versenktes Schiff ist automatisch Wasser.")}</p>
      {opp === "online" && <OnlinePanel path="/schiffe" room={room} join={join} leave={leave} />}

      <div className={`bs-wrap ${phase}`}>
        <section className="bs-side enemy">
          <header><Crosshair size={16} /><b>{theirName}</b><span>{t("{n} von 5 versenkt").replace("{n}", String(sunkTheirs))}</span></header>
          <div className={`bs-grid ${phase === "play" && myTurn && !waiting ? "aim" : ""}`}>
            {know.map((k, i) => (
              <button key={i} type="button" className={`bs-cell k${k} ${last.mine === i ? "last" : ""}`} disabled={phase !== "play" || !myTurn || k !== 0 || waiting} onClick={() => fire(i)}
                aria-label={`${String.fromCharCode(65 + (i % BS))}${Math.floor(i / BS) + 1}${k === 1 ? ` – ${t("Wasser")}` : k >= 2 ? ` – ${t("Treffer")}` : ""}`}>
                {k === 1 && <i className="bs-splash" />}{k >= 2 && <i className="bs-fire" />}
                {phase === "over" && opp === "cpu" && k === 0 && cpu.ships.some((s) => s.includes(i)) && <i className="bs-ghost" />}
              </button>
            ))}
          </div>
        </section>
        <section className="bs-side own">
          <header><ShieldCheck size={16} /><b>{t("Deine Flotte")}</b><span>{t("{n} von 5 verloren").replace("{n}", String(sunkMine))}</span></header>
          <div className="bs-grid own">
            {Array.from({ length: N }, (_, i) => {
              const k = shipAt(i), hit = hitOnMe[i], ship = k >= 0 ? ships[k] : null;
              const sorted = ship ? [...ship].sort((a, b) => a - b) : null, hor = sorted && sorted.length > 1 && sorted[1] - sorted[0] === 1;
              const edge = sorted ? (i === sorted[0] ? "start" : i === sorted[sorted.length - 1] ? "end" : "mid") : "";
              return (
                <button key={i} type="button" className={`bs-cell own ${ship ? `ship ${hor ? "h" : "v"} ${edge}` : ""} ${hit ? (ship ? "hit" : "water") : ""} ${ship && ship.every((x) => hitOnMe[x]) ? "sunk" : ""} ${last.theirs === i ? "last" : ""}`}
                  disabled={phase !== "setup" || k < 0 || iAmReady} onClick={() => { const r = rotate(ships, k); if (r) { setShips(r); sfx("tap"); } else sfx("wrong"); }}
                  aria-label={`${String.fromCharCode(65 + (i % BS))}${Math.floor(i / BS) + 1}${ship ? ` – ${t("Schiff")}` : ""}`}>
                  {hit && !ship && <i className="bs-splash" />}{hit && ship && <i className="bs-fire" />}
                </button>
              );
            })}
          </div>
          {phase === "setup" && (
            <div className="row" style={{ gap: 8, justifyContent: "center" }}>
              <Button size="sm" icon={<Shuffle size={15} />} disabled={iAmReady} onClick={() => { setShips(bsPlace()); sfx("tap"); }}>{t("Neu aufstellen")}</Button>
              <Button size="sm" variant="primary" icon={<RotateCw size={15} />} disabled={iAmReady || (opp === "online" && !twoPlayers)} onClick={() => void ready()}>{t("Bereit – los geht's")}</Button>
            </div>
          )}
        </section>
      </div>

      {phase === "over" && winner ? (
        <Result kind={winner === "me" ? "win" : "lose"} title={winner === "me" ? t("Flotte versenkt – gewonnen!") : t("Deine Flotte ist gesunken")}
          text={<>{t("{n} Schüsse").replace("{n}", String(shots))} · {t("Siege")} {wins.me} : {wins.them}
            {opp === "online" && fair !== null && <span className={`bs-fair ${fair ? "ok" : "bad"}`}>{fair ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}{fair ? t("Fair geprüft") : t("Die Antworten des Gegners passen nicht zu seiner Flotte!")}</span>}</>}
          action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={again}>{t("Nochmal")}</Button>} />
      ) : <div className="mg-status">{phase === "play" && !myTurn && <span className="mg-dot" />}{status}</div>}
    </div>
  );
}
