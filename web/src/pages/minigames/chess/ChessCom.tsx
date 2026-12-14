// Chess.com on our site (3.88). Chess.com has no interface for playing games from other sites (its public data API is
// read-only) and does not allow itself to be framed – so a game cannot run inside this page the way Lichess' Board API
// allows. What works: profile and ratings, your running daily games on our board, the puzzle of the day to solve here,
// and a Chess.com window right next to the page for the real game. No password or token is asked for or stored.
import { useEffect, useRef, useState } from "react";
import { ExternalLink, Loader2, RefreshCw, Search, Swords, Trophy } from "lucide-react";
import { t } from "../../../lib/i18n";
import { Button } from "../../../components/ui";
import { chessComProfile, chessComRunning, chessComStats, OnlineError, validUser, type CcLive, type CcProfile, type CcStats } from "../../../lib/chess-online";
import { chFromFen } from "../../../lib/chess-pgn";
import { chCaptured } from "../../../lib/minigames3";
import { Seg, useStored } from "../shared";
import { Board } from "./Board";
import { material, PlayerBar } from "./parts";
import Puzzle from "./Puzzle";

const MODE: Record<string, string> = { daily: "Täglich", rapid: "Schnellschach", blitz: "Blitz", bullet: "Bullet" };
const fmtLeft = (ms: number) => { const m = ms - Date.now(); if (m <= 0) return t("Zeit abgelaufen"); const h = Math.floor(m / 3600000); return h >= 24 ? `${Math.floor(h / 24)} ${t("Tage")} ${h % 24} h` : `${h} h ${Math.floor((m % 3600000) / 60000)} min`; };

/** Opens Chess.com in a window beside the page (a normal link where pop-ups are blocked). */
export function openChessCom(url: string, e?: React.MouseEvent) {
  const w = Math.min(1100, screen.availWidth), h = Math.min(820, screen.availHeight);
  const win = window.open(url, "nexus-chesscom", `popup=yes,width=${w},height=${h},left=${Math.max(0, screen.availWidth - w)},top=40,noopener=no`);
  if (win) { e?.preventDefault(); win.focus(); }
}

