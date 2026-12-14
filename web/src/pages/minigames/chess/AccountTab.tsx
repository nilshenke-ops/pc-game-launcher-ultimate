// "Konto" (3.90): everything about your linked chess accounts in one place – ratings, number of games, results,
// time played, member since – and the sign-out / unlink buttons. Lichess is read with the signed-in token, Chess.com
// from its public data (only the name is stored, on this device).
import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Clock, Crown, Flame, Hourglass, Loader2, LogIn, LogOut, Mail, Puzzle, RefreshCw, Rocket, Swords, Timer, Trophy, Unlink, Users, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { t } from "../../../lib/i18n";
import { Button } from "../../../components/ui";
import { chessComProfile, validUser, type CcProfile } from "../../../lib/chess-online";
import { lichess, lichessAuth, lichessLogin, lichessLogout, onLichessAuthChange, type LiAccount } from "../../../lib/lichess-play";
import { useStored } from "../shared";

const PERF: Record<string, string> = { ultraBullet: "Ultrabullet", bullet: "Bullet", blitz: "Blitz", rapid: "Schnellschach", classical: "Klassisch", correspondence: "Fernschach", puzzle: "Aufgaben" };
const CC_MODE: Record<string, string> = { daily: "Täglich", rapid: "Schnellschach", blitz: "Blitz", bullet: "Bullet" };
const dur = (sec: number) => { const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return h >= 48 ? `${Math.floor(h / 24)} ${t("Tage")} ${h % 24} h` : h > 0 ? `${h} h ${m} min` : `${m} min`; };
const day = (ms?: number) => (ms ? new Date(ms).toLocaleDateString() : "–");
const ago = (ms?: number) => {
  if (!ms) return "–";
  const m = Math.floor((Date.now() - ms) / 60000);
  return m < 2 ? t("gerade eben") : m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h` : day(ms);
};

const ICON: Record<string, ReactNode> = { ultraBullet: <Rocket size={15} />, bullet: <Zap size={15} />, blitz: <Flame size={15} />, rapid: <Timer size={15} />, classical: <Hourglass size={15} />, correspondence: <Mail size={15} />, daily: <Mail size={15} />, puzzle: <Puzzle size={15} /> };
interface Summary { games: number; win: number; draw: number; loss: number; best?: { kind: string; rating: number } }
/** Win / draw / loss as one bar. */
function Wdl({ win, draw, loss }: { win: number; draw: number; loss: number }) {
  const n = win + draw + loss || 1;
  return (
    <div className="acx-wdl" aria-label={`${win} ${t("Siege")}, ${draw} ${t("Remis")}, ${loss} ${t("Niederlagen")}`}>
      <div className="acx-wdl-bar"><i className="w" style={{ width: `${(win / n) * 100}%` }} /><i className="d" style={{ width: `${(draw / n) * 100}%` }} /><i className="l" style={{ width: `${(loss / n) * 100}%` }} /></div>
      <div className="acx-wdl-legend"><span className="w">{win} {t("Siege")}</span><span className="d">{draw} {t("Remis")}</span><span className="l">{loss} {t("Niederlagen")}</span></div>
    </div>
  );
}
/** A rating tile with icon and a bar towards the best rating (or 3000). */
function RatingTile({ kind, label, rating, sub, best, prov }: { kind: string; label: string; rating: number; sub: string; best?: number; prov?: boolean }) {
  const top = Math.max(best ?? 0, rating, 1);
  return (
    <div className="acx-rt">
      <span className="acx-rt-ico">{ICON[kind] ?? <Swords size={15} />}</span>
      <span className="acx-rt-l">{label}</span>
      <b>{rating}{prov ? "?" : ""}</b>
      <small>{sub}</small>
      <div className="acx-rt-bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (rating / (best ? top : 3000)) * 100)}%` }} /></div>
    </div>
  );
}
function Ring({ pct }: { pct: number }) {
  const r = 34, c = 2 * Math.PI * r;
  return (
    <svg className="acx-ring" viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r={r} className="bg" />
      <circle cx="40" cy="40" r={r} className="fg" strokeDasharray={`${(pct / 100) * c} ${c}`} transform="rotate(-90 40 40)" />
      <text x="40" y="45" textAnchor="middle">{pct}%</text>
    </svg>
  );
}

