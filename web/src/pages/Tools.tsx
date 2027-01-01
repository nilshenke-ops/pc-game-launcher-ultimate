// "Werkzeuge" (3.74): small everyday apps in the website itself – notes, to-dos, timers, calculator and converter, download time,
// Windows shortcuts, team draw / dice / password, own radio streams. Everything works without the PC and stays on this device.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Trophy, Calculator, CheckSquare, Delete, Dices, History, Keyboard, Music2, NotebookPen, Radio as RadioIcon, type LucideIcon, Pause, Play, Plus, RotateCcw, Timer as TimerIcon, Trash2 } from "lucide-react";
import { readJson, writeJson } from "../lib/rpc";
import { t } from "../lib/i18n";
import { toast } from "../lib/hooks";
import { Button, Card, Empty, Field, PageHead } from "../components/ui";
import Media from "./Media";
import "./tools.css";
import "./apps.css";
import { APPS, APP_ORDER } from "../lib/apps-meta";
import { GameTiles } from "./minigames/Minigames";
import { CATEGORIES, calc, clock, convert, downloadSeconds, fmtDuration, fmtNum, makePassword, makeTeams, rollDice, SETS, SHORTCUTS, shortcutMatches } from "../lib/tools-logic";

export type Tab = "media" | "notes" | "todo" | "timer" | "calc" | "keys" | "fun" | "radio";

/** A list kept in this browser (and so on the device), saved on every change. */
function useStored<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(() => readJson<T>(key) ?? initial);
  const set = (n: T | ((p: T) => T)) => setV((p) => { const next = typeof n === "function" ? (n as (p: T) => T)(p) : n; writeJson(key, next); return next; });
  return [v, set];
}
const uid = () => Math.random().toString(36).slice(2, 10);

const META: Record<Tab, { label: string; text: string; icon: LucideIcon; path: string }> = {
  media: { label: "Musik & Video", text: "Spotify, YouTube und Twitch direkt hier abspielen – ohne die App zu öffnen.", icon: Music2, path: "/streaming" },
  notes: { label: "Notizen", text: "Schnelle Notizen mit Suche, nur auf diesem Gerät gespeichert.", icon: NotebookPen, path: "/notizen" },
  todo: { label: "Aufgaben", text: "Eine einfache Aufgabenliste zum Abhaken.", icon: CheckSquare, path: "/aufgaben" },
  timer: { label: "Timer", text: "Pomodoro, Countdown und Stoppuhr mit Runden.", icon: TimerIcon, path: "/timer" },
  calc: { label: "Rechner", text: "Taschenrechner, Umrechner und Download-Zeit.", icon: Calculator, path: "/rechner" },
  keys: { label: "Tastenkürzel", text: "Durchsuchbare Liste mit Windows-Tastenkürzeln.", icon: Keyboard, path: "/kuerzel" },
  fun: { label: "Würfel & Teams", text: "Würfel, Münze, Teams auslosen und Passwort-Generator.", icon: Dices, path: "/wuerfel" },
  radio: { label: "Radio", text: "Eigene Internetradio-Streams und Musik-Links abspielen.", icon: RadioIcon, path: "/radio" },
};
const ORDER: Tab[] = ["media", "notes", "todo", "timer", "calc", "keys", "fun", "radio"];

