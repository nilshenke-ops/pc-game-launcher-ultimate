// NULLPEGEL with friends: lobby, teams and the line between the devices. The person who has been in the room longest runs the match.
import { useCallback, useEffect, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import { Check, Copy, Crown, Share2 } from "lucide-react";
import { inviteLink, newRoomCode, normalizeRoom, playerName, roomsAvailable, setPlayerName, useRoom } from "../../lib/play-online";
import type { Peer } from "../../lib/play-online";
import type { Engine } from "./client/engine";
import { cleanCfg } from "./sim/net";
import { cleanDraft, drawnMap, sideOf } from "./sim/draft";
import type { Draft } from "./sim/draft";
import { RANKED } from "./sim/map";
import type { MapId } from "./sim/map";
import { RATING } from "./sim/data";
import { botRating } from "./sim/rank";
import { RATED } from "./sim/rules";
import type { Mode, Side } from "./sim/game";
import { ladderOf, loadRec, ownRates } from "./client/record";
import { DraftRun } from "./client/draftrun";
import { RankedNote } from "./Extras";
import type { GuestMsg, HostMsg, NetCfg } from "./sim/net";
import { CAN_WARM, FFA, ModePick, RulesForm } from "./Extras";
import type { Seat } from "./sim/game";
import { loadLoadout } from "./client/skins";
import { cleanWear } from "./sim/look";
import type { Wear } from "./sim/look";
import { WEAPONS, cleanLoadout } from "./sim/data";
import type { BotLevel, Loadout } from "./sim/data";
import { LEVELS, LEVEL_LABEL, MapPlan, mapFor, mapsFor, Seg, Tick } from "./ui";
import type { Lang } from "./ui";

export const GAME_PATH = "/spiele/nullpegel";
type LobbyCfg = Pick<NetCfg, "mode" | "map" | "level" | "rules" | "warmup">;
/** Ratings of a person from matches against people: Premier number and points per map. */
interface Rates { p: number; c: Record<string, number> }
const cleanRates = (v: unknown): Rates | undefined => { const x = v as Rates, n = (q: unknown) => (typeof q === "number" && Number.isFinite(q) ? Math.max(0, Math.min(1e5, q)) : undefined); if (!x || typeof x !== "object" || n(x.p) === undefined) return undefined; const c: Record<string, number> = {}; for (const m of RANKED) { const q = n(x.c?.[m]); if (q !== undefined) c[m] = q; } return { p: n(x.p)!, c }; };
type Msg = HostMsg | GuestMsg | { k: "hi"; wear: Wear; load?: unknown; rate?: unknown } | { k: "draft"; d: unknown; left: number } | { k: "pick"; map: MapId } | { k: "side"; side: Side } | { k: "team"; squad: Team } | { k: "lobby"; cfg: LobbyCfg; teams: Record<number, Team>; run: boolean; /** counts up whenever somebody else takes the lead: the higher number is right */ term?: number } | { k: "end" } | { k: "out" };
/** 2 = only watches */
type Team = 0 | 1 | 2;
/** Two people may watch. */
const SEATS2 = 2;
/** Everybody gets a side: old choices stay, newcomers go where fewer people are, never more than five. Who leads the room has to play. */
export function teamsFor(seats: number[], old: Record<number, Team>, lead = -1): Record<number, Team> {
  const out: Record<number, Team> = {}, n = [0, 0, 0]; for (const s of seats) if (old[s] !== undefined && n[old[s]] < (old[s] === 2 ? SEATS2 : 5) && !(s === lead && old[s] === 2)) { out[s] = old[s]; n[old[s]]++; }
  for (const s of seats) if (out[s] === undefined) { const q = n[1] < n[0] ? 1 : 0; out[s] = q; n[q]++; } return out;
}
/** The next one to lead: somebody who plays, if there is anybody. */
export const nextLead = (p: Peer[], teams: Record<number, Team>) => { const l = p.map((x) => x.seat), play = l.filter((n) => teams[n] !== 2); return Math.min(99, ...(play.length ? play : l)); };

export interface Net { room: ReturnType<typeof useRoom<Msg>>["room"]; cfg: LobbyCfg; teams: Record<number, Team>; isHost: boolean; hostSeat: number; playing: boolean; running: boolean; note: string; /** choice of the map before a Premier match */ draft: { d: Draft; left: number } | null; pickMap: (m: MapId) => void; pickSide: (s: Side) => void; stopDraft: () => void; join: (code: string, name: string) => void; leave: () => void; setCfg: (c: LobbyCfg) => void; setTeam: (q: Team) => void; start: () => void; again: () => void; isDirect: () => boolean }
export function useOnline({ eng, wear, prepare, onGame, onLobby, L }: { eng: MutableRefObject<Engine | null>; wear: () => Wear; prepare: () => Engine | null; onGame: () => void; onLobby: () => void; L: Lang }): Net {
  const [cfg, setCfgS] = useState<LobbyCfg>({ mode: "short", map: "siel", level: "normal" }), [teams, setTeamsS] = useState<Record<number, Team>>({}), [playing, setPlayingS] = useState(false), [running, setRunning] = useState(false), [note, setNote] = useState(""), [draft, setDraft] = useState<Net["draft"]>(null), run = useRef<DraftRun | null>(null);
  // the socket callbacks need the newest values at once
  const st = useRef({ cfg, teams, playing: false, host: 99, seat: -1, peers: [] as Peer[], wears: new Map<number, Wear>(), loads: new Map<number, Loadout>(), rates: new Map<number, Rates>(), seed: 0, gone: 0, term: 0, fresh: 0 }), s = st.current;
  const setTeams = (t: Record<number, Team>) => { s.teams = t; setTeamsS(t); }, setPlaying = (v: boolean) => { s.playing = v; setPlayingS(v); };
  const api = useRef<ReturnType<typeof useRoom<Msg>> | null>(null), cb = useRef({ prepare, onGame, onLobby, wear, L }); cb.current = { prepare, onGame, onLobby, wear, L };
  const tell = (to?: number) => { api.current?.send({ k: "lobby", cfg: s.cfg, teams: s.teams, run: !!eng.current?.host, term: s.term }, to); };
  const banned = useRef(new Set<number>());
  /** Thrown out by a vote of the own team: the seat goes to a bot, the device leaves the room by itself. */
  const kick = (n: number) => { banned.current.add(n); api.current?.send({ k: "out" }, n); const h = eng.current?.host; if (h?.seats().includes(n)) h.drop(n); };
  const hosting = () => s.seat >= 0 && s.seat === s.host;
  const seatOf = (n: number): Seat => ({ seat: n, name: s.peers.find((p) => p.seat === n)?.name ?? "Gast", squad: s.teams[n] === 1 ? 1 : 0, wear: n === s.seat ? cb.current.wear() : s.wears.get(n), load: n === s.seat ? loadLoadout() : s.loads.get(n) });
  const closeMatch = (why: string) => { window.clearTimeout(s.gone); s.gone = 0; if (!s.playing) return; setPlaying(false); setNote(why); cb.current.onLobby(); };

  const onMessage = (m: Msg, from: number) => {
    if (!m || typeof m !== "object") return; const e = eng.current;
    // two devices think they lead (one was away for a while): the later one, else the lower seat
    if (m.k === "lobby" && from !== s.host && ((m.term ?? 0) > s.term || ((m.term ?? 0) === s.term && hosting() && from < s.seat))) { s.host = from; if (e?.host) e.leaveNet(); api.current?.send({ k: "hi", wear: cb.current.wear(), load: loadLoadout(), rate: ownRates(loadRec()) }, from); }
    if (hosting()) {
      if (banned.current.has(from)) { api.current?.send({ k: "out" }, from); return; }
      if (m.k === "hi") { s.wears.set(from, cleanWear(m.wear, (w) => Object.hasOwn(WEAPONS, w))); s.loads.set(from, cleanLoadout(m.load)); { const q = cleanRates(m.rate); if (q) s.rates.set(from, q); } if (e?.host) { const p = e.host.g.players.find((x) => x.seat === from); if (p) p.wear = s.wears.get(from)!; else if (s.teams[from] === 2) e.host.watch(from); else if (!e.host.seats().includes(from)) e.host.add(seatOf(from)); } } // was silent for a while and is awake again
      else if (m.k === "pick") run.current?.map(s.teams[from] ?? -1, m.map); else if (m.k === "side") run.current?.side(s.teams[from] ?? -1, m.side);
      else if (m.k === "team" && !e?.host && !run.current) { const q: Team = m.squad === 2 ? 2 : m.squad === 1 ? 1 : 0; if (Object.entries(s.teams).filter(([k, v]) => v === q && Number(k) !== from).length < (q === 2 ? SEATS2 : 5)) { setTeams({ ...s.teams, [from]: q }); tell(); } }
      else if (m.k === "i" || m.k === "buy" || m.k === "wish" || m.k === "do" || m.k === "ping") e?.host?.message(from, m);
      return;
    }
    if (from !== s.host) return;
    if (m.k === "out") { const why = cb.current.L("Dein Team hat dich per Abstimmung entfernt.", "Your team voted you out."); closeMatch(why); s.seat = -1; s.host = 99; s.peers = []; net.leave(); setNote(why); return; }
    if (m.k === "draft") { const d = cleanDraft(m.d); setDraft(d && !s.playing || d && e?.game?.phase === "over" ? { d: d!, left: Math.max(0, Math.min(99, Number(m.left) || 0)) } : null); return; }
    if (m.k === "lobby") { s.term = m.term ?? 0; s.cfg = m.cfg; setCfgS(m.cfg); setTeams(m.teams); setRunning(m.run); }
    else if (m.k === "end") { setRunning(false); if (s.playing) nextHost(); }
    else if (m.k === "go") {
      const cfg = cleanCfg(m.cfg); if (!cfg) return; setDraft(null);
      if (e?.guest && s.playing && s.seed === m.cfg.seed && (e.tv ? -1 : e.me?.id) === m.id && e.game?.phase !== "over") return; // only the line was gone, the match is the same
      const x = cb.current.prepare(); if (!x) return; s.seed = m.cfg.seed; setNote(""); x.startGuest(cfg, m.id, s.seat, (d) => api.current?.fast(d), (d) => api.current?.send(d, s.host)); setPlaying(true); cb.current.onGame();
    } else if (m.k === "s" || m.k === "w" || m.k === "e" || m.k === "c" || m.k === "wr") e?.receive(m);
  };
  const onPeers = (peers: Peer[], seat: number) => {
    const before = s.peers, e = eng.current; s.peers = peers; s.fresh = performance.now(); s.seat = seat; const seats = peers.map((p) => p.seat);
    if (e?.host) { // the match runs here
      for (const n of [...e.host.watching]) if (!seats.includes(n)) e.host.watching.delete(n);
      for (const n of e.host.seats()) if (!seats.includes(n)) { const p = e.host.g.players.find((x) => x.seat === n); if (p) e.radio.unshift({ t: e.host.g.time, who: "", text: cb.current.L(`${p.name} ist weg, ein Bot übernimmt.`, `${p.name} left, a bot takes over.`), team: false }); e.host.drop(n); }
      setTeams(teamsFor(seats, s.teams, s.seat));
      for (const p of peers) if (p.seat !== seat && before.find((x) => x.seat === p.seat)?.j !== p.j) { banned.current.delete(p.seat); tell(p.seat); if (s.teams[p.seat] === 2) { e.host.watch(p.seat); continue; } if (!e.host.add(seatOf(p.seat))) continue; e.radio.unshift({ t: e.host.g.time, who: "", text: cb.current.L(`${p.name} spielt mit.`, `${p.name} joined.`), team: false }); }
      return;
    }
    if (s.playing) { // guest: give the host a moment to come back
      if (seats.includes(s.host)) { window.clearTimeout(s.gone); s.gone = 0; } else if (!s.gone) s.gone = window.setTimeout(() => { s.gone = 0; if (s.playing && !s.peers.some((p) => p.seat === s.host)) nextHost(); }, 2500);
      return;
    }
    settle();
  };
  /** Who leads the room, and does everybody have a side? */
  const settle = () => {
    if (!s.peers.some((p) => p.seat === s.host)) setDraft(null);
    if (!s.peers.some((p) => p.seat === s.host)) { const first = s.host > 7; s.host = nextLead(s.peers, s.teams); if (!first && hosting()) s.term++; } if (s.host > 7) return; setRunning(false);
    if (hosting()) { setTeams(teamsFor(s.peers.map((p) => p.seat), s.teams, s.seat)); tell(); } else api.current?.send({ k: "hi", wear: cb.current.wear(), load: loadLoadout(), rate: ownRates(loadRec()) }, s.host);
  };
  /** The host is gone (or silent) in the middle of a match: the next one in the room runs it on, the others just keep playing. */
  const nextHost = () => {
    window.clearTimeout(s.gone); s.gone = 0; const e = eng.current, old = s.host, name = s.peers.find((p) => p.seat === old)?.name, rest = s.peers.filter((p) => p.seat !== old); if (!rest.length) return;
    if (!e?.guest || e.game?.phase === "over") { s.host = nextLead(rest, s.teams); if (hosting()) { s.term++; setTeams(teamsFor(s.peers.map((p) => p.seat), s.teams, s.seat)); tell(); } return; } // only the result is on the screen
    s.host = nextLead(rest, s.teams); s.fresh = performance.now(); if (!hosting()) return;
    if (!e.takeOver(s.seat, rest.map((p) => p.seat), (m) => api.current?.fast(m), (m, to) => { api.current?.send(m, to); })) { closeMatch(cb.current.L("Der Gastgeber ist weg. Startet das Match einfach neu.", "The host is gone. Just start the match again.")); return; }
    e.onKick = kick; s.term++; setRunning(true); for (const p of rest) if (s.teams[p.seat] === 2) e.host?.watch(p.seat);
    setTeams(teamsFor(s.peers.map((p) => p.seat), s.teams, s.seat)); tell();
    e.radio.unshift({ t: e.game!.time, who: "", text: cb.current.L(`${name ?? "Der Gastgeber"} ist weg, das Match läuft bei dir weiter.`, `${name ?? "The host"} left, the match goes on from your device.`), team: false });
  };
  const net = useRoom<Msg>("nullpegel", onMessage, onPeers); api.current = net;
  const linked = useRef(false); linked.current = net.room.status === "open";
  // fewer pictures per second while somebody has no direct line
  useEffect(() => { if (!playing) return; const id = window.setInterval(() => { const h = eng.current?.host; if (h) h.every = net.isDirect() ? 3 : 5;
    // still in the room but silent for long (phone locked, computer asleep): do not wait for it. Only with an own working line.
    const n = eng.current?.guest, now = performance.now(); if (n && linked.current && eng.current?.game?.phase !== "over" && n.quiet(now / 1000) > 7 && now - s.fresh > 7000) nextHost(); }, 1000); return () => window.clearInterval(id); }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => window.clearTimeout(st.current.gone), []);

  /** Mean rating and number of people of a team, bots count with what their level is worth. */
  const rateOfTeam = (q: 0 | 1, mode: Mode, map: MapId): [number, number] => {
    const l = ladderOf(mode), own = ownRates(loadRec()), l1 = s.peers.filter((p) => s.teams[p.seat] === q).map((p) => { const r = p.seat === s.seat ? own : s.rates.get(p.seat); return (l === "prem" ? r?.p : r?.c[map]) ?? RATING[l].start; });
    return [Math.round((l1.reduce((a, b) => a + b, 0) + (5 - l1.length) * botRating(s.cfg.level, l)) / 5), l1.length];
  };
  const launch = (cfg: LobbyCfg) => {
    if (!hosting()) return; banned.current.clear(); const e = cb.current.prepare(); if (!e) return; const roster = s.peers.filter((p) => s.teams[p.seat] !== 2).map((p) => seatOf(p.seat)); setNote("");
    let rate: NetCfg["rate"]; if (RATED.includes(cfg.mode)) { const a = rateOfTeam(0, cfg.mode, cfg.map), b = rateOfTeam(1, cfg.mode, cfg.map); rate = [a[0], b[0], a[1], b[1]]; }
    e.startHost({ ...cfg, rate, seed: (Math.random() * 1e9) | 0 }, roster, s.seat, (m) => net.fast(m), (m, to) => { net.send(m, to); }); e.onKick = kick; for (const p of s.peers) if (s.teams[p.seat] === 2) e.host?.watch(p.seat); setPlaying(true); setRunning(true); tell(); cb.current.onGame();
  };
  const endDraft = () => { run.current?.stop(); run.current = null; setDraft(null); };
  const start = () => {
    if (!hosting() || run.current) return; if (s.cfg.mode !== "premier") { launch(s.cfg); return; }
    run.current = new DraftRun((q) => s.peers.some((p) => s.teams[p.seat] === q), (d, left) => { if (!hosting()) { endDraft(); return; } setDraft({ d, left }); api.current?.send({ k: "draft", d, left }); }, (d) => {
      endDraft(); if (sideOf(d, 0) === 1) setTeams(Object.fromEntries(Object.entries(s.teams).map(([k, q]) => [k, q === 2 ? 2 : ((1 - q) as Team)]))); launch({ ...s.cfg, map: drawnMap(d)! });
    });
  };
  useEffect(() => () => run.current?.stop(), []);
  return {
    room: net.room, cfg, teams, isHost: net.room.seat >= 0 && net.room.seat === s.host, hostSeat: s.host, playing, running, note, isDirect: net.isDirect, draft,
    pickMap: (map) => { if (hosting()) run.current?.map(s.teams[s.seat] ?? -1, map); else net.send({ k: "pick", map }, s.host); }, pickSide: (side) => { if (hosting()) run.current?.side(s.teams[s.seat] ?? -1, side); else net.send({ k: "side", side }, s.host); },
    stopDraft: () => { if (hosting()) { endDraft(); net.send({ k: "draft", d: null, left: 0 }); } else setDraft(null); },
    join: (code, name) => { setNote(""); setTeams({}); s.wears.clear(); s.rates.clear(); s.peers = []; s.host = 99; s.term = 0; net.join(code, name); },
    leave: () => { if (run.current && hosting()) net.send({ k: "draft", d: null, left: 0 }); endDraft(); if (hosting() && s.playing) net.send({ k: "end" }); s.term = 0; setPlaying(false); setRunning(false); window.clearTimeout(s.gone); s.gone = 0; s.peers = []; s.host = 99; s.seat = -1; net.leave(); },
    setCfg: (c) => { s.cfg = c; setCfgS(c); tell(); },
    setTeam: (q) => { if (hosting()) { if (q !== 2 && Object.entries(s.teams).filter(([k, v]) => v === q && Number(k) !== s.seat).length < 5) { setTeams({ ...s.teams, [s.seat]: q }); tell(); } } else net.send({ k: "team", squad: q }, s.host); },
    start, again: () => { if (hosting()) start(); else { setPlaying(false); cb.current.onLobby(); } },
  };
}

/** Shown on top of the running match while the line is slow or gone. */
export function NetNote({ L, eng, net }: { L: Lang; eng: MutableRefObject<Engine | null>; net: Net }) {
  const [quiet, setQuiet] = useState(0); useEffect(() => { const id = setInterval(() => setQuiet(eng.current?.guest?.quiet(performance.now() / 1000) ?? 0), 400); return () => clearInterval(id); }, [eng]);
  const lost = net.room.status !== "open"; if (!lost && quiet < 1.5) return null;
  return <div className="np-netnote" role="status">{lost ? L("Verbindung getrennt, wird neu aufgebaut …", "Connection lost, reconnecting …") : L("Warte auf den Gastgeber …", "Waiting for the host …")}</div>;
}

export function Lobby({ L, net, invited, onBack }: { L: Lang; net: Net; invited: string; onBack: () => void }) {
  const [name, setName] = useState(playerName), [code, setCode] = useState(invited), [copied, setCopied] = useState(false), { room } = net, open = room.status === "open";
  const enter = useCallback((c: string) => { const n = name.trim() || L("Gast", "Guest"); setPlayerName(n); net.join(c, n); }, [name, net, L]);
  const auto = useRef(false); useEffect(() => { if (!auto.current && room.status === "off" && invited.length === 6 && playerName()) { auto.current = true; enter(invited); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const link = inviteLink(GAME_PATH, room.code), copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { window.prompt(L("Link kopieren", "Copy the link"), link); } };
  const share = typeof navigator !== "undefined" && typeof navigator.share === "function", set = net.isHost ? net.setCfg : () => undefined, lead = room.peers.find((p) => p.seat === net.hostSeat)?.name ?? "";
  const team = (q: 0 | 1) => { const people = room.peers.filter((p) => net.teams[p.seat] === q), mine = net.teams[room.seat] === q; return (
    <section className={`np-side ${q ? "br" : "dw"} ${mine ? "on" : ""}`}><header><b>{q ? "Brandung" : "Deichwacht"}</b><small>{q ? L("greift an", "attacks") : L("verteidigt", "defends")}</small></header>
      <ul>{people.map((p) => <li key={p.seat}>{p.name}{p.seat === net.hostSeat && <Crown size={14} aria-label={L("Gastgeber", "Host")} />}{p.seat === room.seat && <em>{L("du", "you")}</em>}</li>)}<li className="bots">{L(`+ ${5 - people.length} Bots`, `+ ${5 - people.length} bots`)}</li></ul>
      {!mine && <button className="np-btn sm" onClick={() => net.setTeam(q)} disabled={people.length >= 5 || net.running}>{L("Hierher wechseln", "Switch here")}</button>}</section>); };
  const seers = room.peers.filter((p) => net.teams[p.seat] === 2), see = net.teams[room.seat] === 2, playing = room.peers.filter((p) => net.teams[p.seat] !== 2);
  const watch = (seers.length > 0 || !net.isHost) && <div className="np-seers"><span><b>{L("Zuschauer", "Spectators")} {seers.length} / {SEATS2}</b><small>{seers.length ? seers.map((p) => p.name).join(", ") : L("sieht alle Personen, spielt nicht mit", "sees everybody, does not play")}</small></span>{!net.isHost && <button className="np-btn sm" disabled={net.running || (!see && seers.length >= SEATS2)} onClick={() => net.setTeam(see ? (playing.filter((p) => net.teams[p.seat] === 1).length < playing.filter((p) => net.teams[p.seat] === 0).length ? 1 : 0) : 2)}>{see ? L("Mitspielen", "Play") : L("Nur zuschauen", "Just watch")}</button>}</div>;
  return (
    <div className="np-screen"><div className="np-panel np-setup np-lobby">
      <header><h2>{L("Mit Freunden spielen", "Play with friends")}</h2>{open && <span className="np-chip gold">{room.peers.length} / 8</span>}</header>
      {(net.note || room.error) && <p className="np-warn" role="alert">{net.note || room.error}</p>}
      {!roomsAvailable() ? <><p>{L("Online-Spielen ist in dieser Version nicht verfügbar.", "Playing online is not available in this version.")}</p><footer><button className="np-btn primary" data-back onClick={onBack}>{L("Zurück", "Back")}</button></footer></> : !open ? <>
        <label className="np-label" htmlFor="np-name">{L("Dein Name", "Your name")}</label>
        <input id="np-name" className="np-input" value={name} maxLength={20} autoComplete="nickname" placeholder={L("So sehen dich die anderen", "What the others see")} onChange={(e) => setName(e.target.value)} />
        <div className="np-ways">
          <div className="np-card"><b>{L("Raum öffnen", "Open a room")}</b><p>{L("Du bekommst einen Link für deine Freunde. Sie brauchen nur einen Browser.", "You get a link for your friends. All they need is a browser.")}</p><button className={`np-btn ${code.length === 6 ? "" : "primary"}`} disabled={room.status === "connecting"} onClick={() => enter(newRoomCode())}>{L("Neuen Raum öffnen", "Open a new room")}</button></div>
          <form className="np-card" onSubmit={(e) => { e.preventDefault(); if (code.length === 6) enter(code); }}><b>{L("Raum beitreten", "Join a room")}</b><input className="np-input code" aria-label={L("Raumcode", "Room code")} value={code} placeholder="CODE" autoCapitalize="characters" autoComplete="off" onChange={(e) => setCode(normalizeRoom(e.target.value))} /><button className={`np-btn ${code.length === 6 ? "primary" : ""}`} disabled={code.length !== 6 || room.status === "connecting"}>{room.status === "connecting" ? L("Verbinde …", "Connecting …") : L("Beitreten", "Join")}</button></form>
        </div>
        <footer><button className="np-btn ghost" data-back onClick={onBack}>{L("Zurück", "Back")}</button></footer>
      </> : <>
        <div className="np-invite"><div><small>{L("Raumcode", "Room code")}</small><b>{room.code}</b></div><button className="np-btn sm" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? L("Kopiert", "Copied") : L("Link kopieren", "Copy link")}</button>{share && <button className="np-btn sm" onClick={() => { void navigator.share({ title: "Nullpegel", url: link }).catch(() => undefined); }}><Share2 size={16} />{L("Teilen", "Share")}</button>}</div>
        {!FFA.includes(net.cfg.mode) ? <div className="np-sides">{team(0)}{team(1)}</div> : <ul className="np-all">{playing.map((p) => <li key={p.seat}>{p.name}{p.seat === net.hostSeat && <Crown size={14} aria-label={L("Gastgeber", "Host")} />}</li>)}<li className="bots">{L(`+ ${10 - playing.length} Bots`, `+ ${10 - playing.length} bots`)}</li></ul>}
        {watch}
        <fieldset disabled={!net.isHost}>
          <label className="np-label">{L("Modus", "Mode")}</label>
          <ModePick L={L} value={net.cfg.mode} onChange={(mode) => set({ ...net.cfg, mode, map: mapFor(mode, net.cfg.map), rules: undefined })} />
          {net.cfg.mode === "custom" && <RulesForm L={L} value={net.cfg.rules ?? {}} onChange={(rules) => set({ ...net.cfg, rules })} />}
          {CAN_WARM.includes(net.cfg.mode) && <Tick label={L("Vorher einspielen, bis alle bereit sind", "Warm up until everybody is ready")} value={!!net.cfg.warmup} onChange={(warmup) => set({ ...net.cfg, warmup })} />}
          {RATED.includes(net.cfg.mode) && <RankedNote L={L} mode={net.cfg.mode} flood={net.cfg.rules?.flood !== false} onFlood={(flood) => set({ ...net.cfg, rules: flood ? undefined : { flood } })} />}
          {net.cfg.mode !== "premier" && <label className="np-label">{L("Karte", "Map")}</label>}
          <div className="np-maps" hidden={net.cfg.mode === "premier"}>{mapsFor(net.cfg.mode).map((m) => <button type="button" key={m.v} className={m.v === net.cfg.map ? "on" : ""} aria-pressed={m.v === net.cfg.map} onClick={() => set({ ...net.cfg, map: m.v })}><MapPlan id={m.v} /><span><b>{m.name}</b><small>{L(m.de, m.en)}</small></span></button>)}</div>
          <label className="np-label">{L("Bots", "Bots")}</label>
          <Seg value={net.cfg.level} onChange={(level: BotLevel) => set({ ...net.cfg, level })} options={LEVELS.map((l) => ({ v: l, label: L(...LEVEL_LABEL[l]) }))} />
        </fieldset>
        <footer><button className="np-btn ghost" data-back onClick={onBack}>{L("Raum verlassen", "Leave room")}</button>{net.isHost ? <button className="np-btn primary" onClick={net.start}>{L("Match starten", "Start match")}</button> : <span className="np-wait">{net.running ? L("Das Match läuft, du kommst gleich dazu …", "The match is running, you will join in a moment …") : L(`${lead} startet das Match`, `${lead} starts the match`)}</span>}</footer>
      </>}
    </div></div>
  );
}
