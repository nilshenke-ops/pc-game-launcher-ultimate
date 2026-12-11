// Game analysis right on the site (3.87): your own game, your games from Chess.com or Lichess, or any PGN.
// Evaluation: Lichess' Stockfish analysis when the game has one (also for a Chess.com game you uploaded and had
// analysed there), otherwise a quick analysis on this device; plus Lichess' cloud evaluation of the position shown.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, ClipboardPaste, Cloud, Copy, Cpu, Download, ExternalLink, Loader2, RefreshCw, Search, Upload } from "lucide-react";
import { t } from "../../../lib/i18n";
import { toast } from "../../../lib/hooks";
import { Button } from "../../../components/ui";
import { chCaptured, chFen, chPlay, chSan, type ChMove, type Chess, type ChScore } from "../../../lib/minigames3";
import { chParsePgn, chPgn, chReport, chUciMove, type PgnGame } from "../../../lib/chess-pgn";
import { chessComGames, lichessBoardUrl, lichessCloudEval, lichessGame, lichessGames, lichessImport, OnlineError, validUser, type CloudEval, type LiEval, type OnlineGame } from "../../../lib/chess-online";
import { Seg, useStored } from "../shared";
import { Board, type Arrow } from "./Board";
import { EvalBar, EvalGraph, JUDGE_LABEL, MARK, material, MoveNav, MoveTable, PlayerBar, evalText } from "./parts";

export interface OwnGame { san: string[]; white: string; black: string; result?: string }
type Src = "own" | "chesscom" | "lichess" | "pgn";
interface Ev { cp?: number | null; mate?: number | null; best?: string; bestUci?: string }
interface Loaded { game: PgnGame; white: string; black: string; wr?: number; br?: number; result: string; url?: string; source: Src; liId?: string; officialAcc?: { w?: number; b?: number }; accFrom?: string }

const SPEED: Record<string, string> = { bullet: "Bullet", blitz: "Blitz", rapid: "Schnell", classical: "Klassisch", daily: "Fernschach", correspondence: "Fernschach", ultraBullet: "UltraBullet" };
const errText = (e: unknown) => (e instanceof OnlineError ? (e.kind === "notfound" ? t("Kein Spieler mit diesem Namen gefunden") : t(e.message)) : t("Das hat nicht geklappt – bitte nochmal versuchen."));

/** Lichess analysis (one entry per move) → one evaluation per position. */
function fromLichess(an: LiEval[], g: PgnGame): Ev[] {
  const out: Ev[] = [{ cp: 15 }];
  an.forEach((a) => out.push({ cp: a.eval ?? null, mate: a.mate ?? null }));
  an.forEach((a, k) => { if (a.best) { const m = chUciMove(g.states[k], a.best); if (m) { out[k].best = chSan(g.states[k], m); out[k].bestUci = a.best; } } });
  return out.slice(0, g.states.length);
}

