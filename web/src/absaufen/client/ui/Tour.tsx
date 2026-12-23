// The practice trip: a short round alone. The guide only watches what really happens, so every step is done by playing.
import { useEffect, useRef, useState } from "react";
import { HARBOUR } from "../../shared/level";
import type { GameState } from "../../shared/protocol";
import { fmt, T } from "../i18n";
import { useCaps, walkKeys } from "../keys";
import { settings } from "../settings";
import { setUi, ui, useUi } from "../store";
import { game, join, leave } from "../game";
import { newCode } from "../net";
import { playerName } from "../../../lib/play-online";
import { Icon } from "./icons";
import { Btn, Plate } from "./parts";

type At = { x: number; y: number; z: number };
const STEPS = ["walk", "carry", "job", "table", "lift", "map", "bell", "pay", "quest", "shop", "boat"] as const;
type Step = (typeof STEPS)[number];
/** These end a phase, so they cannot be left out. */
const FIXED: Step[] = ["bell", "pay", "boat"];

export function Tour() {
  const u = useUi(), s = u.state, cap = useCaps(), [i, setI] = useState(0), [, tick] = useState(0), t = T.tour;
  const memo = useRef({ from: null as At | null, yaw: 0, turned: 0, moved: 0, carried: false, opened: false }), arrow = useRef<HTMLElement>(null), far = useRef<HTMLElement>(null);
  const step = STEPS[i], over = !!s?.departAt;
  useEffect(() => {
    if (!s) return;
    const w = game.world, m = memo.current;
    const target = (st: Step, now: GameState): At | null => {
      if (!w) return null;
      const p = w.position(), l = w.map(), same = (q: At) => Math.abs(q.y - p.y) < 1.9, near = <X extends At>(list: X[]) => list.reduce<X | null>((a, b) => (!a || Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a), null);
      if (st === "carry") return ui().carrying ? null : near(w.things().filter(same));
      if (st === "job") return ui().job ? null : near(l.chores.filter((c) => same(c) && Math.abs(c.z) < 8 && now.chores.some((x) => x.id === c.id && x.readyAt <= now.now)));
      if (st === "table") { const open = l.tables.filter((q) => !now.tables.find((x) => x.id === q.id)?.flooded); return near(open.filter((q) => q.game === "slots" && same(q))) ?? near(open.filter(same)) ?? near(open); }
      if (st === "lift") return { x: 0, y: p.y, z: 9.7 };
      if (st === "bell") return l.bell;
      if (st === "quest") return { ...HARBOUR.office, y: 0 };
      if (st === "shop") return now.offers.some((o) => o.state === "cart") ? { ...HARBOUR.till, y: 0 } : { ...HARBOUR.shelf[2], y: 0 };
      if (st === "boat") return now.levers.length ? null : { x: (HARBOUR.boat.x0 + HARBOUR.boat.x1) / 2, y: 0, z: HARBOUR.boat.z0 };
      return null;
    };
    const look = () => {
      const now = ui().state, p = w?.position(); if (!w || !now || !p) return;
      if (now.phase === "round" || now.phase === "briefing") {
        const yaw = w.input.yaw; m.from ??= p; m.turned += Math.abs(Math.atan2(Math.sin(yaw - m.yaw), Math.cos(yaw - m.yaw))); m.yaw = yaw; m.moved += Math.min(1, Math.hypot(p.x - m.from.x, p.z - m.from.z)); m.from = p;
      }
      if (ui().carrying) m.carried = true;
      if (ui().overlay === "book") m.opened = true;
      const done: Record<Step, boolean> = {
        walk: now.phase === "round" && m.moved > 4 && m.turned > 1.2, carry: m.carried && !ui().carrying, job: now.stats.chores > 0, table: now.book.length > 0 && !now.tables.some((q) => q.state === "running" && q.bets.length), lift: p.y > 5.5 || p.y < 2, map: m.opened && ui().overlay === "none",
        bell: now.phase !== "round" && now.phase !== "briefing", pay: now.phase === "harbour", quest: now.phase === "harbour" && (!now.quest || now.quest.taken), shop: now.orders.length > 0, boat: false,
      };
      const least = now.phase === "payday" ? 7 : now.phase === "harbour" ? 8 : 0;
      setI((k) => { let n = Math.max(k, least); while (n < STEPS.length - 1 && done[STEPS[n]]) n++; if (n !== k) game.sound?.play("task", null, { gain: 0.6 }); return n; });
      const at = ui().overlay === "none" && !ui().table && !now.departAt ? target(STEPS[Math.max(i, least)], now) : null;
      w.guide(at); tick((n) => n + 1);
    };
    const id = window.setInterval(look, 200); look();
    return () => { clearInterval(id); game.world?.guide(null); };
  }, [i, !!s]);
  useEffect(() => {
    let id = 0;
    const frame = () => { id = requestAnimationFrame(frame); const g = game.world?.guided(); if (arrow.current) { arrow.current.style.visibility = g ? "visible" : "hidden"; if (g) arrow.current.style.transform = `rotate(${g.turn}rad)`; } if (far.current) far.current.textContent = !g ? "" : g.floor ? (g.floor > 0 ? t.up : t.down) : fmt(t.metres, { n: Math.max(1, Math.round(g.far)) }); };
    frame(); return () => cancelAnimationFrame(id);
  }, [t]);
  const skip = FIXED.includes(step) || over ? null : () => { setI((k) => k + 1); game.sound?.play("click"); }, last = useRef(skip); last.current = skip;
  useEffect(() => { setUi({ tourSkip: !!skip }); }, [!skip]);
  useEffect(() => {
    const go = () => last.current?.(), key = (e: KeyboardEvent) => { if (e.code === "Backspace" && ui().overlay === "none" && !ui().table && !ui().job) { e.preventDefault(); go(); } };
    window.addEventListener("ab-skip", go); window.addEventListener("keydown", key);
    return () => { window.removeEventListener("ab-skip", go); window.removeEventListener("keydown", key); };
  }, []);
  if (!s) return null;
  const stop = () => { settings().set({ tourDone: true }); leave(); };
  if (over) return <Finish />;
  if (u.overlay !== "none" || u.table || u.job) return null;
  const pick = u.touch && !u.pad ? `${step}Touch` : u.pad ? `${step}Pad` : step, [name, text] = t.steps[pick] ?? t.steps[step];
  return (
    <section className={`ab-tour ${s.phase === "payday" ? "ab-tour-low" : ""}`} aria-label={t.title} data-testid="tour" data-step={step}>
      <p className="ab-tour-n"><i ref={arrow as React.RefObject<HTMLElement>} aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 2l8 17-8-4-8 4z" fill="#F2694B" stroke="#10202B" strokeWidth="2.500" strokeLinejoin="round" /></svg></i><span>{fmt(t.step, { n: i + 1, m: STEPS.length })}</span><em ref={far} /></p>
      <div aria-live="polite"><h2>{name}</h2><p>{fmt(text, { keys: walkKeys(), use: cap("use"), throw: u.pad ? cap("throw") : T.settings.fixed[2][0], map: u.pad ? cap("book") : cap("map") })}</p></div>
      <div className="ab-row">{skip && <Btn kind="quiet" data-testid="tour-next" onClick={skip}>{!u.touch && !u.pad && <kbd>⌫</kbd>}{t.skip}</Btn>}{u.touch ? <Btn kind="quiet" data-testid="tour-stop" onClick={stop}>{t.stop}</Btn> : <p className="ab-small">{!u.pad && <kbd>Esc</kbd>} {t.menu}</p>}</div>
    </section>
  );
}

function Finish() {
  const t = T.tour, on = useRef(false);
  useEffect(() => { if (on.current) return; on.current = true; settings().set({ tourDone: true }); game.world?.input.unlock(); game.world?.guide(null); game.sound?.play("paid"); }, []);
  const go = (alone: boolean) => { const n = playerName() || T.menu.guest; leave(); void join(newCode(), n, true, alone); };
  return (
    <div className="ab-shade"><Plate className="ab-net ab-tour-end" label={t.doneTitle}><Icon n="buoy" size={64} /><h1>{t.doneTitle}</h1><p className="ab-big">{t.doneText}</p>
      <Btn kind="main" className="ab-wide" data-testid="tour-crew" onClick={() => go(false)}>{T.menu.create}</Btn><Btn className="ab-wide" data-testid="tour-alone" onClick={() => go(true)}>{T.menu.alone}</Btn><Btn kind="quiet" data-back data-testid="tour-menu" onClick={leave}>{T.net.menu}</Btn>
      <p className="ab-small">{t.noSave}</p></Plate></div>
  );
}
