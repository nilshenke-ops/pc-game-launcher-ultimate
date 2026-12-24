// Which fifteen weapons the buy menu offers: for each side five pistols, five of the middle class, five rifles.
import { useState } from "react";
import type { CSSProperties } from "react";
import { LOADOUT, POOL, STARTERS, WEAPONS } from "./sim/data";
import type { WeaponId } from "./sim/data";
import { KIND_LABEL } from "./sim/game";
import { icon } from "./client/icons";
import { ABOUT } from "./client/infos";
import { loadLoadout, saveLoadout } from "./client/skins";
import type { Lang } from "./ui";

const GROUPS: [string, string][] = [["Pistolen", "Pistols"], ["Mittlere Klasse", "Mid-tier"], ["Gewehre", "Rifles"]];
/** Values as bars, 0 … 1. */
export function bars(id: WeaponId, L: Lang): [string, number, string][] {
  const w = WEAPONS[id], still = w.spread.base * (w.spread.crouch || 1), kick = w.recoil.slice(0, 10).reduce((s, r) => s + Math.hypot(r[0], r[1]), 0) / Math.min(10, w.recoil.length) * w.kick;
  return [
    [L("Schaden", "Damage"), Math.min(1, w.damage * w.pellets / 130), `${w.damage}${w.pellets > 1 ? `×${w.pellets}` : ""}`],
    [L("Gegen Westen", "Against vests"), w.armorPen, `${Math.round(w.armorPen * 100)} %`],
    [L("Schussfolge", "Rate of fire"), Math.min(1, w.rpm / 900), `${w.rpm}/min`],
    [L("Magazin", "Magazine"), Math.min(1, w.mag / 100), String(w.mag)],
    [L("Genauigkeit", "Accuracy"), Math.max(0.05, 1 - still / (w.pellets > 1 ? 6 : 0.7)), ""],
    [L("Ruhe beim Schießen", "Control"), Math.max(0.05, 1 - kick / 3.2), ""],
    [L("Beweglichkeit", "Mobility"), Math.max(0.05, (w.moveSpeed - 4.4) / 1.7), ""],
  ];
}
export function LoadoutView({ L, lang, onBack }: { L: Lang; lang: string; onBack: () => void }) {
  const [side, setSide] = useState<0 | 1>(1), [all, setAll] = useState(loadLoadout), [pick, setPick] = useState<[number, number]>([2, 0]), [look, setLook] = useState<WeaponId | null>(null);
  const [g, slot] = pick, mine = all[side], en = lang === "en" ? 1 : 0, shown = look ?? mine[g][slot], w = WEAPONS[shown];
  const start = g === 0 && slot === 0, offer = POOL[side][g].filter((x) => g !== 0 || STARTERS[side].includes(x) === start).sort((a, b) => WEAPONS[a].price - WEAPONS[b].price);
  const put = (id: WeaponId) => {
    const list = [...mine[g]], at = list.indexOf(id); if (at >= 0) list[at] = list[slot]; list[slot] = id;
    const next = all.map((s, i) => i === side ? s.map((x, k) => k === g ? list : x) : s) as typeof all; setAll(next); saveLoadout(next); setLook(null);
  };
  return (
    <div className="np-screen"><div className="np-panel np-loadout">
      <header><div><div className="np-kicker">{L("Kaufmenü", "Buy menu")}</div><h2>{L("Deine Waffenauswahl", "Your weapon selection")}</h2></div>
        <div className="np-seg np-lo-side">{([1, 0] as const).map((s) => <button key={s} className={`${s === 0 ? "dw" : "br"} ${side === s ? "on" : ""}`} aria-pressed={side === s} onClick={() => { setSide(s); setLook(null); }}>{s === 0 ? "Deichwacht" : "Brandung"}</button>)}</div></header>
      <div className="np-lo-body">
        <div className="np-lo-mine">{GROUPS.map((n, gi) => <section key={gi}><h3>{n[en]}</h3>{mine[gi].map((id, si) => <button key={id} className={`np-lo-w ${gi === g && si === slot ? "on" : ""}`} aria-pressed={gi === g && si === slot} onClick={() => { setPick([gi, si]); setLook(null); }}><kbd>{si + 1}</kbd><b>{WEAPONS[id].name}</b><i>{WEAPONS[id].price}</i><img src={icon(id)} alt="" /></button>)}</section>)}</div>
        <div className="np-lo-pick">
          <h3>{start ? L("Startpistole wählen", "Choose the start pistol") : L(`Tauschen auf Platz ${slot + 1}`, `Swap into slot ${slot + 1}`)}</h3>
          <div className="np-lo-offer">{offer.map((id) => { const used = mine[g].includes(id); return <button key={id} className={`np-lo-w ${id === mine[g][slot] ? "on" : used ? "used" : ""}`} onMouseEnter={() => setLook(id)} onMouseLeave={() => setLook(null)} onFocus={() => setLook(id)} onBlur={() => setLook(null)} onClick={() => put(id)}><b>{WEAPONS[id].name}</b><i>{WEAPONS[id].price}</i><img src={icon(id)} alt="" /></button>; })}</div>
          <div className="np-lo-info"><div><b>{w.name}</b><span>{KIND_LABEL[w.kind][en]} · {w.price} {L("Taler", "coins")}</span><p>{ABOUT[shown][en]}</p></div>
            <ul>{bars(shown, L).map(([n, v, s]) => <li key={n}><span>{n}</span><div className="np-bar"><i style={{ width: `${Math.round(v * 100)}%` } as CSSProperties} /></div><em>{s}</em></li>)}</ul></div>
        </div>
      </div>
      <footer><button className="np-btn ghost" onClick={() => { const next = all.map((s, i) => i === side ? LOADOUT[i] : s) as typeof all; setAll(next); saveLoadout(next); }}>{L("Standard wiederherstellen", "Restore default")}</button><button className="np-btn primary" data-back onClick={onBack}>{L("Fertig", "Done")}</button></footer>
    </div></div>
  );
}
