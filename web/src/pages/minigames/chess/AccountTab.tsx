// "Konto" (3.90): everything about your linked chess accounts in one place – ratings, number of games, results,
// time played, member since – and the sign-out / unlink buttons. Lichess is read with the signed-in token, Chess.com
// from its public data (only the name is stored, on this device).
import { useCallback, useEffect, useState } from "react";
import { Clock, Loader2, LogIn, LogOut, RefreshCw, Unlink } from "lucide-react";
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

function LichessCard() {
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
  return (
    <section className="acx-card">
      <header><h3>Lichess</h3>{auth && <span className="muted">{auth.user}</span>}</header>
      {!auth ? (
        <div className="acx-empty"><p className="muted">{t("Nicht angemeldet. Mit deinem Lichess-Konto kannst du hier echte Partien spielen und deine Zahlen sehen.")}</p>
          <Button variant="primary" icon={<LogIn size={16} />} onClick={() => void lichessLogin("#/schach")}>{t("Bei Lichess anmelden")}</Button></div>
      ) : (
        <>
          {err && <p className="chx-err" role="alert">{err}</p>}
          {busy && !acc && <p className="muted"><Loader2 size={16} className="spin" /> {t("Lade …")}</p>}
          {acc && (
            <>
              <div className="acx-grid">
                <div><span>{t("Partien")}</span><b>{c?.all ?? 0}</b><small>{c ? `${c.win} ${t("Siege")} · ${c.draw} ${t("Remis")} · ${c.loss} ${t("Niederlagen")}` : ""}</small></div>
                <div><span>{t("Gewertet")}</span><b>{c?.rated ?? 0}</b><small>{c && c.all ? `${Math.round((c.win / c.all) * 100)} % ${t("gewonnen")}` : ""}</small></div>
                <div><span><Clock size={12} /> {t("Spielzeit")}</span><b>{acc.playTime ? dur(acc.playTime.total) : "–"}</b><small>{t("auf Lichess insgesamt")}</small></div>
                <div><span>{t("Mitglied seit")}</span><b>{day(acc.createdAt)}</b><small>{t("zuletzt online")}: {ago(acc.seenAt)}</small></div>
              </div>
              <h4>{t("Wertungen (Elo)")}</h4>
              <div className="acx-grid">
                {Object.entries(acc.perfs ?? {}).filter(([k, v]) => PERF[k] && v.games > 0).map(([k, v]) => (
                  <div key={k}><span>{t(PERF[k])}</span><b>{v.rating}{v.prov ? "?" : ""}</b><small>{v.games} {t("Partien")}</small></div>
                ))}
              </div>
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

function ChessComCard() {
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
  return (
    <section className="acx-card">
      <header><h3>Chess.com</h3>{name && <span className="muted">{p?.name ?? name}</span>}</header>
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
              <div className="acx-grid">
                <div><span>{t("Partien")}</span><b>{total}</b><small>{total ? `${wins} ${t("Siege")} · ${Math.round((wins / total) * 100)} %` : ""}</small></div>
                {p.puzzle ? <div><span>{t("Aufgaben")}</span><b>{p.puzzle}</b><small>{t("Höchstwert")}</small></div> : null}
              </div>
              <h4>{t("Wertungen (Elo)")}</h4>
              <div className="acx-grid">
                {p.ratings.map((r) => <div key={r.kind}><span>{t(CC_MODE[r.kind] ?? r.kind)}</span><b>{r.rating}</b><small>{r.win}–{r.draw}–{r.loss}{r.best ? ` · ${t("Best")} ${r.best}` : ""}</small></div>)}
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
  return (
    <div className="acx">
      <section className="acx-card"><h4>{t("Brett-Farben")}</h4>
        <div className="chx-themes">{THEMES.map((x) => <button key={x.id} type="button" className={theme === x.id ? "on" : ""} style={{ "--l": x.l, "--d": x.d } as React.CSSProperties} aria-label={t(x.name)} title={t(x.name)} onClick={() => setTheme(x.id)} />)}</div>
      </section>
      <LichessCard />
      <ChessComCard />
      <p className="tiny muted">{t("Die Lichess-Anmeldung und der Chess.com-Name bleiben nur auf diesem Gerät. „Abmelden“ widerruft den Zugang bei Lichess.")}</p>
    </div>
  );
}
