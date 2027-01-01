// The favourite football club: on the home screen (once chosen) and big on its own page.
import { Link } from "react-router-dom";
import { ChevronRight, Trophy } from "lucide-react";
import { t } from "../lib/i18n";
import { useMyTeam, useTeamCard, type Match } from "../lib/my-team";

const day = (at: number) => { const d = new Date(at), x = new Date(), same = d.toDateString() === x.toDateString(); x.setDate(x.getDate() + 1); return `${same ? t("heute") : d.toDateString() === x.toDateString() ? t("morgen") : d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" })}, ${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}`; };
export const MatchRow = ({ m, label, live }: { m: Match; label: string; live?: boolean }) => (
  <div className={`tm-row ${live ? "live" : ""}`}><small>{label}</small><b>{m.home} <em>{m.score ?? "–"}</em> {m.away}</b><span>{live ? t("läuft gerade") : m.score ? m.won === null ? t("Unentschieden") : m.won ? t("Gewonnen") : t("Verloren") : day(m.at)}</span></div>
);
/** Nothing at all without a chosen club. */
export function TeamHome() {
  const team = useMyTeam(), { card } = useTeamCard(team?.id);
  if (!team || !card) return null;
  const m = card.live ?? card.next, l = card.last;
  return (
    <section className="hs-section" aria-label={team.name}>
      <div className="hs-head"><h2><Trophy size={22} />{team.name}</h2><Link to="/fussball" className="hs-all">{t("Alles")} <ChevronRight size={14} /></Link></div>
      <Link to="/fussball" className="tm-card">{m && <MatchRow m={m} label={card.live ? t("Live") : t("Nächstes Spiel")} live={!!card.live} />}{l && !card.live && <MatchRow m={l} label={t("Letztes Spiel")} />}</Link>
    </section>
  );
}