/** One tool on its own page (`only`), or – without it – the overview of all tools. */
export default function Tools({ only }: { only?: Tab }) {
  if (only) {
    const m = META[only];
    return (
      <div className="stack">
        <PageHead eyebrow={t("Werkzeuge")} title={t(m.label)} text={t(m.text)} />
        {only === "media" && <Media />}{only === "notes" && <Notes />}{only === "todo" && <Todos />}{only === "timer" && <Timers />}{only === "calc" && <CalcTab />}{only === "keys" && <Keys />}{only === "fun" && <Fun />}{only === "radio" && <Radio />}
      </div>
    );
  }
  return (
    <div className="stack">
      <PageHead eyebrow={t("Werkzeuge")} title={t("Werkzeuge")} text={t("Kleine Helfer für den Alltag – jeder mit eigener Seite im Menü. Alles läuft hier im Browser, ohne PC, und bleibt auf diesem Gerät.")} />
      <div className="tools-hero" aria-hidden="true"><img src={new URL("art/tools.webp", location.href.split("#")[0]).href} alt="" width={1200} height={420} loading="lazy" decoding="async" /></div>
      <div className="tools-grid">
        {ORDER.map((id) => { const m = META[id]; return (
          <Link key={id} to={m.path} className="card tools-card"><m.icon size={22} /><div><b>{t(m.label)}</b><p className="tiny muted" style={{ margin: "2px 0 0" }}>{t(m.text)}</p></div></Link>
        ); })}
      </div>
      <h2 className="tools-sec">{t("Apps")}</h2>
      <div className="apps-grid">
        {APP_ORDER.map((id) => { const a = APPS[id]; return (
          <Link key={id} to={a.path} className="apps-tile" style={{ "--app-c": a.color } as React.CSSProperties}><span className="apps-ico"><a.icon size={22} /></span><b>{t(a.label)}</b><p>{t(a.text)}</p></Link>
        ); })}
          <Link to="/fussball" className="apps-tile" style={{ "--app-c": "#22c55e" } as React.CSSProperties}><span className="apps-ico"><Trophy size={22} /></span><b>{t("Fußball")}</b><p>{t("Dein Verein: nächstes Spiel, Live-Stand und Nachricht vor dem Anpfiff.")}</p></Link>
      </div>
      <h2 className="tools-sec">{t("Minispiele")}</h2>
      <GameTiles />
    </div>
  );
}

// ------------------------------------------------------------------ notes
interface Note { id: string; text: string; at: number }
function Notes() {
  const [notes, setNotes] = useStored<Note[]>("pgl.tools.notes", []);
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const cur = notes.find((n) => n.id === sel) ?? null;
  const shown = notes.filter((n) => !q.trim() || n.text.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => b.at - a.at);
  const add = () => { const n = { id: uid(), text: "", at: Date.now() }; setNotes((p) => [n, ...p]); setSel(n.id); };
  const title = (n: Note) => n.text.split("\n")[0].trim().slice(0, 60) || t("Neue Notiz");
  return (
    <div className="tools-split">
      <Card title={t("Notizen")} actions={<Button size="sm" variant="primary" icon={<Plus size={14} />} onClick={add}>{t("Neu")}</Button>}>
        <input className="input" type="search" placeholder={t("Suchen …")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("Notizen durchsuchen")} />
        <ul className="tools-list">
          {shown.map((n) => <li key={n.id}><button className={`tools-item ${sel === n.id ? "on" : ""}`} onClick={() => setSel(n.id)}><b>{title(n)}</b><small>{new Date(n.at).toLocaleDateString()}</small></button></li>)}
        </ul>
        {notes.length === 0 && <Empty icon={<NotebookPen size={24} />} title={t("Noch keine Notizen")} text={t("Tippe auf „Neu“.")} />}
      </Card>
      <Card title={cur ? title(cur) : t("Notiz")} actions={cur && <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} aria-label={t("Notiz löschen")} onClick={() => { setNotes((p) => p.filter((n) => n.id !== cur.id)); setSel(null); }} />}>
        {cur ? <textarea className="input tools-area" autoFocus value={cur.text} maxLength={20000} aria-label={t("Notiz")} onChange={(e) => setNotes((p) => p.map((n) => (n.id === cur.id ? { ...n, text: e.target.value, at: Date.now() } : n)))} />
          : <Empty icon={<NotebookPen size={24} />} title={t("Keine Notiz gewählt")} />}
      </Card>
    </div>
  );
}

