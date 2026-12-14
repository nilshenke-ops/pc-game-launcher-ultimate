// Real online games on Lichess, played on our board (3.87), through Lichess' official Board API.
// The person signs in on lichess.org (OAuth); the game itself runs on Lichess: rating, clock, opponent, fair play.
// No evaluation, arrows or hints while a game runs – Lichess forbids engine help.
import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, Flag, Handshake, Loader2, LogIn, LogOut, Search, Swords, X } from "lucide-react";
import { t } from "../../../lib/i18n";
import { Button } from "../../../components/ui";
import { chCaptured, chMoves, chNew, chPlay, type ChMove, type Chess, type Side } from "../../../lib/minigames3";
import { chFromFen, chUci, chUciMove } from "../../../lib/chess-pgn";
import { lichess, lichessAuth, lichessLogin, lichessLoginError, lichessLogout, onLichessAuthChange, LichessError, type LiFull, type LiPlayer, type LiState } from "../../../lib/lichess-play";
import { Seg, useStored } from "../shared";
import { sfx } from "../fx";
const START = chNew();
import { Board } from "./Board";
import GameOver from "./GameOver";
import { openingOf } from "../../../lib/chess-learn";
import Positions from "./Positions";
import { useBrilliant } from "./useBrilliant";
import { chFen as chFenOf } from "../../../lib/minigames3";
import { saveGame } from "../../../lib/chess-library";
import { material, MoveTable, PlayerBar } from "./parts";
import type { OwnGame } from "./Analysis";

const POOLS = [{ id: "10+0", m: 10, i: 0 }, { id: "15+10", m: 15, i: 10 }, { id: "30+0", m: 30, i: 0 }, { id: "30+20", m: 30, i: 20 }] as const;
const AI_TIME = [{ id: "5+3", m: 5, i: 3 }, { id: "10+5", m: 10, i: 5 }, { id: "15+10", m: 15, i: 10 }] as const;
const STATUS: Record<string, string> = { mate: "Schachmatt", resign: "Aufgegeben", stalemate: "Patt", timeout: "Zeit abgelaufen", outoftime: "Zeit abgelaufen", draw: "Remis", aborted: "Abgebrochen", noStart: "Nicht angefangen", cheat: "Wegen Regelverstoß beendet", variantEnd: "Ende" };
const pname = (p: LiPlayer) => p.aiLevel ? t("Stockfish Stufe {n}").replace("{n}", String(p.aiLevel)) : (p.title ? `${p.title} ` : "") + (p.name ?? p.id ?? "?");

interface Game { id: string; full: LiFull; st: LiState; me: Side }

function replay(fen: string, moves: string): { s: Chess; ok: boolean } {
  let s = fen === "startpos" || !fen ? chNew() : chFromFen(fen) ?? chNew();
  for (const u of moves.split(" ").filter(Boolean)) { const m = chUciMove(s, u); if (!m) return { s, ok: false }; s = chPlay(s, m); }
  return { s, ok: true };
}

