// Kopfrechnen (3.80): as many tasks as possible in 60 seconds. On-screen keypad for touch, keyboard on PC.
// A right answer adds a point (and a little time on "Mittel"/"Schwer" streaks), a wrong one costs 3 seconds.
import { ScoreDuel } from "./ScoreDuel";
import { seeded, type Rng } from "../../lib/minigames";
import { useEffect, useRef, useState } from "react";
import { Delete, Play, RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { mathTask, type Lvl, type MathTask } from "../../lib/minigames2";
import { Result, Seg, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";

const TIME = 60;
type Phase = "ready" | "play" | "over";

export default function MathSprint() {
  const [level, setLevel] = useStored<Lvl>("pgl.mg.math.level", "easy");
  const [best, setBest] = useStored<Partial<Record<Lvl, number>>>("pgl.mg.math.best", {});
  const [phase, setPhase] = useState<Phase>("ready");
  const [task, setTask] = useState<MathTask>(() => mathTask(level));
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [left, setLeft] = useState(TIME * 1000);
  const [flash, setFlash] = useState<"" | "ok" | "bad">("");
  const [newBest, setNewBest] = useState(false);
  const end = useRef(0), rng = useRef<Rng>(Math.random);

  useEffect(() => {
    if (phase !== "play") return;
    const id = window.setInterval(() => {
      const l = Math.max(0, end.current - performance.now());
      setLeft(l);
      if (l <= 0) setPhase("over");
    }, 100);
    return () => window.clearInterval(id);
  }, [phase]);
  useEffect(() => {
    if (phase !== "over") return;
    const rec = !best[level] || score > best[level]!;
    setNewBest(rec && score > 0);
    if (rec && score > 0) setBest({ ...best, [level]: score });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = (seed?: number, lv = level) => { rng.current = seed === undefined ? Math.random : seeded(seed); if (lv !== level) setLevel(lv); setScore(0); setStreak(0); setWrong(0); setInput(""); setTask(mathTask(lv, rng.current)); end.current = performance.now() + TIME * 1000; setLeft(TIME * 1000); setPhase("play"); sfx("tap"); };
  const submit = (val = input) => {
    if (phase !== "play" || val === "" || val === "-") return;
    if (+val === task.answer) {
      setScore((s) => s + 1); setStreak((s) => s + 1); setFlash("ok"); sfx("right");
      if (level !== "easy" && (streak + 1) % 5 === 0) end.current += 3000; // streak bonus
    } else { setWrong((w) => w + 1); setStreak(0); setFlash("bad"); sfx("wrong"); buzz(60); end.current -= 3000; }
    setInput(""); setTask(mathTask(level, rng.current));
    window.setTimeout(() => setFlash(""), 260);
  };
  const press = (k: string) => {
    if (phase !== "play") return;
    if (k === "del") { setInput((v) => v.slice(0, -1)); return; }
    if (k === "ok") { submit(); return; }
    const next = (input + k).slice(0, 5);
    setInput(next);
    // answers with as many digits as the solution are checked right away – keeps the pace up
    if (next.length >= String(task.answer).length && +next === task.answer) submit(next);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (phase !== "play") { if ((e.key === "Enter" || e.key === " ") && phase !== "over") { e.preventDefault(); start(); } return; }
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("del");
      else if (e.key === "Enter") press("ok");
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  const secs = Math.ceil(left / 1000), pct = Math.min(100, (left / (TIME * 1000)) * 100);
  return (
    <div className="stack">
      <ScoreDuel game="math" path="/kopfrechnen" score={score} over={phase === "over"} rule={t("Alle bekommen dieselben Aufgaben – wer mehr löst, gewinnt.")} cfg={level} onStart={(x, c) => start(x, c as Lvl)} />
      <div className="mg-controls">
        <Seg label={t("Stufe")} value={level} disabled={phase === "play"} onChange={(l) => { setLevel(l); setTask(mathTask(l)); setPhase("ready"); }} options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />
      </div>
      <div className="mg-side row"><Stat label={t("Richtig")} value={score} accent /><Stat label={t("Falsch")} value={wrong} /><Stat label={t("Serie")} value={streak} /><Stat label={t("Rekord")} value={best[level] ?? 0} /></div>
      <div className={`ms-card ${flash} ${phase}`}>
        <div className="ms-time" aria-hidden="true"><i style={{ width: `${pct}%` }} className={secs <= 10 ? "low" : ""} /></div>
        {phase === "ready" && <div className="ms-intro"><b>{t("60 Sekunden Kopfrechnen")}</b><span>{t("Richtig: +1 Punkt. Falsch: −3 Sekunden. Ab Mittel bringt jede 5er-Serie +3 Sekunden.")}</span><Button variant="primary" icon={<Play size={17} />} onClick={() => start()}>{t("Los geht's")}</Button></div>}
        {phase === "play" && <>
          <div className="ms-clock">{secs}s</div>
          <div className="ms-task" aria-live="polite">{task.text} =</div>
          <div className="ms-input" aria-label={t("Deine Antwort")}>{input || <span className="muted">?</span>}</div>
        </>}
        {phase === "over" && <Result kind={newBest ? "win" : "info"} title={t("{n} richtig!").replace("{n}", String(score))} text={newBest ? t("Neuer Rekord!") : wrong ? t("{n} Fehler").replace("{n}", String(wrong)) : undefined}
          action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => start()}>{t("Nochmal")}</Button>} />}
      </div>
      <div className={`ms-pad ${phase !== "play" ? "idle" : ""}`}>
        {["7", "8", "9", "4", "5", "6", "1", "2", "3", "del", "0", "ok"].map((k) => (
          <button key={k} type="button" className={k === "ok" ? "ok" : k === "del" ? "del" : ""} disabled={phase !== "play"}
            onPointerDown={(e) => { e.preventDefault(); press(k); }} onClick={(e) => { if (e.detail === 0) press(k); }}
            aria-label={k === "del" ? t("Löschen") : k === "ok" ? t("Prüfen") : k}>
            {k === "del" ? <Delete size={22} /> : k === "ok" ? "OK" : k}
          </button>
        ))}
      </div>
      <p className="tiny muted center">{t("Am PC einfach tippen und Enter drücken. Passende Antworten werden sofort geprüft.")}</p>
    </div>
  );
}