// ------------------------------------------------------------------ to-dos
interface Todo { id: string; text: string; done: boolean }
function Todos() {
  const [todos, setTodos] = useStored<Todo[]>("pgl.tools.todos", []);
  const [text, setText] = useState("");
  const add = () => { const v = text.trim(); if (!v) return; setTodos((p) => [...p, { id: uid(), text: v.slice(0, 200), done: false }]); setText(""); };
  const open = todos.filter((x) => !x.done).length;
  return (
    <Card title={t("Aufgaben")} meta={t("{n} offen", { n: open })} actions={todos.some((x) => x.done) && <Button size="sm" variant="ghost" onClick={() => setTodos((p) => p.filter((x) => !x.done))}>{t("Erledigte entfernen")}</Button>}>
      <form className="row" style={{ gap: 8 }} onSubmit={(e) => { e.preventDefault(); add(); }}>
        <input className="input" style={{ flex: 1 }} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Neue Aufgabe …")} aria-label={t("Neue Aufgabe")} maxLength={200} />
        <Button type="submit" variant="primary" icon={<Plus size={14} />}>{t("Hinzufügen")}</Button>
      </form>
      <ul className="tools-list" style={{ marginTop: 12 }}>
        {todos.map((x) => (
          <li key={x.id} className="row between tools-todo">
            <label className="row" style={{ gap: 10, flex: 1 }}><input type="checkbox" checked={x.done} onChange={() => setTodos((p) => p.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y)))} /><span style={{ textDecoration: x.done ? "line-through" : "none", opacity: x.done ? 0.6 : 1 }}>{x.text}</span></label>
            <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} aria-label={t("Aufgabe löschen")} onClick={() => setTodos((p) => p.filter((y) => y.id !== x.id))} />
          </li>
        ))}
      </ul>
      {todos.length === 0 && <Empty icon={<CheckSquare size={24} />} title={t("Keine Aufgaben")} text={t("Schreib oben etwas auf.")} />}
    </Card>
  );
}