export default function LichessLive({ onAnalyse, onBusy }: { onAnalyse: (g: OwnGame) => void; onBusy: (busy: boolean) => void }) {
  const [auth, setAuth] = useState(lichessAuth);
  const [loginErr, setLoginErr] = useState(lichessLoginError);
  const [waiting, setWaiting] = useState(false);
  // the sign-in runs in a small Lichess window; it reports back through localStorage
  useEffect(() => onLichessAuthChange(() => { setAuth(lichessAuth()); setLoginErr(lichessLoginError()); setWaiting(false); }), []);
  const login = () => { setLoginErr(null); setWaiting(true); void lichessLogin("#/schach"); };
  const [kind, setKind] = useStored<"human" | "ai">("pgl.mg.ch.liKind", "human");
  const [pool, setPool] = useStored<string>("pgl.mg.ch.liPool", "10+0");
  const [rated, setRated] = useStored("pgl.mg.ch.liRated", false);
  const [aiLevel, setAiLevel] = useStored("pgl.mg.ch.liAi", 3);
  const [aiTime, setAiTime] = useStored<string>("pgl.mg.ch.liAiTime", "10+5");
  const [seeking, setSeeking] = useState(false);
  const [game, setGame] = useState<Game | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState<ChMove | null>(null);
  const [pre, setPre] = useState<ChMove | null>(null);
  const [sure, setSure] = useState(false);
  const seekAbort = useRef<AbortController | null>(null);
  const live = !!game && game.st.status === "started";
  const [overOpen, setOverOpen] = useState(true);

  useEffect(() => { onBusy(live); }, [live, onBusy]);
  useEffect(() => () => onBusy(false), [onBusy]);

  const fail = (e: unknown) => {
    if ((e as Error).name === "AbortError") return;
    if (e instanceof LichessError && e.status === 401) setAuth(null);
    setErr(e instanceof Error ? t(e.message) : t("Das hat nicht geklappt – bitte nochmal versuchen."));
  };

  // Incoming events: a game that starts (also one that is already running when the page opens).
  const [gameId, setGameId] = useState<string | null>(null);
  useEffect(() => { setOverOpen(true); }, [gameId]);
  useEffect(() => {
    if (!auth) return;
    const ac = new AbortController();
    lichess.events((e) => {
      if (e.type === "gameStart" && e.game) { seekAbort.current?.abort(); setSeeking(false); setGameId(e.game.gameId); sfx("win"); }
    }, ac.signal).catch(fail);
    return () => ac.abort();
  }, [auth]); // eslint-disable-line react-hooks/exhaustive-deps

  // The game's own stream: the full game once, then every move with both clocks.
  const at = useRef(0);
  useEffect(() => {
    if (!gameId || !auth) return;
    const ac = new AbortController();
    lichess.game(gameId, (e) => {
      if (e.type === "gameFull" || e.type === "gameState") at.current = performance.now(); // chat lines etc. must not restart the clock
      if (e.type === "gameFull") {
        const f = e as LiFull;
        const me: Side = f.white.id?.toLowerCase() === auth.user.toLowerCase() ? "w" : "b";
        setGame({ id: gameId, full: f, st: f.state, me }); setPending(null);
      } else if (e.type === "gameState") {
        const st = e as LiState;
        setGame((g) => (g ? { ...g, st } : g)); setPending(null);
      }
    }, ac.signal).catch(fail);
    return () => ac.abort();
  }, [gameId, auth]); // eslint-disable-line react-hooks/exhaustive-deps

  const pos = useMemo(() => (game ? replay(game.full.initialFen, game.st.moves) : null), [game]);
  useBrilliant(pos?.s ?? START, !!pos && !!game && game.full.initialFen === "startpos", game?.me ?? null);
  // every finished Lichess game is kept in "Gespeichert", so it can be analysed later (also after the tab was closed)
  const doneGame = game && game.st.status !== "started" && game.st.status !== "created" && game.st.status !== "aborted" ? game : null;
  const doneSan = pos?.s.san;
  useEffect(() => {
    if (!doneGame || !doneSan?.length) return;
    saveGame({ white: pname(doneGame.full.white), black: pname(doneGame.full.black), result: doneGame.st.winner === "white" ? "1-0" : doneGame.st.winner === "black" ? "0-1" : "1/2-1/2", san: doneSan, mode: "lichess", me: doneGame.me });
  }, [doneGame?.id, doneSan?.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = pos && pending && !pos.s.over ? chPlay(pos.s, pending) : pos?.s ?? null;

  // Premove: queued while the opponent is to move, sent the moment it is legal.
  useEffect(() => {
    if (!pre || !game || !pos) return;
    if (pos.s.over || game.st.status !== "started") { setPre(null); return; }
    if (pos.s.turn !== game.me || pending) return;
    const m = chMoves(pos.s).find((x) => x.from === pre.from && x.to === pre.to && (x.promo ?? "q") === (pre.promo ?? "q"));
    setPre(null);
    if (m) void move(m);
  }, [pos]); // eslint-disable-line react-hooks/exhaustive-deps

  // sounds for the opponent's moves
  const lastLen = useRef(0);
  useEffect(() => {
    const n = pos?.s.san.length ?? 0;
    if (n > lastLen.current && lastLen.current > 0) sfx(pos!.s.san[n - 1].includes("x") ? "eat" : "place");
    lastLen.current = n;
  }, [pos]);

  // ticking clocks (the server's times are the truth; this only counts down between updates)
  const [, tick] = useState(0);
  useEffect(() => { if (!live) return; const id = window.setInterval(() => tick((n) => n + 1), 200); return () => window.clearInterval(id); }, [live]);
  const clock = (sd: Side) => {
    if (!game || !game.full.clock) return null;
    const base = sd === "w" ? game.st.wtime : game.st.btime;
    const running = live && pos && pos.s.turn === sd && pos.s.san.length >= 2;
    return running ? Math.max(0, base - (performance.now() - at.current)) : base;
  };

  const seek = async () => {
    const p = POOLS.find((x) => x.id === pool) ?? POOLS[0];
    setErr(null); setSeeking(true);
    const ac = new AbortController(); seekAbort.current = ac;
    try { await lichess.seek(p.m, p.i, rated, ac.signal); } catch (e) { fail(e); } finally { if (seekAbort.current === ac) setSeeking(false); }
  };
  const vsAi = async () => {
    const p = AI_TIME.find((x) => x.id === aiTime) ?? AI_TIME[1];
    setErr(null); setSeeking(true);
    try { const r = await lichess.ai(aiLevel, p.m, p.i, "random"); setGameId(r.id); } catch (e) { fail(e); } finally { setSeeking(false); }
  };
  const move = async (m: ChMove) => {
    if (!game || !pos) return;
    setPending(m); sfx("place");
    try { await lichess.move(game.id, chUci(m)); } catch (e) { setPending(null); fail(e); }
  };
  const act = async (f: () => Promise<unknown>) => { try { await f(); } catch (e) { fail(e); } };
  const resign = () => {
    if (!sure) { setSure(true); window.setTimeout(() => setSure(false), 3500); return; }
    setSure(false); void act(() => lichess.resign(game!.id));
  };

  // ---------- not signed in
  if (!auth) return (
    <div className="chx-li-intro">
      <div className="chx-li-logo" aria-hidden="true"><Swords size={26} /></div>
      <h3>{t("Echte Online-Partien über Lichess")}</h3>
      <p>{t("Melde dich mit deinem Lichess-Konto an und spiel hier auf diesem Brett gegen echte Gegner oder gegen Stockfish – mit Wertung, Uhr und allen Lichess-Regeln. Die Anmeldung läuft auf lichess.org, dein Passwort sieht diese Seite nie.")}</p>
      <Button variant="primary" icon={<LogIn size={17} />} onClick={login}>{t(waiting ? "Warte auf Lichess …" : "Mit Lichess anmelden")}</Button>
      <p className="tiny muted">{t("Die Anmeldung öffnet ein kleines Lichess-Fenster und bleibt danach etwa ein Jahr auf diesem Gerät gespeichert – du bleibst die ganze Zeit hier auf der Seite.")}</p>
      {loginErr && <p className="chx-err">{t(loginErr)}</p>}
      <p className="tiny muted">{t("Kein Konto? Auf lichess.org kostenlos anlegen. Chess.com erlaubt keine Partien auf anderen Seiten – deine Chess.com-Partien kannst du aber unter „Analyse“ auswerten.")}</p>
    </div>
  );

  // ---------- signed in, no game
  if (!game || !s || !pos) return (
    <div className="chx-li-lobby">
      <div className="chx-li-me"><span className="chx-dot w" /><b>{auth.user}</b><span className="muted">{t("bei Lichess angemeldet")}</span>
        <Button size="sm" variant="ghost" icon={<LogOut size={14} />} onClick={() => { void lichessLogout(); setAuth(null); }}>{t("Abmelden")}</Button></div>
      <Seg label={t("Gegner")} value={kind} onChange={setKind} options={[{ id: "human", label: t("Mensch"), icon: <Search size={16} /> }, { id: "ai", label: "Stockfish", icon: <Bot size={16} /> }]} />
      {kind === "human" ? (
        <>
          <div className="chx-pools">
            {POOLS.map((p) => <button key={p.id} type="button" className={`chx-pool ${pool === p.id ? "on" : ""}`} onClick={() => setPool(p.id)} disabled={seeking}><b>{p.id}</b><small>{p.m >= 25 ? t("Klassisch") : t("Schnell")}</small></button>)}
          </div>
          <Seg label={t("Wertung")} value={rated ? "r" : "c"} onChange={(v) => setRated(v === "r")} small options={[{ id: "c", label: t("Ohne Wertung") }, { id: "r", label: t("Gewertet") }]} />
          {seeking
            ? <div className="chx-seeking"><Loader2 size={18} className="spin" />{t("Suche Gegner auf Lichess …")}<Button size="sm" variant="ghost" icon={<X size={14} />} onClick={() => { seekAbort.current?.abort(); setSeeking(false); }}>{t("Abbrechen")}</Button></div>
            : <Button variant="primary" block icon={<Swords size={17} />} onClick={() => void seek()}>{t("Gegner suchen")}</Button>}
          <p className="tiny muted">{t("Über diese Schnittstelle erlaubt Lichess nur Schnellschach und langsamer (ab 10 Minuten).")}</p>
        </>
      ) : (
        <>
          <div className="chx-levels" role="radiogroup" aria-label={t("Stufe")}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <button key={n} type="button" role="radio" aria-checked={aiLevel === n} className={aiLevel === n ? "on" : ""} onClick={() => setAiLevel(n)}>{n}</button>)}
          </div>
          <Seg label={t("Bedenkzeit")} value={aiTime} onChange={setAiTime} small options={AI_TIME.map((p) => ({ id: p.id, label: p.id }))} />
          <Button variant="primary" block icon={seeking ? <Loader2 size={17} className="spin" /> : <Bot size={17} />} disabled={seeking} onClick={() => void vsAi()}>{t("Gegen Stockfish spielen")}</Button>
        </>
      )}
      {err && <p className="chx-err">{err}</p>}
    </div>
  );

  // ---------- a game
  const { full, st, me } = game;
  const cap = chCaptured(s), mat = material(cap);
  const top: Side = me === "w" ? "b" : "w";
  const pl = (sd: Side) => (sd === "w" ? full.white : full.black);
  const over = st.status !== "started" && st.status !== "created";
  const oppDraw = me === "w" ? st.bdraw : st.wdraw, myDraw = me === "w" ? st.wdraw : st.bdraw;
  const result = over ? (st.winner ? (st.winner === (me === "w" ? "white" : "black") ? t("Gewonnen!") : t("Verloren")) : st.status === "aborted" ? t("Abgebrochen") : t("Remis")) : null;
  const toOwn = (): OwnGame => ({ san: pos.s.san, white: pname(full.white), black: pname(full.black), result: st.winner === "white" ? "1-0" : st.winner === "black" ? "0-1" : "1/2-1/2" });

  return (
    <div className="chx-live">
      <div className="chx-boardcol">
        <PlayerBar side={top} name={pname(pl(top))} rating={pl(top).rating} took={top === "w" ? cap.w : cap.b} lead={top === "w" ? mat : -mat} active={live && s.turn === top} clock={clock(top)} />
        <Board s={s} flip={me === "b"} moveFor={live && !pending ? me : undefined} onMove={(m) => void move(m)} premove={live ? me : undefined} pre={pre} onPremove={setPre} />
        <PlayerBar side={me} name={pname(pl(me))} rating={pl(me).rating} took={me === "w" ? cap.w : cap.b} lead={me === "w" ? mat : -mat} active={live && s.turn === me} clock={clock(me)} />
        <Positions fen={chFenOf(pos.s)} label={`${pname(pl("w"))} – ${pname(pl("b"))} · Lichess`} />
      </div>
      <div className="chx-panel">
        <div className="chx-panel-top">
          <span className="chx-live-tag"><span className={`chx-livedot ${live ? "on" : ""}`} />{live ? t("Live auf Lichess") : t("Partie beendet")}</span>
          <span className="muted">{full.clock ? `${full.clock.initial / 60000}+${full.clock.increment / 1000}` : ""} · {full.rated ? t("Gewertet") : t("Ohne Wertung")}</span>
        </div>
        {over && <div className={`chx-overline ${st.winner ? (st.winner === (me === "w" ? "white" : "black") ? "win" : "lose") : "draw"}`}><b>{result}</b><span>{t(STATUS[st.status] ?? st.status)}</span></div>}
        {live && oppDraw && !myDraw && (
          <div className="chx-offer"><Handshake size={16} />{t("Dein Gegner bietet Remis an")}
            <Button size="sm" variant="primary" onClick={() => void act(() => lichess.draw(game.id, true))}>{t("Annehmen")}</Button>
            <Button size="sm" variant="ghost" onClick={() => void act(() => lichess.draw(game.id, false))}>{t("Ablehnen")}</Button></div>
        )}
        {openingOf(pos.s.san) && <div className="chx-opening"><small>{t("Eröffnung")}</small><b>{t(openingOf(pos.s.san)!)}</b></div>}
        <MoveTable san={pos.s.san} cur={pos.s.san.length} empty={t("Noch keine Züge")} />
        <div className="chx-actions">
          {live && pos.s.san.length < 2 && <Button size="sm" variant="ghost" icon={<X size={14} />} onClick={() => void act(() => lichess.abort(game.id))}>{t("Abbrechen")}</Button>}
          {live && pos.s.san.length >= 2 && <Button size="sm" variant="ghost" icon={<Handshake size={14} />} disabled={!!myDraw} onClick={() => void act(() => lichess.draw(game.id, true))}>{myDraw ? t("Remis angeboten") : t("Remis anbieten")}</Button>}
          {live && <Button size="sm" variant={sure ? "danger" : "ghost"} icon={<Flag size={14} />} onClick={resign}>{sure ? t("Wirklich?") : t("Aufgeben")}</Button>}
          {over && <Button size="sm" variant="primary" disabled={!pos.s.san.length} onClick={() => onAnalyse(toOwn())}>{t("Partie analysieren")}</Button>}
          {over && <Button size="sm" onClick={() => { setGame(null); setGameId(null); }}>{t("Neue Partie")}</Button>}
        </div>
        {live && <p className="tiny muted chx-note">{t("Während einer Lichess-Partie sind Bewertung und Hilfen aus – so verlangen es die Fair-Play-Regeln von Lichess.")}</p>}
        {!pos.ok && <p className="chx-err">{t("Ein Zug von Lichess ließ sich nicht lesen – auf Lichess öffnen.")}</p>}
        {err && <p className="chx-err">{err}</p>}
      </div>
      {over && overOpen && st.status !== "aborted" && pos.s.san.length > 0 && (
        <GameOver mate={st.status === "mate"} kind={st.winner ? (st.winner === (me === "w" ? "white" : "black") ? "win" : "lose") : "draw"} title={result ?? ""} reason={t(STATUS[st.status] ?? st.status)}
          opponent={pname(pl(top))} san={pos.s.san} online={false} rematch="none"
          onRematch={() => { setGame(null); setGameId(null); }} onAccept={() => {}} onDecline={() => {}} onNew={() => { setGame(null); setGameId(null); }}
          onAnalyse={() => onAnalyse(toOwn())} onClose={() => setOverOpen(false)} />
      )}
    </div>
  );
}
