// Watch top chess live on our board (3.104): Lichess TV and the official live relays of real tournaments.
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Loader2, RefreshCw, Trophy, Tv, Users } from "lucide-react";
import { t } from "../../../lib/i18n";
import { Button } from "../../../components/ui";
import { chFromFen, type PgnGame } from "../../../lib/chess-pgn";
import { chCaptured, chNew } from "../../../lib/minigames3";
import { friends } from "../../../lib/friends-live";
import { broadcastRound, broadcastsNow, chesscomDaily, followLichessGame, followTv, lichessPlaying, type Playing, TV_CHANNELS, type Broadcast, type TvChannel, type TvPlayer } from "../../../lib/chess-watch";
import { openingOf } from "../../../lib/chess-learn";
import { Seg, useStored } from "../shared";
import { Board } from "./Board";
import { material, MoveTable, PlayerBar } from "./parts";

export default function Watch() {
  const [view, setView] = useStored<"tv" | "events" | "people">("pgl.mg.ch.watchView", "tv");
  return (
    <div className="stack">
      <Seg label={t("Zuschauen")} value={view} onChange={setView} small options={[{ id: "people", label: t("Freunde & Spieler"), icon: <Users size={15} /> }, { id: "tv", label: t("Lichess TV"), icon: <Tv size={15} /> }, { id: "events", label: t("Turniere live"), icon: <Trophy size={15} /> }]} />
      {view === "tv" ? <TvView /> : view === "people" ? <People /> : <Events />}
    </div>
  );
}

const pname = (p: TvPlayer) => `${p.title ? p.title + " " : ""}${p.name}`;

function TvView() {
  const [ch, setCh] = useStored<TvChannel>("pgl.mg.ch.tvCh", "best");
  const [game, setGame] = useState<{ white: TvPlayer; black: TvPlayer; flip: boolean; id: string } | null>(null);
  const [fen, setFen] = useState<string | null>(null);
  const [clk, setClk] = useState<{ w: number; b: number; at: number } | null>(null);
  const [err, setErr] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => {
    const ac = new AbortController();
    let wait = 0, stop = false;
    setGame(null); setFen(null); setErr(false);
    const run = async () => {
      while (!stop) {
        try {
          await followTv(ch, (m) => {
            setErr(false); wait = 0;
            if (m.t === "featured") { setGame({ white: m.white, black: m.black, flip: m.flip, id: m.id }); setFen(m.fen); setClk(m.white.seconds != null && m.black.seconds != null ? { w: m.white.seconds * 1000, b: m.black.seconds * 1000, at: Date.now() } : null); }
            else { setFen(m.fen); if (m.wc != null && m.bc != null) setClk({ w: m.wc * 1000, b: m.bc * 1000, at: Date.now() }); }
          }, ac.signal);
        } catch { if (stop) return; setErr(true); }
        wait = Math.min(30000, wait ? wait * 2 : 2000);
        await new Promise((r) => setTimeout(r, wait));
      }
    };
    void run();
    const iv = setInterval(() => tick((x) => x + 1), 500);
    return () => { stop = true; ac.abort(); clearInterval(iv); };
  }, [ch]);
  const s = useMemo(() => (fen && chFromFen(fen)) || chNew(), [fen]);
  const took = chCaptured(s), lead = material(took);
  const left = (c: "w" | "b") => (clk ? Math.max(0, clk[c] - (s.turn === c ? Date.now() - clk.at : 0)) : null);
  const bar = (c: "w" | "b") => game && <PlayerBar side={c} name={pname(c === "w" ? game.white : game.black)} rating={(c === "w" ? game.white : game.black).rating} took={c === "w" ? took.w : took.b} lead={c === "w" ? Math.max(0, lead) : Math.max(0, -lead)} active={s.turn === c} clock={left(c)} />;
  const flip = !!game?.flip;
  return (
    <div className="chx-watch">
      <div className="chx-watch-chips" role="group" aria-label={t("Kanal")}>
        {TV_CHANNELS.map((c) => <button key={c.id} type="button" className={ch === c.id ? "on" : ""} aria-pressed={ch === c.id} onClick={() => setCh(c.id)}>{t(c.label)}</button>)}
      </div>
      <div className="chx-watch-main">
        <div className="chx-boardcol">
          {bar(flip ? "w" : "b")}
          <Board s={s} flip={flip} />
          {bar(flip ? "b" : "w")}
        </div>
        <div className="chx-watch-side">
          {!fen && !err && <p className="muted"><Loader2 size={15} className="spin" /> {t("Verbinde mit Lichess TV …")}</p>}
          {err && <p className="muted">{t("Verbindung unterbrochen – neuer Versuch läuft …")}</p>}
          {game && <p className="tiny muted">{t("Die gerade beste Partie auf Lichess. Endet sie, kommt automatisch die nächste.")}</p>}
          {game && <a className="chx-watch-link" href={`https://lichess.org/${game.id}`} target="_blank" rel="noreferrer"><ExternalLink size={14} />{t("Auf Lichess öffnen")}</a>}
        </div>
      </div>
    </div>
  );
}