function LichessCard({ onData }: { onData: (s: Summary | null) => void }) {
  const [auth, setAuth] = useState(lichessAuth);
  const [acc, setAcc] = useState<LiAccount | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => onLichessAuthChange(() => setAuth(lichessAuth())), []);
  const load = useCallback(() => {
    if (!lichessAuth()) { setAcc(null); return; }
    setBusy(true); setErr(null);
    lichess.account().then(setAcc).catch((e) => { setErr(e instanceof Error ? t(e.message) : t("Das hat nicht geklappt – bitte nochmal versuchen.")); if (!lichessAuth()) setAuth(null); }).finally(() => setBusy(false));
  }, []);
  useEffect(() => { load(); }, [load, auth]);
  const c = acc?.count;
  useEffect(() => {
    if (!acc || !c) { onData(null); return; }
    const best = Object.entries(acc.perfs ?? {}).filter(([k, v]) => PERF[k] && k !== "puzzle" && v.games > 0).sort((a, b) => b[1].rating - a[1].rating)[0];
    onData({ games: c.all, win: c.win, draw: c.draw, loss: c.loss, best: best ? { kind: PERF[best[0]], rating: best[1].rating } : undefined });
  }, [acc, c, onData]);
  return (
    <section className="acx-card acx-li">
      <header className="acx-head"><span className="acx-logo li" aria-hidden="true">♞</span><div><h3>Lichess</h3>{auth && <span className="muted">{auth.user}</span>}</div>{auth && <span className="acx-badge on">{t("Verbunden")}</span>}</header>
      {!auth ? (
        <div className="acx-empty"><p className="muted">{t("Nicht angemeldet. Mit deinem Lichess-Konto kannst du hier echte Partien spielen und deine Zahlen sehen.")}</p>
          <Button variant="primary" icon={<LogIn size={16} />} onClick={() => void lichessLogin("#/schach")}>{t("Bei Lichess anmelden")}</Button></div>
      ) : (
        <>
          {err && <p className="chx-err" role="alert">{err}</p>}
          {busy && !acc && <p className="muted"><Loader2 size={16} className="spin" /> {t("Lade …")}</p>}
          {acc && (
            <>
              <div className="acx-facts">
                <span><Swords size={14} /><b>{c?.all ?? 0}</b> {t("Partien")}</span>
                <span><Trophy size={14} /><b>{c?.rated ?? 0}</b> {t("Gewertet")}</span>
                <span><Clock size={14} /><b>{acc.playTime ? dur(acc.playTime.total) : "–"}</b> {t("Spielzeit")}</span>
                <span><CalendarDays size={14} />{t("Mitglied seit")} <b>{day(acc.createdAt)}</b></span>
                <span><Users size={14} />{t("zuletzt online")}: <b>{ago(acc.seenAt)}</b></span>
              </div>
              {c && c.all > 0 && <Wdl win={c.win} draw={c.draw} loss={c.loss} />}
              <h4>{t("Wertungen (Elo)")}</h4>
              {Object.entries(acc.perfs ?? {}).some(([k, v]) => PERF[k] && v.games > 0) ? (
                <div className="acx-rts">
                  {Object.entries(acc.perfs ?? {}).filter(([k, v]) => PERF[k] && v.games > 0).map(([k, v]) => (
                    <RatingTile key={k} kind={k} label={t(PERF[k])} rating={v.rating} prov={v.prov} sub={`${v.games} ${t("Partien")}`} />
                  ))}
                </div>
              ) : <p className="acx-hint">{t("Noch keine gewertete Partie – spiel unter Online → Lichess eine gewertete Partie, dann steht hier deine Elo.")}</p>}
            </>
          )}
          <div className="acx-actions">
            <Button size="sm" icon={<RefreshCw size={14} />} onClick={load} disabled={busy}>{t("Aktualisieren")}</Button>
            <Button size="sm" variant="danger" icon={<LogOut size={14} />} onClick={() => { void lichessLogout(); setAuth(null); setAcc(null); }}>{t("Abmelden")}</Button>
          </div>
        </>
      )}
    </section>
  );
}