export default function Analysis({ own }: { own: OwnGame | null }) {
  const [src, setSrc] = useStored<Src>("pgl.mg.ch.anSrc", own?.san.length ? "own" : "chesscom");
  const [ccUser, setCcUser] = useStored("pgl.mg.ch.ccUser", "");
  const [liUser, setLiUser] = useStored("pgl.mg.ch.liUser", "");
  const [pgnText, setPgnText] = useState("");
  const [list, setList] = useState<OnlineGame[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [g, setG] = useState<Loaded | null>(null);
  const [cur, setCur] = useState(0);
  const [flip, setFlip] = useState(false);
  const [evals, setEvals] = useState<(Ev | null)[]>([]);
  const [by, setBy] = useState<"lichess" | "device" | null>(null);
  const [cloud, setCloud] = useState<CloudEval | null | "loading">(null);
  const [upload, setUpload] = useState<"idle" | "busy" | "done">("idle");
  const abort = useRef<AbortController | null>(null);
  const worker = useRef<Worker | null>(null);
  const job = useRef(0);
  useEffect(() => () => { abort.current?.abort(); worker.current?.terminate(); }, []);

  const user = src === "chesscom" ? ccUser : liUser;
  const findGames = async () => {
    const name = user.trim();
    if (!validUser(src as "chesscom" | "lichess", name)) { setErr(t("Bitte einen gültigen Benutzernamen eingeben")); return; }
    abort.current?.abort(); const ac = new AbortController(); abort.current = ac;
    setBusy(true); setErr(null); setList(null);
    try {
      const games = src === "chesscom" ? await chessComGames(name, ac.signal) : await lichessGames(name, ac.signal);
      setList(games); if (!games.length) setErr(t("Keine Partien gefunden"));
    } catch (e) { if ((e as Error).name !== "AbortError") setErr(errText(e)); }
    finally { if (abort.current === ac) setBusy(false); }
  };

  // ---------- evaluation on this device (worker), one position after another
  const runDevice = useCallback((game: PgnGame) => {
    const id = ++job.current;
    setBy("device"); setEvals(game.states.map(() => null));
    const states = game.states as Chess[];
    const apply = (k: number, sc: ChScore) => setEvals((ev) => {
      if (id !== job.current) return ev;
      const n = ev.slice(); const s = states[k];
      n[k] = { cp: sc.cp, mate: sc.mate, best: sc.best ? chSan(s, sc.best) : undefined, bestUci: sc.best ? `${"abcdefgh"[sc.best.from & 7]}${8 - (sc.best.from >> 3)}${"abcdefgh"[sc.best.to & 7]}${8 - (sc.best.to >> 3)}${sc.best.promo ?? ""}` : undefined };
      return n;
    });
    const local = async () => {
      const { chAnalyse } = await import("../../../lib/minigames3");
      for (let k = 0; k < states.length && id === job.current; k++) { apply(k, chAnalyse(states[k], 120, 4)); await new Promise((r) => setTimeout(r, 0)); }
    };
    try {
      worker.current ??= new Worker(new URL("../../../lib/chess-worker.ts", import.meta.url), { type: "module" });
      const w = worker.current;
      w.onmessage = (e: MessageEvent<{ id: number; k?: number; score?: ChScore; done?: boolean }>) => { if (e.data.id === id && e.data.score && e.data.k != null) apply(e.data.k, e.data.score); };
      w.onerror = () => { worker.current?.terminate(); worker.current = null; void local(); };
      w.postMessage({ id, kind: "analyse", states, budget: states.length > 120 ? 120 : 220 });
    } catch { void local(); }
  }, []);

  const open = (l: Loaded, liAnalysis?: LiEval[]) => {
    if (!l.game.states.length) return;
    setG(l); setCur(l.game.san.length); setCloud(null); setUpload(l.liId ? "done" : "idle"); setErr(null);
    if (liAnalysis?.length) { job.current++; setBy("lichess"); setEvals(fromLichess(liAnalysis, l.game)); }
    else runDevice(l.game);
  };
  const openOnline = (o: OnlineGame) => {
    const game = chParsePgn(o.pgn);
    if (!game.san.length) { setErr(t("Diese Partie hat keine Züge")); return; }
    const me = user.trim().toLowerCase();
    setFlip(o.black.name.toLowerCase() === me);
    open({ game, white: o.white.name, black: o.black.name, wr: o.white.rating, br: o.black.rating, result: o.result, url: o.url, source: o.source,
      liId: o.source === "lichess" ? o.id : undefined,
      officialAcc: o.white.accuracy != null || o.black.accuracy != null ? { w: o.white.accuracy, b: o.black.accuracy } : undefined, accFrom: o.source === "chesscom" ? "Chess.com" : "Lichess" }, o.analysis);
  };
  const openOwn = () => {
    if (!own?.san.length) return;
    const game = chParsePgn(chPgn(own.san));
    setFlip(false);
    open({ game, white: own.white, black: own.black, result: own.result ?? "*", source: "own" });
  };
  const openPgn = () => {
    const game = chParsePgn(pgnText);
    if (!game.san.length) { setErr(game.error ? t("Unbekannter Zug: {m}").replace("{m}", game.error) : t("Keine Züge gefunden – ist das eine PGN?")); return; }
    setFlip(false);
    open({ game, white: game.tags.White ?? t("Weiß"), black: game.tags.Black ?? t("Schwarz"), result: game.tags.Result ?? "*", source: "pgn" });
    if (game.error) toast(t("Ab Zug {m} ließ sich die Partie nicht lesen").replace("{m}", game.error), "info");
  };

  // ---------- Lichess cloud evaluation of the position shown (only one request at a time, after a short pause)
  const state = g?.game.states[Math.min(cur, (g?.game.states.length ?? 1) - 1)];
  useEffect(() => {
    if (!state || state.over) { setCloud(null); return; }
    const ac = new AbortController(); setCloud("loading");
    const tm = window.setTimeout(() => { lichessCloudEval(chFen(state), ac.signal).then((c) => { if (!ac.signal.aborted) setCloud(c); }).catch(() => { if (!ac.signal.aborted) setCloud(null); }); }, 450);
    return () => { ac.abort(); window.clearTimeout(tm); };
  }, [state]);

  const report = useMemo(() => {
    if (!g) return null;
    const known = evals.findIndex((e) => !e);
    const upto = known < 0 ? evals.length : known;
    return { r: chReport(g.game.san.slice(0, Math.max(0, upto - 1)), evals.slice(0, upto) as Ev[], g.game.start.turn), done: known < 0 && evals.length > 0, upto };
  }, [g, evals]);

  const uploadToLichess = async () => {
    if (!g) return;
    setUpload("busy");
    try {
      const pgn = chPgn(g.game.san, { Event: g.source === "chesscom" ? "Chess.com" : "Nexus", White: g.white, Black: g.black, Result: g.result, ...(g.game.tags.FEN ? { SetUp: "1", FEN: g.game.tags.FEN } : {}) }, g.game.start.full, g.game.start.turn);
      const r = await lichessImport(pgn);
      setG({ ...g, liId: r.id }); setUpload("done");
      window.open(r.url, "_blank", "noopener");
    } catch (e) { setUpload("idle"); toast(errText(e), "error"); }
  };
  const loadLichessAnalysis = async () => {
    if (!g?.liId) return;
    setBusy(true);
    try {
      const o = await lichessGame(g.liId);
      if (o.analysis?.length) { job.current++; setBy("lichess"); setEvals(fromLichess(o.analysis, g.game)); if (o.white.accuracy != null) setG({ ...g, officialAcc: { w: o.white.accuracy, b: o.black.accuracy }, accFrom: "Lichess" }); toast(t("Lichess-Analyse geladen"), "success"); }
      else toast(t("Lichess hat diese Partie noch nicht analysiert – dort „Computeranalyse anfordern“ und dann nochmal laden."), "info");
    } catch (e) { toast(errText(e), "error"); }
    finally { setBusy(false); }
  };
  const copyPgn = async () => {
    if (!g) return;
    const pgn = chPgn(g.game.san, { White: g.white, Black: g.black, Result: g.result }, g.game.start.full, g.game.start.turn);
    try { await navigator.clipboard.writeText(pgn); toast(t("PGN kopiert"), "success"); } catch { toast(t("Kopieren ging nicht"), "error"); }
  };

  // ---------- picking a game
  if (!g) return (
    <div className="chx-pick">
      <Seg label={t("Partie aus")} value={src} onChange={(v) => { setSrc(v); setList(null); setErr(null); }} options={[
        ...(own?.san.length ? [{ id: "own" as Src, label: t("Diese Partie") }] : []),
        { id: "chesscom", label: "Chess.com" }, { id: "lichess", label: "Lichess" }, { id: "pgn", label: "PGN" }]} />
      {src === "own" && (own?.san.length
        ? <div className="chx-card chx-own"><b>{own.white} – {own.black}</b><span className="muted">{t("{n} Züge").replace("{n}", String(Math.ceil(own.san.length / 2)))}</span><Button variant="primary" icon={<Search size={16} />} onClick={openOwn}>{t("Analysieren")}</Button></div>
        : <p className="muted">{t("Spiel erst eine Partie – oder lade eine von Chess.com oder Lichess.")}</p>)}
      {(src === "chesscom" || src === "lichess") && (
        <>
          <form className="chx-user" onSubmit={(e) => { e.preventDefault(); void findGames(); }}>
            <input className="input" value={user} onChange={(e) => (src === "chesscom" ? setCcUser : setLiUser)(e.target.value)} placeholder={src === "chesscom" ? t("Dein Chess.com-Name") : t("Dein Lichess-Name")} autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={t("Benutzername")} />
            <Button type="submit" variant="primary" icon={busy ? <Loader2 size={16} className="spin" /> : <Download size={16} />} disabled={busy || !user.trim()}>{t("Partien laden")}</Button>
          </form>
          <p className="tiny muted chx-note">{src === "chesscom"
            ? t("Liest deine öffentlichen Partien der letzten zwei Monate über die offizielle Daten-Schnittstelle von Chess.com – ohne Passwort, nur lesend.")
            : t("Liest deine letzten öffentlichen Partien über die Lichess-Schnittstelle – mit der Stockfish-Analyse von Lichess, wo es eine gibt.")}</p>
        </>
      )}
      {src === "pgn" && (
        <div className="chx-pgn">
          <textarea className="input" rows={6} value={pgnText} onChange={(e) => setPgnText(e.target.value)} placeholder={'[White "…"]\n1. e4 e5 2. Nf3 …'} aria-label="PGN" spellCheck={false} />
          <div className="chx-row-btns">
            <Button icon={<ClipboardPaste size={16} />} onClick={async () => { try { setPgnText(await navigator.clipboard.readText()); } catch { toast(t("Einfügen ging nicht – bitte manuell einfügen"), "info"); } }}>{t("Einfügen")}</Button>
            <Button variant="primary" icon={<Search size={16} />} disabled={!pgnText.trim()} onClick={openPgn}>{t("Analysieren")}</Button>
          </div>
        </div>
      )}
      {err && <p className="chx-err">{err}</p>}
      {list && list.length > 0 && (
        <div className="chx-list">
          {list.map((o) => {
            const me = user.trim().toLowerCase(), meW = o.white.name.toLowerCase() === me, meB = o.black.name.toLowerCase() === me;
            const res = o.result === "1/2-1/2" ? "draw" : !(meW || meB) || o.result === "*" ? "open" : (o.result === "1-0" && meW) || (o.result === "0-1" && meB) ? "win" : "loss";
            const acc = meW ? o.white.accuracy : meB ? o.black.accuracy : undefined;
            return (
              <button key={o.id} type="button" className={`chx-gitem ${res}`} onClick={() => openOnline(o)}>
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

  // ---------- the analysis
  const game = g.game, max = game.states.length - 1, s = game.states[cur];
  const cap = chCaptured(s), mat = material(cap);
  const marks = report?.r.moves.map((m) => m.judgment) ?? [];
  const mv = cur > 0 ? report?.r.moves[cur - 1] : undefined;
  const ev = evals[cur] ?? null;
  const shownEval = cloud && cloud !== "loading" ? { cp: cloud.cp ?? null, mate: cloud.mate ?? null } : ev;
  const arrows: Arrow[] = [];
  const bestHere = cloud && cloud !== "loading" ? cloud.line[0] : ev?.bestUci;
  if (bestHere && !s.over) { const m = chUciMove(s, bestHere); if (m) arrows.push({ from: m.from, to: m.to, color: "blue" }); }
  // after a bad move: the move that was better, in green, on the position before
  const prevBest = mv?.judgment ? evals[cur - 1]?.bestUci : undefined;
  let prevArrow: ChMove | null = null;
  if (prevBest && cur > 0) prevArrow = chUciMove(game.states[cur - 1], prevBest);
  const cloudLine = cloud && cloud !== "loading" ? (() => {
    let st = s; const out: string[] = [];
    for (const u of cloud.line.slice(0, 6)) { const m = chUciMove(st, u); if (!m) break; out.push(chSan(st, m)); st = chPlay(st, m); }
    return out;
  })() : null;
  const accW = g.officialAcc?.w ?? (report?.done ? report.r.accuracy.w : undefined), accB = g.officialAcc?.b ?? (report?.done ? report.r.accuracy.b : undefined);
  const progress = by === "device" && report && !report.done ? Math.round((report.upto / Math.max(1, evals.length)) * 100) : null;
  const top = flip ? "w" : "b", bottom = flip ? "b" : "w";
  const name = (sd: "w" | "b") => (sd === "w" ? g.white : g.black);
  const rating = (sd: "w" | "b") => (sd === "w" ? g.wr : g.br);

  return (
    <div className="chx-an">
      <div className="chx-boardcol">
        <PlayerBar side={top} name={name(top)} rating={rating(top)} took={top === "w" ? cap.w : cap.b} lead={top === "w" ? mat : -mat} />
        <div className="chx-boardrow">
          <EvalBar e={shownEval} flip={flip} />
          <Board s={s} flip={flip} arrows={prevArrow ? [{ from: prevArrow.from, to: prevArrow.to, color: "green" }, ...arrows] : arrows}
            badge={mv?.judgment && s.last ? { sq: s.last.to, text: MARK[mv.judgment], tone: mv.judgment } : null} />
        </div>
        <PlayerBar side={bottom} name={name(bottom)} rating={rating(bottom)} took={bottom === "w" ? cap.w : cap.b} lead={bottom === "w" ? mat : -mat} />
        <MoveNav cur={cur} max={max} onGo={(p) => setCur(Math.max(0, Math.min(max, p)))} onFlip={() => setFlip(!flip)} />
      </div>
      <div className="chx-panel">
        <div className="chx-panel-top">
          <Button size="sm" variant="ghost" icon={<ArrowLeft size={15} />} onClick={() => { job.current++; setG(null); }}>{t("Andere Partie")}</Button>
          <span className={`chx-by ${by ?? ""}`}>{by === "lichess" ? <><Cloud size={14} />{t("Analyse: Lichess (Stockfish)")}</> : <><Cpu size={14} />{t("Schnellanalyse auf dem Gerät")}{progress != null && ` · ${progress}%`}</>}</span>
        </div>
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
        <EvalGraph cps={evals.map((e) => (e ? (e.mate ? Math.sign(e.mate) * 1000 : e.cp ?? 0) : null))} cur={cur} onPick={setCur} marks={marks} />
        <div className="chx-now">
          {cur === 0 ? <span className="muted">{t("Startstellung")}</span> : mv ? (
            <>
              <b className={mv.judgment ?? ""}>{Math.ceil(cur / 2) + game.start.full - 1}{mv.side === "w" ? "." : "…"} {mv.san}{mv.judgment && MARK[mv.judgment]}</b>
              {mv.judgment && <span className={`chx-judge ${mv.judgment}`}>{t(JUDGE_LABEL[mv.judgment])}{evals[cur - 1]?.best && <> – {t("besser war")} <b>{evals[cur - 1]!.best}</b></>}</span>}
              {!mv.judgment && <span className="chx-judge ok"><Check size={14} />{t("Guter Zug")}</span>}
            </>
          ) : <span className="muted">{t("Wird ausgewertet …")}</span>}
          <span className="chx-now-eval">{evalText(ev)}</span>
        </div>
        <div className="chx-cloud">
          <Cloud size={14} />
          {cloud === "loading" ? <span className="muted">{t("Lichess-Cloud …")}</span>
            : cloud ? <span><b>{evalText(cloud)}</b> · {t("Tiefe {d}").replace("{d}", String(cloud.depth))} · {cloudLine?.join(" ")}</span>
            : <span className="muted">{s.over ? t("Partie zu Ende") : t("Diese Stellung ist nicht in der Lichess-Cloud")}</span>}
        </div>
        <MoveTable san={game.san} cur={cur} onPick={setCur} marks={marks} startBlack={game.start.turn === "b"} firstNo={game.start.full} />
        <div className="chx-actions">
          {g.liId
            ? <>
                <a className="btn sm" href={`https://lichess.org/${g.liId}`} target="_blank" rel="noreferrer noopener"><ExternalLink size={14} />{t("Auf Lichess öffnen")}</a>
                {by !== "lichess" && <Button size="sm" icon={busy ? <Loader2 size={14} className="spin" /> : <RefreshCw size={14} />} disabled={busy} onClick={() => void loadLichessAnalysis()}>{t("Lichess-Analyse laden")}</Button>}
              </>
            : <Button size="sm" icon={upload === "busy" ? <Loader2 size={14} className="spin" /> : <Upload size={14} />} disabled={upload === "busy"} onClick={() => void uploadToLichess()}>{t("Für Stockfish-Analyse zu Lichess")}</Button>}
          <a className="btn sm" href={lichessBoardUrl(game.san.slice(0, cur), cur ? undefined : chFen(game.start))} target="_blank" rel="noreferrer noopener"><ExternalLink size={14} />{t("Analysebrett")}</a>
          <Button size="sm" variant="ghost" icon={<Copy size={14} />} onClick={() => void copyPgn()}>{t("PGN kopieren")}</Button>
          {g.url && g.source === "chesscom" && <a className="btn sm ghost" href={g.url} target="_blank" rel="noreferrer noopener"><ExternalLink size={14} />Chess.com</a>}
        </div>
        {g.liId && by !== "lichess" && <p className="tiny muted chx-note">{t("Die Partie liegt jetzt (öffentlich) auf Lichess. Dort mit deinem Lichess-Konto „Computeranalyse anfordern“ – danach hier „Lichess-Analyse laden“.")}</p>}
        {!g.liId && by === "device" && <p className="tiny muted chx-note">{t("Die Schnellanalyse auf dem Gerät rechnet nur wenige Züge voraus. Für die genaue Stockfish-Analyse die Partie zu Lichess schicken.")}</p>}
      </div>
    </div>
  );
}
