import { useEffect, useRef } from "react";
import { isSnack, SNACKS } from "../../shared/things";
import nipplejs from "nipplejs";
import { T } from "../i18n";
import { setUi, useUi } from "../store";
import { game } from "../game";
import { Icon } from "./icons";
import type { Action } from "../engine/input";

/** Left thumb: stick. Right thumb: view (on the picture itself) and the buttons. */
export function Touch() {
  const zone = useRef<HTMLDivElement>(null), tap = useRef({ x: 0, y: 0, at: 0 });
  const { overlay, table, focus, carrying, hand, voice, state, you, job } = useUi();
  const show = overlay === "none" && !table && state && ["round", "briefing", "harbour", "lobby"].includes(state.phase) && state.ask?.to !== you && !job, tool = hand.startsWith("i_");
  useEffect(() => {
    if (!zone.current || !show) return;
    const m = nipplejs.create({ zone: zone.current, mode: "dynamic", color: { front: "#D9A441", back: "#0E3B43" }, size: 116, fadeTime: 120, restOpacity: 0.7 } as never);
    const i = () => game.world?.input;
    const on = m as unknown as { on(e: string, f: (ev: { data: { vector: { x: number; y: number }; force: number } }, d?: { vector: { x: number; y: number }; force: number }) => void): void; destroy(): void };
    on.on("move", (e, d) => { const v = d ?? e.data, w = i(); if (w && v?.vector) { w.stickX = v.vector.x; w.stickY = v.vector.y; w.touchRun = v.force > 1.35; } });
    on.on("end", () => { const w = i(); if (w) { w.stickX = w.stickY = 0; w.touchRun = false; } });
    // a finger that is still down when the buttons vanish never reports back
    return () => { on.destroy(); const w = i(); if (w) { w.stickX = w.stickY = 0; w.touchRun = w.touchJump = w.touchCrouch = false; w.endUse(); } };
  }, [show]);
  if (!show) return null;
  const throwing = carrying && focus?.kind !== "lift";
  const act = (a: Action) => game.world?.action(a);
  const hold = (key: "touchJump" | "touchCrouch") => ({ onPointerDown: () => { const w = game.world?.input; if (w) w[key] = true; }, onPointerUp: () => { const w = game.world?.input; if (w) w[key] = false; }, onPointerCancel: () => { const w = game.world?.input; if (w) w[key] = false; }, onPointerLeave: () => { const w = game.world?.input; if (w) w[key] = false; } });
  return (
    <>
      <div className="ab-stick" ref={zone} aria-hidden="true" onPointerDown={(e) => { if (document.pointerLockElement) game.world?.input.unlock(); tap.current = { x: e.clientX, y: e.clientY, at: document.pointerLockElement ? -1e9 : e.timeStamp }; }}
        onPointerUp={(e) => { const t = tap.current; if (e.timeStamp - t.at < 450 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 12) game.world?.input.tapAt(e.clientX, e.clientY); }} />
      <div className="ab-touch" onContextMenu={(e) => e.preventDefault()}>
        <button type="button" className={`ab-t-use ${focus || carrying ? "ab-hot" : ""}`} aria-label={throwing ? T.touch.throw : T.touch.use} onPointerDown={() => (throwing ? act("throw") : game.world?.input.startUse())} onPointerUp={() => game.world?.input.endUse()} onPointerCancel={() => game.world?.input.endUse()}><Icon n={throwing ? "throw" : "hand"} size={36} /></button>
        {isSnack(hand) && <button type="button" className="ab-t-tool" data-testid="consume" aria-label={SNACKS[hand].drink ? T.prompts.drink : T.prompts.eat} onPointerDown={() => act("useHand")}><Icon n={SNACKS[hand].drink ? "cup" : "bite"} size={26} /></button>}
        {hand === "squeaky" && <button type="button" className="ab-t-tool" data-testid="squeeze" aria-label={T.prompts.squeeze} onPointerDown={() => act("useHand")}><Icon n="hand" size={26} /></button>}
        <button type="button" className="ab-t-jump" aria-label={T.touch.jump} {...hold("touchJump")}><Icon n="jump" size={28} /></button>
        <button type="button" className="ab-t-crouch" aria-label={T.touch.crouch} {...hold("touchCrouch")}><Icon n="crouch" size={26} /></button>
        {tool && <button type="button" className="ab-t-tool" aria-label={T.touch.item} onPointerDown={() => act("useHand")}><Icon n="check" size={26} /></button>}
        <button type="button" className="ab-t-push" aria-label={T.touch.push} onPointerDown={() => act("push")}><Icon n="push" size={26} /></button>
      </div>
      <div className="ab-touch-top">
        <button type="button" aria-label={T.touch.emote} onClick={() => act("emotes")}><Icon n="smile" size={26} /></button>
        <button type="button" aria-label={T.touch.chat} onClick={() => setUi({ overlay: "chat" })}><Icon n="chat" size={26} /></button>
        {state.phase !== "lobby" && state.phase !== "harbour" && <button type="button" aria-label={T.touch.book} onClick={() => act("book")}><Icon n="book" size={26} /></button>}
        {voice === "on" && <button type="button" aria-label={T.touch.talk} onPointerDown={() => act("talk")} onPointerUp={() => act("talkEnd")} onPointerCancel={() => act("talkEnd")}><Icon n="mic" size={26} /></button>}
      </div>
    </>
  );
}