function ChessComCard({ onData }: { onData: (s: Summary | null) => void }) {
  const [name, setName] = useStored("pgl.mg.ch.ccAccount", "");
  const [input, setInput] = useState("");
  const [p, setP] = useState<CcProfile | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback((n: string) => {
    if (!n) { setP(null); return; }
    setBusy(true); setErr(null);
    chessComProfile(n).then(setP).catch((e) => { setP(null); setErr(e instanceof Error ? t(e.message) : t("Das hat nicht geklappt – bitte nochmal versuchen.")); }).finally(() => setBusy(false));
  }, []);
  useEffect(() => { load(name); }, [name, load]);
  const total = p?.ratings.reduce((n, r) => n + r.win + r.loss + r.draw, 0) ?? 0;
  const wins = p?.ratings.reduce((n, r) => n + r.win, 0) ?? 0;
  const draws = p?.ratings.reduce((n, r) => n + r.draw, 0) ?? 0, losses = p?.ratings.reduce((n, r) => n + r.loss, 0) ?? 0;
  useEffect(() => {
    if (!p) { onData(null); return; }
    const best = p.ratings.filter((r) => r.kind !== "daily").sort((a, b) => b.rating - a.rating)[0];
    onData({ games: total, win: wins, draw: draws, loss: losses, best: best ? { kind: CC_MODE[best.kind] ?? best.kind, rating: best.rating } : undefined });
  }, [p, total, wins, draws, losses, onData]);
  return (
    <section className="acx-card acx-cc">
      <header className="acx-head">{p?.avatar ? <img className="acx-logo" src={p.avatar} alt="" /> : <span className="acx-logo cc" aria-hidden="true">♟</span>}<div><h3>Chess.com</h3>{name && <span className="muted">{p?.title ? `${p.title} ` : ""}{p?.name ?? name}{p?.country ? ` · ${p.country}` : ""}</span>}</div>{name && <span className="acx-badge on">{t("Verbunden")}</span>}</header>
      {!name ? (
        <form className="acx-empty" onSubmit={(e) => { e.preventDefault(); if (validUser("chesscom", input)) setName(input.trim()); else setErr(t("Bitte einen gültigen Benutzernamen eingeben")); }}>
          <p className="muted">{t("Nur dein Benutzername wird gebraucht – er bleibt auf diesem Gerät. Chess.com-Passwörter fragen wir nie ab.")}</p>
          <div className="ccx-form"><input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("Dein Chess.com-Name")} aria-label={t("Dein Chess.com-Name")} autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={25} />
            <Button type="submit" variant="primary" icon={<LogIn size={16} />} disabled={!input.trim()}>{t("Verbinden")}</Button></div>
          {err && <p className="chx-err" role="alert">{err}</p>}
        </form>
      ) : (
        <>
          {err && <p className="chx-err" role="alert">{err}</p>}
          {busy && !p && <p className="muted"><Loader2 size={16} className="spin" /> {t("Lade …")}</p>}
          {p && (
            <>
              <div className="acx-facts">
                <span><Swords size={14} /><b>{total}</b> {t("Partien")}</span>
                {total > 0 && <span><Trophy size={14} /><b>{Math.round((wins / total) * 100)} %</b> {t("gewonnen")}</span>}
                {p.puzzle ? <span><Puzzle size={14} />{t("Aufgaben")} <b>{p.puzzle}</b></span> : null}
              </div>
              {total > 0 && <Wdl win={wins} draw={draws} loss={losses} />}
              <h4>{t("Wertungen (Elo)")}</h4>
              <div className="acx-rts">
                {p.ratings.map((r) => <RatingTile key={r.kind} kind={r.kind} label={t(CC_MODE[r.kind] ?? r.kind)} rating={r.rating} best={r.best} sub={`${r.win}–${r.draw}–${r.loss}${r.best ? ` · ${t("Best")} ${r.best}` : ""}`} />)}
              </div>
            </>
          )}
          <div className="acx-actions">
            <Button size="sm" icon={<RefreshCw size={14} />} onClick={() => load(name)} disabled={busy}>{t("Aktualisieren")}</Button>
            <Button size="sm" variant="danger" icon={<Unlink size={14} />} onClick={() => { setName(""); setP(null); }}>{t("Verbindung trennen")}</Button>
          </div>
        </>
      )}
    </section>
  );
}

