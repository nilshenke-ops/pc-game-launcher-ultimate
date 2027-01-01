// Game analysis right on the site (3.88): your own game, your games from Chess.com or Lichess, or any PGN.
// Accounts: a Chess.com or Lichess name is linked once and stays saved on this device; profile, ratings and the
// latest games load by themselves. Evaluation: Stockfish 17 running in this browser (WebAssembly); a game Lichess
// has already analysed uses that analysis. If the engine cannot start, a rough analysis of our own takes over.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Lightbulb, Star, Pause, ListOrdered, ArrowLeft, Bot, ClipboardPaste, Cloud, Copy, Cpu, Link2, Loader2, MousePointerClick, Play, RefreshCw, Search, Undo2, Unlink, X, Zap } from "lucide-react";
import { t } from "../../../lib/i18n";
import { toast } from "../../../lib/hooks";
import { Button } from "../../../components/ui";
import { chCaptured, chFen, chPlay, chSan, type ChMove, type Chess, type ChScore } from "../../../lib/minigames3";
import { chParsePgn, chPgn, chReport, chUci, chUciMove, evalCp, judge, winPct, type PgnGame } from "../../../lib/chess-pgn";
import { chessComGameById, chessComGames, chessComProfile, gameLink, lichessGame, lichessGames, type GameLink, OnlineError, validUser, type CcProfile, type OnlineGame } from "../../../lib/chess-online";
import { addMistakes, keyMoments, loadEvals, saveEvals, saveGame, type Mistake, type SavedGame } from "../../../lib/chess-library";
import { takeChessLink } from "../../../lib/shared-link";
import { lichessAuth } from "../../../lib/lichess-play";
import { explainStep, type Why } from "../../../lib/chess-explain";
import { Stockfish, type SfScore } from "../../../lib/stockfish";
import { Seg, useStored } from "../shared";
import { Board, type Arrow } from "./Board";
import GamesList from "./GamesList";
import { isBadRating, isQueenSac, rateMoves, RATINGS, RATING_COLOR, RATING_LABEL, countRatings, type Rating } from "../../../lib/chess-rating";
import { RatingIcon } from "./rating";
import { perfLite } from "../../../lib/perf";
import { brilliantSound, queenSacSound, sfx } from "../fx";
import { openingOf } from "../../../lib/chess-learn";
import { EvalBar, EvalGraph, JUDGE_LABEL, MARK, material, MoveNav, MoveTable, PlayerBar, evalText } from "./parts";

export interface OwnGame { san: string[]; white: string; black: string; result?: string; me?: "w" | "b" | "both" }
type Src = "own" | "chesscom" | "lichess" | "pgn" | "saved";
interface Ev { cp?: number | null; mate?: number | null; best?: string; bestUci?: string; second?: { cp: number | null; mate: number | null } | null }
interface Loaded { game: PgnGame; white: string; black: string; wr?: number; br?: number; result: string; source: Src; me?: "w" | "b" | "both"; officialAcc?: { w?: number; b?: number }; accFrom?: string }

