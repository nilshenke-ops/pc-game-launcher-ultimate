// Schach (3.87), laid out like Lichess: player bars with captured pieces above and below the board, a side panel
// with the move table. Tabs: play (computer in a Web Worker, two on one device, a Nexus room), real games on
// Lichess (official Board API), game analysis (own game, Chess.com, Lichess or PGN) and the Lichess puzzle of the day.
import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Crosshair, Lightbulb, Flag, FlipVertical2, Globe2, GraduationCap, Home, LayoutGrid, LineChart, RotateCcw, Swords, Tv, Undo2, UserRound, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { chAi, chCaptured, chFen, chInCheck, chMoves, chNew, chPlay, chResign, chValid, type ChMove, type Chess as ChessState, type Side } from "../../lib/minigames3";
import type { Lvl } from "../../lib/minigames2";
import { useRoom } from "../../lib/play-online";
import { Stockfish, SF_LEVELS } from "../../lib/stockfish";
import { chFromFen, chUciMove } from "../../lib/chess-pgn";
import Positions from "./chess/Positions";
import { useBrilliant } from "./chess/useBrilliant";
import { openingOf } from "../../lib/chess-learn";
import { buzz, OnlinePanel, Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";
import { Board } from "./chess/Board";
import { material, MoveTable, PlayerBar } from "./chess/parts";
import { saveGame } from "../../lib/chess-library";
import Analysis, { type OwnGame } from "./chess/Analysis";
import LichessLive from "./chess/LichessLive";
import GameOver, { type RematchState } from "./chess/GameOver";
import HomeTab from "./chess/HomeTab";
import LearnTab from "./chess/LearnTab";
import { writeJson } from "../../lib/rpc";
import { Link } from "react-router-dom";
import ChessCom from "./chess/ChessCom";
import Watch from "./chess/Watch";
import AccountTab from "./chess/AccountTab";
import { CHESS_JOIN_EVENT, clearChessJoin, myName, pendingChessJoin, setActivity } from "../../lib/friends-live";
import { FriendsLivePanel } from "../../components/friends-live";

type Opp = "local" | "cpu" | "online";
type Tab = "home" | "play" | "online" | "learn" | "analyse" | "account";
const OLD_TABS: Record<string, Tab> = { lichess: "online", chesscom: "online", puzzle: "learn" };
type Clk = { w: number; b: number; at: number };
type Msg = { a: "state"; s: ChessState; c?: { id: string; w: number; b: number }; sw?: boolean } | { a: "rematch" } | { a: "rematch-no" };
const TC = [{ id: "off", m: 0, i: 0 }, { id: "1+0", m: 1, i: 0 }, { id: "3+2", m: 3, i: 2 }, { id: "5+0", m: 5, i: 0 }, { id: "10+0", m: 10, i: 0 }, { id: "15+10", m: 15, i: 10 }] as const;
const fresh = (id: string): Clk => { const x = TC.find((q) => q.id === id) ?? TC[0]; return { w: x.m * 60000, b: x.m * 60000, at: 0 }; };
const WHY: Record<string, string> = { mate: "Schachmatt", stalemate: "Patt", repetition: "Dreimal dieselbe Stellung", fifty: "50 Züge ohne Schlagen oder Bauernzug", material: "Zu wenig Material zum Mattsetzen", resign: "Aufgegeben", time: "Zeit abgelaufen" };
const pieces = (s: ChessState) => s.b.filter((p) => p !== ".").length;

export default function Chess() {
  const [stored, setTab] = useStored<string>("pgl.mg.ch.tab", "home");
  const tab: Tab = OLD_TABS[stored] ?? (["home", "play", "online", "learn", "analyse", "account"].includes(stored) ? (stored as Tab) : "home");
  const [net, setNet] = useStored<"lichess" | "chesscom" | "watch">("pgl.mg.ch.net", "lichess");
  const [liveBusy, setLiveBusy] = useState(false);
  const [own, setOwn] = useState<OwnGame | null>(null);
  const [anKey, setAnKey] = useState(0);
  const analyse = useCallback((g: OwnGame) => { setOwn(g); setAnKey((k) => k + 1); setTab("analyse"); }, [setTab]);
  const [theme, setTheme] = useStored<string>("pgl.mg.ch.theme", "wood");
  const tabsRef = useRef<HTMLDivElement>(null);
  const [tabsVisible, setTabsVisible] = useState(true), [fabOpen, setFabOpen] = useState(false);
  useEffect(() => {
    const el = tabsRef.current; if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => { setTabsVisible(e.isIntersecting); if (e.isIntersecting) setFabOpen(false); });
    io.observe(el); return () => io.disconnect();
  }, []);
  const go = (x: Tab) => { if (liveBusy && x !== "online") return; setTab(x); };
  useEffect(() => { const on = () => setTab("play"); window.addEventListener(CHESS_JOIN_EVENT, on); return () => window.removeEventListener(CHESS_JOIN_EVENT, on); }, [setTab]);
  const start = (o: { opp: "cpu" | "online"; tc?: string }) => { writeJson("pgl.mg.ch.opp", o.opp); if (o.tc) writeJson("pgl.mg.ch.tc", o.tc); setTab("play"); };
  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "home", label: t("Start"), icon: <Home size={16} /> },
    { id: "play", label: t("Spielen"), icon: <Crosshair size={16} /> },
    { id: "online", label: t("Online"), icon: <Globe2 size={16} /> },
    { id: "learn", label: t("Lernen"), icon: <GraduationCap size={16} /> },
    { id: "analyse", label: t("Analyse"), icon: <LineChart size={16} /> },
    { id: "account", label: t("Konto"), icon: <UserRound size={16} /> },
  ];
  return (
    <div className="chx" data-th={theme}>
      <div className="chx-tabs" role="tablist" aria-label={t("Schach")} ref={tabsRef}>
        {tabs.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} className={tab === x.id ? "on" : ""} disabled={liveBusy && x.id !== "online"} onClick={() => go(x.id)}>
            {x.icon}<span>{x.label}</span>
          </button>
        ))}
      </div>
      {!tabsVisible && (
        <div className="chx-tabfab">
          {fabOpen && <div className="chx-tabfab-menu" role="menu">{tabs.map((x) => (
            <button key={x.id} type="button" role="menuitem" className={tab === x.id ? "on" : ""} disabled={liveBusy && x.id !== "online"} onClick={() => { go(x.id); setFabOpen(false); tabsRef.current?.scrollIntoView({ block: "nearest" }); }}>{x.icon}<span>{x.label}</span></button>
          ))}</div>}
          <button type="button" aria-expanded={fabOpen} onClick={() => setFabOpen(!fabOpen)}><LayoutGrid size={16} />{t("Tabs")}</button>
        </div>
      )}
      {tab === "home" && <HomeTab start={start} analyse={() => go("analyse")} />}
      {tab === "play" && <Play onAnalyse={analyse} />}
      {tab === "online" && (
        <>
          <Seg label={t("Online")} value={net} onChange={setNet} small disabled={liveBusy} options={[{ id: "lichess", label: "Lichess", icon: <Swords size={15} /> }, { id: "chesscom", label: "Chess.com" }, { id: "watch", label: t("Live zuschauen"), icon: <Tv size={15} /> }]} />
          {net === "lichess" ? <LichessLive onAnalyse={analyse} onBusy={setLiveBusy} /> : net === "watch" ? <Watch /> : <ChessCom />}
        </>
      )}
      {tab === "learn" && <LearnTab goAnalyse={() => go("analyse")} />}
      {tab === "account" && <AccountTab theme={theme} setTheme={setTheme} />}
      {tab === "analyse" && <Analysis key={anKey} own={own} />}
      <p className="tiny muted ch-credit">{t("Figuren: Colin M.L. Burnett (BSD-Lizenz) – derselbe Satz wie auf Lichess.")}</p>
    </div>
  );
}