// ------------------------------------------------------------------ timers
function beep() {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC(); const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.value = 880; g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 1); setTimeout(() => void ctx.close(), 1500);
  } catch { /* no sound allowed */ }
}
function Timers() {
  const [mode, setMode] = useState<"pomo" | "count" | "watch">("pomo");
  const [phase, setPhase] = useState<"work" | "break">("work");
  const [minutes, setMinutes] = useState(25);
  const [workMin, setWorkMin] = useState(25), [breakMin, setBreakMin] = useState(5);
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(25 * 60);          // seconds (countdown modes)
  const [elapsed, setElapsed] = useState(0);           // seconds (stopwatch)
  const [laps, setLaps] = useState<number[]>([]);
  const endAt = useRef(0), startAt = useRef(0);
  const total = mode === "pomo" ? (phase === "work" ? workMin : breakMin) * 60 : minutes * 60;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      if (mode === "watch") { setElapsed((Date.now() - startAt.current) / 1000); return; }
      const rem = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(rem);
      if (rem <= 0) {
        beep();
        if (mode === "pomo") {
          const next = phase === "work" ? "break" : "work"; const mins = next === "work" ? workMin : breakMin;
          toast(next === "break" ? t("Pause! Zeit zum Erholen.") : t("Weiter geht’s – nächste Arbeitsrunde."), "success");
          setPhase(next); endAt.current = Date.now() + mins * 60000; setLeft(mins * 60);
        } else { toast(t("Timer abgelaufen"), "success"); setRunning(false); }
      }
    }, 250);
    return () => clearInterval(id);
  }, [running, mode, phase, workMin, breakMin]);

  const start = () => { if (mode === "watch") startAt.current = Date.now() - elapsed * 1000; else { const s = left > 0 ? left : total; endAt.current = Date.now() + s * 1000; setLeft(s); } setRunning(true); };
  const reset = () => { setRunning(false); setElapsed(0); setLaps([]); setPhase("work"); setLeft((mode === "pomo" ? workMin : minutes) * 60); };
  const pick = (m: typeof mode) => { setRunning(false); setMode(m); setElapsed(0); setLaps([]); setPhase("work"); setLeft((m === "pomo" ? workMin : minutes) * 60); };
  const shown = mode === "watch" ? clock(elapsed) : clock(left);
  const pct = mode === "watch" ? 0 : total ? Math.max(0, Math.min(100, ((total - left) / total) * 100)) : 0;
  useEffect(() => { document.title = running ? `${shown} · ${t("Timer")}` : `${t("Werkzeuge")} · Nexus Gaming Hub`; }, [running, shown]);
  return (
    <Card title={t("Timer")}>
      <div className="chips" style={{ marginBottom: 12 }}>
        {([["pomo", t("Pomodoro")], ["count", t("Countdown")], ["watch", t("Stoppuhr")]] as const).map(([k, l]) => <button key={k} className={`chip ${mode === k ? "on" : ""}`} onClick={() => pick(k)}>{l}</button>)}
      </div>
      <div className="tools-clock" role="timer" aria-live="off"><span>{shown}</span>{mode === "pomo" && <small>{phase === "work" ? t("Arbeiten") : t("Pause")}</small>}</div>
      {mode !== "watch" && <div className="tools-bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>}
      <div className="row" style={{ gap: 8, justifyContent: "center", margin: "14px 0" }}>
        {running ? <Button icon={<Pause size={14} />} onClick={() => { if (mode !== "watch") setLeft(Math.max(0, Math.round((endAt.current - Date.now()) / 1000))); setRunning(false); }}>{t("Pause")}</Button> : <Button variant="primary" icon={<Play size={14} />} onClick={start}>{t("Start")}</Button>}
        <Button variant="ghost" icon={<RotateCcw size={14} />} onClick={reset}>{t("Zurück")}</Button>
        {mode === "watch" && <Button variant="ghost" disabled={!running} onClick={() => setLaps((l) => [elapsed, ...l].slice(0, 30))}>{t("Runde")}</Button>}
      </div>
      {mode === "count" && !running && <Field label={t("Minuten")}><input className="input" type="number" min={1} max={600} value={minutes} onChange={(e) => { const v = Math.max(1, Math.min(600, Number(e.target.value) || 1)); setMinutes(v); setLeft(v * 60); }} /></Field>}
      {mode === "pomo" && !running && (
        <div className="row" style={{ gap: 12 }}>
          <Field label={t("Arbeiten (Min.)")}><input className="input" type="number" min={1} max={120} value={workMin} onChange={(e) => { const v = Math.max(1, Math.min(120, Number(e.target.value) || 1)); setWorkMin(v); if (phase === "work") setLeft(v * 60); }} /></Field>
          <Field label={t("Pause (Min.)")}><input className="input" type="number" min={1} max={60} value={breakMin} onChange={(e) => { const v = Math.max(1, Math.min(60, Number(e.target.value) || 1)); setBreakMin(v); if (phase === "break") setLeft(v * 60); }} /></Field>
        </div>
      )}
      {laps.length > 0 && <ol className="tools-laps">{laps.map((l, i) => <li key={i}>{t("Runde {n}", { n: laps.length - i })}: <b>{clock(l)}</b></li>)}</ol>}
      <p className="tiny muted">{t("Der Timer läuft, solange diese Seite offen ist; am Ende piept es kurz.")}</p>
    </Card>
  );
}

