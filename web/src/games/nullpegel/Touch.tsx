// Buttons for thumbs: the controls in a match, and the screen where they are moved and resized.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Engine, Hud } from "./client/engine";
import type { Settings, Spots } from "./client/settings";

type Lang = (d: string, e: string) => string;
const BUTTONS: [string, string, string, string][] = [["fire", "✦", "Schießen", "Shoot"], ["alt", "◎", "Zielen", "Aim"], ["jump", "⤒", "Springen", "Jump"], ["crouch", "⤓", "Ducken", "Crouch"], ["reload", "R", "Nachladen", "Reload"], ["use", "E", "Benutzen", "Use"], ["swap", "⇄", "Waffe wechseln", "Switch weapon"], ["ping", "◆", "Zeigen", "Point"], ["orders", "☰", "Befehle", "Orders"]];
const upright = () => window.innerHeight > window.innerWidth;
function useUpright() { const [v, set] = useState(upright); useEffect(() => { const f = () => set(upright()); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []); return v; }
/** A moved button: centre as a part of the picture, size as a factor. */
const place = (q?: [number, number, number]): React.CSSProperties | undefined => q && { left: `${q[0] * 100}%`, top: `${q[1] * 100}%`, right: "auto", bottom: "auto", transform: `translate(-50%, -50%) scale(${q[2]})` };

/** Drag to move, two buttons for the size. Every direction of the device keeps its own places. */
export function TouchEditor(q: { L: Lang; s: Settings; set: (s: Settings) => void; onBack: () => void }) { const up = useUpright(); return <Editor key={up ? "p" : "l"} up={up} {...q} />; }
function Editor({ L, s, set, onBack, up }: { L: Lang; s: Settings; set: (s: Settings) => void; onBack: () => void; up: boolean }) {
  const key = up ? "p" : "l", root = useRef<HTMLDivElement>(null), [spots, setSpots] = useState<Spots | null>(s.touchPos[key]), [on, setOn] = useState("fire"), drag = useRef<{ id: string; p: number; dx: number; dy: number } | null>(null);
  // without own places: take over where the buttons usually are
  useLayoutEffect(() => { const r = root.current; if (spots || !r) return; const b = r.getBoundingClientRect(), o: Spots = {}; for (const [id] of BUTTONS) { const x = r.querySelector(`[data-tb="${id}"]`)?.getBoundingClientRect(); const full = r.querySelector<HTMLElement>(`[data-tb="${id}"]`)?.offsetWidth ?? 54; if (x) o[id] = [(x.left + x.width / 2 - b.left) / b.width, (x.top + x.height / 2 - b.top) / b.height, Math.round(x.width / full * 100) / 100]; } setSpots(o); }, [spots]);
  const save = (v: Spots | null) => { setSpots(v); set({ ...s, touchPos: { ...s.touchPos, [key]: v } }); }, put = (id: string, x: number, y: number, k: number) => ({ ...spots, [id]: [Math.min(0.97, Math.max(0.03, x)), Math.min(0.96, Math.max(0.04, y)), Math.min(1.8, Math.max(0.6, k))] }) as Spots;
  const size = (d: number) => { const q = spots?.[on]; if (q) save(put(on, q[0], q[1], Math.round((q[2] + d) * 100) / 100)); }, name = BUTTONS.find((b) => b[0] === on)!;
  return <div className="np-touchedit" ref={root} style={{ "--np-tba": s.touchAlpha } as React.CSSProperties}>
    <div className={`np-tbtns ${spots ? "free" : ""}`}>{BUTTONS.map(([id, sign, de, en]) => <button key={id} data-tb={id} className={`np-tb ${id} ${on === id ? "on" : ""}`} aria-label={L(de, en)} style={spots ? place(spots[id]) : undefined}
      onPointerDown={(e) => { const b = root.current?.getBoundingClientRect(), q = spots?.[id]; if (!b || !q) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setOn(id); drag.current = { id, p: e.pointerId, dx: q[0] * b.width - e.clientX, dy: q[1] * b.height - e.clientY }; }}
      onPointerMove={(e) => { const d = drag.current, b = root.current?.getBoundingClientRect(), q = spots?.[id]; if (!d || !b || !q || d.p !== e.pointerId || d.id !== id) return; setSpots(put(id, (e.clientX + d.dx) / b.width, (e.clientY + d.dy) / b.height, q[2])); }}
      onPointerUp={() => { if (drag.current && spots) save(spots); drag.current = null; }} onPointerCancel={() => { drag.current = null; setSpots(s.touchPos[key]); }}
      onKeyDown={(e) => { const m: Record<string, [number, number]> = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] }, v = m[e.key], q = spots?.[id]; if (v && q) { e.preventDefault(); setOn(id); save(put(id, q[0] + v[0], q[1] + v[1], q[2])); } }}>{sign}</button>)}</div>
    <div className="np-touchedit-bar"><p><b>{L("Knöpfe verschieben", "Move the buttons")}</b> {up ? L("Hochformat", "Upright") : L("Querformat", "Sideways")}</p>
      <div className="np-touchedit-size"><button className="np-btn sm" aria-label={L("Kleiner", "Smaller")} onClick={() => size(-0.1)}>−</button><span>{L(name[2], name[3])} · {Math.round((spots?.[on]?.[2] ?? 1) * 100)} %</span><button className="np-btn sm" aria-label={L("Größer", "Bigger")} onClick={() => size(0.1)}>+</button></div>
      <div><button className="np-btn sm ghost" onClick={() => { save(null); }}>{L("Zurücksetzen", "Reset")}</button><button className="np-btn sm primary" data-back onClick={onBack}>{L("Fertig", "Done")}</button></div></div>
  </div>;
}

