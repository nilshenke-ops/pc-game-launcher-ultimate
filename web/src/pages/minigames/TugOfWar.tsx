// Tauziehen (3.135): tap your button faster than the other side. Against the computer or two players on one device.
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { TW_DIFFS, twDrift, twRate, twTap, twWinner, type TwDiff } from "../../lib/tugofwar";
import { DiffIntro } from "./DiffIntro";
import { Imm } from "./Imm";
import { Result, Seg, useStored } from "./shared";
import { sfx } from "./fx";

const IDX = TW_DIFFS.map((d) => d.id), COLORS = ["#3b82f6", "#ef4444"];
export default function TugOfWar() {
  const [diff, setDiff] = useStored<TwDiff>("pgl.mg.tw.diff", "normal");
  const [mode, setMode] = useStored<"cpu" | "2p">("pgl.mg.tw.mode", "cpu");
  const [phase, setPhase] = useState<"intro" | "count" | "play" | "over">("intro");
  const [pos, setPos] = useState(0), [count, setCount] = useState(3), [winner, setWinner] = useState<0 | 1>(0);
  const p = useRef(0), ph = useRef(phase); ph.current = phase;
  const set = (v: number) => { p.current = v; setPos(v); const w = twWinner(v); if (w !== null) { setWinner(w); setPhase("over"); sfx(w === 0 || mode === "2p" ? "win" : "lose"); } };
  function start() { p.current = 0; setPos(0); setCount(3); setPhase("count"); }
  const tap = (side: 0 | 1) => { if (ph.current !== "play") return; sfx("tap"); set(twTap(p.current, side)); };

  useEffect(() => {
    if (phase !== "count") return;
    if (count === 0) { setPhase("play"); return; }
    const id = setTimeout(() => setCount((c) => c - 1), 700); return () => clearTimeout(id);
  }, [phase, count]);
  useEffect(() => {
    if (phase !== "play") return;
    let last = performance.now(), acc = 0;
    const id = setInterval(() => {
      const now = performance.now(), dt = (now - last) / 1000; last = now;
      if (ph.current !== "play") return;
      if (mode === "cpu") { acc += dt * twRate(diff) * (0.7 + Math.random() * 0.6); while (acc >= 1) { acc -= 1; set(twTap(p.current, 1)); if (ph.current !== "play") return; } }
      set(twDrift(p.current, dt));
    }, 40);
    return () => clearInterval(id);
  }, [phase, mode, diff]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.repeat || e.target instanceof HTMLInputElement) return; if (e.key === "a" || e.key === "A") tap(0); else if (e.key === "l" || e.key === "L") tap(1); else if (e.key === " " || e.key === "ArrowLeft" ) { e.preventDefault(); tap(0); } else if (e.key === "ArrowRight") tap(mode === "cpu" ? 0 : 1); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (phase === "intro") return (
    <DiffIntro title="Tauziehen" text="Tippe so schnell du kannst auf deinen Knopf – der Knoten wandert zu deiner Seite. Wer ihn über die Linie zieht, gewinnt." labels={TW_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={start}
      extra={<Seg<"cpu" | "2p"> value={mode} label={t("Modus")} onChange={setMode} options={[{ id: "cpu", label: t("Gegen Computer") }, { id: "2p", label: t("Zu zweit") }]} />} />
  );
  return (
    <Imm onBack={() => setPhase("intro")} bg="#3b2a1a">
    <div className="stack tw">
      <div className="tw-rope" aria-hidden>
        <span className="tw-line l" /><span className="tw-line r" />
        <span className="tw-cord" /><span className="tw-knot" style={{ left: `${50 + pos * 46}%` }} />
        <span className="tw-who l" style={{ background: COLORS[0] }} /><span className="tw-who r" style={{ background: COLORS[1] }} />
      </div>
      {phase === "count" && <div className="tw-count">{count || t("Los!")}</div>}
      <div className="wj-btns tw-btns">
        <button type="button" style={{ background: COLORS[0] }} onPointerDown={(e) => { e.preventDefault(); tap(0); }}>{t("Ziehen")}</button>
        {mode === "2p" ? <button type="button" style={{ background: COLORS[1] }} onPointerDown={(e) => { e.preventDefault(); tap(1); }}>{t("Ziehen")}</button> : <div className="tw-cpu">{t("Computer")}</div>}
      </div>
      <p className="tiny muted" style={{ textAlign: "center", margin: 0 }}>{mode === "2p" ? t("Blau: Taste A · Rot: Taste L (oder die Knöpfe)") : t("Tippen oder Taste A / Leertaste: ziehen.")}</p>
      {phase === "over" && <Result kind={mode === "2p" || winner === 0 ? "win" : "lose"} title={mode === "2p" ? (winner === 0 ? t("Blau gewinnt!") : t("Rot gewinnt!")) : winner === 0 ? t("Du gewinnst!") : t("Der Computer gewinnt")} action={<Button variant="primary" onClick={start} icon={<RotateCcw size={16} />}>{t("Nochmal")}</Button>} silent />}
      <div style={{ textAlign: "center" }}><Button onClick={() => setPhase("intro")}>{t("Menü")}</Button></div>
    </div>
    </Imm>
  );
}