// ------------------------------------------------------------------ calculator / converter / download time
const PAD: { k: string; cls: string; label?: string }[] = [
  { k: "AC", cls: "fn-ac" }, { k: "()", cls: "op", label: "( )" }, { k: "%", cls: "op" }, { k: "÷", cls: "op" },
  { k: "7", cls: "" }, { k: "8", cls: "" }, { k: "9", cls: "" }, { k: "×", cls: "op" },
  { k: "4", cls: "" }, { k: "5", cls: "" }, { k: "6", cls: "" }, { k: "−", cls: "op" },
  { k: "1", cls: "" }, { k: "2", cls: "" }, { k: "3", cls: "" }, { k: "+", cls: "op" },
  { k: "0", cls: "" }, { k: ",", cls: "" }, { k: "⌫", cls: "" }, { k: "=", cls: "eq" },
];
function CalcPad() {
  const [expr, setExpr] = useState("");
  const [done, setDone] = useState(false);
  const [showHist, setShowHist] = useState(false);
  const [hist, setHist] = useStored<{ e: string; r: string }[]>("pgl.tools.calc", []);
  const open0 = (expr.match(/\(/g) ?? []).length - (expr.match(/\)/g) ?? []).length;
  const res = calc(expr + ")".repeat(Math.max(0, open0)));            // open brackets are closed for the result, like on the phone
  const press = (k: string) => {
    const last = expr.slice(-1);
    const isOp = (c: string) => "+−×÷".includes(c);
    const startNew = done && /[0-9,(]/.test(k);
    setDone(false);
    if (k === "AC") { setExpr(""); return; }
    if (k === "⌫") { setExpr(expr.slice(0, -1)); return; }
    if (k === "=") {
      if (res == null) return;
      setHist((h) => [{ e: expr.trim(), r: fmtNum(res) }, ...h].slice(0, 30)); setExpr(fmtNum(res).replace(/\s/g, "")); setDone(true); return;
    }
    if (k === "()") {
      const open = (expr.match(/\(/g) ?? []).length, close = (expr.match(/\)/g) ?? []).length;
      const after = /[0-9,)%]/.test(last);
      setExpr(open > close && after ? expr + ")" : (after ? expr + "×(" : expr + "("));
      return;
    }
    if (isOp(k)) {
      if (expr === "" && k !== "−") return;
      setExpr(isOp(last) ? expr.slice(0, -1) + k : expr + k); return;
    }
    setExpr((startNew ? "" : expr) + k);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const m: Record<string, string> = { "*": "×", "/": "÷", "-": "−", Enter: "=", "=": "=", Backspace: "⌫", Escape: "AC", Delete: "AC", "(": "()", ")": "()", ".": ",", ",": ",", "+": "+", "%": "%" };
    const k = /^[0-9]$/.test(e.key) ? e.key : m[e.key];
    if (k) { e.preventDefault(); press(k); }
  };
  const shown = expr === "" ? "" : expr;
  return (
    <div className="calc-pad" tabIndex={0} onKeyDown={onKey} aria-label={t("Rechner")}>
      <div className="calc-top">
        <button className="calc-icon" aria-label={t("Verlauf")} aria-pressed={showHist} onClick={() => setShowHist((v) => !v)}><History size={22} /></button>
      </div>
      {showHist ? (
        <div className="calc-hist">
          {hist.length === 0 ? <p className="calc-muted">{t("Noch keine Rechnungen")}</p> : <>
            <ul>{hist.map((h, i) => <li key={i}><button onClick={() => { setExpr(h.e); setShowHist(false); setDone(false); }}><span>{h.e}</span><b>= {h.r}</b></button></li>)}</ul>
            <button className="calc-clear" onClick={() => setHist([])}>{t("Verlauf löschen")}</button>
          </>}
        </div>
      ) : (
        <div className="calc-screen" aria-live="polite">
          <div className="calc-expr" style={{ fontSize: shown.length > 14 ? "1.9rem" : shown.length > 9 ? "2.6rem" : "3.4rem" }}>{shown || <span className="calc-caret" />}</div>
          <div className="calc-res">{expr !== "" && !done && res != null && /[+−×÷%^()]/.test(expr.replace(/^−/, "")) ? fmtNum(res) : ""}</div>
        </div>
      )}
      <div className="calc-keys">
        {PAD.map((b) => <button key={b.k} className={`calc-key ${b.cls}`} onClick={() => press(b.k)} aria-label={b.k === "⌫" ? t("Löschen") : b.k === "AC" ? t("Alles löschen") : b.k}>{b.k === "⌫" ? <Delete size={26} /> : (b.label ?? b.k)}</button>)}
      </div>
    </div>
  );
}