function Events() {
  const [list, setList] = useState<Broadcast[] | null>(null);
  const [err, setErr] = useState(false);
  const [pick, setPick] = useState<Broadcast | null>(null);
  const load = () => { setErr(false); setList(null); broadcastsNow().then(setList, () => setErr(true)); };
  useEffect(load, []);
  if (pick) return <Round b={pick} back={() => setPick(null)} />;
  return (
    <div className="stack">
      <div className="chx-watch-head"><p className="tiny muted" style={{ flex: 1 }}>{t("Echte Turniere live – übertragen von Lichess, mit allen Zügen auf unserem Brett.")}</p><Button size="sm" variant="ghost" icon={<RefreshCw size={14} />} onClick={load}>{t("Aktualisieren")}</Button></div>
      {err && <p className="muted">{t("Turniere konnten nicht geladen werden.")}</p>}
      {!list && !err && <p className="muted"><Loader2 size={15} className="spin" /> {t("Lade Turniere …")}</p>}
      {list && !list.length && <p className="muted">{t("Gerade läuft kein Turnier.")}</p>}
      <div className="chx-events">
        {list?.map((b) => (
          <button key={b.id} type="button" className="chx-event" onClick={() => setPick(b)}>
            {b.image && <img src={b.image} alt="" loading="lazy" />}
            <span><b>{b.name}</b><small>{b.live && <i className="chx-livedot on" aria-hidden="true" />}{b.live ? t("Live") : ""} {b.roundName}</small>{b.info && <small className="muted">{b.info}</small>}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const res = (g: PgnGame) => (g.tags.Result && g.tags.Result !== "*" ? g.tags.Result.replace("1/2", "½").replace("1/2", "½") : null);

function Round({ b, back }: { b: Broadcast; back: () => void }) {
  const [games, setGames] = useState<PgnGame[] | null>(null);
  const [err, setErr] = useState(false);
  const [sel, setSel] = useState(0);
  const [ply, setPly] = useState<number | null>(null);
  useEffect(() => {
    const ac = new AbortController();
    const load = () => broadcastRound(b.roundId, ac.signal).then((g) => { setGames(g); setErr(false); }, () => { if (!ac.signal.aborted) setErr(true); });
    load();
    const iv = setInterval(load, 15000);
    return () => { ac.abort(); clearInterval(iv); };
  }, [b.roundId]);
  const g = games?.[sel];
  const cur = g ? Math.min(ply ?? g.san.length, g.san.length) : 0;
  const s = g ? g.states[cur] : chNew();
  const took = chCaptured(s), lead = material(took);
  const bar = (c: "w" | "b") => g && <PlayerBar side={c} name={(c === "w" ? g.tags.White : g.tags.Black) ?? "?"} rating={(c === "w" ? g.tags.WhiteElo : g.tags.BlackElo) || undefined} took={c === "w" ? took.w : took.b} lead={c === "w" ? Math.max(0, lead) : Math.max(0, -lead)} active={!res(g) && s.turn === c} />;
  const op = g ? openingOf(g.san) : null;
  return (
    <div className="stack">
      <div className="chx-watch-head"><Button size="sm" variant="ghost" onClick={back}>← {t("Alle Turniere")}</Button><b style={{ flex: 1 }}>{b.name} · {b.roundName}</b><a className="chx-watch-link" href={b.url} target="_blank" rel="noreferrer"><ExternalLink size={14} />Lichess</a></div>
      {err && <p className="muted">{t("Runde konnte nicht geladen werden – neuer Versuch in 15 Sekunden.")}</p>}
      {!games && !err && <p className="muted"><Loader2 size={15} className="spin" /> {t("Lade Partien …")}</p>}
      {games && !games.length && <p className="muted">{t("Die Runde hat noch keine Partien.")}</p>}
      {g && (
        <div className="chx-watch-main">
          <div className="chx-boardcol">{bar("b")}<Board s={s} />{bar("w")}</div>
          <div className="chx-watch-side">
            {op && <div className="chx-opening"><small>{t("Eröffnung")}</small><b>{t(op)}</b></div>}
            <MoveTable san={g.san} cur={cur} onPick={(p) => setPly(p >= g.san.length ? null : p)} empty={t("Noch keine Züge")} />
            <p className="tiny muted">{ply == null ? t("Live – neue Züge erscheinen automatisch.") : <button type="button" className="chx-watch-link" onClick={() => setPly(null)}>{t("Zurück zur Live-Stellung")}</button>}</p>
            <div className="chx-rgames">
              {games!.map((x, i) => (
                <button key={i} type="button" className={i === sel ? "on" : ""} onClick={() => { setSel(i); setPly(null); }}>
                  <span>{x.tags.White ?? "?"}</span><b>{res(x) ?? (x.san.length ? `${t("Zug")} ${Math.ceil(x.san.length / 2)}` : "–")}</b><span>{x.tags.Black ?? "?"}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


/** Watch a friend (or anyone) on Lichess live, or see their running daily games on Chess.com. */
function People() {
  const [site, setSite] = useStored<"lichess" | "chesscom">("pgl.mg.ch.peopleSite", "lichess");
  const [name, setName] = useStored("pgl.mg.ch.peopleName", "");
  const [input, setInput] = useState(name);
  const liMe = useStored("pgl.mg.ch.liAccount", "")[0], ccMe = useStored("pgl.mg.ch.ccAccount", "")[0];
  const known = useMemo(() => {
    const set = new Map<string, string>();
    if (liMe) set.set(liMe.toLowerCase(), liMe);
    for (const f of friends()) if (f.li) set.set(f.li.toLowerCase(), f.li);
    return [...set.values()];
  }, [liMe]);
  const [status, setStatus] = useState<Playing[]>([]);
  useEffect(() => { if (site !== "lichess" || !known.length) return; const ac = new AbortController(); const go = () => lichessPlaying(known, ac.signal).then(setStatus, () => undefined); go(); const iv = setInterval(go, 30000); return () => { ac.abort(); clearInterval(iv); }; }, [site, known]);
  return (
    <div className="stack">
      <Seg label={t("Seite")} value={site} onChange={(v) => { setSite(v); }} small options={[{ id: "lichess", label: "Lichess" }, { id: "chesscom", label: "Chess.com" }]} />
      <form className="fl-add" onSubmit={(e) => { e.preventDefault(); setName(input.trim()); }}>
        <input className="input" value={input} onChange={(e) => setInput(e.target.value)} maxLength={30} placeholder={site === "lichess" ? t("Lichess-Name, z. B. DrNykterstein") : t("Chess.com-Name")} aria-label={t("Name")} />
        <Button size="sm" variant="primary" disabled={!input.trim()}>{t("Zuschauen")}</Button>
      </form>
      {site === "lichess" && known.length > 0 && (
        <div className="chx-watch-chips" role="group" aria-label={t("Meine Freunde")}>
          {known.map((n) => { const st = status.find((x) => x.name.toLowerCase() === n.toLowerCase()); return <button key={n} type="button" className={name.toLowerCase() === n.toLowerCase() ? "on" : ""} onClick={() => { setInput(n); setName(n); }}>{st?.gameId ? "🟢 " : st?.online ? "⚪ " : ""}{n}</button>; })}
        </div>
      )}
      {site === "chesscom" && ccMe && <div className="chx-watch-chips"><button type="button" className={name.toLowerCase() === ccMe.toLowerCase() ? "on" : ""} onClick={() => { setInput(ccMe); setName(ccMe); }}>{ccMe}</button></div>}
      {name ? (site === "lichess" ? <LichessPerson key={name} name={name} /> : <ChesscomPerson key={name} name={name} />) : <p className="muted tiny">{t("Gib einen Namen ein oder tippe auf einen Freund. 🟢 = spielt gerade auf Lichess. Freunde erscheinen hier, sobald sie sich über „Freunde“ mit ihrem Lichess-Namen verbunden haben.")}</p>}
    </div>
  );
}

function LichessPerson({ name }: { name: string }) {
  const [game, setGame] = useState<{ white: TvPlayer; black: TvPlayer; id?: string } | null>(null);
  const [fen, setFen] = useState<string | null>(null);
  const [clk, setClk] = useState<{ w: number; b: number; at: number } | null>(null);
  const [state, setState] = useState<"look" | "idle" | "live" | "over" | "err">("look");
  const [, tick] = useState(0);
  useEffect(() => {
    const ac = new AbortController(); let stop = false;
    const run = async () => {
      while (!stop) {
        try {
          setState((x) => (x === "live" ? x : "look"));
          const p = (await lichessPlaying([name], ac.signal))[0];
          if (!p?.gameId) { setState("idle"); await new Promise((r) => setTimeout(r, 20000)); continue; }
          setState("live");
          await followLichessGame(p.gameId, (m) => {
            if (m.game) setGame(m.game);
            if (m.fen) setFen(m.fen);
            if (m.wc != null && m.bc != null) setClk({ w: m.wc * 1000, b: m.bc * 1000, at: Date.now() });
            if (m.over) setState("over");
          }, ac.signal);
          if (!stop) { setState("over"); await new Promise((r) => setTimeout(r, 15000)); }
        } catch { if (stop) return; setState("err"); await new Promise((r) => setTimeout(r, 8000)); }
      }
    };
    void run();
    const iv = setInterval(() => tick((x) => x + 1), 500);
    return () => { stop = true; ac.abort(); clearInterval(iv); };
  }, [name]);
  const s = useMemo(() => (fen && chFromFen(fen)) || chNew(), [fen]);
  const took = chCaptured(s), lead = material(took);
  const left = (c: "w" | "b") => (clk ? Math.max(0, clk[c] - (s.turn === c ? Date.now() - clk.at : 0)) : null);
  const bar = (c: "w" | "b") => game && <PlayerBar side={c} name={pname(c === "w" ? game.white : game.black)} rating={(c === "w" ? game.white : game.black).rating} took={c === "w" ? took.w : took.b} lead={c === "w" ? lead : -lead} active={!s.over && s.turn === c} clock={left(c)} />;
  const flip = !!game && game.black.name.toLowerCase() === name.toLowerCase();
  return (
    <div className="chx-watch-main">
      <div className="chx-boardcol">{bar(flip ? "w" : "b")}<Board s={s} flip={flip} />{bar(flip ? "b" : "w")}</div>
      <div className="chx-watch-side">
        {state === "look" && <p className="muted"><Loader2 size={15} className="spin" /> {t("Suche {n} auf Lichess …").replace("{n}", name)}</p>}
        {state === "idle" && <p className="muted">{t("{n} spielt gerade nicht. Sobald eine Partie startet, erscheint sie hier automatisch.").replace("{n}", name)}</p>}
        {state === "over" && <p className="muted">{t("Die Partie ist zu Ende – ich warte auf die nächste.")}</p>}
        {state === "err" && <p className="muted">{t("Verbindung unterbrochen – neuer Versuch läuft …")}</p>}
        {game?.id && <a className="chx-watch-link" href={`https://lichess.org/${game.id}`} target="_blank" rel="noreferrer"><ExternalLink size={14} />{t("Auf Lichess öffnen")}</a>}
      </div>
    </div>
  );
}

function ChesscomPerson({ name }: { name: string }) {
  const [games, setGames] = useState<Awaited<ReturnType<typeof chesscomDaily>> | null>(null);
  const [err, setErr] = useState(false);
  const [sel, setSel] = useState(0);
  const load = () => { setErr(false); chesscomDaily(name).then((g) => { setGames(g); setSel(0); }, () => setErr(true)); };
  useEffect(() => { load(); const iv = setInterval(load, 30000); return () => clearInterval(iv); }, [name]); // eslint-disable-line react-hooks/exhaustive-deps
  const g = games?.[sel];
  const s = useMemo(() => (g && chFromFen(g.fen)) || chNew(), [g]);
  const took = chCaptured(s), lead = material(took);
  const flip = !!g && g.black.toLowerCase() === name.toLowerCase();
  const bar = (c: "w" | "b") => g && <PlayerBar side={c} name={c === "w" ? g.white : g.black} took={c === "w" ? took.w : took.b} lead={c === "w" ? lead : -lead} active={s.turn === c} />;
  return (
    <div className="stack">
      <p className="tiny muted">{t("Chess.com bietet keine Live-Übertragung für Zuschauer an. Hier siehst du die laufenden Fernschach-Partien von {n} (Stand alle 30 Sekunden); Live-Partien öffnest du direkt auf Chess.com.").replace("{n}", name)} <a className="chx-watch-link" href={`https://www.chess.com/member/${encodeURIComponent(name)}`} target="_blank" rel="noreferrer"><ExternalLink size={14} />{t("Profil auf Chess.com")}</a></p>
      {err && <p className="muted">{t("Spieler nicht gefunden oder Chess.com antwortet nicht.")}</p>}
      {!games && !err && <p className="muted"><Loader2 size={15} className="spin" /> {t("Lade …")}</p>}
      {games && !games.length && <p className="muted">{t("{n} hat gerade keine Fernschach-Partie laufen.").replace("{n}", name)}</p>}
      {g && (
        <div className="chx-watch-main">
          <div className="chx-boardcol">{bar(flip ? "w" : "b")}<Board s={s} flip={flip} />{bar(flip ? "b" : "w")}</div>
          <div className="chx-watch-side">
            <div className="chx-rgames">{games!.map((x, i) => <button key={i} type="button" className={i === sel ? "on" : ""} onClick={() => setSel(i)}><span>{x.white}</span><b>vs</b><span>{x.black}</span></button>)}</div>
            <a className="chx-watch-link" href={g.url} target="_blank" rel="noreferrer"><ExternalLink size={14} />{t("Partie auf Chess.com")}</a>
          </div>
        </div>
      )}
    </div>
  );
}