const THEMES: { id: string; l: string; d: string; name: string }[] = [
  { id: "wood", l: "#f0d9b5", d: "#b58863", name: "Holz" }, { id: "green", l: "#eeeed2", d: "#769656", name: "Grün" },
  { id: "blue", l: "#dee3e6", d: "#8ca2ad", name: "Blau" }, { id: "purple", l: "#e4daf5", d: "#8a6fc7", name: "Lila" },
];
export default function AccountTab({ theme, setTheme }: { theme: string; setTheme: (v: string) => void }) {
  const [li, setLi] = useState<Summary | null>(null);
  const [cc, setCc] = useState<Summary | null>(null);
  const all = [li, cc].filter(Boolean) as Summary[];
  const g = all.reduce((n, x) => n + x.games, 0), w = all.reduce((n, x) => n + x.win, 0), d = all.reduce((n, x) => n + x.draw, 0), l = all.reduce((n, x) => n + x.loss, 0);
  const best = all.map((x) => x.best).filter(Boolean).sort((a, b) => b!.rating - a!.rating)[0];
  const [ccName] = useStored("pgl.mg.ch.ccAccount", "");
  const who = lichessAuth()?.user || ccName || t("Schachspieler");
  return (
    <div className="acx">
      <section className="acx-hero">
        <div className="acx-avatar" aria-hidden="true">{(who || "?").slice(0, 1).toUpperCase()}<Crown size={16} /></div>
        <div className="acx-hero-txt">
          <span className="acx-eyebrow">{t("Dein Schach-Profil")}</span>
          <h3>{who}</h3>
          <div className="acx-chips">
            {best && <span className="acx-chip gold"><Trophy size={13} />{t("Beste Wertung")}: <b>{best.rating}</b> ({t(best.kind)})</span>}
            <span className="acx-chip"><Swords size={13} /><b>{g}</b> {t("Partien")}</span>
            <span className={`acx-chip ${li ? "ok" : ""}`}>Lichess {li ? "✓" : "–"}</span>
            <span className={`acx-chip ${cc ? "ok" : ""}`}>Chess.com {cc ? "✓" : "–"}</span>
          </div>
          {g > 0 && <Wdl win={w} draw={d} loss={l} />}
        </div>
        {g > 0 && <div className="acx-hero-ring"><Ring pct={Math.round((w / g) * 100)} /><small>{t("Siegquote")}</small></div>}
      </section>
      <div className="acx-sites">
        <LichessCard onData={setLi} />
        <ChessComCard onData={setCc} />
      </div>
      <section className="acx-card"><header className="acx-head"><div><h3>{t("Brett-Farben")}</h3><span className="muted">{t("Gilt für alle Schach-Bretter auf diesem Gerät")}</span></div></header>
        <div className="acx-themes">{THEMES.map((x) => (
          <button key={x.id} type="button" className={theme === x.id ? "on" : ""} style={{ "--l": x.l, "--d": x.d } as React.CSSProperties} aria-pressed={theme === x.id} onClick={() => setTheme(x.id)}>
            <span className="acx-mini" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} className={(Math.floor(i / 4) + i) % 2 ? "d" : "l"} />)}</span>
            <span>{t(x.name)}</span>
          </button>
        ))}</div>
      </section>
      <p className="tiny muted">{t("Die Lichess-Anmeldung und der Chess.com-Name bleiben nur auf diesem Gerät. „Abmelden“ widerruft den Zugang bei Lichess.")}</p>
    </div>
  );
}
