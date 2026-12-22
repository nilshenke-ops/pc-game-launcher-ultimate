// Wörtle (3.88): guess the five-letter German word in six tries. Green = right place, yellow = elsewhere in the word.
// "Wort des Tages" is the same for everybody on the same day; "Zufallswort" is endless.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Copy, Delete, RotateCcw, Shuffle } from "lucide-react";
import { t } from "../../lib/i18n";
import { ScoreDuel } from "./ScoreDuel";
import { seeded, type Rng } from "../../lib/minigames";
import { Button } from "../../components/ui";
import { toast } from "../../lib/hooks";
import { wlDaily, wlEval, wlKeys, type WlMark } from "../../lib/minigames6";
import { Result, Seg, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";

type Mode = "daily" | "random";
interface Words { answers: string[]; valid: Set<string> }
let cache: Promise<Words> | null = null;
const load = () => (cache ??= import("../../lib/wordle-data.json").then((m) => ({ answers: m.default.answers.split(" "), valid: new Set(m.default.valid.split(" ")) })));
const ROWS = ["qwertzuiopü", "asdfghjklöä", "yxcvbnm"];
const TRIES = 6;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const EMOJI: Record<WlMark, string> = { hit: "🟩", near: "🟨", miss: "⬛" };
interface Saved { day: string; guesses: string[] }
interface Stats { played: number; won: number; streak: number; best: number; dist: number[] }
const NEW_STATS: Stats = { played: 0, won: 0, streak: 0, best: 0, dist: [0, 0, 0, 0, 0, 0] };

export default function Wortle() {
  const [mode, setMode] = useStored<Mode>("pgl.mg.wl.mode", "daily");
  const [stats, setStats] = useStored<Stats>("pgl.mg.wl.stats", NEW_STATS);
  const [daily, setDaily] = useStored<Saved>("pgl.mg.wl.daily", { day: "", guesses: [] });
  const [words, setWords] = useState<Words | null>(null);
  const [answer, setAnswer] = useState("");
  const [guesses, setGuesses] = useState<string[]>([]);
  const [cur, setCur] = useState("");
  const [shake, setShake] = useState(false);
  const [msg, setMsg] = useState("");
  const [reveal, setReveal] = useState(-1);
  const busy = useRef(false), rng = useRef<Rng>(Math.random), [duel, setDuel] = useState(false);
  useEffect(() => { void load().then(setWords); }, []);

  const start = useCallback((m: Mode, w: Words) => {
    setCur(""); setMsg(""); setReveal(-1);
    if (m === "daily") {
      const a = wlDaily(w.answers); setAnswer(a);
      setGuesses(daily.day === today() ? daily.guesses : []);
    } else { setAnswer(w.answers[Math.floor(rng.current() * w.answers.length)]); setGuesses([]); rng.current = Math.random; }
  }, [daily]);
  useEffect(() => { if (words) start(mode, words); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [words, mode]);

  const won = guesses.includes(answer), lost = !won && guesses.length >= TRIES, over = won || lost;
  const keys = useMemo(() => wlKeys(guesses, answer), [guesses, answer]);

  const flash = (m: string) => { setMsg(m); setShake(true); sfx("wrong"); buzz(60); window.setTimeout(() => setShake(false), 450); };
  const submit = useCallback(() => {
    if (!words || over || busy.current) return;
    if (cur.length < 5) return flash(t("Zu kurz – fünf Buchstaben"));
    if (!words.valid.has(cur) && !words.answers.includes(cur)) return flash(t("Steht nicht in der Wortliste"));
    const next = [...guesses, cur]; busy.current = true; setMsg("");
    setGuesses(next); setCur(""); setReveal(0);
    let i = 0; const id = window.setInterval(() => { i++; sfx("tick"); if (i >= 5) { window.clearInterval(id); setReveal(-1); busy.current = false; finish(next); } else setReveal(i); }, 260);
    if (mode === "daily") setDaily({ day: today(), guesses: next });
  }, [words, over, cur, guesses, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const finish = (g: string[]) => {
    const w = g.includes(answer);
    if (!w && g.length < TRIES) { sfx("place"); return; }
    sfx(w ? "win" : "lose");
    setStats((s) => { const d = [...s.dist]; if (w) d[g.length - 1]++; const streak = w ? s.streak + 1 : 0; return { played: s.played + 1, won: s.won + (w ? 1 : 0), streak, best: Math.max(s.best, streak), dist: d }; });
  };
  const type = useCallback((c: string) => { if (!over && !busy.current && cur.length < 5) { setCur((x) => x + c); sfx("tap"); setMsg(""); } }, [over, cur.length]);
  const back = useCallback(() => { if (!busy.current) setCur((x) => x.slice(0, -1)); }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement)?.closest?.("input, textarea, button")) return;
      const c = e.key.toLowerCase();
      if (c === "enter") { e.preventDefault(); submit(); } else if (c === "backspace") back(); else if (c.length === 1 && "abcdefghijklmnopqrstuvwxyzäöü".includes(c)) type(c);
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [submit, back, type]);

  const share = async () => {
    const lines = guesses.map((g) => wlEval(g, answer).map((m) => EMOJI[m]).join("")).join("\n");
    const text = `Wörtle ${mode === "daily" ? today() : ""} ${won ? guesses.length : "X"}/${TRIES}\n${lines}`;
    try { await navigator.clipboard.writeText(text); toast(t("Ergebnis kopiert"), "success"); } catch { toast(text, "info"); }
  };
  const next = () => { if (words) { setAnswer(words.answers[Math.floor(Math.random() * words.answers.length)]); setGuesses([]); setCur(""); setMsg(""); } };

  if (!words) return <div className="app-skel">{t("Lädt …")}</div>;
  const dailyDone = mode === "daily" && over;
  return (
    <div className="stack wl">
      <div className="mg-controls">
        <Seg label={t("Modus")} value={mode} onChange={setMode} disabled={duel} options={[{ id: "daily", label: t("Wort des Tages"), icon: <CalendarDays size={16} /> }, { id: "random", label: t("Zufallswort"), icon: <Shuffle size={16} /> }]} />
        <Stat label={t("Serie")} value={`🔥 ${stats.streak}`} /><Stat label={t("Gewonnen")} value={`${stats.won}/${stats.played}`} />
      </div>
      <div className={`wl-grid ${shake ? "shake" : ""}`} role="grid" aria-label={t("Rateraster")}>
        {Array.from({ length: TRIES }, (_, r) => {
          const g = guesses[r], active = r === guesses.length && !over, marks = g ? wlEval(g, answer) : null;
          return (
            <div key={r} className="wl-row" role="row">
              {Array.from({ length: 5 }, (_, c) => {
                const ch = g ? g[c] : active ? cur[c] ?? "" : "";
                const flipping = r === guesses.length - 1 && reveal >= 0 && c > reveal;
                const state = marks && !flipping ? marks[c] : "";
                return <div key={c} role="gridcell" className={`wl-tile ${state} ${ch && !g ? "filled" : ""} ${r === guesses.length - 1 && reveal === c ? "flip" : ""}`}>{ch.toUpperCase()}</div>;
              })}
            </div>
          );
        })}
      </div>
      <div className="mg-status" aria-live="polite">{msg}</div>
      <ScoreDuel game="wortle" path="/woertle" score={won ? 7 - guesses.length : 0} over={over && reveal < 0} time rule={t("Alle suchen dasselbe Wort – weniger Versuche gewinnen, bei Gleichstand die kürzere Zeit.")} onStart={(x) => { rng.current = seeded(x); if (mode === "random") start("random", words); else setMode("random"); }} onActive={setDuel} />
      {over ? (
        <Result kind={won ? "win" : "lose"} title={won ? t("Geschafft in {n} Versuchen!", { n: guesses.length }) : t("Leider nicht")} text={lost ? t("Das Wort war: {w}", { w: answer.toUpperCase() }) : undefined}
          action={<div className="mg-online-row"><Button icon={<Copy size={16} />} onClick={() => void share()}>{t("Teilen")}</Button>{!dailyDone && !duel && <Button variant="primary" icon={<RotateCcw size={16} />} onClick={next}>{t("Nächstes Wort")}</Button>}{dailyDone && <Button variant="primary" icon={<Shuffle size={16} />} onClick={() => setMode("random")}>{t("Zufallswort spielen")}</Button>}</div>} />
      ) : (
        <div className="wl-keys" role="group" aria-label={t("Tastatur")}>
          {ROWS.map((row, i) => (
            <div key={row}>
              {i === 2 && <button type="button" className="wide" onClick={submit}>{t("Enter")}</button>}
              {row.split("").map((l) => <button key={l} type="button" className={keys[l] ?? ""} onClick={() => type(l)}>{l.toUpperCase()}</button>)}
              {i === 2 && <button type="button" className="wide" onClick={back} aria-label={t("Löschen")}><Delete size={18} /></button>}
            </div>
          ))}
        </div>
      )}
      <p className="tiny muted">{t("Wörter: Rechtschreibliste von enz/german-wordlist, Häufigkeit nach hermitdave/FrequencyWords. Das Wort des Tages ist für alle gleich.")}</p>
    </div>
  );
}