function Play({ onAnalyse }: { onAnalyse: (g: OwnGame) => void }) {
  const [opp, setOpp] = useStored<Opp>("pgl.mg.ch.opp", "cpu");
  const [level, setLevel] = useStored<Lvl | "sf">("pgl.mg.ch.level", "normal");
  const [sfLevel, setSfLevel] = useStored("pgl.mg.ch.sfLevel", 3);
  const [color, setColor] = useStored<Side>("pgl.mg.ch.color", "w");
  const [turned, setTurned] = useState(false);
  const [tcId, setTcId] = useStored<string>("pgl.mg.ch.tc", "off");
  const tc = TC.find((q) => q.id === tcId && q.m > 0) ?? null;
  const tcRef = useRef(tc); tcRef.current = tc;
  const [clk, setClkState] = useState<Clk>(() => fresh(tcId));
  const clkRef = useRef(clk);
  const setClk = (c: Clk) => { clkRef.current = c; setClkState(c); };
  const [, setNow] = useState(0);
  const [pre, setPre] = useState<ChMove | null>(null);
  const [s, setS] = useState<ChessState>(() => chNew());
  const [sure, setSure] = useState(false);
  const [score, setScore] = useState({ w: 0, b: 0, d: 0 });
  const cur = useRef(s); cur.current = s;
  const hist = useRef<ChessState[]>([s]);
  const prevCount = useRef(pieces(s));

  useEffect(() => {
    if (!s.last) { prevCount.current = pieces(s); return; }
    const took = pieces(s) < prevCount.current; prevCount.current = pieces(s);
    if (s.over) return;
    if (chInCheck(s)) { sfx("hit"); buzz([20, 40, 20]); } else { sfx(took ? "eat" : "place"); buzz(10); }
  }, [s]);

  const commit = (n: ChessState, push = true, rc?: { id: string; w: number; b: number }) => {
    const mover = cur.current.turn;
    if (rc) { setTcId(rc.id); setClk({ w: rc.w, b: rc.b, at: !n.over && n.san.length >= 2 && rc.id !== "off" ? Date.now() : 0 }); }
    else if (push && tcRef.current) {
      const c = clkRef.current, now = Date.now(), nc = { ...c };
      if (c.at) nc[mover] = Math.max(0, c[mover] - (now - c.at)) + tcRef.current.i * 1000;
      nc.at = !n.over && n.san.length >= 2 ? now : 0; setClk(nc);
    }
    if (!push || n.over) setPre(null);
    if (!cur.current.over && n.over) setScore((sc) => ({ ...sc, [n.over!.winner === "draw" ? "d" : n.over!.winner]: sc[n.over!.winner === "draw" ? "d" : n.over!.winner] + 1 }));
    if (push) hist.current.push(n);
    cur.current = n; setS(n); setSure(false);
  };
  const [swapped, setSwapped] = useState(false);
  const swapRef = useRef(false);
  const [rematch, setRematch] = useState<RematchState>("none");
  const { room, join, leave, send } = useRoom<Msg>("chess", (d) => {
    if (d?.a === "rematch") { setRematch("got"); return; }
    if (d?.a === "rematch-no") { setRematch("declined"); return; }
    if (d?.a === "state" && chValid(d.s)) {
      if (typeof d.sw === "boolean") { swapRef.current = d.sw; setSwapped(d.sw); }
      if (!d.s.san.length) setRematch("none");
      if (d.s.san.length === 0) customRef.current = chFen(d.s) !== chFen(chNew());
      commit(d.s, true, d.s.san.length !== cur.current.san.length && d.c && typeof d.c.w === "number" && typeof d.c.b === "number" && TC.some((q) => q.id === d.c!.id) ? d.c : undefined);
    }
  }, (_p, seat) => { if (seat === 0) share(cur.current); });
  const online = opp === "online" && room.status === "open";
  // A friend invite or "Zuschauen" (lib/friends-live): switch to online and enter that room.
  useEffect(() => {
    const take = () => { const r = pendingChessJoin(); if (!r) return; setOpp("online"); join(r, myName()); };
    take(); window.addEventListener(CHESS_JOIN_EVENT, take); return () => window.removeEventListener(CHESS_JOIN_EVENT, take);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (room.status === "open" && room.code === pendingChessJoin()) clearChessJoin(); }, [room.status, room.code]);
  // Only the positions since the last capture or pawn move matter for repetition – keeps the messages small.
  function share(n: ChessState) { if (room.seat >= 2) return; /* spectators never change the game */ send({ a: "state", sw: swapRef.current, s: { ...n, keys: n.keys.slice(-(n.half + 1)) }, ...(tcRef.current ? { c: { id: tcRef.current.id, w: clkRef.current.w, b: clkRef.current.b } } : {}) }); }
  const me: Side | null = opp === "online" ? (room.seat === 0 ? (swapped ? "b" : "w") : room.seat === 1 ? (swapped ? "w" : "b") : null) : opp === "cpu" ? color : null;
  // "5 best moves": numbered arrows on the board – only against the computer or on one device (never against a person online)
  const [tips, setTips] = useState(false);
  const [tipList, setTipList] = useState<{ fen: string; moves: string[] }>({ fen: "", moves: [] });
  const tipSf = useRef<Stockfish | null>(null);
  const myTurnFor = !s.over && (opp === "local" || (opp === "cpu" && s.turn === color));
  const fenNow = chFen(s);
  useEffect(() => {
    if (!tips || !myTurnFor) return;
    let on = true;
    const tm = window.setTimeout(() => { (tipSf.current ??= new Stockfish()).top(fenNow, 5).then((r) => { if (on) setTipList({ fen: fenNow, moves: r.map((x) => x.uci) }); }).catch(() => {}); }, 150);
    return () => { on = false; window.clearTimeout(tm); tipSf.current?.cancel(); };
  }, [tips, myTurnFor, fenNow, opp]);
  useEffect(() => () => { tipSf.current?.quit(); tipSf.current = null; }, []);
  const tipArrows = tips && myTurnFor && tipList.fen === fenNow ? tipList.moves.map((u, i) => { const m = chUciMove(s, u); return m ? { from: m.from, to: m.to, color: (i === 0 ? "green" : "blue") as "green" | "blue", n: i + 1 } : null; }).filter((x): x is NonNullable<typeof x> => !!x).reverse() : [];
  useBrilliant(s, true, opp === "local" ? null : me);
  const myTurn = !s.over && (opp === "local" || (s.turn === me && (opp === "cpu" || (online && room.peers.length >= 2))));
  const flip = opp === "local" ? turned : me === "b";

  const play = (m: ChMove) => { const n = chPlay(s, m); commit(n); if (online) share(n); };
  const customRef = useRef(false); // a position was set up – the moves no longer start from the normal start position
  const loadPos = (fen: string) => {
    const n = chFromFen(fen); if (!n) return;
    setRematch("none"); hist.current = [n]; setClk(fresh(tcId)); customRef.current = true; commit(n, false); if (online) share(n);
  };
  const restart = (id = tcId) => { customRef.current = false; setRematch("none"); const n = chNew(); hist.current = [n]; tcRef.current = TC.find((q) => q.id === id && q.m > 0) ?? null; setClk(fresh(id)); commit(n, false); if (online) share(n); };
  const pickTc = (id: string) => { setTcId(id); restart(id); };
  const pickOpp = (o: Opp) => { setOpp(o); if (o !== "online") leave(); setScore({ w: 0, b: 0, d: 0 }); restart(); };
  const pickColor = (c: Side) => { setColor(c); setScore({ w: 0, b: 0, d: 0 }); restart(); };
  const undo = () => {
    const h = hist.current; if (h.length < 2) return;
    let k = h.length - 1;
    do k--; while (k > 0 && opp === "cpu" && h[k].turn !== color);
    h.length = k + 1; commit(h[k], false);
  };
  const resign = () => {
    if (!sure) { setSure(true); window.setTimeout(() => setSure(false), 3500); return; }
    const n = chResign(s, me ?? s.turn); commit(n); if (online) share(n);
  };

  const [overOpen, setOverOpen] = useState(true);
  useEffect(() => { if (s.over) setOverOpen(true); }, [s.over]);
  // Rematch like Chess.com: against the computer and on one device it starts at once with the colours swapped; online the
  // other player is asked first, and the colours swap on both devices.
  const askRematch = () => {
    if (opp === "online" && me === null) return; // spectators only watch
    if (opp === "online") { send({ a: "rematch" }); setRematch("sent"); return; }
    if (opp === "cpu") setColor(color === "w" ? "b" : "w");
    restart();
  };
  const acceptRematch = () => { swapRef.current = !swapRef.current; setSwapped(swapRef.current); restart(); };
  const declineRematch = () => { send({ a: "rematch-no" }); setRematch("none"); };

  // Time control: the clock of the side to move runs down; at zero that side loses on time.
  useEffect(() => {
    if (!tc || s.over || !clk.at) return;
    const id = window.setInterval(() => {
      setNow(Date.now());
      const c = clkRef.current, cs = cur.current, sd = cs.turn;
      if (c.at && !cs.over && c[sd] - (Date.now() - c.at) <= 0) {
        const n: ChessState = { ...cs, over: { winner: sd === "w" ? "b" : "w", why: "time" } };
        c[sd] = 0; commit(n); if (online) share(n); sfx("lose");
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [tc, s.over, clk.at, online]); // eslint-disable-line react-hooks/exhaustive-deps
  const left = (sd: Side) => Math.max(0, clk[sd] - (clk.at && s.turn === sd && !s.over ? Date.now() - clk.at : 0));

  // Premove: queued while the opponent thinks, played the moment it is legal (otherwise dropped).
  useEffect(() => {
    if (!pre || s.over || !me || s.turn !== me) return;
    const m = chMoves(s).find((x) => x.from === pre.from && x.to === pre.to && (x.promo ?? "q") === (pre.promo ?? "q"));
    setPre(null);
    if (!m) return;
    const snap = s, id = window.setTimeout(() => { if (cur.current === snap) play(m); }, 90);
    return () => window.clearTimeout(id);
  }, [s]); // eslint-disable-line react-hooks/exhaustive-deps

  // The computer: our own engine in a worker (Leicht/Mittel/Schwer) or Stockfish 17 in the browser.
  const worker = useRef<Worker | null>(null);
  const sf = useRef<Stockfish | null>(null);
  const req = useRef(0);
  useEffect(() => () => { worker.current?.terminate(); sf.current?.quit(); }, []);
  useEffect(() => {
    if (opp !== "cpu" || s.over || s.turn === color) return;
    const id = ++req.current, snap = s, start = performance.now();
    let timer = 0;
    const done = (m: ChMove | null) => {
      if (id !== req.current || cur.current !== snap || !m) return;
      timer = window.setTimeout(() => { if (id === req.current && cur.current === snap) commit(chPlay(snap, m)); }, Math.max(0, 450 - (performance.now() - start)));
    };
    const ownLevel: Lvl = level === "sf" ? "hard" : level;
    const local = () => { timer = window.setTimeout(() => done(chAi(snap, ownLevel)), 60); };
    const ownEngine = () => {
      try {
        worker.current ??= new Worker(new URL("../../lib/chess-worker.ts", import.meta.url), { type: "module" });
        const w = worker.current;
        const onMsg = (e: MessageEvent<{ id: number; m?: ChMove | null }>) => { if (e.data.id !== id) return; w.removeEventListener("message", onMsg); done(e.data.m ?? null); };
        const onErr = () => { w.removeEventListener("error", onErr); worker.current?.terminate(); worker.current = null; local(); };
        w.addEventListener("message", onMsg); w.addEventListener("error", onErr);
        w.postMessage({ id, kind: "ai", s: snap, level: ownLevel });
      } catch { local(); }
    };
    if (level === "sf") {
      const lv = SF_LEVELS.find((x) => x.id === sfLevel) ?? SF_LEVELS[2];
      sf.current ??= new Stockfish();
      sf.current.run(chFen(snap), `go movetime ${lv.ms}`, { "Skill Level": lv.skill })
        .then((r) => done(r.best ? chUciMove(snap, r.best) : null))
        .catch(() => { if (id === req.current) ownEngine(); });
    } else ownEngine();
    return () => { req.current++; window.clearTimeout(timer); sf.current?.cancel(); };
  }, [s, opp, level, color, sfLevel]); // eslint-disable-line react-hooks/exhaustive-deps

  const nameOf = (side: Side) => opp === "cpu" ? (side === color ? t("Du") : level === "sf" ? `Stockfish 17 · ${t(SF_LEVELS.find((x) => x.id === sfLevel)?.label ?? "")}` : `${t("Computer")} · ${t(level === "easy" ? "Leicht" : level === "hard" ? "Schwer" : "Mittel")}`)
    : opp === "online" ? (room.peers.find((p) => p.seat === (side === "w" ? 0 : 1))?.name ?? (side === "w" ? t("Weiß") : t("Schwarz")))
    : side === "w" ? t("Weiß") : t("Schwarz");
  // Tell friends what is being played here (only as a player of an online game – never as a spectator).
  const actPlayers = room.peers.filter((p) => p.seat < 2).length;
  useEffect(() => {
    setActivity(online && me ? { game: "chess", room: room.code, players: actPlayers, white: nameOf("w"), black: nameOf("b"), moves: s.san.length } : null);
  }, [online, me, room.code, actPlayers, s.san.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => setActivity(null), []);
  const cap = chCaptured(s), mat = material(cap);
  const check = !s.over && chInCheck(s);
  const thinking = opp === "cpu" && !s.over && s.turn !== color;
  const status = opp === "online" && !online ? t("Erst einen Raum erstellen oder beitreten") : opp === "online" && room.peers.length < 2 ? t("Warte auf Mitspieler …")
    : thinking ? t("Der Computer denkt …") : opp === "online" && me === null ? t("Du schaust zu")
    : opp === "local" ? t("{m} ist dran").replace("{m}", nameOf(s.turn)) : myTurn ? t("Du bist dran") : t("Gegner ist dran");
  const winner = s.over?.winner;
  const kind = winner === "draw" ? "draw" : me === null ? "win" : winner === me ? "win" : "lose";
  const title = winner === "draw" ? t("Unentschieden!") : opp === "cpu" ? (winner === color ? t("Gewonnen!") : t("Der Computer gewinnt"))
    : opp === "online" && me ? (winner === me ? t("Gewonnen!") : t("Verloren")) : t("{m} gewinnt!").replace("{m}", nameOf(winner as Side));
  const top: Side = flip ? "w" : "b", bottom: Side = flip ? "b" : "w";
  const bar = (sd: Side) => <PlayerBar side={sd} name={nameOf(sd)} took={sd === "w" ? cap.w : cap.b} lead={sd === "w" ? mat : -mat} active={!s.over && s.turn === sd} clock={tc ? left(sd) : null}
    extra={sd === s.turn && thinking ? <span className="chx-think" aria-label={t("Der Computer denkt …")}><i /><i /><i /></span> : undefined} />;
  // every finished game is kept in "Partien" (Analyse tab) – also after a restart
  useEffect(() => {
    if (!s.over || !s.san.length || customRef.current) return;
    saveGame({ white: nameOf("w"), black: nameOf("b"), result: s.over.winner === "draw" ? "1/2-1/2" : s.over.winner === "w" ? "1-0" : "0-1", san: s.san, mode: opp,
      me: opp === "cpu" ? color : opp === "online" && me ? me : "both" });
  }, [s.over]); // eslint-disable-line react-hooks/exhaustive-deps
  const toOwn = (): OwnGame => ({ san: s.san, white: nameOf("w"), black: nameOf("b"), result: !s.over ? "*" : s.over.winner === "draw" ? "1/2-1/2" : s.over.winner === "w" ? "1-0" : "0-1", me: opp === "cpu" ? color : opp === "online" && me ? me : "both" });

  return (
    <div className="chx-game">
      <div className="chx-setup">
        <div className="mg-controls">
          <Seg label={t("Gegner")} value={opp} onChange={pickOpp} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={16} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={16} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={16} /> }]} />
          <Link to="/schach-zu-viert" className="chx-four"><span className="dots" aria-hidden="true"><i style={{ background: "#e5484d" }} /><i style={{ background: "#3b82f6" }} /><i style={{ background: "#eab308" }} /><i style={{ background: "#22c55e" }} /></span><span>{t("Schach zu viert")}<small>{t("Vier Spieler, ein Kreuzbrett – lokal oder online")}</small></span></Link>
          {opp === "cpu" && <Seg label={t("Stärke")} value={level} onChange={setLevel} small options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }, { id: "sf", label: "Stockfish" }]} />}
          {opp === "cpu" && level === "sf" && (
            <div className="chx-sflevel"><div className="chx-levels" role="radiogroup" aria-label={t("Stockfish-Stufe")}>
              {SF_LEVELS.map((x) => <button key={x.id} type="button" role="radio" aria-checked={sfLevel === x.id} className={sfLevel === x.id ? "on" : ""} onClick={() => setSfLevel(x.id)} title={t(x.label)}>{x.id}</button>)}
            </div><small className="muted">{t(SF_LEVELS.find((x) => x.id === sfLevel)?.label ?? "")}</small></div>
          )}
          <Seg label={t("Zeit")} value={tcId} onChange={pickTc} small disabled={opp === "online" && room.seat >= 1} options={TC.map((q) => ({ id: q.id, label: q.m ? q.id : t("Aus") }))} />
          {opp === "cpu" && <Seg label={t("Deine Farbe")} value={color} onChange={pickColor} small options={[{ id: "w", label: t("Weiß") }, { id: "b", label: t("Schwarz") }]} />}
        </div>
        {opp === "online" && <OnlinePanel path="/schach" room={room} join={join} leave={leave} />}
        {opp === "online" && <div className="chx-friends"><h4>{t("Freunde")}</h4><FriendsLivePanel compact /></div>}
      </div>
        <div className="chx-boardcol">
          {bar(top)}
          <Board s={s} flip={flip} arrows={tipArrows} moveFor={myTurn ? (opp === "local" ? "both" : me ?? undefined) : undefined} onMove={play} premove={!s.over && me && opp !== "local" && (opp === "cpu" || (online && room.peers.length >= 2)) ? me : undefined} pre={pre} onPremove={setPre} />
          {bar(bottom)}
          <Positions fen={chFen(s)} label={`${nameOf("w")} – ${nameOf("b")} · ${t("Zug")} ${Math.ceil(s.san.length / 2)}`} onLoad={loadPos} />
        </div>
        <div className="chx-panel">
          <div className="chx-panel-top">
            <span className={`chx-status ${check ? "check" : ""}`}>{s.over ? t(WHY[s.over.why]) : <>{check && <b>{t("Schach!")}</b>}{status}</>}</span>
            <span className="chx-tally" title={t("Siege")}>{opp === "cpu" ? `${score[color]} : ${score[color === "w" ? "b" : "w"]}` : `${score.w} : ${score.b}`}</span>
          </div>
          {openingOf(s.san) && <div className="chx-opening"><small>{t("Eröffnung")}</small><b>{t(openingOf(s.san)!)}</b></div>}
          <MoveTable san={s.san} cur={s.san.length} empty={t("Noch keine Züge")} />
          {s.over && <Result silent kind={kind} title={title} text={t(WHY[s.over.why])}
            action={<div className="chx-row-btns"><Button variant="primary" icon={<RotateCcw size={17} />} onClick={askRematch}>{t("Revanche")}</Button>{s.san.length > 0 && <Button icon={<LineChart size={17} />} onClick={() => onAnalyse(toOwn())}>{t("Analysieren")}</Button>}</div>} />}
          <div className="chx-actions">
            {opp !== "online" && !tc && <Button size="sm" variant="ghost" icon={<Undo2 size={15} />} disabled={hist.current.length < 2 || (thinking && hist.current.length < 3)} onClick={undo}>{t("Zurück")}</Button>}
            {!s.over && opp !== "online" && <Button size="sm" variant={tips ? "primary" : "ghost"} icon={<Lightbulb size={15} />} onClick={() => setTips(!tips)}>{tips ? t("Tipps aus") : t("5 beste Züge")}</Button>}
            {opp === "local" && <Button size="sm" variant="ghost" icon={<FlipVertical2 size={15} />} onClick={() => setTurned(!turned)}>{t("Drehen")}</Button>}
            {!s.over && (opp !== "online" || (me && room.peers.length >= 2)) && <Button size="sm" variant={sure ? "danger" : "ghost"} icon={<Flag size={15} />} onClick={resign}>{sure ? t("Wirklich?") : t("Aufgeben")}</Button>}
            {!s.over && s.san.length > 0 && opp !== "online" && !customRef.current && <Button size="sm" variant="ghost" icon={<LineChart size={15} />} onClick={() => onAnalyse(toOwn())}>{t("Analysieren")}</Button>}
            {!s.over && !(opp === "online" && me === null) && <Button size="sm" variant="ghost" icon={<RotateCcw size={15} />} onClick={() => restart()}>{t("Neu")}</Button>}
          </div>
          <p className="tiny muted chx-note">{t("Figur antippen und dann ein markiertes Feld – oder die Figur einfach hinziehen. Alle Regeln gelten: Rochade, en passant, Umwandlung, Patt und Remis durch Wiederholung.")}{opp !== "local" ? ` ${t("Premove: Während der Gegner dran ist, kannst du schon einen Zug vormerken (rot) – er wird gespielt, sobald er erlaubt ist. Rechtsklick oder ein leeres Feld löscht ihn.")}` : ""}</p>
        </div>
      {s.over && overOpen && <GameOver mate={s.over.why === "mate"} kind={kind} title={title} reason={t(WHY[s.over.why])} opponent={opp === "cpu" ? nameOf(color === "w" ? "b" : "w") : opp === "online" ? nameOf(me === "w" ? "b" : "w") : `${nameOf("w")} · ${nameOf("b")}`}
        san={s.san} online={opp === "online"} rematch={rematch} peerGone={opp === "online" && room.peers.length < 2}
        onRematch={askRematch} onAccept={acceptRematch} onDecline={declineRematch} onNew={() => restart()} onAnalyse={() => onAnalyse(toOwn())} onClose={() => setOverOpen(false)} />}
    </div>
  );
}