export default function ChessCom() {
  const [view, setView] = useStored<"games" | "puzzle">("pgl.mg.ch.ccView", "games");
  const [name, setName] = useStored("pgl.mg.ch.ccName", "");
  const [input, setInput] = useState(name);
  const [prof, setProf] = useState<{ p: CcProfile; s: CcStats; live: CcLive[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const ac = useRef<AbortController | null>(null);

  const load = (user: string) => {
    if (!validUser("chesscom", user)) { setErr(t("Bitte einen gültigen Benutzernamen eingeben")); return; }
    ac.current?.abort(); const a = (ac.current = new AbortController());
    setBusy(true); setErr(null);
    (async () => { // one after another, as Chess.com asks
      const p = await chessComProfile(user, a.signal);
      const s = await chessComStats(user, a.signal);
      const live = await chessComRunning(user, a.signal).catch(() => []);
      setProf({ p, s, live }); setName(p.username);
    })().catch((e) => { if ((e as Error).name === "AbortError") return; setProf(null); setErr(e instanceof OnlineError && e.kind === "notfound" ? t("Diesen Chess.com-Namen gibt es nicht.") : e instanceof Error ? t(e.message) : t("Das hat nicht geklappt – bitte nochmal versuchen.")); })
      .finally(() => { if (ac.current === a) setBusy(false); });
  };
  useEffect(() => { if (name) load(name); return () => ac.current?.abort(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="ccx">
      <div className="ccx-top">
        <Seg label={t("Ansicht")} value={view} onChange={setView} options={[{ id: "games", label: t("Meine Partien"), icon: <Swords size={16} /> }, { id: "puzzle", label: t("Tagesaufgabe"), icon: <Trophy size={16} /> }]} />
        <a className="btn sm primary" href="https://www.chess.com/play/online" target="_blank" rel="noreferrer noopener" onClick={(e) => openChessCom("https://www.chess.com/play/online", e)}><ExternalLink size={14} />{t("Auf Chess.com spielen")}</a>
      </div>
      <p className="tiny muted ccx-note">{t("Chess.com erlaubt Partien nur auf der eigenen Seite – es gibt dafür keine Schnittstelle für andere Websites (anders als bei Lichess). Hier siehst du deine Daten und laufenden Partien auf unserem Brett; ziehen und spielen tust du im Chess.com-Fenster daneben.")}</p>

      {view === "puzzle" && <Puzzle source="chesscom" />}

      {view === "games" && (
        <>
          <form className="ccx-form" onSubmit={(e) => { e.preventDefault(); load(input.trim()); }}>
            <label className="sr-only" htmlFor="cc-user">{t("Dein Chess.com-Name")}</label>
            <input id="cc-user" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("Dein Chess.com-Name")} autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={25} />
            <Button type="submit" variant="primary" icon={busy ? <Loader2 size={16} className="spin" /> : <Search size={16} />} disabled={busy || !input.trim()}>{t("Laden")}</Button>
          </form>
          {err && <p className="chx-err" role="alert">{err}</p>}
          {prof && (
            <>
              <div className="ccx-prof">
                {prof.p.avatar ? <img src={prof.p.avatar} alt="" width={64} height={64} referrerPolicy="no-referrer" /> : <span className="ccx-av">♞</span>}
                <div className="ccx-who">
                  <b>{prof.p.title && <em>{prof.p.title}</em>} {prof.p.username}</b>
                  <span>{[prof.p.name, prof.p.country, prof.p.followers != null ? `${prof.p.followers.toLocaleString()} ${t("Follower")}` : ""].filter(Boolean).join(" · ")}</span>
                </div>
                <a className="btn sm ghost" href={prof.p.url} target="_blank" rel="noreferrer noopener"><ExternalLink size={14} />{t("Profil")}</a>
                <Button size="sm" icon={<RefreshCw size={14} />} onClick={() => load(prof.p.username)} disabled={busy}>{t("Aktualisieren")}</Button>
              </div>
              <div className="ccx-rate">
                {prof.s.ratings.map((r) => (
                  <div key={r.mode}><span>{t(MODE[r.mode])}</span><b>{r.rating}</b><small>{r.win}–{r.draw}–{r.loss}{r.best ? ` · ${t("Best")} ${r.best}` : ""}</small></div>
                ))}
                {prof.s.tactics ? <div><span>{t("Aufgaben")}</span><b>{prof.s.tactics}</b><small>{t("Höchstwert")}</small></div> : null}
                {prof.s.ratings.length === 0 && <p className="muted">{t("Noch keine Wertung.")}</p>}
              </div>
              <h3 className="ccx-h">{t("Laufende Fernpartien")}</h3>
              {prof.live.length === 0 && <p className="muted">{t("Gerade läuft keine Fernpartie. Live-Partien (Blitz, Schnellschach) erscheinen hier nicht – die spielst du im Chess.com-Fenster.")}</p>}
              <div className="ccx-games">
                {prof.live.map((g) => <LiveGame key={g.url} g={g} me={prof.p.username.toLowerCase()} />)}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

function LiveGame({ g, me }: { g: CcLive; me: string }) {
  const s = chFromFen(g.fen);
  if (!s) return null;
  const mine = g.white.toLowerCase() === me ? "w" : "b";
  const myTurn = (g.turn === "white") === (mine === "w");
  const took = chCaptured(s), lead = material(took);
  const side = (c: "w" | "b") => <PlayerBar side={c} name={c === "w" ? g.white : g.black} took={c === "w" ? took.w : took.b} lead={c === "w" ? Math.max(0, lead) : Math.max(0, -lead)} active={s.turn === c} />;
  return (
    <article className={`ccx-game ${myTurn ? "turn" : ""}`}>
      {side(mine === "w" ? "b" : "w")}
      <Board s={s} flip={mine === "b"} />
      {side(mine)}
      <div className="ccx-gfoot">
        <span>{myTurn ? <b>{t("Du bist dran")}</b> : t("Gegner ist dran")} · {fmtLeft(g.moveBy)}</span>
        <a className="btn sm primary" href={g.url} target="_blank" rel="noreferrer noopener" onClick={(e) => openChessCom(g.url, e)}><ExternalLink size={14} />{myTurn ? t("Auf Chess.com ziehen") : t("Partie öffnen")}</a>
      </div>
    </article>
  );
}
