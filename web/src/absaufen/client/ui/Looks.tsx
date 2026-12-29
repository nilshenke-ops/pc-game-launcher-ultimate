// Clothes: the wardrobe in the harbour and the places for saved looks. Nothing here helps in the game.
import { useEffect, useState } from "react";
import { CLOTH_KINDS, CLOTHES, COLORS, LOOKS, rarity, type ClothKind } from "../../shared/balance";
import { lookOf, type GameState, type Look, type PlayerState } from "../../shared/protocol";
import { fmt, T } from "../i18n";
import { owns, randomLook, useSettings, wearable } from "../settings";
import { game, send } from "../game";
import { Icon, Shape } from "./icons";
import { Btn, inkOn } from "./parts";

export function Swatch({ i, on, onClick, id }: { i: number; on: boolean; onClick: () => void; id?: string }) {
  const aid = useSettings((s) => s.colorAid);
  return <button type="button" role="radio" aria-checked={on} aria-label={T.clothes.color[i]} data-testid={id} style={{ background: COLORS[i], color: inkOn(i) }} onClick={onClick}>{aid && <Shape n={i} size={20} />}</button>;
}

/** Five places plus chance. An empty place keeps what you wear; with "Merken" pressed also a full one. */
export function SavedLooks({ look, set }: { look: Look; set: (l: Look) => void }) {
  const s = useSettings(), [keep, setKeep] = useState(false), L = T.looks;
  return (
    <div className="ab-looks" role="group" aria-label={L.title}>
      <span>{L.title}</span>
      {Array.from({ length: LOOKS }, (_, i) => { const l = s.looks[i]; return (
        <button key={i} type="button" className={l ? "ab-full" : ""} data-testid={`saved-${i}`} aria-label={fmt(!l || keep ? L.keepIn : L.putOn, { n: i + 1 })} style={l ? { background: COLORS[l.color] ?? COLORS[0], color: inkOn(l.color) } : undefined}
          onClick={() => { game.sound?.play("click"); if (l && !keep) { set(wearable(l)); return; } s.set({ looks: Array.from({ length: LOOKS }, (_, k) => (k === i ? { ...look } : (s.looks[k] ?? null))) }); setKeep(false); }}>{!l || keep ? "+" : i + 1}</button>); })}
      <Btn kind={keep ? "brass" : "quiet"} aria-pressed={keep} data-testid="look-keep" onClick={() => setKeep(!keep)}>{L.keep}</Btn>
      <Btn kind="plain" data-testid="look-random" onClick={() => set(randomLook())}>{L.random}</Btn>
      {keep && <p className="ab-small" role="status">{L.keepHint}</p>}
    </div>
  );
}

export function Wardrobe({ s, p }: { s: GameState; p: PlayerState }) {
  const mine = useSettings(), [kind, setKind] = useState<ClothKind>("top"), [pick, setPick] = useState<number | null>(null);
  const look = lookOf(p), names = T.clothes[kind], at = pick ?? look[kind], [, price] = CLOTHES[kind][at], have = owns(mine, kind, at), on = look[kind] === at;
  // the figure beside the window shows what is picked, also before it is paid
  useEffect(() => { game.world?.tryOn(pick === null ? null : { [kind]: pick }); }, [kind, pick]);
  useEffect(() => () => game.world?.tryOn(null), []);
  const put = (l: Look) => { setPick(null); mine.set({ look: l }); send({ t: "look", ...l }); };
  const tap = (i: number) => { game.sound?.play("click"); if (owns(mine, kind, i)) put({ ...look, [kind]: i }); else setPick(i); };
  return (
    <div className="ab-chest">
      <div className="ab-kinds" role="tablist" aria-label={T.harbour.wardrobe}>{CLOTH_KINDS.map((k) => { const n = CLOTHES[k].filter((_, i) => owns(mine, k, i)).length; return <button key={k} type="button" role="tab" aria-selected={k === kind} data-testid={`kind-${k}`} onClick={() => { game.sound?.play("click"); setPick(null); setKind(k); }}>{T.lobby.kinds[k]}<small>{n}/{CLOTHES[k].length}</small></button>; })}</div>
      <ul className="ab-cloths" aria-label={T.lobby.kinds[kind]}>{CLOTHES[kind].map(([id, cost], i) => { const got = owns(mine, kind, i), worn = look[kind] === i; return (
        <li key={id}><button type="button" className={`ab-cloth ab-rare-${rarity(cost)} ${worn ? "ab-on" : ""} ${pick === i ? "ab-try" : ""}`} aria-pressed={worn} data-testid={`cloth-${kind}-${i}`} onClick={() => tap(i)}>
          {kind === "color" && <i style={{ background: COLORS[i] }} />}<b>{names[i]}</b><small>{worn ? <><Icon n="check" size={14} />{T.harbour.worn}</> : got ? (cost ? T.harbour.owned : T.harbour.free) : cost < 0 ? T.medals.steal : <><Icon n="mark" size={14} />{cost}</>}</small></button></li>); })}</ul>
      <footer className="ab-chestfoot">
        <p><b>{names[at]}</b><small>{T.harbour.rarity[rarity(price)]}{price < 0 ? (have ? "" : `. ${T.medals.stealHint}`) : have || price <= s.marks ? "" : `. ${T.harbour.poor}`}</small></p>
        {have ? <Btn kind="plain" disabled>{on ? T.harbour.worn : T.harbour.wear}</Btn> : <Btn kind="main" disabled={price < 0 || s.marks < price} data-testid="cloth-buy" onClick={() => { send({ t: "wardrobe", kind, i: at }); setPick(null); }}>{price < 0 ? T.medals.steal : fmt(T.harbour.buy, { n: price })}</Btn>}
      </footer>
      <SavedLooks look={look} set={put} />
      <p className="ab-small">{T.harbour.forever}</p>
    </div>
  );
}
