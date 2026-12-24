// What the captain can do with the room: hand over the hat, send somebody off, lock the door.
import { useState } from "react";
import type { PlayerState } from "../../shared/protocol";
import { fmt, T } from "../i18n";
import { me, useUi } from "../store";
import { send } from "../game";
import { Icon } from "./icons";
import { Btn } from "./parts";

export function CrewTools({ p }: { p: PlayerState }) {
  const mine = useUi(me), [open, setOpen] = useState(false), [sure, setSure] = useState(false), t = T.crewTools;
  if (!mine?.host || p.id === mine.id) return null;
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