function CalcTab() {
  const [cat, setCat] = useState(CATEGORIES[0].id);
  const c = CATEGORIES.find((x) => x.id === cat) ?? CATEGORIES[0];
  const [from, setFrom] = useState(c.units[2]?.id ?? c.units[0].id), [to, setTo] = useState(c.units[3]?.id ?? c.units[1].id), [val, setVal] = useState("1");
  const changeCat = (id: string) => { const n = CATEGORIES.find((x) => x.id === id)!; setCat(id); setFrom(n.units[0].id); setTo(n.units[Math.min(1, n.units.length - 1)].id); };
  const conv = convert(c, from, to, Number(val.replace(",", ".")));
  const [gb, setGb] = useState("50"), [mbit, setMbit] = useState("100");
  const dl = downloadSeconds(Number(gb.replace(",", ".")), Number(mbit.replace(",", ".")));
  return (
    <div className="tools-split calc-split">
      <CalcPad />
      <div className="stack">
        <Card title={t("Umrechner")}>
          <div className="chips" style={{ marginBottom: 10 }}>{CATEGORIES.map((x) => <button key={x.id} className={`chip ${cat === x.id ? "on" : ""}`} onClick={() => changeCat(x.id)}>{t(x.label)}</button>)}</div>
          <div className="row tools-conv" style={{ gap: 8, flexWrap: "wrap" }}>
            <input className="input" style={{ width: 110 }} value={val} onChange={(e) => setVal(e.target.value)} inputMode="decimal" aria-label={t("Wert")} />
            <select className="input" value={from} onChange={(e) => setFrom(e.target.value)} aria-label={t("Von")}>{c.units.map((u) => <option key={u.id} value={u.id}>{t(u.label)}</option>)}</select>
            <span aria-hidden="true">→</span>
            <select className="input" value={to} onChange={(e) => setTo(e.target.value)} aria-label={t("Nach")}>{c.units.map((u) => <option key={u.id} value={u.id}>{t(u.label)}</option>)}</select>
          </div>
          <div className="tools-result">{conv == null ? <span className="muted">–</span> : <>= <b>{fmtNum(conv)}</b> {c.units.find((u) => u.id === to)?.id}</>}</div>
        </Card>
        <Card title={t("Download-Zeit")}>
          <div className="row" style={{ gap: 12, flexWrap: "wrap" }}>
            <Field label={t("Spielgröße (GB)")}><input className="input" value={gb} onChange={(e) => setGb(e.target.value)} inputMode="decimal" /></Field>
            <Field label={t("Leitung (Mbit/s)")}><input className="input" value={mbit} onChange={(e) => setMbit(e.target.value)} inputMode="decimal" /></Field>
          </div>
          <div className="tools-result">{dl == null ? <span className="muted">{t("Bitte zwei Zahlen eingeben")}</span> : <>{t("Dauert ungefähr")} <b>{fmtDuration(dl)}</b></>}</div>
          <p className="tiny muted">{t("Rechnerisch bei voller Geschwindigkeit; in der Praxis oft etwas länger (Server, WLAN, Entpacken).")}</p>
        </Card>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ shortcuts
function Keys() {
  const [q, setQ] = useState("");
  const list = useMemo(() => SHORTCUTS.filter((s) => shortcutMatches(s, q)), [q]);
  const groups = [...new Set(list.map((s) => s.group))];
  return (
    <Card title={t("Windows-Tastenkürzel")}>
      <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Suchen, z. B. Screenshot oder Task-Manager")} aria-label={t("Tastenkürzel suchen")} />
      {groups.length === 0 && <Empty icon={<Keyboard size={24} />} title={t("Keine Treffer")} />}
      {groups.map((g) => (
        <section key={g} style={{ marginTop: 14 }}>
          <h4 style={{ margin: "0 0 6px" }}>{t(g)}</h4>
          <ul className="tools-list">{list.filter((s) => s.group === g).map((s) => <li key={s.keys} className="tools-key"><span>{s.keys.split(" + ").map((k, i) => <span key={i}>{i > 0 && " + "}<kbd>{k}</kbd></span>)}</span><span>{t(s.what)}</span></li>)}</ul>
        </section>
      ))}
    </Card>
  );
}

// ------------------------------------------------------------------ dice / teams / password
function Fun() {
  const [sides, setSides] = useState(6), [count, setCount] = useState(2), [dice, setDice] = useState<number[]>([]);
  const [coin, setCoin] = useState<string | null>(null);
  const [names, setNames] = useStored<string>("pgl.tools.names", ""), [teamN, setTeamN] = useState(2), [teams, setTeams] = useState<string[][]>([]);
  const [len, setLen] = useState(16), [sets, setSets] = useState<(keyof typeof SETS)[]>(["lower", "upper", "digits"]), [pw, setPw] = useState("");
  const copy = async (v: string) => { try { await navigator.clipboard.writeText(v); toast(t("Kopiert"), "success"); } catch { toast(t("Kopieren nicht möglich"), "error"); } };
  const toggle = (k: keyof typeof SETS) => setSets((s) => (s.includes(k) ? (s.length > 1 ? s.filter((x) => x !== k) : s) : [...s, k]));
  return (
    <div className="tools-grid">
      <Card title={t("Würfel & Münze")}>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <select className="input" value={sides} onChange={(e) => setSides(Number(e.target.value))} aria-label={t("Würfelart")}>{[4, 6, 8, 10, 12, 20, 100].map((n) => <option key={n} value={n}>W{n}</option>)}</select>
          <select className="input" value={count} onChange={(e) => setCount(Number(e.target.value))} aria-label={t("Anzahl")}>{[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n}×</option>)}</select>
          <Button variant="primary" icon={<Dices size={14} />} onClick={() => setDice(rollDice(sides, count))}>{t("Würfeln")}</Button>
          <Button onClick={() => setCoin(rollDice(2)[0] === 1 ? t("Kopf") : t("Zahl"))}>{t("Münze werfen")}</Button>
        </div>
        {dice.length > 0 && <div className="tools-result" aria-live="polite">{dice.map((d, i) => <span key={i} className="tools-die">{d}</span>)} <small>{t("Summe")}: <b>{dice.reduce((a, b) => a + b, 0)}</b></small></div>}
        {coin && <div className="tools-result" aria-live="polite"><b>{coin}</b></div>}
      </Card>
      <Card title={t("Teams auslosen")}>
        <textarea className="input" rows={4} value={names} onChange={(e) => setNames(e.target.value.slice(0, 2000))} placeholder={t("Ein Name pro Zeile")} aria-label={t("Namen")} />
        <div className="row" style={{ gap: 8, marginTop: 8 }}>
          <select className="input" value={teamN} onChange={(e) => setTeamN(Number(e.target.value))} aria-label={t("Teams")}>{[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{t("{n} Teams", { n })}</option>)}</select>
          <Button variant="primary" onClick={() => setTeams(makeTeams(names.split("\n"), teamN))}>{t("Auslosen")}</Button>
        </div>
        {teams.length > 0 && <div className="tools-teams">{teams.map((tm, i) => <div key={i}><b>{t("Team {n}", { n: i + 1 })}</b><ul>{tm.map((n, j) => <li key={j}>{n}</li>)}</ul></div>)}</div>}
      </Card>
      <Card title={t("Passwort-Generator")}>
        <div className="row" style={{ gap: 10, alignItems: "center" }}><input type="range" min={8} max={64} value={len} onChange={(e) => setLen(Number(e.target.value))} aria-label={t("Länge")} style={{ flex: 1 }} /><b>{len}</b></div>
        <div className="chips" style={{ margin: "8px 0" }}>{([["lower", "a–z"], ["upper", "A–Z"], ["digits", "0–9"], ["symbols", "!@#"]] as const).map(([k, l]) => <button key={k} className={`chip ${sets.includes(k) ? "on" : ""}`} aria-pressed={sets.includes(k)} onClick={() => toggle(k)}>{l}</button>)}</div>
        <div className="row" style={{ gap: 8 }}><Button variant="primary" onClick={() => setPw(makePassword(len, sets))}>{t("Erzeugen")}</Button>{pw && <Button onClick={() => void copy(pw)}>{t("Kopieren")}</Button>}</div>
        {pw && <code className="tools-pw" aria-live="polite">{pw}</code>}
        <p className="tiny muted">{t("Wird im Browser erzeugt und nirgends gespeichert oder gesendet. Ähnlich aussehende Zeichen (0/O, 1/l) fehlen mit Absicht.")}</p>
      </Card>
    </div>
  );
}

// ------------------------------------------------------------------ radio (own https streams)
interface Station { id: string; name: string; url: string }
function Radio() {
  const [stations, setStations] = useStored<Station[]>("pgl.tools.radio", []);
  const [name, setName] = useState(""), [url, setUrl] = useState("");
  const [playing, setPlaying] = useState<string | null>(null);
  const [vol, setVol] = useState(() => readJson<number>("pgl.tools.vol") ?? 0.6);
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => { audio.current?.pause(); }, []);
  useEffect(() => { if (audio.current) audio.current.volume = vol; writeJson("pgl.tools.vol", vol); }, [vol]);
  const add = () => {
    const u = url.trim();
    let ok = false; try { ok = new URL(u).protocol === "https:"; } catch { /* */ }
    if (!ok) { toast(t("Der Stream-Link muss mit https:// beginnen."), "error"); return; }
    setStations((p) => [...p, { id: uid(), name: (name.trim() || new URL(u).host).slice(0, 60), url: u }].slice(0, 40)); setName(""); setUrl("");
  };
  const play = (s: Station) => {
    const a = audio.current ?? (audio.current = new Audio());
    if (playing === s.id) { a.pause(); setPlaying(null); return; }
    a.src = s.url; a.volume = vol;
    a.play().then(() => setPlaying(s.id)).catch(() => { setPlaying(null); toast(t("Dieser Stream lässt sich im Browser nicht abspielen (Link prüfen oder anderes Format wählen)."), "error"); });
    a.onerror = () => { setPlaying(null); };
  };
  return (
    <Card title={t("Radio & Streams")}>
      <p className="tiny muted" style={{ marginTop: 0 }}>{t("Trage Internetradio-Streams oder eigene Musik-Links ein (https, z. B. MP3/AAC-Stream deines Lieblingssenders). Sie werden nur auf diesem Gerät gespeichert. Spotify, YouTube und Twitch findest du im Reiter „Medien“.")}</p>
      <form className="row" style={{ gap: 8, flexWrap: "wrap" }} onSubmit={(e) => { e.preventDefault(); add(); }}>
        <input className="input" placeholder={t("Name")} value={name} onChange={(e) => setName(e.target.value)} aria-label={t("Name")} style={{ width: 160 }} />
        <input className="input" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" aria-label={t("Stream-Link")} style={{ flex: 1, minWidth: 200 }} />
        <Button type="submit" variant="primary" icon={<Plus size={14} />}>{t("Hinzufügen")}</Button>
      </form>
      {stations.length > 0 && <div className="row" style={{ gap: 10, margin: "12px 0" }}><span className="tiny muted">{t("Lautstärke")}</span><input type="range" min={0} max={1} step={0.05} value={vol} onChange={(e) => setVol(Number(e.target.value))} aria-label={t("Lautstärke")} style={{ flex: 1, maxWidth: 240 }} /></div>}
      <ul className="tools-list">
        {stations.map((s) => (
          <li key={s.id} className="row between tools-todo">
            <span><b>{s.name}</b> <small className="muted">{new URL(s.url).host}</small></span>
            <span className="row" style={{ gap: 6 }}>
              <Button size="sm" variant={playing === s.id ? "primary" : undefined} icon={playing === s.id ? <Pause size={14} /> : <Play size={14} />} onClick={() => play(s)}>{playing === s.id ? t("Pause") : t("Abspielen")}</Button>
              <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} aria-label={t("Sender entfernen")} onClick={() => { if (playing === s.id) { audio.current?.pause(); setPlaying(null); } setStations((p) => p.filter((x) => x.id !== s.id)); }} />
            </span>
          </li>
        ))}
      </ul>
      {stations.length === 0 && <Empty icon={<Music2 size={24} />} title={t("Noch keine Sender")} />}
    </Card>
  );
}
