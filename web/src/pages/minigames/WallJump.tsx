// Wandsprung (3.134, rebuilt 3.136): 1–4 ninjas cling to the walls of a shaft that narrows and widens. Tap your corner button to jump.
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { WJ, WJ_DIFFS, wjJump, wjNew, wjOver, wjScore, wjStep, wjX, type Wj, type WjDiff } from "../../lib/walljump";
import { DiffIntro } from "./DiffIntro";
import { Result, Seg, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { prep, useFit } from "./canvas";
import { NINJA, NINJA_NAMES, cartoonSky, crate, ninja, wallBlock, type Theme } from "./cartoon";

const IDX = WJ_DIFFS.map((d) => d.id), CORNER = ["tl", "br", "tr", "bl"], KEYS = ["a", "l", "z", "m"];
export default function WallJump() {
  const [diff, setDiff] = useStored<WjDiff>("pgl.mg.wj.diff", "normal");
  const [count, setCount] = useStored<"1" | "2" | "3" | "4">("pgl.mg.wj.n", "1");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.wj.best", {});
  const [phase, setPhase] = useState<"intro" | "play" | "over">("intro");
  const [scores, setScores] = useState<number[]>([0]), [winner, setWinner] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, WJ.w, WJ.h, 140);
  const st = useRef<Wj>(wjNew("normal", 1)), ph = useRef<"intro" | "play" | "over">("intro"), theme = useRef<Theme>("desert"), n = Number(count);
  const setP = (p: "intro" | "play" | "over") => { ph.current = p; setPhase(p); };

  function start() { st.current = wjNew(diff, n as 1 | 2 | 3 | 4); theme.current = Math.random() < 0.5 ? "desert" : "forest"; setScores(Array(n).fill(0)); setWinner(null); setP("play"); }
  const jump = (i: number) => { if (ph.current !== "play") return; if (wjJump(st.current, i)) sfx("tap"); };

  useEffect(() => {
    if (phase === "intro") return;
    let raf = 0, last = performance.now(), acc = 0;
    const STEP = 1 / 120;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (ph.current === "play" && !document.hidden) {
        acc += dt;
        while (acc >= STEP && ph.current === "play") {
          acc -= STEP; const s = st.current, r = wjStep(s, STEP), multi = s.players.length > 1;
          if (r.died.length) { sfx("hit"); buzz(80); }
          if (multi ? s.players.filter((q) => q.alive).length <= 1 : wjOver(s)) {
            const sc = wjScore(s);
            if (multi) setWinner(s.players.findIndex((q) => q.alive));
            setBest((b) => ({ ...b, [s.diff]: Math.max(b[s.diff] ?? 0, sc) })); setP("over"); sfx(multi ? "win" : "lose");
          }
        }
        const sc = wjScore(st.current); setScores(st.current.players.map((q) => (q.alive ? sc : q.score)));
      } else acc = 0;
      draw(now);
    };
    const draw = (now: number) => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, WJ.w); if (!ctx) return;
      const s = st.current, off = ph.current === "play" ? s.dist : now / 40;
      cartoonSky(ctx, WJ.w, WJ.h, theme.current, off);
      for (const g of s.segs) { wallBlock(ctx, 0, WJ.w, g.y, g.h, g.l, theme.current); wallBlock(ctx, 1, WJ.w, g.y, g.h, g.r, theme.current); }
      for (const o of s.obstacles) {
        if (o.kind === "crate") crate(ctx, o.x, o.y, o.w, o.h);
        else { ctx.fillStyle = "#a4553d"; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.strokeStyle = "#0b0b12"; ctx.lineWidth = 1.2; ctx.strokeRect(o.x, o.y, o.w, o.h); }
      }
      s.players.forEach((p, i) => {
        const x = wjX(s, p), dir = (p.t >= 0 ? (p.side === 0 ? 1 : -1) : p.side === 0 ? 1 : -1) as 1 | -1;
        ninja(ctx, x, WJ.py, NINJA[i], dir, 1, p.t >= 0 ? Math.sin(p.t * Math.PI) * 0.6 * dir : 0, !p.alive);
      });
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [phase, cw, ch, setBest]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const np = st.current.players.length;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (ph.current === "over") start(); else jump(0); return; }
      const i = KEYS.indexOf(e.key.toLowerCase());
      if (i >= 0 && i < np) { e.preventDefault(); jump(i); } else if (np === 1 && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp")) { e.preventDefault(); jump(0); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (phase === "intro") return (
    <DiffIntro title="Wandsprung" text="Springe von Wand zu Wand und weiche Kisten und Säulen aus. Tippen = Sprung. Allein oder mit bis zu vier Spielern an einem Gerät." labels={WJ_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={start}
      extra={<Seg<"1" | "2" | "3" | "4"> value={count} label={t("Spieler")} onChange={setCount} options={[{ id: "1", label: "1" }, { id: "2", label: "2" }, { id: "3", label: "3" }, { id: "4", label: "4" }]} />} />
  );
  const multi = n > 1, sc = scores[0] ?? 0, bst = best[diff] ?? 0;
  return (
    <div className="stack wj">
      <div className="cv-wrap" ref={wrap}>
        <div className="cv-box wj-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv" style={{ width: cw, height: ch, touchAction: "none" }} role="img" aria-label={t("Wandsprung-Spielfeld")} onPointerDown={(e) => { e.preventDefault(); if (!multi) jump(0); }} />
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className={`wj-pill ${CORNER[i]}`}><b style={{ color: NINJA[i] }}>{scores[i] ?? 0}</b></div>
          ))}
          {Array.from({ length: n }, (_, i) => (
            <button key={i} type="button" className={`wj-big ${CORNER[i]}`} style={{ "--bc": multi ? NINJA[i] : "#ff5a52" } as React.CSSProperties} aria-label={t("Springen")} onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); jump(i); }} />
          ))}
          <button type="button" className="wj-x" onClick={() => setP("intro")} aria-label={t("Menü")}><X size={20} /></button>
          {phase === "over" && <div className="cv-over"><Result kind={multi ? "info" : sc >= bst && sc > 0 ? "win" : "lose"} title={multi ? (winner !== null && winner >= 0 ? t("{n} gewinnt!", { n: t(NINJA_NAMES[winner]) }) : t("Unentschieden")) : t("Erwischt!")} text={multi ? t("{n} m weit", { n: sc }) : sc >= bst && sc > 0 ? t("Neuer Rekord: {n} m!", { n: sc }) : t("{n} m weit", { n: sc })} action={<Button variant="primary" onClick={start}>{t("Nochmal")}</Button>} /></div>}
        </div>
      </div>
      <p className="tiny muted" style={{ textAlign: "center", margin: 0 }}>{multi ? t("Tasten: {k}", { k: KEYS.slice(0, n).map((k) => k.toUpperCase()).join(" · ") }) : t("Tippen, klicken oder Leertaste: springen.")}</p>
    </div>
  );
}
