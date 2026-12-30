// The wreck course on the screen: what it is about at the quay, and time, rescue points and coins on the way.
import { useEffect, useState } from "react";
import { WRECK, WRECK_COINS } from "../../shared/wreck";
import { game } from "../game";
import { fmt, T } from "../i18n";
import { useUi } from "../store";
import { useLeft } from "./parts";

export const seconds = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
export function WreckCard() {
  const w = useUi((u) => u.state?.wreck), you = useUi((u) => u.you), alone = useUi((u) => (u.state?.players.filter((p) => !p.bot).length ?? 1) < 2), overlay = useUi((u) => u.overlay), t = T.wreck;
  const [place, setPlace] = useState<"" | "quay" | "out" | "drum">(""); useLeft(100);
  useEffect(() => { const look = () => { const p = game.world?.position(); setPlace(!p || p.x > 8 ? "" : p.z > 20.3 ? (p.y > 3.6 && p.x > -5 && p.x < 0 ? "drum" : p.z > 24 ? "out" : "quay") : p.z > 17.4 && p.x > -0.6 && p.x < 6.4 ? "quay" : ""); }, id = window.setInterval(look, 200); look(); return () => clearInterval(id); }, []);
  if (!w || !place || overlay !== "none") return null;
  const run = w.run[you], mine = w.done.find((d) => d.pid === you), own = Number(localStorage.getItem("pgl.absaufen.wreck")) || 0, now = game.world?.serverNow() ?? 0;
  return (
    <section className="ab-errand ab-offer ab-wreck" data-testid="wreck" data-cp={run?.cp ?? ""}>
      <h3>{t.title}{run && <span className="ab-big" role="timer">{seconds(Math.max(0, now - run.at))}</span>}</h3>
      {run ? <ol className="ab-stops" aria-label={t.points}>{[1, 2, 3, 4].map((n) => <li key={n} className={n <= run.cp ? "ab-done" : n === run.cp + 1 ? "ab-now" : ""}>{t.parts[n - 1]}</li>)}</ol> : <p>{t.intro}</p>}
      {place === "drum" && <p><b>{alone ? t.plateAlone : t.plate}</b></p>}
      <p className="ab-small">{fmt(t.coins, { n: w.coins.length, of: WRECK_COINS.length })}{place === "quay" && <> {fmt(t.pay, { first: WRECK.first, more: WRECK.more, coins: WRECK.coins })}</>}</p>
      {(mine || own > 0) && !run && <p className="ab-small">{mine ? fmt(t.today, { t: seconds(mine.s) }) : ""} {own > 0 ? fmt(t.own, { t: seconds(own) }) : ""}</p>}
      {w.best && !run && <p className="ab-small">{fmt(t.best, { name: w.best.name, t: seconds(w.best.s) })}</p>}
    </section>);
}
