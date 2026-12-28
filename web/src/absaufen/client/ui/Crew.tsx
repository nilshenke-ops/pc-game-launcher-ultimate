// What the captain can do with the room: hand over the hat, send somebody off, lock the door.
import { useEffect, useState } from "react";
import type { PlayerState } from "../../shared/protocol";
import { fmt, T } from "../i18n";
import { settings, useSettings } from "../settings";
import { me, useUi } from "../store";
import { send } from "../game";
import { Icon } from "./icons";
import { Btn } from "./parts";

export function CrewTools({ p }: { p: PlayerState }) {
  const mine = useUi(me), [open, setOpen] = useState(false), [sure, setSure] = useState(false), t = T.crewTools;
  if (!mine?.host || p.id === mine.id || p.bot) return null;
  return (
    <>
      <Btn kind="quiet" className="ab-more" aria-expanded={open} aria-label={fmt(t.open, { name: p.name })} data-testid={`crew-${p.name}`} onClick={() => { setOpen(!open); setSure(false); }}><Icon n="gear" size={18} /></Btn>
      {open && <div className="ab-crewtools">
        <Btn disabled={p.asleep} data-testid="crew-captain" onClick={() => { send({ t: "captain", pid: p.id }); setOpen(false); }}><Icon n="crown" size={18} />{t.captain}</Btn>
        <Btn data-testid="crew-kick" onClick={() => { if (!sure) { setSure(true); return; } send({ t: "kick", pid: p.id }); setOpen(false); }}><Icon n="close" size={18} />{sure ? t.kickSure : t.kick}</Btn>
        {sure && <p className="ab-small">{fmt(t.kickText, { name: p.name })}</p>}
      </div>}
    </>
  );
}
export function RoomLock() {
  const mine = useUi(me), locked = useUi((u) => u.state?.locked === true), solo = useUi((u) => u.solo), t = T.crewTools;
  if (solo || !mine) return null;
  if (!mine.host) return locked ? <p className="ab-small">{t.locked}</p> : null;
  return <label className="ab-check"><input type="checkbox" data-testid="room-lock" checked={locked} onChange={(e) => send({ t: "lock", on: e.target.checked })} /><i aria-hidden="true"><Icon n="check" size={18} /></i><span>{t.lock}</span></label>;
}

/** Playing alone: with how many computer players? */
export function Bots({ short }: { short?: boolean }) {
  const n = useSettings((c) => c.bots), t = T.settings, solo = useUi((u) => u.solo && !!u.state);
  const set = (v: number) => { settings().set({ bots: v }); if (solo) send({ t: "mates", on: v > 0, n: v }); };
  return <div className={`ab-choice-row ab-bots ${short ? "ab-short" : ""}`}><span>{t.mates}{!short && <small>{t.matesHint}</small>}</span><div className="ab-seg ab-seg-6" role="radiogroup" aria-label={t.mates}>{[0, 1, 2, 3, 4, 5].map((v) => <button key={v} type="button" role="radio" aria-checked={n === v} data-testid={`bots-${v}`} onClick={() => set(v)}>{v || T.clothes.face[0]}</button>)}</div></div>;
}
/** The captain sees at once who has dropped out, and may send that person off or wait. */
export function Lost() {
  const mine = useUi(me), s = useUi((u) => u.state), [ok, setOk] = useState<string[]>([]), t = T.crewTools;
  const away = mine?.host ? s!.players.filter((p) => p.asleep && !p.bot) : [], ids = away.map((p) => p.id).join();
  useEffect(() => setOk((l) => l.filter((id) => ids.split(",").includes(id))), [ids]); // back again: the next time it asks anew
  const p = away.find((x) => !ok.includes(x.id)); if (!p) return null;
  return <div className="ab-lost" role="status" data-testid="lost"><p><b>{fmt(t.lost, { name: p.name })}</b></p><p className="ab-small">{t.lostHint}</p>
    <div className="ab-row"><Btn data-testid="lost-kick" onClick={() => send({ t: "kick", pid: p.id })}>{t.kick}</Btn><Btn kind="quiet" data-testid="lost-wait" onClick={() => setOk([...ok, p.id])}>{t.wait}</Btn></div></div>;
}
