// Two pages of the ship's folder: your own figures over all trips, and a report for when something does not work.
import { useState } from "react";
import { GAME_IDS, sectionOf } from "../../shared/balance";
import { fmt, gameName, money, T } from "../i18n";
import { game } from "../game";
import { chipOf } from "../graphics";
import { language, useSettings } from "../settings";
import { useUi } from "../store";
import { troubles } from "../trouble";
import { WEB_VERSION } from "../../../lib/release";
import { GameIcon, Icon } from "./icons";
import { Btn } from "./parts";

const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${money(Math.abs(n))}`, tone = (n: number) => (n > 0 ? "ab-plus" : n < 0 ? "ab-minus" : "");

export function Career() {
  const { career: c, bestHoops } = useSettings(), t = T.career;
  if (!c.rounds) return <div className="ab-career" data-testid="career"><p>{t.none}</p></div>;
  const games = GAME_IDS.flatMap((g) => (c.games[g] ? [{ g, n: c.games[g][0], net: c.games[g][1] }] : [])).sort((a, b) => b.net - a.net), best = games[0], worst = games.at(-1), top = Math.max(1, ...c.last.map(Math.abs));
  const facts: [string, string, string?][] = [[t.net, signed(c.net), tone(c.net)], [t.rounds, money(c.rounds)], [t.bets, money(c.bets)], [t.jobs, money(c.chores)],
    [t.win, c.win ? `${signed(c.win)}${c.winGame ? `, ${gameName(c.winGame)}` : ""}` : "0", tone(c.win)], [t.loss, c.loss ? `${signed(-c.loss)}${c.lossGame ? `, ${gameName(c.lossGame)}` : ""}` : "0", tone(-c.loss)], [t.hoops, money(bestHoops)],
    ...(best && best.net > 0 ? [[t.best, gameName(best.g), "ab-plus"] as [string, string, string]] : []), ...(worst && worst.net < 0 ? [[t.worst, gameName(worst.g), "ab-minus"] as [string, string, string]] : [])];
  return (
    <div className="ab-career" data-testid="career"><p className="ab-small">{t.own}</p>
      <dl>{facts.map(([k, v, cls]) => <div key={k} className={cls}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <h3>{t.last}</h3>
      <svg viewBox="0 0 300 80" role="img" aria-label={`${t.last}: ${c.last.map(signed).join(", ")}`}><line x1="0" x2="300" y1="40" y2="40" />{c.last.map((n, i) => { const h = Math.max(1.5, (Math.abs(n) / top) * 37); return <rect key={i} x={i * 10 + 1.5} width="7" rx="1.500" y={n > 0 ? 40 - h : 40} height={h} className={n > 0 ? "ab-bar-up" : n < 0 ? "ab-bar-down" : ""} />; })}</svg>
      <ul>{games.map(({ g, n, net }) => <li key={g} data-testid={`career-${g}`}><GameIcon id={g} size={32} /><b>{gameName(g)}</b><small>{fmt(t.times, { n: money(n) })}</small><span className={tone(net)}>{signed(net)}</span></li>)}</ul>
    </div>
  );
}

/** What helps to find a fault. No names, no code of the room, no address. */
export function facts(): string[] {
  const { state: s, net, touch, pad } = useUi.getState(), c = useSettings.getState(), w = game.world, p = w?.position();
  return [`ABSAUFEN ${WEB_VERSION}, ${language()}`, `${navigator.userAgent}`, `${innerWidth}×${innerHeight} @${devicePixelRatio}, ${touch ? "touch" : pad ? "controller" : "keyboard"}, ${c.quality}, ${chipOf() || "?"}`,
    s ? `${s.phase}, ${s.round} (${sectionOf(Math.max(1, s.round)) + 1}), ${s.players.length}P, ${net}${p ? `, ${[p.x, p.y, p.z].map((n) => n.toFixed(1)).join(" ")}` : ""}` : "menu", ...troubles().map((x) => `! ${x}`)];
}
export function Report() {
  const t = T.report, [text, setText] = useState(""), [done, setDone] = useState(false), [list] = useState(facts);
  const all = () => `${text.trim() || "-"}\n\n${list.join("\n")}\n`;
  const save = () => { const url = URL.createObjectURL(new Blob([all()], { type: "text/plain" })), a = document.createElement("a"); a.href = url; a.download = "absaufen-bericht.txt"; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 5000); };
  const copy = async () => { try { await navigator.clipboard.writeText(all()); setDone(true); } catch { save(); } };
  return (
    <div className="ab-report" data-testid="report"><p>{t.intro}</p>
      <label><b>{t.what}</b><textarea rows={4} maxLength={2000} value={text} data-testid="report-text" onKeyDown={(e) => { if (e.key !== "Escape") e.stopPropagation(); }} onChange={(e) => { setText(e.target.value); setDone(false); }} /></label>
      <div className="ab-row"><Btn kind="brass" data-testid="report-copy" onClick={() => void copy()}><Icon n="chat" size={20} />{done ? t.copied : t.copy}</Btn><Btn kind="quiet" data-testid="report-save" onClick={save}>{t.save}</Btn></div>
      <details><summary>{t.tech}</summary><pre data-testid="report-facts">{list.join("\n")}</pre></details>
    </div>
  );
}
