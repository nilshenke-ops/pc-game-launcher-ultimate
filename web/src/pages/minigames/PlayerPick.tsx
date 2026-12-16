// Player count picker with Blender-rendered ninja cards (1 to 4 runners).
import { t } from "../../lib/i18n";
import card1 from "./ninja/card1.png";
import card2 from "./ninja/card2.png";
import card3 from "./ninja/card3.png";
import card4 from "./ninja/card4.png";

const CARDS = [card1, card2, card3, card4];
export function PlayerPick({ value, onChange, max = 4 }: { value: number; onChange: (n: number) => void; max?: number }) {
  return (
    <div className="pp" role="group" aria-label={t("Spieler")}>
      {Array.from({ length: max }, (_, k) => k + 1).map((n) => (
        <button key={n} type="button" className="pp-card" aria-pressed={value === n} onClick={() => onChange(n)} aria-label={`${n} ${t("Spieler")}`}>
          <img src={CARDS[n - 1]} alt="" draggable={false} />
          <span className="pp-n">{n}</span>
        </button>
      ))}
    </div>
  );
}
