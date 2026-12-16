// Game-over card of the arcade games (3.145): dark glass card with a Blender-rendered winner / loser ninja, the score table and two buttons.
import type { ReactNode } from "react";
import { Home, RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import win0 from "./ninja/win_blue.png";
import win1 from "./ninja/win_red.png";
import win2 from "./ninja/win_green.png";
import win3 from "./ninja/win_yellow.png";
import lose0 from "./ninja/lose_blue.png";
import lose1 from "./ninja/lose_red.png";
import lose2 from "./ninja/lose_green.png";
import lose3 from "./ninja/lose_yellow.png";

export const WIN_IMG = [win0, win1, win2, win3], LOSE_IMG = [lose0, lose1, lose2, lose3];
export function EndCard({ img, color, title, text, rows, top, onAgain, onMenu }: { img: string; color: string; title: string; text?: ReactNode; rows?: { color: string; value: number; cpu?: boolean }[]; top?: number | null; onAgain: () => void; onMenu: () => void }) {
  return (
    <div className="wj-end" role="status" style={{ "--ec": color } as React.CSSProperties}>
      <div className="wj-card">
        <img className="wj-fig" src={img} alt="" draggable={false} />
        <h3>{title}</h3>
        {rows && <div className="wj-tab">{rows.map((r, i) => <span key={i} className={i === top ? "top" : ""}><i style={{ background: r.color }} />{r.value}{r.cpu && <em>CPU</em>}</span>)}</div>}
        {text && <p>{text}</p>}
        <div className="wj-act">
          <button type="button" className="wj-go" onClick={onAgain}><RotateCcw size={18} />{t("Nochmal")}</button>
          <button type="button" className="wj-home" onClick={onMenu}><Home size={18} />{t("Menü")}</button>
        </div>
      </div>
    </div>
  );
}

/** Picture, colour and title of the final card: a real winner gets the trophy, when a CPU wins the human side sees the loser pose. */
export function endLook(winner: number | null, humans: number, names: string[], colors: string[]) {
  if (winner === null) return { img: LOSE_IMG[0], color: "#94a3b8", key: "draw" as const, name: "" };
  if (winner >= humans) return { img: LOSE_IMG[0], color: "#fb7185", key: "cpu" as const, name: names[winner] };
  return { img: WIN_IMG[winner], color: colors[winner], key: "win" as const, name: names[winner] };
}
