// Player count picker with the rendered 3D ninjas: 1 to 4 cards, each showing that many runners.
import { t } from "../../lib/i18n";
import { NINJA_SHEETS } from "./cartoon";

export function PlayerPick({ value, onChange, max = 4 }: { value: number; onChange: (n: number) => void; max?: number }) {
  return (
    <div className="pp" role="group" aria-label={t("Spieler")}>
      {Array.from({ length: max }, (_, k) => k + 1).map((n) => (
        <button key={n} type="button" className="pp-card" aria-pressed={value === n} onClick={() => onChange(n)} aria-label={`${n} ${t("Spieler")}`}>
          <span className="pp-ninjas">{Array.from({ length: n }, (_, i) => <span key={i} className="pp-ninja" style={{ backgroundImage: `url(${NINJA_SHEETS[i]})` }} />)}</span>
          <span className="pp-n">{n}</span>
        </button>
      ))}
    </div>
  );
}