const SPEED: Record<string, string> = { bullet: "Bullet", blitz: "Blitz", rapid: "Schnell", classical: "Klassisch", daily: "Fernschach", correspondence: "Fernschach", ultraBullet: "UltraBullet" };
const errText = (e: unknown) => (e instanceof OnlineError ? (e.kind === "notfound" ? t("Kein Spieler mit diesem Namen gefunden") : t(e.message)) : t("Das hat nicht geklappt – bitte nochmal versuchen."));
const DEPTH = 12;
const hash = (x: string) => { let h = 5381; for (let i = 0; i < x.length; i++) h = ((h << 5) + h + x.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
/** "Probier-Modus": your own moves from a position of the game. */
interface Alt { base: number; states: Chess[]; evs: (SfScore | null)[]; demo?: boolean; hint?: boolean }

/** Lichess analysis (one entry per move) → one evaluation per position. */
const overEval = (s: Chess): Ev => ({ cp: s.over?.winner === "w" ? 1000 : s.over?.winner === "b" ? -1000 : 0, mate: null });
const sanLine = (s: Chess, pv: string[], n = 8) => { const out: string[] = []; let st = s; for (const u of pv.slice(0, n)) { const m = chUciMove(st, u); if (!m) break; out.push(chSan(st, m)); st = chPlay(st, m); } return out; };

/** A linked account: name, profile and games, loaded by themselves. */
function Account({ kind, name, onLink, onUnlink, onOpen }: { kind: "chesscom" | "lichess"; name: string; onLink: (n: string) => void; onUnlink: () => void; onOpen: (g: OnlineGame) => void }) {
  const [draft, setDraft] = useState("");
  const [prof, setProf] = useState<CcProfile | null>(null);
  const [list, setList] = useState<OnlineGame[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!name) return;
    const ac = new AbortController();
    setBusy(true); setErr(null); setList(null);
    (async () => {
      try {
        if (kind === "chesscom") setProf(await chessComProfile(name, ac.signal));
        const games = kind === "chesscom" ? await chessComGames(name, ac.signal) : await lichessGames(name, ac.signal);
        setList(games); if (!games.length) setErr(t("Keine Partien gefunden"));
      } catch (e) { if ((e as Error).name !== "AbortError") setErr(errText(e)); }
      finally { if (!ac.signal.aborted) setBusy(false); }
    })();
    return () => ac.abort();
  }, [kind, name, n]);

  const link = async () => {
    const v = draft.trim();
    if (!validUser(kind, v)) { setErr(t("Bitte einen gültigen Benutzernamen eingeben")); return; }
    setBusy(true); setErr(null);
    try { if (kind === "chesscom") await chessComProfile(v); else await lichessGames(v, undefined, 1); onLink(v); toast(t("Konto verbunden"), "success"); }
    catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  };

  if (!name) return (
    <div className="chx-acct">
      <div className="chx-acct-head"><span className={`chx-acct-logo ${kind}`}>{kind === "chesscom" ? "C" : "L"}</span>
        <div><b>{kind === "chesscom" ? t("Chess.com-Konto verbinden") : t("Lichess-Konto verbinden")}</b><span className="muted">{t("Einmal eingeben – bleibt auf diesem Gerät gespeichert.")}</span></div></div>
      <form className="chx-user" onSubmit={(e) => { e.preventDefault(); void link(); }}>
        <input className="input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={kind === "chesscom" ? t("Dein Chess.com-Name") : t("Dein Lichess-Name")} autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={t("Benutzername")} />
        <Button type="submit" variant="primary" icon={busy ? <Loader2 size={16} className="spin" /> : <Link2 size={16} />} disabled={busy || !draft.trim()}>{t("Verbinden")}</Button>
      </form>
      {err && <p className="chx-err">{err}</p>}
      <p className="tiny muted chx-note">{kind === "chesscom"
        ? t("Chess.com erlaubt anderen Seiten keine Anmeldung mit deinem Passwort. Dein Benutzername genügt: Wertungen und alle öffentlichen Partien kommen über die offizielle Daten-Schnittstelle von Chess.com, nur lesend.")
        : t("Liest deine öffentlichen Partien über die Lichess-Schnittstelle – mit der Lichess-Analyse, wo es eine gibt.")}</p>
    </div>
  );

  return (
    <div className="chx-acct on">
      <div className="chx-acct-head">
        {prof?.avatar ? <img className="chx-acct-ava" src={prof.avatar} alt="" referrerPolicy="no-referrer" /> : <span className={`chx-acct-logo ${kind}`}>{kind === "chesscom" ? "C" : "L"}</span>}
        <div><b>{prof?.title && <em className="chx-title">{prof.title}</em>}{prof?.name ?? name}</b><span className="muted">{kind === "chesscom" ? t("Chess.com verbunden") : t("Lichess verbunden")}</span></div>
        <Button size="sm" variant="ghost" icon={busy ? <Loader2 size={14} className="spin" /> : <RefreshCw size={14} />} disabled={busy} onClick={() => setN(n + 1)} aria-label={t("Aktualisieren")}>{t("Aktualisieren")}</Button>
        <Button size="sm" variant="ghost" icon={<Unlink size={14} />} onClick={onUnlink}>{t("Trennen")}</Button>
      </div>
      {prof && prof.ratings.length > 0 && (
        <div className="chx-ratings">
          {prof.ratings.map((r) => <div key={r.kind} className="chx-rate"><small>{t(SPEED[r.kind] ?? r.kind)}</small><b>{r.rating}</b><span>{r.win}/{r.draw}/{r.loss}</span></div>)}
          {prof.puzzle && <div className="chx-rate"><small>{t("Aufgaben")}</small><b>{prof.puzzle}</b><span>{t("beste")}</span></div>}
        </div>
      )}
      {err && <p className="chx-err">{err}</p>}
      {busy && !list && <div className="chx-puz-msg"><Loader2 size={18} className="spin" />{t("Lade deine Partien …")}</div>}
      {list && list.length > 0 && (
        <div className="chx-list">
          {list.map((o) => {
            const me = name.trim().toLowerCase(), meW = o.white.name.toLowerCase() === me, meB = o.black.name.toLowerCase() === me;
            const res = o.result === "1/2-1/2" ? "draw" : !(meW || meB) || o.result === "*" ? "open" : (o.result === "1-0" && meW) || (o.result === "0-1" && meB) ? "win" : "loss";
            const acc = meW ? o.white.accuracy : meB ? o.black.accuracy : undefined;
            return (
              <button key={o.id} type="button" className={`chx-gitem ${res}`} onClick={() => onOpen(o)}>
                <span className="chx-gitem-res">{res === "win" ? t("Sieg") : res === "loss" ? t("Niederlage") : res === "draw" ? t("Remis") : o.result}</span>
                <span className="chx-gitem-who"><b>{o.white.name}</b>{o.white.rating ? ` ${o.white.rating}` : ""} <i>–</i> <b>{o.black.name}</b>{o.black.rating ? ` ${o.black.rating}` : ""}</span>
                <span className="chx-gitem-meta">{t(SPEED[o.speed] ?? o.speed)} · {new Date(o.date).toLocaleDateString()}{o.opening ? ` · ${o.opening}` : ""}</span>
                {acc != null && <span className="chx-gitem-acc" title={t("Genauigkeit")}>{Math.round(acc)}%</span>}
                {o.analysis?.length ? <span className="chx-gitem-li" title={t("Von Lichess analysiert")}><Cloud size={13} /></span> : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Analysis({ own }: { own: OwnGame | null }) {
  const [src, setSrc] = useStored<Src>("pgl.mg.ch.anSrc", own?.san.length ? "own" : "chesscom");
  const [ccAcc, setCcAcc] = useStored("pgl.mg.ch.ccAccount", "");
  const [liAcc, setLiAcc] = useStored("pgl.mg.ch.liAccount", lichessAuth()?.user ?? "");
  const [pgnText, setPgnText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [g, setG] = useState<Loaded | null>(null);
  const [cur, setCur] = useState(0);
  const [moreWhy, setMoreWhy] = useState(false);
  const [coachImg, setCoachImg] = useState(true);
  const [auto, setAuto] = useState(false);
  const [linesOn, setLinesOn] = useState(false);
  const [lines, setLines] = useState<{ fen: string; l: { uci: string; cp: number | null; mate: number | null }[] }>({ fen: "", l: [] });
  const linesSf = useRef<Stockfish | null>(null);
  useEffect(() => setMoreWhy(false), [cur]);
  const [flip, setFlip] = useState(false);
  const [evals, setEvals] = useState<(Ev | null)[]>([]);
  const [by, setBy] = useState<"lichess" | "stockfish" | "device" | null>(null);
  const [live, setLive] = useState<SfScore | null>(null);
  const [alt, setAlt] = useState<Alt | null>(null);
  const altRun = useRef(0);
  const sf = useRef<Stockfish | null>(null);
  const worker = useRef<Worker | null>(null);
  const job = useRef(0);
  const hintSf = useRef<Stockfish | null>(null);
  const [hint, setHint] = useState<{ fen: string; best: string } | null>(null);
  useEffect(() => () => { sf.current?.quit(); sf.current = null; hintSf.current?.quit(); hintSf.current = null; worker.current?.terminate(); worker.current = null; }, []);
  const engine = () => (sf.current ??= new Stockfish());

  // ---------- fallback: our own rough analysis (worker), one position after another
  const runDevice = useCallback((game: PgnGame, id: number) => {
    setBy("device");
    const states = game.states as Chess[];
    const apply = (k: number, sc: ChScore) => setEvals((ev) => {
      if (id !== job.current) return ev;
      const n = ev.slice(); const s = states[k];
      n[k] = s.over ? overEval(s) : { cp: sc.cp, mate: sc.mate, best: sc.best ? chSan(s, sc.best) : undefined, bestUci: sc.best ? chUci(sc.best) : undefined };
      return n;
    });
    try {
      worker.current ??= new Worker(new URL("../../../lib/chess-worker.ts", import.meta.url), { type: "module" });
      worker.current.onmessage = (e: MessageEvent<{ id: number; k?: number; score?: ChScore }>) => { if (e.data.id === id && e.data.score && e.data.k != null) apply(e.data.k, e.data.score); };
      worker.current.postMessage({ id, kind: "analyse", states, budget: states.length > 120 ? 120 : 220 });
    } catch { /* nothing more we can do */ }
  }, []);

  // ---------- Stockfish in the browser, position after position
  const runEngine = useCallback(async (game: PgnGame, id: number) => {
    setBy("stockfish");
    const e = engine();
    try {
      for (let k = 0; k < game.states.length; k++) {
        if (id !== job.current) return;
        const s = game.states[k];
        let ev: Ev;
        if (s.over) ev = overEval(s);
        else {
          const r = await e.run(chFen(s), `go depth ${DEPTH} movetime 380`);
          const m = r.best ? chUciMove(s, r.best) : null;
          ev = { cp: r.cp, mate: r.mate, best: m ? chSan(s, m) : undefined, bestUci: r.best ?? undefined };
        }
        if (id !== job.current) return;
        setEvals((old) => { const n = old.slice(); n[k] = ev; return n; });
      }
    } catch {
      if (id === job.current) { setEvals(game.states.map(() => null)); runDevice(game, id); }
    }
  }, [runDevice]);

  const open = (l: Loaded) => {
    if (!l.game.states.length) return;
    const id = ++job.current;
    sf.current?.cancel();
    setG(l); setCur(l.game.san.length); setLive(null); setErr(null);
    // always our own Stockfish (also for Lichess and Chess.com games); a finished analysis is kept on the device and opens at once
    const cached = loadEvals(l.game.san);
    if (cached && cached.length === l.game.states.length) { setBy("stockfish"); setEvals(cached as Ev[]); }
    else { setEvals(l.game.states.map(() => null)); void runEngine(l.game, id); }
  };
  const openOnline = (o: OnlineGame, me: string) => {
    const game = chParsePgn(o.pgn);
    if (!game.san.length) { setErr(t("Diese Partie hat keine Züge")); return; }
    setFlip(o.black.name.toLowerCase() === me.toLowerCase());
    const mine = o.black.name.toLowerCase() === me.toLowerCase() ? "b" : o.white.name.toLowerCase() === me.toLowerCase() ? "w" : "both";
    if (game.start.full === 1 && game.start.turn === "w" && !game.tags.FEN) saveGame({ white: o.white.name, black: o.black.name, result: o.result, san: game.san, mode: o.source === "chesscom" ? "chesscom" : "lichess", me: mine });
    open({ game, white: o.white.name, black: o.black.name, wr: o.white.rating, br: o.black.rating, result: o.result, source: o.source, me: mine });
  };
  // a pasted link, a shared text or a PGN – one field for everything
  const [paste, setPaste] = useState("");
  const [ask, setAsk] = useState<GameLink | null>(null);
  const [who, setWho] = useState("");
  const [finding, setFinding] = useState(false);
  const findAc = useRef<AbortController | null>(null);
  useEffect(() => () => findAc.current?.abort(), []);
  const openLink = async (l: GameLink, name?: string) => {
    findAc.current?.abort(); const a = (findAc.current = new AbortController());
    setFinding(true); setErr(null);
    try {
      if (l.source === "lichess") { openOnline(await lichessGame(l.id, a.signal), liAcc); setPaste(""); return; }
      const names = [...new Set([name, ccAcc, ...(l.names ?? [])].filter((x): x is string => !!x && validUser("chesscom", x)))];
      for (const n of names) {
        try {
          const o = await chessComGameById(n, l, a.signal); if (a.signal.aborted) return;
          if (name && !ccAcc) setCcAcc(name);
          openOnline(o, ccAcc || n); setAsk(null); setPaste(""); setWho(""); return;
        } catch (e) { if (!(e instanceof OnlineError) || e.kind !== "notfound") throw e; }
      }
      setAsk(l);
      if (name) setErr(t("Unter diesem Namen ist die Partie nicht dabei. Stimmt der Name? Ganz neue Partien gibt Chess.com erst nach ein paar Minuten heraus."));
    } catch (e) { if ((e as Error).name !== "AbortError") setErr(e instanceof OnlineError && e.kind === "notfound" ? t("Diese Partie wurde nicht gefunden.") : errText(e)); }
    finally { if (findAc.current === a) setFinding(false); }
  };
  const openPasted = (text: string) => {
    const l = gameLink(text); setAsk(null);
    if (l) { void openLink(l); return; }
    if (/chess\.com|lichess\.org/i.test(text) && !/\d\.\s*\S/.test(text)) { setErr(t("Das ist kein Link zu einer Partie. Öffne die Partie, tippe auf „Teilen“ und kopiere den Link.")); return; }
    openPgn(text);
  };
  const openOwn = () => {
    if (!own?.san.length) return;
    setFlip(false);
    open({ game: chParsePgn(chPgn(own.san)), white: own.white, black: own.black, result: own.result ?? "*", source: "own", me: own.me ?? "both" });
  };
  const openSaved = (sg: SavedGame) => {
    setFlip(sg.me === "b");
    open({ game: chParsePgn(chPgn(sg.san)), white: sg.white, black: sg.black, result: sg.result, source: "saved", me: sg.me ?? "both" });
  };
  const openPgn = (text = pgnText) => {
    const game = chParsePgn(text);
    if (!game.san.length) { setErr(game.error ? t("Unbekannter Zug: {m}").replace("{m}", game.error) : t("Keine Züge gefunden – ist das eine PGN?")); return; }
    setFlip(false);
    const white = game.tags.White ?? t("Weiß"), black = game.tags.Black ?? t("Schwarz"), result = game.tags.Result ?? "*";
    if (!game.error && game.start.full === 1 && game.start.turn === "w" && !game.tags.FEN) saveGame({ white, black, result, san: game.san, mode: "import", me: "both" });
    open({ game, white, black, result, source: "pgn", me: "both" });
    if (game.error) toast(t("Ab Zug {m} ließ sich die Partie nicht lesen").replace("{m}", game.error), "info");
  };

  const report = useMemo(() => {
    if (!g) return null;
    const known = evals.findIndex((e) => !e);
    const upto = known < 0 ? evals.length : known;
    return { r: chReport(g.game.san.slice(0, Math.max(0, upto - 1)), evals.slice(0, upto) as Ev[], g.game.start.turn), done: known < 0 && evals.length > 0, upto };
  }, [g, evals]);

  // chess.com-style rating of every move (brilliant … blunder)
  const ratings = useMemo(() => (g ? rateMoves(g.game.states, g.game.moves, g.game.san, evals) : []), [g, evals]);

  // afterwards, quietly: was the best move the only good one? (the second best move of those positions, each looked at once)
  const secondSf = useRef<Stockfish | null>(null);
  useEffect(() => () => { secondSf.current?.quit(); secondSf.current = null; }, []);
  const allDone = !!report?.done;
  useEffect(() => {
    if (!g || !allDone || by !== "stockfish") return;
    let on = true;
    (async () => {
      const found = new Map<number, Ev["second"]>();
      try {
        for (let k = 0; k < g.game.moves.length; k++) {
          const e = evals[k];
          if (ratings[k] !== "best" || !e || e.second !== undefined) continue;
          const l = await (secondSf.current ??= new Stockfish()).top(chFen(g.game.states[k]), 2, "go depth 11 movetime 200");
          if (!on) return;
          found.set(k, l[1] ? { cp: l[1].cp, mate: l[1].mate } : null);
        }
      } catch { /* engine gone: the rating stays "best" */ }
      if (on && found.size) setEvals((old) => old.map((e, k) => (e && found.has(k) ? { ...e, second: found.get(k) } : e)));
    })();
    return () => { on = false; secondSf.current?.cancel(); };
  }, [g, allDone, by]); // eslint-disable-line react-hooks/exhaustive-deps

  // a finished analysis stays on the device
  useEffect(() => { if (g && report?.done && by === "stockfish") saveEvals(g.game.san, evals as Ev[]); }, [g, report?.done, by, evals]); // eslint-disable-line react-hooks/exhaustive-deps
  // coming from a game you just played: open it straight away
  // … or from "Teilen" in the Chess.com app
  useEffect(() => { const x = takeChessLink(); if (x) { setPaste(x); openPasted(x); } else if (own?.san.length) { setSrc("own"); openOwn(); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // the moments that swung the game most (winning chances of the mover before/after) – every one jumps to its position
  const moments = useMemo(() => {
    if (!g || !report?.done) return [];
    const sw = report.r.moves.map((m, i) => {
      const a = evals[i], b = evals[i + 1];
      if (!a || !b) return { ply: i + 1, loss: 0 };
      const sign = m.side === "w" ? 1 : -1;
      return { ply: i + 1, loss: winPct(sign * evalCp(a)) - winPct(sign * evalCp(b)) };
    });
    return keyMoments(sw);
  }, [g, report, evals]);
  // mistakes of yours become training positions (Aufgabe → Eigene Fehler); stored once per game
  const [kept, setKept] = useState(0);
  useEffect(() => {
    setKept(0);
    if (!g || !report?.done || by === "device" || !(g.source === "own" || g.source === "pgn" || g.source === "saved" || g.me === "w" || g.me === "b")) return;
    const gid = hash(g.game.san.join(" "));
    const mine = (sd: "w" | "b") => (g.me ?? "both") === "both" || g.me === sd;
    const out: Mistake[] = [];
    report.r.moves.forEach((m, i) => {
      const before = evals[i];
      if (!m.judgment || m.judgment === "inaccuracy" || !mine(m.side) || !before?.bestUci || !before.best) return;
      const played = g.game.moves[i];
      if (!played || chUci(played) === before.bestUci) return;
      out.push({ id: `${gid}:${i + 1}`, fen: chFen(g.game.states[i]), best: before.bestUci, played: m.san, bestSan: before.best, loss: Math.round(winPct(evalCp(before) * (m.side === "w" ? 1 : -1)) - winPct(evalCp(evals[i + 1]!) * (m.side === "w" ? 1 : -1))), side: m.side, game: gid, at: Date.now() });
    });
    addMistakes(out);
    setKept(out.length);
  }, [g, report?.done]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- once the game is through: a deeper look at the position shown, live
  const state = g?.game.states[Math.min(cur, (g?.game.states.length ?? 1) - 1)];
  const done = !!report?.done;
  useEffect(() => {
    setLive(null);
    if (alt || !state || state.over || !done || by === "device") return;
    const e = engine();
    let on = true;
    const tm = window.setTimeout(() => {
      e.run(chFen(state), (perfLite() ? "go depth 18 movetime 1800" : "go depth 22 movetime 6000"), undefined, (r) => { if (on && r.depth >= 8) setLive(r); }).then((r) => { if (on) setLive(r); }).catch(() => {});
    }, 250);
    return () => { on = false; window.clearTimeout(tm); e.cancel(); };
  }, [state, done, by, !!alt]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- the next best move must show up on EVERY position, also while the whole game is still being analysed
  // (or when the source gave no best move): a second small engine looks at just the position shown
  const stateFen = state ? chFen(state) : "";
  const haveBest = !!(g && evals[Math.min(cur, evals.length - 1)]?.bestUci);
  useEffect(() => {
    if (alt || !state || state.over || haveBest || live?.best) return;
    let on = true;
    const tm = window.setTimeout(() => {
      const e = (hintSf.current ??= new Stockfish());
      e.run(stateFen, "go depth 12 movetime 900").then((r) => { if (on && r.best) setHint({ fen: stateFen, best: r.best }); }).catch(() => {});
    }, 200);
    return () => { on = false; window.clearTimeout(tm); hintSf.current?.cancel(); };
  }, [stateFen, haveBest, !!alt]); // eslint-disable-line react-hooks/exhaustive-deps

  // autoplay through the game
  useEffect(() => {
    if (!auto || !g) return;
    const id = window.setInterval(() => setCur((c) => { if (c >= g.game.states.length - 1) { setAuto(false); return c; } return c + 1; }), 1300);
    return () => window.clearInterval(id);
  }, [auto, g]);
  // top 3 engine lines for the position shown
  useEffect(() => {
    if (!linesOn || alt || !state || state.over) return;
    let on = true;
    const tm = window.setTimeout(() => { (linesSf.current ??= new Stockfish()).top(stateFen, 3, "go depth 13 movetime 800").then((l) => { if (on) setLines({ fen: stateFen, l }); }).catch(() => {}); }, 250);
    return () => { on = false; window.clearTimeout(tm); linesSf.current?.cancel(); };
  }, [linesOn, stateFen, !!alt]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { linesSf.current?.quit(); linesSf.current = null; }, []);
  const copyFen = async () => { try { await navigator.clipboard.writeText(stateFen); toast(t("FEN kopiert"), "success"); } catch { toast(t("Kopieren ging nicht"), "error"); } };
  const copyPgn = async () => {
    if (!g) return;
    const pgn = chPgn(g.game.san, { White: g.white, Black: g.black, Result: g.result }, g.game.start.full, g.game.start.turn);
    try { await navigator.clipboard.writeText(pgn); toast(t("PGN kopiert"), "success"); } catch { toast(t("Kopieren ging nicht"), "error"); }
  };

  // ---------- try-it mode: play your own moves from the position shown and see how good they are
  useEffect(() => { altRun.current++; setAlt(null); }, [cur, g]);
  const altN = alt?.states.length ?? 0, altLast = alt?.states[altN - 1];
  useEffect(() => {
    if (!alt || !altLast || altLast.over || alt.demo) return;
    const idx = altN - 1; let on = true;
    const e = engine();
    const put = (r: SfScore) => setAlt((a) => (a && a.states.length > idx ? { ...a, evs: a.evs.map((x, k) => (k === idx ? r : x)) } : a));
    const tm = window.setTimeout(() => { e.run(chFen(altLast), "go depth 14 movetime 900", undefined, (r) => { if (on && r.depth >= 8) put(r); }).then((r) => { if (on) put(r); }).catch(() => {}); }, 200);
    return () => { on = false; window.clearTimeout(tm); e.cancel(); };
  }, [altN, !!alt, alt?.demo]); // eslint-disable-line react-hooks/exhaustive-deps
  const startTry = (base: number, st: Chess) => { altRun.current++; setLive(null); setAlt({ base, states: [st], evs: [null] }); };
  const tryMove = (m: ChMove, from: Chess) => {
    altRun.current++;
    setAlt((a) => { const next = chPlay(from, m); return a ? { ...a, states: [...a.states, next], evs: [...a.evs, null], demo: false } : { base: cur, states: [from, next], evs: [null, null] }; });
  };
  const altBack = () => { altRun.current++; setAlt((a) => (a && a.states.length > 1 ? { ...a, states: a.states.slice(0, -1), evs: a.evs.slice(0, -1), demo: false } : a)); };
  /** The engine plays `plies` moves on the board, slowly, so you can watch the idea (the first can be given). */
  const playLine = async (start: Chess, base: number, plies: number, first?: ChMove | null) => {
    const id = ++altRun.current; setLive(null);
    let st = start; setAlt({ base, states: [st], evs: [null], demo: true });
    const e = engine();
    for (let i = 0; i < plies && !st.over; i++) {
      await sleep(i === 0 ? 400 : 1000); if (id !== altRun.current) return;
      let m: ChMove | null = i === 0 ? first ?? null : null;
      if (!m) { try { const r = await e.run(chFen(st), "go depth 12 movetime 700"); m = r.best ? chUciMove(st, r.best) : null; } catch { break; } }
      if (id !== altRun.current || !m) break;
      st = chPlay(st, m); const nst = st;
      setAlt((a) => (a ? { ...a, states: [...a.states, nst], evs: [...a.evs, null] } : a));
    }
    if (id === altRun.current) setAlt((a) => (a ? { ...a, demo: false } : a));
  };

  // ---------- picking a game
  // sounds for brilliant moves / queen sacrifices while stepping through the game (must stay above the early return: hook order)
  const rtNow = !alt && cur > 0 && g ? ratings[cur - 1] ?? null : null;
  // every step through the game makes the move sound (capture, check, castling, normal move) – like on chess.com
  const lastCur = useRef(cur);
  useEffect(() => {
    const prev = lastCur.current; lastCur.current = cur;
    if (!g || cur < 1 || cur === prev) return;
    const san = g.game.san[cur - 1] ?? "";
    if (/#/.test(san)) sfx("boom"); else if (/\+/.test(san)) sfx("hit"); else if (/x/.test(san)) sfx("eat"); else sfx("place");
  }, [cur]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!g || alt || !rtNow || cur < 1) return;
    const m = g.game.moves[cur - 1];
    if (!isBadRating(rtNow) && m && isQueenSac(g.game.states[cur - 1], m)) queenSacSound(); else if (rtNow === "brilliant") brilliantSound();
  }, [cur, rtNow]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!g) return (
    <div className="chx-pick">
      <section className="chx-paste" aria-label={t("Partie-Link einfügen")}>
        <b>{t("Partie-Link einfügen")}</b>
        <span className="muted">{t("Auf Chess.com oder Lichess bei der Partie „Teilen“ → Link kopieren und hier einfügen. Jeder Zug wird kostenlos geprüft, so oft du willst.")}</span>
        <form className="chx-user" onSubmit={(e) => { e.preventDefault(); if (paste.trim()) openPasted(paste); }}>
          <input className="input" value={paste} onChange={(e) => { setPaste(e.target.value); setAsk(null); setErr(null); }} placeholder="https://www.chess.com/game/live/…" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={t("Link oder PGN der Partie")} />
          {paste.trim() ? <Button type="submit" variant="primary" icon={finding ? <Loader2 size={16} className="spin" /> : <Search size={16} />} disabled={finding}>{t("Analysieren")}</Button>
            : <Button icon={<ClipboardPaste size={16} />} onClick={async () => { try { const x = (await navigator.clipboard.readText()).trim(); if (x) { setPaste(x.slice(0, 20000)); openPasted(x.slice(0, 20000)); } } catch { toast(t("Einfügen ging nicht – bitte manuell einfügen"), "info"); } }}>{t("Einfügen")}</Button>}
        </form>
        {ask && (
          <form className="chx-user" onSubmit={(e) => { e.preventDefault(); const n = who.trim(); if (!validUser("chesscom", n)) setErr(t("Bitte einen gültigen Benutzernamen eingeben")); else void openLink(ask, n); }}>
            <label className="chx-paste-q" htmlFor="chx-who">{t("Wessen Partie ist das? Der Chess.com-Name von einem der beiden Spieler genügt.")}</label>
            <input id="chx-who" className="input" autoFocus value={who} onChange={(e) => setWho(e.target.value)} placeholder={t("Dein Chess.com-Name")} autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={25} />
            <Button type="submit" variant="primary" icon={finding ? <Loader2 size={16} className="spin" /> : <Search size={16} />} disabled={finding || !who.trim()}>{t("Partie finden")}</Button>
          </form>
        )}
        {err && <p className="chx-err" role="alert">{err}</p>}
      </section>
      <Seg label={t("Partie aus")} value={src} onChange={(v) => { setSrc(v); setErr(null); }} options={[
        { id: "chesscom", label: "Chess.com" }, { id: "lichess", label: "Lichess" },
        ...(own?.san.length ? [{ id: "own" as Src, label: t("Diese Partie") }] : []), { id: "saved", label: t("Gespeichert") }, { id: "pgn", label: "PGN" }]} />
      {src === "saved" && <GamesList onOpen={openSaved} />}
      {src === "chesscom" && <Account kind="chesscom" name={ccAcc} onLink={setCcAcc} onUnlink={() => setCcAcc("")} onOpen={(o) => openOnline(o, ccAcc)} />}
      {src === "lichess" && <Account kind="lichess" name={liAcc} onLink={setLiAcc} onUnlink={() => setLiAcc("")} onOpen={(o) => openOnline(o, liAcc)} />}
      {src === "own" && (own?.san.length
        ? <div className="chx-card chx-own"><b>{own.white} – {own.black}</b><span className="muted">{t("{n} Züge").replace("{n}", String(Math.ceil(own.san.length / 2)))}</span><Button variant="primary" icon={<Search size={16} />} onClick={openOwn}>{t("Analysieren")}</Button></div>
        : <p className="muted">{t("Spiel erst eine Partie – oder lade eine von Chess.com oder Lichess.")}</p>)}
      {src === "pgn" && (
        <div className="chx-pgn">
          <textarea className="input" rows={6} value={pgnText} onChange={(e) => setPgnText(e.target.value)} placeholder={'[White "…"]\n1. e4 e5 2. Nf3 …'} aria-label="PGN" spellCheck={false} />
          <div className="chx-row-btns">
            <Button icon={<ClipboardPaste size={16} />} onClick={async () => { try { setPgnText(await navigator.clipboard.readText()); } catch { toast(t("Einfügen ging nicht – bitte manuell einfügen"), "info"); } }}>{t("Einfügen")}</Button>
            <Button variant="primary" icon={<Search size={16} />} disabled={!pgnText.trim()} onClick={() => openPgn()}>{t("Analysieren")}</Button>
          </div>
        </div>
      )}
    </div>
  );

  // ---------- the analysis
  const game = g.game, max = game.states.length - 1, s = game.states[cur];
  const cap = chCaptured(s), mat = material(cap);
  const marks = report?.r.moves.map((m) => m.judgment) ?? [];
  const mv = cur > 0 ? report?.r.moves[cur - 1] : undefined;
  const ev = evals[cur] ?? null;
  const shown = alt ? alt.states[alt.states.length - 1] : s;
  const altEv = alt ? alt.evs[alt.evs.length - 1] : null;
  const shownEval = alt ? (altEv ? { cp: altEv.cp, mate: altEv.mate } : null) : live && live.depth > DEPTH ? { cp: live.cp, mate: live.mate } : ev;
  const arrows: Arrow[] = [];
  const bestHere = alt ? (alt.demo ? undefined : altEv?.best ?? undefined) : live?.best ?? ev?.bestUci ?? (hint?.fen === stateFen ? hint.best : undefined);
  if (bestHere && !shown.over) { const m = chUciMove(shown, bestHere); if (m) arrows.push({ from: m.from, to: m.to, color: "blue" }); }
  // after a bad move: the move that was better, in green, on the position before
  const prevBest = mv?.judgment ? evals[cur - 1]?.bestUci : undefined;
  let prevArrow: ChMove | null = null;
  if (prevBest && cur > 0) prevArrow = chUciMove(game.states[cur - 1], prevBest);
  // ---- why was the move good or bad (and, in try-it mode, how good are my moves)
  const wp = (e: { cp?: number | null; mate?: number | null }, sd: "w" | "b") => (sd === "w" ? winPct(evalCp(e)) : 100 - winPct(evalCp(e)));
  const mvOf = (k: number, st: Chess[]) => (k >= 0 && k < st.length ? st[k] : null);
  const bestOf = (k: number) => { const u = evals[k]?.bestUci; const st = mvOf(k, game.states); return u && st ? chUciMove(st, u) : null; };
  const bestMove = mv?.judgment ? bestOf(cur - 1) : null;
  const why: Why | null = !alt && cur > 0 && mv ? explainStep({ before: game.states[cur - 1], move: game.moves[cur - 1], judgment: mv.judgment, best: bestMove, reply: mv.judgment && !s.over ? bestOf(cur) : null }) : null;
  const altSan = alt ? alt.states.slice(1).map((st, i) => chSan(alt.states[i], st.last!)) : [];
  // ---- plain-language summary above the board
  const sitText = (e: Ev | null | undefined): string | null => {
    if (!e) return null;
    const W = (white: boolean) => (white ? t("Weiß") : t("Schwarz"));
    if (e.mate) return t("Matt in {n} für {w}", { n: String(Math.abs(e.mate)), w: W(e.mate > 0) });
    const v = (e.cp ?? 0) / 100, a = Math.abs(v);
    if (a < 0.3) return t("ausgeglichen");
    return a < 1 ? t("{w} steht leicht besser", { w: W(v > 0) }) : a < 2.5 ? t("{w} steht klar besser", { w: W(v > 0) }) : t("{w} steht auf Gewinn", { w: W(v > 0) });
  };
  const rt = !alt && cur > 0 ? ratings[cur - 1] ?? null : null;
  const COACH: Record<Rating, string> = {
    brilliant: "Ein starkes Opfer – und es lohnt sich: Die Stellung bleibt gut.", great: "Du nutzt den Fehler des Gegners genau richtig aus.", only: "Nur dieser Zug ist gut – jeder andere wäre deutlich schlechter.", best: "Das ist der beste Zug – genau den findet auch Stockfish.",
    excellent: "Fast so gut wie der beste Zug.", good: "Ein ordentlicher Zug, es gab aber etwas Besseres.", book: "Ein bekannter Eröffnungszug.",
    inaccuracy: "Es ging etwas besser.", mistake: "Hier gibt es einen deutlich besseren Zug.", blunder: "Dieser Zug verschenkt fast die ganze Stellung.",
  };

  const coachHead = rt ? t(COACH[rt]) : null;
  const sitLine = !alt && mv && cur > 0 ? (() => {
    const a = sitText(evals[cur - 1]), b = sitText(evals[cur]);
    return a && b ? t("Vorher: {a}. Nach dem Zug: {b}.", { a, b }) : null;
  })() : null;
  let altWhy: Why | null = null, altCmp: { tone: "good" | "bad" | "info"; text: string } | null = null;
  if (alt && alt.states.length === 2 && !alt.demo && alt.evs[1]) {
    const base = alt.states[0], mover = base.turn, e1 = alt.evs[1]!, e0 = evals[alt.base];
    const mineWp = wp(e1, mover), judg = e0 ? judge(wp(e0, mover), mineWp) : null;
    const bm = (() => { const u = e0?.bestUci; return u ? chUciMove(base, u) : null; })();
    altWhy = explainStep({ before: base, move: alt.states[1].last!, judgment: judg, best: judg ? bm : null, reply: judg && e1.best ? chUciMove(alt.states[1], e1.best) : null });
    const gm = alt.base < max ? evals[alt.base + 1] : null;
    if (gm) {
      const d = mineWp - wp(gm, mover);
      altCmp = d > 5 ? { tone: "good", text: t("Dein Zug ist besser als der in der Partie ({a} statt {b}).", { a: evalText(e1), b: evalText(gm) }) }
        : d < -5 ? { tone: "bad", text: t("Dein Zug ist schlechter als der in der Partie ({a} statt {b}).", { a: evalText(e1), b: evalText(gm) }) }
        : { tone: "info", text: t("Ungefähr gleich gut wie der Zug in der Partie ({a}).", { a: evalText(e1) }) };
    } else altCmp = { tone: judg ? "bad" : "good", text: t("Bewertung nach deinem Zug: {a}", { a: evalText(e1) }) };
  }
  // rating of the move just tried (try mode), also for the 2nd, 3rd … move
  let altRate: Rating | null = null;
  const bad = (i: number) => ["inaccuracy", "mistake", "blunder"].includes(String(ratings[i - 1] ?? "")) || ["inaccuracy", "mistake", "blunder"].includes(String(report?.r.moves[i - 1]?.judgment ?? ""));
  const jumpBad = (dir: 1 | -1) => { for (let i = cur + dir; i >= 1 && i <= max; i += dir) if (bad(i)) { setAlt(null); setCur(i); return; } };
  if (alt && !alt.demo && alt.states.length >= 2) {
    const k = alt.states.length - 1, prevE = k === 1 ? evals[alt.base] : alt.evs[k - 1], curE = alt.evs[k], mover = alt.states[k - 1].turn, lm = alt.states[k].last;
    if (prevE && curE && lm) {
      const loss = wp(prevE, mover) - wp(curE, mover), j = judge(wp(prevE, mover), wp(curE, mover));
      altRate = j ?? (("bestUci" in prevE ? prevE.bestUci : prevE.best) === chUci(lm) || loss < 1 ? "best" : loss <= 2.5 ? "excellent" : "good");
    }
  }
  const engineMove = async () => {
    const st = shown, id = ++altRun.current;
    try { const r = await engine().run(chFen(st), "go depth 14 movetime 900"); if (id !== altRun.current || !r.best) return; const m = chUciMove(st, r.best); if (m) tryMove(m, st); } catch { /* engine gone */ }
  };
  const accW = g.officialAcc?.w ?? (report?.done ? report.r.accuracy.w : undefined), accB = g.officialAcc?.b ?? (report?.done ? report.r.accuracy.b : undefined);
  const progress = by !== "lichess" && report && !report.done ? Math.round((report.upto / Math.max(1, evals.length)) * 100) : null;
  const top = flip ? "w" : "b", bottom = flip ? "b" : "w";
  const name = (sd: "w" | "b") => (sd === "w" ? g.white : g.black);
  const rating = (sd: "w" | "b") => (sd === "w" ? g.wr : g.br);

  return (
    <div className="chx-an">
      <div className="chx-boardcol">
        <PlayerBar side={top} name={name(top)} rating={rating(top)} took={top === "w" ? cap.w : cap.b} lead={top === "w" ? mat : -mat} />
        <div className="chx-boardrow">
          <EvalBar e={shownEval} flip={flip} />
          {(rt === "brilliant" || rt === "great") && <div key={`${cur}-${altN}`} className={`chx-fx fx-${rt}`} aria-hidden><i /><i /><i /><i /><i /><i /><i /><i /></div>}
          <Board s={shown} flip={flip}
            arrows={alt ? arrows : why ? [...why.arrows, ...arrows.filter((a) => !why.arrows.some((w) => w.from === a.from && w.to === a.to))] : prevArrow ? [{ from: prevArrow.from, to: prevArrow.to, color: "green" }, ...arrows] : arrows}
            marks={alt ? undefined : why?.marks}
            rating={alt ? (altRate && altRate !== "good" && shown.last ? { sq: shown.last.to, r: altRate } : null) : rt && rt !== "good" && s.last ? { sq: s.last.to, r: rt } : null}
            moveFor={!shown.over && !alt?.demo ? "both" : undefined} onMove={(m) => tryMove(m, shown)} />
        </div>
        <PlayerBar side={bottom} name={name(bottom)} rating={rating(bottom)} took={bottom === "w" ? cap.w : cap.b} lead={bottom === "w" ? mat : -mat} />
        <MoveNav cur={cur} max={max} onGo={(p) => setCur(Math.max(0, Math.min(max, p)))} onFlip={() => setFlip(!flip)}>
          <button type="button" onClick={() => setAuto(!auto)} aria-label={auto ? t("Pause") : t("Automatisch abspielen")} title={auto ? t("Pause") : t("Automatisch abspielen")}>{auto ? <Pause size={17} /> : <Play size={17} />}</button>
        </MoveNav>
        {report?.done && (() => {
          // At a glance: how often what happened, one tap jumps to the next such move (your own side first, when it is known).
          const c = countRatings(ratings, game.start.turn === "w"), me = g.me === "w" || g.me === "b" ? g.me : null, first = game.start.turn;
          const sideOf = (i: number) => ((i % 2 === 0) === (first === "w") ? "w" : "b");
          const jump = (r: Rating) => { const at = ratings.flatMap((x, i) => (x === r && (!me || sideOf(i) === me) ? [i + 1] : [])); if (at.length) { setAlt(null); setCur(at.find((p) => p > cur) ?? at[0]); } };
          const shown = (["brilliant", "great", "only", "best", "inaccuracy", "mistake", "blunder"] as const).map((r) => ({ r, n: me ? c[me][r] : c.w[r] + c.b[r] })).filter((x) => x.n > 0);
          return (
            <div className="chx-glance" role="group" aria-label={t("Auf einen Blick")}>
              <span className="chx-glance-acc"><small>{t("Genauigkeit")}</small><b>{me ? `${Math.round((me === "w" ? accW : accB) ?? 0)} %` : `${Math.round(accW ?? 0)} : ${Math.round(accB ?? 0)}`}</b></span>
              {shown.map((x) => <button key={x.r} type="button" onClick={() => jump(x.r)} aria-label={t("{n}× {r} – zum nächsten springen", { n: x.n, r: t(RATING_LABEL[x.r]) })} title={t(RATING_LABEL[x.r])}><RatingIcon r={x.r} size={22} /><b>{x.n}</b></button>)}
            </div>
          );
        })()}
        <div className="chx-bgraph"><EvalGraph cps={evals.map((e) => (e ? (e.mate ? Math.sign(e.mate) * 1000 : e.cp ?? 0) : null))} cur={cur} onPick={setCur} marks={marks} /></div>
      </div>
      <div className="chx-panel">
        <div className="chx-panel-top">
          <Button size="sm" variant="ghost" icon={<ArrowLeft size={15} />} onClick={() => { job.current++; sf.current?.cancel(); setG(null); }}>{t("Andere Partie")}</Button>
          <span className={`chx-by ${by ?? ""}`}>{by === "lichess" ? <><Cloud size={14} />{t("Analyse: Lichess (Stockfish)")}</>
            : by === "stockfish" ? <><Cpu size={14} />{t("Stockfish 17 im Browser")}{progress != null && ` · ${progress}%`}</>
            : <><Cpu size={14} />{t("Schnellanalyse auf dem Gerät")}{progress != null && ` · ${progress}%`}</>}</span>
        </div>
        {progress != null && <div className="chx-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${progress}%` }} /></div>}
        <div className="chx-coach">
        {alt ? null : (
          <>
            <div className="chx-coach-row">
              <span className="chx-avatar" aria-hidden>{coachImg ? <img src={`${import.meta.env.BASE_URL}coach.jpg`} alt="" onError={() => setCoachImg(false)} /> : <Bot size={30} />}</span>
              <div className={`chx-bubble ${rt ? `r-${rt}` : ""}`}>
                <div className="chx-bubble-head">
                  {rt && <RatingIcon r={rt} size={26} title={t(RATING_LABEL[rt])} />}
                  <b>{cur === 0 ? t("Startstellung") : mv ? <>{mv.san} · {rt ? t(RATING_LABEL[rt]) : mv.judgment ? t(JUDGE_LABEL[mv.judgment]) : ""}</> : t("Wird ausgewertet …")}</b>
                  <span className="chx-now-eval">{evalText(shownEval)}</span>
                </div>
                {why ? <ul className="chx-why-list">{why.lines.slice(0, moreWhy ? 99 : 2).map((l, i) => <li key={i} className={l.tone}>{l.text}</li>)}</ul> : coachHead && <p>{coachHead}</p>}
                {moreWhy && sitLine && <p className="chx-coach-sit">{sitLine}</p>}
                {(() => { const o = openingOf(game.san.slice(0, cur)); return o ? <span className="chx-opening-chip">{t(o)}</span> : null; })()}
              </div>
            </div>
            <div className="chx-cbtns">
              <button type="button" disabled={!why || (why.lines.length <= 2 && !sitLine)} onClick={() => setMoreWhy(!moreWhy)}><Lightbulb size={17} />{moreWhy ? t("Weniger") : t("Erklären")}</button>
              {bestMove && <button type="button" onClick={() => void playLine(game.states[cur - 1], cur - 1, 4, bestMove)}><Star size={17} />{t("Am besten")}</button>}
              <button type="button" className="go" disabled={cur >= max} onClick={() => setCur(Math.min(max, cur + 1))}><ArrowRight size={17} />{t("Nächste")}</button>
            </div>
            <div className="chx-cbtns two">
              <button type="button" onClick={() => (mv?.judgment ? startTry(cur - 1, game.states[cur - 1]) : startTry(cur, s))}><MousePointerClick size={16} />{mv?.judgment ? t("Selbst besser machen") : t("Selbst weiterspielen")}</button>
              <button type="button" onClick={() => jumpBad(1)}><Zap size={16} />{t("Nächster Fehler")}</button>
            </div>
          </>
        )}
        {alt && (
          <div className="chx-try">
            <h4 className="chx-why-h"><MousePointerClick size={15} /> {alt.demo ? t("Variante läuft …") : t("Probier-Modus")}</h4>
            <div className="chx-try-line">{altSan.length ? altSan.map((m, i) => <b key={i}>{m}</b>) : <span className="muted">{t("Zieh auf dem Brett – du probierst eigene Züge aus, die Partie bleibt unverändert.")}</span>}</div>
            {altRate && <div className="chx-coach-top"><RatingIcon r={altRate} size={30} title={t(RATING_LABEL[altRate])} /><b className={`chx-coach-head r-${altRate}`}>{t(RATING_LABEL[altRate])}</b></div>}
            {altCmp && <p className={`chx-judge ${altCmp.tone === "bad" ? "mistake" : altCmp.tone === "good" ? "ok" : ""}`}>{altCmp.text}</p>}
            {altWhy && <ul className="chx-why-list">{altWhy.lines.map((l, i) => <li key={i} className={l.tone}>{l.text}</li>)}</ul>}
            <div className="chx-why-btns">
              <Button size="sm" icon={<Undo2 size={14} />} disabled={altN < 2 || !!alt.demo} onClick={altBack}>{t("Zug zurück")}</Button>
              <Button size="sm" icon={<Bot size={14} />} disabled={!!shown.over || !!alt.demo} onClick={() => void engineMove()}>{t("Computer zieht")}</Button>
              <Button size="sm" variant="primary" icon={<X size={14} />} onClick={() => { altRun.current++; setAlt(null); }}>{t("Zurück zur Partie")}</Button>
            </div>
          </div>
        )}
        </div>
        <MoveTable san={game.san} cur={cur} onPick={setCur} marks={ratings} startBlack={game.start.turn === "b"} firstNo={game.start.full} />
        <div className="chx-acc">
          {(["w", "b"] as const).map((sd) => (
            <div key={sd} className={`chx-acc-card ${sd}`}>
              <span className={`chx-dot ${sd}`} /><b>{name(sd)}</b>
              <strong>{(sd === "w" ? accW : accB) != null ? `${Math.round((sd === "w" ? accW : accB)!)}%` : "…"}</strong>
              <small>{t("Genauigkeit")}{g.officialAcc && ` (${g.accFrom})`}</small>
              <span className="chx-counts">
                {(["inaccuracy", "mistake", "blunder"] as const).map((j) => <span key={j} className={j} title={t(JUDGE_LABEL[j])}>{report?.r.count[sd][j] ?? 0} {MARK[j]}</span>)}
              </span>
            </div>
          ))}
        </div>
        {report?.done && (() => {
          const c = countRatings(ratings, game.start.turn === "w");
          return (
            <section className="chx-review" aria-label={t("Partieübersicht – Patzer, Fehler & Co.")}>
              <h4>{t("Partieanalyse")}</h4>
              <div className="chx-rv-row head"><span /><b>{g.white}</b><span /><b>{g.black}</b></div>
              <div className="chx-rv-row acc"><span>{t("Genauigkeit")}</span><strong className="w">{accW != null ? Math.round(accW * 10) / 10 : "…"}</strong><span /><strong className="b">{accB != null ? Math.round(accB * 10) / 10 : "…"}</strong></div>
              {RATINGS.map((r) => <div key={r} className={`chx-rv-row ${c.w[r] + c.b[r] === 0 ? "zero" : ""}`} style={{ "--rc": RATING_COLOR[r] } as React.CSSProperties}><span>{t(RATING_LABEL[r])}</span><b>{c.w[r]}</b><RatingIcon r={r} size={22} /><b>{c.b[r]}</b></div>)}
              <button type="button" className="chx-rv-go" onClick={() => { setCur(0); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{t("Partieanalyse starten")}</button>
            </section>
          );
        })()}
        {moments.length > 0 && (
          <div className="chx-moments">
            <h4 className="chx-why-h"><Zap size={15} /> {t("Wichtigste Momente")}</h4>
            <div className="chx-mlist">
              {moments.map((m) => {
                const mm = report!.r.moves[m.ply - 1];
                return <button key={m.ply} type="button" className={mm.judgment ?? "ok"} onClick={() => { setAlt(null); setCur(m.ply); }}>
                  <span>{Math.ceil(m.ply / 2) + game.start.full - 1}{mm.side === "w" ? "." : "…"} {mm.san}{ratings[m.ply - 1] && <RatingIcon r={ratings[m.ply - 1]!} size={16} />}</span><small>−{Math.round(m.loss)} %</small></button>;
              })}
            </div>
            {kept > 0 && <p className="tiny muted">{t("{n} deiner Fehler sind jetzt unter Aufgabe → Eigene Fehler zum Üben.").replace("{n}", String(kept))}</p>}
          </div>
        )}
        <div className="chx-pgraph"><EvalGraph cps={evals.map((e) => (e ? (e.mate ? Math.sign(e.mate) * 1000 : e.cp ?? 0) : null))} cur={cur} onPick={setCur} marks={marks} /></div>
        <div className="chx-cloud">
          <Cpu size={14} />
          {live ? <span><b>{evalText(live)}</b> · {t("Tiefe {d}").replace("{d}", String(live.depth))} · {sanLine(s, live.pv).join(" ")}</span>
            : <span className="muted">{s.over ? t("Partie zu Ende") : done && by !== "device" ? t("Stockfish rechnet …") : t("Tiefe Analyse folgt, sobald die Partie ausgewertet ist")}</span>}
        </div>
        {linesOn && !alt && !shown.over && (
          <div className="chx-lines">
            {(lines.fen === stateFen ? lines.l : []).map((x, i) => { const m = chUciMove(state!, x.uci); return m ? <button key={i} type="button" onClick={() => startTry(cur, state!)}><b>{i + 1}</b><span>{chSan(state!, m)}</span><em>{evalText({ cp: x.cp, mate: x.mate })}</em></button> : null; })}
            {lines.fen !== stateFen && <span className="muted">{t("Stockfish rechnet …")}</span>}
          </div>
        )}
        <div className="chx-actions">
          {!alt && <Button size="sm" variant="ghost" icon={<MousePointerClick size={14} />} onClick={() => startTry(cur, s)}>{t("Selbst probieren")}</Button>}
          <Button size="sm" variant={linesOn ? "primary" : "ghost"} icon={<ListOrdered size={14} />} onClick={() => setLinesOn(!linesOn)}>{t("Beste Linien")}</Button>
          <Button size="sm" variant="ghost" icon={<Copy size={14} />} onClick={() => void copyPgn()}>{t("PGN kopieren")}</Button>
          <Button size="sm" variant="ghost" icon={<Copy size={14} />} onClick={() => void copyFen()}>{t("FEN kopieren")}</Button>
        </div>
        {by === "device" && <p className="tiny muted chx-note">{t("Stockfish ließ sich auf diesem Gerät nicht starten – das ist eine grobe Schnellanalyse.")}</p>}
      </div>
    </div>
  );
}

