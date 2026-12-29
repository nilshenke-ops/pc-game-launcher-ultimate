// The harbour jobs: today's choice (one of them, one try), how long is left and the arrow to the place.
import { useEffect } from "react";
import { errandTarget, ERRANDS, type ErrandId } from "../../shared/errands";
import { game, send } from "../game";
import { fmt, T } from "../i18n";
import { useUi } from "../store";
import { Btn, useLeft } from "./parts";

/** keys for the offers while walking (the mouse is busy looking around) */
const KEYS = ["KeyJ", "KeyK", "KeyL"];
export function ErrandCard({ walking }: { walking?: boolean }) {
  const s = useUi((u) => u.state)!, touch = useUi((u) => u.touch), pad = useUi((u) => u.pad), e = s.errand, t = T.errand;
  useLeft(250);
  const open = e?.state === "open", left = e && game.world ? Math.max(0, Math.ceil(e.until - game.world.serverNow())) : 0;
  const take = (id: ErrandId) => { send({ t: "errand", id }); if (walking && !touch) game.world?.input.lock(); };
  const offered = e?.options.join() ?? "", keyed = !!walking && open;
  useEffect(() => {
    if (!keyed) return;
    const key = (ev: KeyboardEvent) => {
      const i = KEYS.indexOf(ev.code), id = offered.split(",")[i];
      if (i < 0 || !id || ev.repeat || (ev.target as HTMLElement | null)?.matches?.("input, textarea")) return;
      ev.preventDefault(); send({ t: "errand", id });
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [keyed, offered]);
  // an arrow over the place while the job runs
  const target = walking && e?.state === "run" && e.id ? errandTarget({ id: e.id, step: e.step }) : null, x = target?.x, z = target?.z;
  useEffect(() => {
    if (x === undefined || z === undefined) return;
    game.world?.guide({ x, y: 0, z }); return () => game.world?.guide(null);
  }, [x, z]);
  if (!e) return null;
  return (
    <div className={`ab-errand ab-errand-${e.state} ${walking ? "ab-errand-hud" : ""}`} data-testid="errand" data-state={e.state} role="status">
      <h3>{open ? t.title : t.title.split(/[:：]/)[0]}</h3>
      {open ? <>
        <p className="ab-small">{t.once} {fmt(t.pay, { n: e.reward })}</p>
        <ul>{e.options.map((id, i) => <li key={id}>
          <Btn kind="brass" data-testid="errand-take" data-id={id} onClick={() => take(id)}><span>{t.task[id]}<small>{ERRANDS[id].kind === "carry" ? t.carry : t.order}</small></span>{walking && !touch && !pad ? <kbd>{KEYS[i].slice(-1)}</kbd> : null}</Btn>
        </li>)}</ul>
      </> : e.id ? <p><b>{t.task[e.id]}</b></p> : null}
      {e.state === "run" && <p className="ab-big" role="timer">{fmt(t.left, { n: left })}</p>}
      {e.state === "done" && <p className="ab-good">{fmt(t.done, { n: e.reward })}</p>}
      {e.state === "failed" && <p className="ab-bad">{t.failed}</p>}
    </div>
  );
}
