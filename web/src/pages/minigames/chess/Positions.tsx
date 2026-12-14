// "Position speichern" / "Gespeicherte Position einfügen" under the board (3.100).
import { useState } from "react";
import { BookmarkPlus, ClipboardPaste, Trash2, X } from "lucide-react";
import { t } from "../../../lib/i18n";
import { toast } from "../../../lib/hooks";
import { deletePosition, loadPositions, savePosition, type SavedPos } from "../../../lib/chess-library";
import { chFromFen } from "../../../lib/chess-pgn";

export default function Positions({ fen, label, onLoad }: { fen: string; label: string; onLoad?: (fen: string) => void }) {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<SavedPos[]>([]);
  const [paste, setPaste] = useState("");
  const save = () => { if (savePosition(fen, label)) toast(t("Position gespeichert"), "success"); };
  const show = () => { setList(loadPositions()); setOpen(!open); };
  const use = (f: string) => { onLoad?.(f); setOpen(false); };
  return (
    <div className="chx-pos">
      <div className="chx-pos-btns">
        <button type="button" onClick={save}><BookmarkPlus size={15} />{t("Position speichern")}</button>
        {onLoad && <button type="button" onClick={show} aria-expanded={open}><ClipboardPaste size={15} />{t("Gespeicherte Position einfügen")}</button>}
      </div>
      {open && onLoad && (
        <div className="chx-pos-list">
          {list.length === 0 && <p className="muted tiny">{t("Noch keine Position gespeichert. Speichere sie in einer Partie mit „Position speichern“.")}</p>}
          {list.map((p) => (
            <div key={p.id} className="chx-pos-item">
              <button type="button" onClick={() => use(p.fen)}><b>{p.label}</b><small>{new Date(p.at).toLocaleDateString()} · {chFromFen(p.fen)?.turn === "w" ? t("Weiß am Zug") : t("Schwarz am Zug")}</small></button>
              <button type="button" aria-label={t("Löschen")} onClick={() => { deletePosition(p.id); setList(loadPositions()); }}><Trash2 size={15} /></button>
            </div>
          ))}
          <div className="chx-pos-paste">
            <input value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={t("Oder FEN einfügen")} />
            <button type="button" disabled={!paste.trim() || !chFromFen(paste)} onClick={() => use(paste.trim())}>{t("Laden")}</button>
            <button type="button" aria-label={t("Schließen")} onClick={() => setOpen(false)}><X size={15} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
