// "Partien": every finished game of yours (and every PGN you analysed), kept on this device.
import { useMemo, useState } from "react";
import { Check, Copy, Pencil, Search, Trash2 } from "lucide-react";
import { t } from "../../../lib/i18n";
import { toast } from "../../../lib/hooks";
import { Button } from "../../../components/ui";
import { chPgn } from "../../../lib/chess-pgn";
import { deleteGame, filterGames, loadGames, renameGame, type SavedGame } from "../../../lib/chess-library";
import { Seg } from "../shared";

type Res = "all" | "1-0" | "0-1" | "draw";
const MODE: Record<SavedGame["mode"], string> = { cpu: "Computer", local: "Zu zweit", online: "Online", import: "Import", lichess: "Lichess", chesscom: "Chess.com" };
const RES: Record<string, string> = { "1-0": "1–0", "0-1": "0–1", "1/2-1/2": "½–½", "*": "…" };

export default function GamesList({ onOpen }: { onOpen: (g: SavedGame) => void }) {
  const [n, setN] = useState(0);
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Res>("all");
  const [edit, setEdit] = useState<{ id: string; v: string } | null>(null);
  const [sure, setSure] = useState<string | null>(null);
  const all = useMemo(() => loadGames(), [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = filterGames(all, q, res);
  const done = (f: () => void) => { f(); setN(n + 1); };

  const copy = async (g: SavedGame) => {
    const pgn = chPgn(g.san, { White: g.white, Black: g.black, Result: g.result, Date: new Date(g.at).toISOString().slice(0, 10).replace(/-/g, ".") });
    try { await navigator.clipboard.writeText(pgn); toast(t("PGN kopiert"), "success"); } catch { toast(t("Kopieren ging nicht"), "info"); }
  };

  if (!all.length) return <p className="muted chx-empty">{t("Hier erscheinen deine Partien, sobald du eine zu Ende gespielt hast – lokal, gegen den Computer oder online. Auch eingefügte PGNs landen hier.")}</p>;
  return (
    <div className="chx-games">
      <label className="chx-search"><Search size={15} /><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Name oder Gegner suchen")} aria-label={t("Partien durchsuchen")} /></label>
      <Seg label={t("Ergebnis")} value={res} onChange={setRes} small options={[{ id: "all", label: t("Alle") }, { id: "1-0", label: "1–0" }, { id: "0-1", label: "0–1" }, { id: "draw", label: "½–½" }]} />
      {!list.length && <p className="muted chx-empty">{t("Keine Partie passt zu dieser Suche.")}</p>}
      <ul className="chx-glist">
        {list.map((g) => (
          <li key={g.id} className="chx-grow">
            <div className="chx-ginfo">
              {edit?.id === g.id
                ? <form onSubmit={(e) => { e.preventDefault(); done(() => renameGame(g.id, edit.v)); setEdit(null); }}>
                    <input className="input" autoFocus value={edit.v} maxLength={60} onChange={(e) => setEdit({ id: g.id, v: e.target.value })} aria-label={t("Neuer Name")} />
                    <Button size="sm" variant="primary" icon={<Check size={14} />} type="submit">{t("Speichern")}</Button>
                  </form>
                : <b>{g.name ?? `${g.white} – ${g.black}`}</b>}
              <span className="muted">{RES[g.result] ?? g.result} · {t("{n} Züge").replace("{n}", String(Math.ceil(g.san.length / 2)))} · {t(MODE[g.mode])} · {new Date(g.at).toLocaleDateString()}</span>
            </div>
            <div className="chx-gbtns">
              <Button size="sm" variant="primary" icon={<Search size={14} />} onClick={() => onOpen(g)}>{t("Analysieren")}</Button>
              <Button size="sm" variant="ghost" icon={<Pencil size={14} />} aria-label={t("Umbenennen")} onClick={() => setEdit({ id: g.id, v: g.name ?? `${g.white} – ${g.black}` })} />
              <Button size="sm" variant="ghost" icon={<Copy size={14} />} aria-label={t("PGN kopieren")} onClick={() => void copy(g)} />
              <Button size="sm" variant={sure === g.id ? "danger" : "ghost"} icon={<Trash2 size={14} />} aria-label={t("Löschen")}
                onClick={() => { if (sure === g.id) { done(() => deleteGame(g.id)); setSure(null); } else setSure(g.id); }}>{sure === g.id ? t("Wirklich?") : undefined}</Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
