// Start page of the chess area: play at once, pick a speed, your results and latest games.
import { FriendsLivePanel } from "../../../components/friends-live";
import { useMemo } from "react";
import { Bot, Clock, Play as PlayIcon, Search, Trophy, Users, Zap } from "lucide-react";
import { t } from "../../../lib/i18n";
import { Button } from "../../../components/ui";
import { loadGames } from "../../../lib/chess-library";
import { chessStats, openingOf } from "../../../lib/chess-learn";

const SPEEDS = [{ id: "1+0", name: "Bullet", icon: <Zap size={18} /> }, { id: "3+2", name: "Blitz", icon: <Zap size={18} /> }, { id: "10+0", name: "Schnellschach", icon: <Clock size={18} /> }, { id: "15+10", name: "Klassisch", icon: <Clock size={18} /> }];

export default function HomeTab({ start, analyse }: { start: (o: { opp: "cpu" | "online"; tc?: string }) => void; analyse: () => void }) {
  const games = useMemo(() => loadGames(), []);
  const st = useMemo(() => chessStats(games, openingOf), [games]);
  const last = games.slice(0, 3);
  return (
    <div className="chx-home">
      <div className="chx-hero">
        <div><h3>{t("Schach")}</h3><p className="muted">{t("Spiel gegen den Computer oder lade Freunde per Link ein – mit Uhr, Premoves und Analyse.")}</p></div>
        <Button variant="primary" icon={<PlayIcon size={18} />} onClick={() => start({ opp: "cpu" })}>{t("Jetzt spielen")}</Button>
      </div>
      <div className="chx-speeds" role="group" aria-label={t("Schnell spielen")}>
        {SPEEDS.map((x) => <button key={x.id} type="button" onClick={() => start({ opp: "cpu", tc: x.id })}>{x.icon}<b>{t(x.name)}</b><small>{x.id}</small></button>)}
        <button type="button" onClick={() => start({ opp: "online" })}><Users size={18} /><b>{t("Mit Freunden")}</b><small>{t("Link teilen")}</small></button>
        <button type="button" onClick={() => start({ opp: "cpu" })}><Bot size={18} /><b>{t("Computer")}</b><small>Stockfish</small></button>
      </div>
      <div className="chx-statcard chx-friends"><Users size={16} /><h4>{t("Freunde")}</h4><FriendsLivePanel compact /></div>
      <div className="chx-statrow">
        <div className="chx-statcard"><Trophy size={16} /><h4>{t("Deine Statistik")}</h4>
          {st.games ? <>
            <div className="chx-bignum"><b>{st.winRate}%</b><span className="muted">{t("Siegquote")}</span></div>
            <p>{t("{n} Partien").replace("{n}", String(st.games))} · {st.w} {t("Siege")} · {st.l} {t("Niederlagen")} · {st.d} {t("Remis")}</p>
            <p className="muted">{t("Beste Siegesserie")}: {st.bestStreak} · {t("Weiß")} {st.asWhite} / {t("Schwarz")} {st.asBlack}</p>
            {st.openings.length > 0 && <p className="muted">{t("Häufigste Eröffnungen")}: {st.openings.map((o) => `${t(o.name)} (${o.n})`).join(", ")}</p>}
          </> : <p className="muted">{t("Noch keine fertige Partie. Spiel eine – sie wird hier gezählt.")}</p>}
        </div>
        <div className="chx-statcard"><Search size={16} /><h4>{t("Letzte Partien")}</h4>
          {last.length ? <ul>{last.map((g) => <li key={g.id}>{g.name ?? `${g.white} – ${g.black}`}<small className="muted"> {g.result === "1/2-1/2" ? "½–½" : g.result.replace("-", "–")}</small></li>)}</ul> : <p className="muted">{t("Noch nichts gespielt.")}</p>}
          <Button size="sm" variant="ghost" onClick={analyse}>{t("Alle Partien & Analyse")}</Button>
        </div>
      </div>
    </div>
  );
}