export function TouchControls({ eng, s, onBuy, onScore, onPause, h }: { eng: React.MutableRefObject<Engine | null>; s: Settings; onBuy: () => void; onScore: (v: boolean) => void; onPause: () => void; h: Hud }) {
  const stick = useRef<{ id: number; x: number; y: number } | null>(null), look = useRef<{ id: number; x: number; y: number } | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number; bx: number; by: number } | null>(null);
  const T = () => eng.current?.touch, spots = s.touchPos[useUpright() ? "p" : "l"], at = spots ? (id: string) => place(spots[id]) : undefined;
  const lookMove = (dx: number, dy: number) => { const e = eng.current; if (!e) return; e.touchT = e.frameT; const k = 0.0042 * s.sens * e.zoomSens() * e.slow(); e.yaw -= dx * k; e.pitch = Math.max(-1.5, Math.min(1.5, e.pitch - dy * k * (s.invertY ? -1 : 1))); e.mdx += dx * 0.6; e.mdy += dy * 0.6; };
  const btn = (label: ReactNode, cls: string, down: () => void, up?: () => void) => <button className={`np-tb ${cls}`} style={at?.(cls)} onPointerDown={(e) => { e.preventDefault(); (e.target as Element).setPointerCapture?.(e.pointerId); eng.current?.ensureAudio(); down(); }} onPointerUp={() => up?.()} onPointerCancel={() => up?.()}>{label}</button>;
  const hold = (k: "jump" | "crouch" | "reload" | "use" | "alt") => [() => { const t = T(); if (t) t[k] = true; }, () => { const t = T(); if (t) t[k] = false; }] as const;
  return (
    <div className="np-touchui" style={{ "--np-tba": s.touchAlpha } as React.CSSProperties}>
      <div className="np-stick-zone" onPointerDown={(e) => { stick.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; (e.target as Element).setPointerCapture(e.pointerId); setKnob({ x: e.clientX, y: e.clientY, bx: e.clientX, by: e.clientY }); eng.current?.ensureAudio(); }}
        onPointerMove={(e) => { const st = stick.current; if (!st || st.id !== e.pointerId) return; let dx = e.clientX - st.x, dy = e.clientY - st.y; const d = Math.hypot(dx, dy), R = 56; if (d > R) { dx *= R / d; dy *= R / d; } const t = T(); if (t) { t.mx = dx / R; t.my = dy / R; } setKnob({ x: st.x + dx, y: st.y + dy, bx: st.x, by: st.y }); }}
        onPointerUp={() => { stick.current = null; const t = T(); if (t) { t.mx = 0; t.my = 0; } setKnob(null); }} onPointerCancel={() => { stick.current = null; const t = T(); if (t) { t.mx = 0; t.my = 0; } setKnob(null); }}>
        {knob ? <><i className="np-stick-base" style={{ left: knob.bx, top: knob.by }} /><i className="np-stick-knob" style={{ left: knob.x, top: knob.y }} /></> : <span className="np-stick-hint">⇆</span>}
      </div>
      <div className="np-look-zone" onPointerDown={(e) => { look.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; (e.target as Element).setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { const l = look.current; if (!l || l.id !== e.pointerId) return; lookMove(e.clientX - l.x, e.clientY - l.y); l.x = e.clientX; l.y = e.clientY; }} onPointerUp={() => { look.current = null; }} onPointerCancel={() => { look.current = null; }} />
      <div className={`np-tbtns ${spots ? "free" : ""}`}>
        <FireButton eng={eng} lookMove={lookMove} style={at?.("fire")} />
        {btn("◎", "alt", ...hold("alt"))}
        {btn("⤒", "jump", () => { const e = eng.current; if (e?.me && !e.me.alive) e.nextSpectate(); hold("jump")[0](); }, hold("jump")[1])}
        {btn("⤓", "crouch", ...hold("crouch"))}
        {btn("R", "reload", ...hold("reload"))}
        {btn("E", "use", ...hold("use"))}
        {!h.ffa && h.mode !== "train" && btn("◆", "ping", () => eng.current?.point())}
        {h.orders && btn("☰", "orders", () => eng.current?.toggleOrders())}
        {btn("⇄", "swap", () => { const e = eng.current, me = e?.me; if (!e || !me) return; const order = [1, 2, 3, 6, 4, 5].filter((x) => x === 6 ? !!me.shock : x === 1 ? !!me.primary : x === 2 ? !!me.secondary : x === 4 ? me.nades.length > 0 : x === 5 ? me.resonator : true); e.pendingSlot = order[(order.indexOf(me.slot) + 1) % order.length]; if (e.pendingSlot === 4 && me.nades.length) me.input.nade = me.nades[0]; })}
      </div>
      <div className="np-tmenu">
        {h.canBuy && (h.mode !== "train" || h.intro?.id === "money") && btn("Kauf", "sm", onBuy)}
        {btn("Tab", "sm", () => onScore(true), () => onScore(false))}
        {btn("❚❚", "sm", onPause)}
      </div>
    </div>
  );
}
function FireButton({ eng, lookMove, style }: { eng: React.MutableRefObject<Engine | null>; lookMove: (dx: number, dy: number) => void; style?: React.CSSProperties }) {
  const p = useRef<{ id: number; x: number; y: number } | null>(null);
  return <button className="np-tb fire" style={style} onPointerDown={(e) => { e.preventDefault(); p.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; (e.target as Element).setPointerCapture(e.pointerId); const t = eng.current?.touch; if (t) t.fire = true; eng.current?.ensureAudio(); }}
    onPointerMove={(e) => { const q = p.current; if (!q || q.id !== e.pointerId) return; lookMove(e.clientX - q.x, e.clientY - q.y); q.x = e.clientX; q.y = e.clientY; }}
    onPointerUp={() => { p.current = null; const t = eng.current?.touch; if (t) t.fire = false; }} onPointerCancel={() => { p.current = null; const t = eng.current?.touch; if (t) t.fire = false; }}>✦</button>;
}
