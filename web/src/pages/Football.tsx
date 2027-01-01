// "Mein Verein": choose a club once – matches, score, and a message before kick-off.
import { useEffect, useMemo, useState } from "react";
import { Bell, BellOff, Trophy } from "lucide-react";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { Button, Card, PageHead } from "../components/ui";
import { MatchRow } from "../components/team-card";
import { setMyTeam, useMyTeam, useTeamCard } from "../lib/my-team";
import { allTeams, type Team } from "../lib/sports";
import { sportDirect } from "../lib/sports-direct";
import { addTeamRule, reminderRules, removeRule } from "../lib/reminders";

export default function Football() {
  const team = useMyTeam(), { card, failed } = useTeamCard(team?.id), [teams, setTeams] = useState<Team[] | null>(null), [q, setQ] = useState(""), [pick, setPick] = useState(false), [place, setPlace] = useState<string | null>(null), [, again] = useState(0), [busy, setBusy] = useState(false);
  useEffect(() => { void allTeams(fetch, new Date()).then(setTeams, () => setTeams([])); }, []);
  useEffect(() => { setPlace(null); if (team) void sportDirect(`Auf welchem Tabellenplatz steht ${team.name} in der Bundesliga?`).then(setPlace); }, [team?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = useMemo(() => (teams ?? []).filter((x) => `${x.name} ${x.short}`.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => a.name.localeCompare(b.name, "de")), [teams, q]);
  const rule = team ? reminderRules().find((r) => r.kind === "team" && r.teamId === team.id) : undefined;
  const bell = async () => { if (!team || busy) return; setBusy(true); try { if (rule) await removeRule(rule.id); else { await addTeamRule(team); toast(t("Du bekommst eine Nachricht, wenn {n} spielt.", { n: team.name }), "success"); } } catch (e) { toast((e as Error).message, "error"); } finally { setBusy(false); again((n) => n + 1); } };
  return (
    <div className="stack">
      <PageHead title={t("Fußball")} text={team ? team.name : t("Wähle deinen Verein. Er steht dann auch auf der Startseite.")} />
      {team && (
        <Card title={team.name} icon={<Trophy size={18} />}>
          <div className="tm-list">
            {card ? <>{card.live && <MatchRow m={card.live} label={t("Live")} live />}{card.next && <MatchRow m={card.next} label={t("Nächstes Spiel")} />}{card.last && <MatchRow m={card.last} label={t("Letztes Spiel")} />}{card.more.map((m) => <MatchRow key={m.at} m={m} label={m.cup} />)}</> : <p className="muted">{failed ? t("OpenLigaDB antwortet gerade nicht. Gleich noch einmal.") : t("Lade Spiele …")}</p>}
            {place && <p className="tm-place">{place}</p>}
          </div>
          <div className="row" style={{ gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <Button variant={rule ? "ghost" : "primary"} icon={rule ? <BellOff size={16} /> : <Bell size={16} />} disabled={busy} onClick={() => void bell()}>{rule ? t("Nachrichten aus") : t("Nachricht bei Spielen")}</Button>
            <Button variant="ghost" onClick={() => setPick(!pick)} aria-expanded={pick}>{t("Anderer Verein")}</Button>
          </div>
        </Card>
      )}
      {(!team || pick) && (
        <Card title={t("Verein wählen")}>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Verein suchen")} aria-label={t("Verein suchen")} />
          {teams === null ? <p className="muted">{t("Lade Vereine …")}</p> : !list.length ? <p className="muted">{t("Kein Verein gefunden. Bekannt sind Bundesliga, 2. und 3. Liga und die Champions League.")}</p> : <div className="tm-pick">{list.map((x) => <button key={x.id} type="button" className={`chip ${x.id === team?.id ? "on" : ""}`} onClick={() => { setMyTeam({ id: x.id, name: x.name }); setPick(false); setQ(""); }}>{x.name}</button>)}</div>}
        </Card>
      )}
      <p className="tiny muted">{t("Daten: OpenLigaDB (frei, ohne Konto). Der Live-Stand kann einige Minuten verzögert sein.")}</p>
    </div>
  );
}
