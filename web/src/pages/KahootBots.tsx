import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Bot, Check, Gamepad, RotateCcw, X } from "lucide-react";
import { t } from "../lib/i18n";
import { PageHead, Card, Field, Banner, Segmented } from "../components/ui";
import {
  KahootBot, MAX_BOTS, MAX_NAME, botNamesFromText, browserBotDeps, duplicateBotName, fetchKahootQuiz, numberedBotNames, parseBotCount, validPin,
  type AnswerMode, type AnswerSettings, type BotAnswer, type BotColor, type BotStatus, type KahootQuiz, type QuizQuestion,
} from "../lib/kahoot-bots";
import "./kahoot-join.css";

interface Row extends BotStatus { id: number; name: string }
type NameMode = "numbered" | "custom";
type QuizView =
  | { phase: "idle" }
  | { phase: "waiting" }
  | { phase: "loading" }
  | { phase: "ready"; quiz: KahootQuiz }
  | { phase: "error"; message: string };

function describeError(s: BotStatus): string {
  switch (s.code) {
    case "service": return t("Der Kahoot-Dienst ist nicht erreichbar – bitte Internetverbindung prüfen.");
    case "not-found": return t("Dieses Spiel gibt es nicht (PIN prüfen) oder es ist schon beendet.");
    case "invalid-pin": return t("Bitte eine gültige Spiel-PIN eingeben.");
    case "duplicate-name": return t("Dieser Name wird im Spiel schon benutzt – bitte einen anderen wählen.");
    case "two-step": return t("Dieses Spiel nutzt den 2-Schritt-Beitritt – Bots können nicht beitreten.");
    case "locked": return t("Das Spiel ist gesperrt – der Spielleiter muss es wieder öffnen.");
    case "timeout": return t("Der Beitritt dauert zu lange – bitte erneut versuchen.");
    case "websocket": return t("Verbindung zu Kahoot fehlgeschlagen.");
    case "rate-limited": return t("Zu viele Anfragen in kurzer Zeit. Bitte ein paar Sekunden warten.");
    case "join-rejected": return s.detail ? t("Kahoot hat den Beitritt abgelehnt: {m}", { m: s.detail }) : t("Kahoot hat den Beitritt abgelehnt.");
    default: return t("Unbekannter Fehler beim Beitritt.");
  }
}

function stateLabel(s: BotStatus): string {
  if (s.state === "error") return describeError(s);
  switch (s.state) {
    case "waiting": return t("Wartet");
    case "connecting": return t("Verbinde …");
    case "joining": return t("Trete bei …");
    case "joined": return t("Beigetreten");
    case "reconnecting": return t("Verbinde neu …");
    case "ended": return t("Spiel beendet");
    case "kicked": return t("Vom Spielleiter entfernt");
    case "disconnected": return t("Verbindung getrennt.");
    default: return t("Getrennt");
  }
}

const pause = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const COLOR_IDS: BotColor[] = [0, 1, 2, 3];

function colorLabel(c: BotColor): string {
  switch (c) {
    case 0: return t("Rot");
    case 1: return t("Blau");
    case 2: return t("Gelb");
    default: return t("Grün");
  }
}

/** Tag next to a joined bot: the chosen color for quiz/poll blocks, else the guessed question type. */
function answerTag(a: BotAnswer) {
  if (a.kind === "choice") {
    return <span className="khb-answer-tag"><span className={`khb-swatch c${a.color}`} aria-hidden="true" />{colorLabel(a.color)}</span>;
  }
  const label =
    a.kind === "slider" ? t("Schieberegler")
    : a.kind === "jumble" ? t("Puzzle")
    : a.kind === "multi" ? t("Mehrfachauswahl")
    : a.kind === "text" ? (a.type === "word_cloud" ? t("Wortwolke") : a.type === "brainstorming" ? t("Brainstorming") : t("Freitext"))
    : a.kind === "scale" ? t("Skala")
    : t("Pin");
  return <span className="khb-answer-tag">{label}</span>;
}

/** Type label shown in the quiz card. */
function quizTypeLabel(q: QuizQuestion): string {
  switch (q.type) {
    case "quiz": return q.layout === "TRUE_FALSE" ? t("Richtig/Falsch") : t("Quiz");
    case "multiple_select_quiz": return t("Mehrfachauswahl");
    case "survey": case "poll": case "multiple_select_poll": return t("Umfrage");
    case "jumble": return t("Puzzle");
    case "slider": return t("Schieberegler");
    case "open_ended": return t("Freitext");
    case "word_cloud": return t("Wortwolke");
    case "brainstorming": return t("Brainstorming");
    case "scale": case "nps": return t("Skala");
    case "drop_pin": case "pin_it": return t("Pin");
    case "content": return t("Info-Folie");
    default: return t("Frage");
  }
}

/** One question in the quiz card: the text and, when the question has one, the solution. */
function QuizItem({ q }: { q: QuizQuestion }) {
  const choiceList = ["quiz", "multiple_select_quiz", "survey", "poll", "multiple_select_poll", "jumble"].includes(q.type);
  const scored = q.type === "quiz" || q.type === "multiple_select_quiz";
  const solution = (value: ReactNode) => <div className="khq-solution"><b>{t("Lösung")}:</b> {value}</div>;
  const none = <div className="khq-solution muted">{t("Keine richtige Antwort")}</div>;
  return (
    <li className="khq-item">
      <div className="khq-head">
        <span className="khq-num">{q.index + 1}</span>
        <span className="khq-type">{quizTypeLabel(q)}</span>
      </div>
      {q.question && <div className="khq-question">{q.question}</div>}
      {q.description && <div className="khq-desc muted">{q.description}</div>}
      {q.type === "jumble" && (q.choices.length ? solution(q.choices.map((c) => c.answer || t("Bild")).join(" → ")) : none)}
      {choiceList && q.type !== "jumble" && (
        q.choices.length ? (
          <ul className="khq-choices">
            {q.choices.map((c, i) => (
              <li key={i} className={scored && c.correct ? "khq-choice correct" : "khq-choice"}>
                {scored && c.correct && <Check size={13} aria-label={t("Richtige Antwort")} />}
                <span>{c.answer || t("Bild")}</span>
              </li>
            ))}
          </ul>
        ) : none
      )}
      {q.type === "open_ended" && (q.correctTexts.length ? solution(q.correctTexts.join(" / ")) : none)}
      {q.type === "slider" && (q.slider ? solution(q.slider.correct) : none)}
      {q.type === "pin_it" && (q.pin ? solution(t("Zielfläche bei {x} % von links und {y} % von oben.", { x: q.pin.x, y: q.pin.y })) : none)}
      {["word_cloud", "brainstorming", "scale", "nps", "drop_pin"].includes(q.type) && none}
    </li>
  );
}

/**
 * Bot form + bot list: game PIN, name mode (numbered or custom names), how many bots, live status per bot.
 * It sits directly on the "Kahoot beitreten" page (embedded) and is also its own page (/kahoot/bots).
 */
export function KahootBotsPanel({ embedded = false }: { embedded?: boolean }) {
  const [pin, setPin] = useState("");
  const [mode, setMode] = useState<NameMode>("numbered");
  const [baseName, setBaseName] = useState("Bot");
  const [countText, setCountText] = useState("5");
  const [namesText, setNamesText] = useState("");
  const [answerMode, setAnswerMode] = useState<AnswerMode>("auto");
  const [manualColor, setManualColor] = useState<BotColor>(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [problem, setProblem] = useState("");
  const [starting, setStarting] = useState(false);
  const [quizView, setQuizView] = useState<QuizView>({ phase: "idle" });
  const botsRef = useRef(new Map<number, KahootBot>());
  const runRef = useRef(0);
  const answerRef = useRef<AnswerSettings>({ mode: "auto", color: 0 });
  // The bots read the loaded quiz on every question, so it applies from the next question on.
  const quizRef = useRef<KahootQuiz | null>(null);
  const quizGenRef = useRef(0);
  const quizGameRef = useRef("");

  const cleanPin = pin.replace(/\D/g, "").slice(0, 10);
  const pinOk = validPin(cleanPin);
  const count = parseBotCount(countText);
  const names = useMemo(
    () => (mode === "custom" ? botNamesFromText(namesText) : numberedBotNames(baseName, count ?? 0)),
    [mode, namesText, baseName, count],
  );
  const preview = names.length ? names.slice(0, 12).join(", ") + (names.length > 12 ? ` … (+${names.length - 12})` : "") : "";

  const disconnectAll = () => {
    runRef.current++;
    quizGenRef.current++;
    botsRef.current.forEach((b) => b.stop());
    botsRef.current.clear();
    setRows((rs) => rs.map((r) => (r.state === "waiting" || r.state === "connecting" || r.state === "joining" || r.state === "joined" || r.state === "reconnecting" || r.state === "error" || r.state === "disconnected" ? { ...r, state: "left", code: undefined, detail: undefined } : r)));
  };

  const retry = (id: number) => {
    const bot = botsRef.current.get(id);
    if (bot?.retry()) setProblem("");
  };

  // The bots read this ref on every question, so switching mode/colour mid-game applies from the next question.
  useEffect(() => { answerRef.current = { mode: answerMode, color: manualColor }; }, [answerMode, manualColor]);

  // Leaving the page closes every bot connection.
  useEffect(() => () => {
    runRef.current++;
    quizGenRef.current++;
    botsRef.current.forEach((b) => b.stop());
    botsRef.current.clear();
  }, []);

  // Loads the quiz of the running game. Kahoot names the quiz only after the first answer (or timeout) of the game,
  // so the page asks again until the quiz is there: quickly at first, then slower so the worker's rate limit lasts.
  // Temporary errors (network, rate limit) do not stop the tries; the quiz can still arrive later.
  const loadQuiz = async (run: number, gameId: string) => {
    if (runRef.current !== run || quizGameRef.current === gameId) return;
    quizGameRef.current = gameId;
    const gen = ++quizGenRef.current;
    setQuizView({ phase: "loading" });
    let pending = 0;
    let errors = 0;
    for (;;) {
      const res = await fetchKahootQuiz(gameId);
      if (gen !== quizGenRef.current || runRef.current !== run) return;
      if (res.status === "ready") {
        quizRef.current = res.quiz;
        setQuizView({ phase: "ready", quiz: res.quiz });
        return;
      }
      if (res.status === "error") {
        errors++;
        if (res.code === "rate-limited") {
          setQuizView({ phase: "error", message: t("Das Quiz konnte nicht geladen werden – die Bots raten weiter.") });
          await pause(15_000);
        } else {
          if (errors >= 3) setQuizView({ phase: "error", message: t("Das Quiz konnte nicht geladen werden – die Bots raten weiter.") });
          await pause(errors >= 3 ? 4_000 : 1_500);
        }
        continue;
      }
      // Pending: the host has not started the game yet or nobody has answered yet.
      pending++;
      errors = 0;
      if (pending === 16) setQuizView({ phase: "waiting" });
      await pause(pending <= 15 ? 700 : pending <= 40 ? 1_500 : 2_500);
    }
  };

  const stopAll = () => {
    disconnectAll();
    setStarting(false);
  };

  const start = () => {
    if (!pinOk) { setProblem(t("Bitte eine gültige Spiel-PIN eingeben.")); return; }
    if (mode === "numbered" && count === null) { setProblem(t("Bitte eine Anzahl von 1 bis {n} Bots eingeben.", { n: MAX_BOTS })); return; }
    if (names.length === 0) { setProblem(t("Bitte mindestens einen Bot-Namen eingeben.")); return; }
    if (names.length > MAX_BOTS) { setProblem(t("Zu viele Bots – höchstens {n} auf einmal.", { n: MAX_BOTS })); return; }
    if (duplicateBotName(names)) { setProblem(t("Jeder Name darf nur einmal vorkommen.")); return; }
    setProblem("");
    disconnectAll();
    quizRef.current = null;
    quizGameRef.current = "";
    setQuizView({ phase: "waiting" });
    const run = runRef.current;
    const map = new Map<number, KahootBot>();
    botsRef.current = map;
    const created: Row[] = names.map((name, i) => ({ id: run * 1000 + i, name, state: "waiting" }));
    setRows(created);
    setStarting(true);
    const deps = {
      ...browserBotDeps(),
      answer: () => answerRef.current,
      quiz: () => quizRef.current,
      onGameId: (gameId: string) => { if (runRef.current === run) void loadQuiz(run, gameId); },
    };
    const update = (id: number, s: BotStatus) => setRows((rs) => rs.map((r) => (r.id === id ? { id: r.id, name: r.name, ...s } : r)));
    void (async () => {
      for (const row of created) {
        if (runRef.current !== run || botsRef.current !== map) break;
        if (row !== created[0]) await pause(350 + Math.random() * 350); // stagger: Kahoot does not like a burst of joins
        if (runRef.current !== run || botsRef.current !== map) break;
        const bot = new KahootBot(row.name, deps, (s) => update(row.id, s));
        map.set(row.id, bot);
        update(row.id, { state: "connecting" });
        void bot.start(cleanPin);
      }
      if (runRef.current === run) setStarting(false);
    })();
  };

  const joined = rows.filter((r) => r.state === "joined").length;
  // While bots are still being created or connecting, a second click would silently drop them: keep the button off.
  const busy = starting || rows.some((r) => r.state === "waiting" || r.state === "connecting" || r.state === "joining");

  return (
    <>
      {embedded && (
        <div className="khb-embed-head">
          <h2><Bot size={18} /> {t("Kahoot-Bots")}</h2>
          <p className="muted">{t("Namen eingeben, Spiel-PIN eintragen – die Bots treten bei und beantworten die Quizfragen.")}</p>
        </div>
      )}
      <Card title={t("Spiel-PIN")} icon={<Gamepad size={18} />}>
        <div className="khb-form">
          <Field label={t("Spiel-PIN")} hint={t("Die PIN steht beim Spielleiter auf dem Bildschirm.")}>
            <input className="input mono" inputMode="numeric" autoComplete="off" placeholder="123456" value={cleanPin} onChange={(e) => setPin(e.target.value)} style={{ fontSize: "1.4rem", letterSpacing: ".15em" }} />
          </Field>
          <Segmented
            value={mode}
            onChange={setMode}
            label={t("Namensart")}
            options={[{ value: "numbered", label: t("Nummeriert") }, { value: "custom", label: t("Eigene Namen") }]}
          />
          {mode === "custom" ? (
            <Field label={t("Bot-Namen")} hint={t("Einer pro Zeile oder mit Komma getrennt – höchstens {n} Bots. Jeder Name darf nur einmal vorkommen.", { n: MAX_BOTS })}>
              <textarea className="input mono" rows={5} spellCheck={false} autoComplete="off" placeholder={"Bot 1\nBot 2\nBot 3"} value={namesText} onChange={(e) => setNamesText(e.target.value)} />
            </Field>
          ) : (
            <div className="khb-row2">
              <Field label={t("Name")} hint={t("Die Bots heißen dann „Name 1“, „Name 2“ und so weiter.")}>
                <input className="input" autoComplete="off" maxLength={MAX_NAME} placeholder="Bot" value={baseName} onChange={(e) => setBaseName(e.target.value)} />
              </Field>
              <Field
                label={t("Anzahl")}
                hint={t("Wie viele Bots beitreten sollen (1–{n}).", { n: MAX_BOTS })}
                error={count === null ? t("Bitte eine Anzahl von 1 bis {n} Bots eingeben.", { n: MAX_BOTS }) : undefined}
              >
                <input className="input mono" inputMode="numeric" autoComplete="off" value={countText} onChange={(e) => setCountText(e.target.value.replace(/\D/g, "").slice(0, 3))} />
              </Field>
            </div>
          )}
          <div className="khb-answer-box">
            <Field label={t("Antworten")}>
              <Segmented
                value={answerMode}
                onChange={setAnswerMode}
                label={t("Antworten")}
                options={[{ value: "auto", label: t("Automatisch") }, { value: "manual", label: t("Manuell") }]}
              />
            </Field>
            {answerMode === "manual" ? (
              <>
                <div className="khb-colors" role="radiogroup" aria-label={t("Farbe")}>
                  {COLOR_IDS.map((c) => (
                    <button key={c} type="button" role="radio" aria-checked={manualColor === c} className={`khb-color ${manualColor === c ? "on" : ""}`} onClick={() => setManualColor(c)}>
                      <span className={`khb-swatch c${c}`} aria-hidden="true" />
                      {colorLabel(c)}
                    </button>
                  ))}
                </div>
                <p className="tiny muted khb-answer-hint">{t("Die Bots wählen bei Quizfragen diese Farbe. Änderungen gelten ab der nächsten Frage; bei Richtig/Falsch-Fragen gibt es nur Rot und Blau. Für die übrigen Fragetypen gelten die Lösungen aus dem Quiz, sonst raten die Bots.")}</p>
              </>
            ) : (
              <p className="tiny muted khb-answer-hint">{t("Die Bots antworten schnell: Sobald das Quiz geladen ist, nutzen sie die richtigen Lösungen für Quizfragen, Mehrfachauswahl, Schieberegler, Freitext und Pin-Fragen; bei den übrigen Fragen raten sie.")}</p>
            )}
          </div>
          {preview && <p className="tiny muted khb-preview"><b>{t("Namen")}:</b> {preview}</p>}
        </div>
        {problem && <div style={{ marginTop: 10 }}><Banner kind="error">{problem}</Banner></div>}
        <div className="khb-actions">
          <button className="btn primary" type="button" disabled={!pinOk || names.length === 0 || busy} onClick={start}><Bot size={16} /> {t("Bots beitreten lassen")}</button>
          {!embedded && <Link className="btn" to="/kahoot"><Gamepad size={16} /> {t("Selbst beitreten")}</Link>}
        </div>
        <p className="tiny muted" style={{ marginTop: 10 }}>{t("Hinweis: Ist im Spiel der 2-Schritt-Beitritt aktiv, können Bots nicht beitreten. Bots beantworten Quizfragen (auch Richtig/Falsch), Mehrfachauswahl, Schieberegler, Puzzle, offene Textfragen, Skala- und Pin-Fragen automatisch. Starte das Spiel erst, wenn alle Bots beigetreten sind.")}</p>
      </Card>
      {quizView.phase !== "idle" && (
        <Card
          title={t("Quiz und Lösungen")}
          icon={<BookOpen size={18} />}
          meta={quizView.phase === "ready" ? t("{n} Fragen", { n: quizView.quiz.questions.length }) : undefined}
        >
          {quizView.phase === "waiting" && <p className="muted khq-empty">{t("Sobald der Spielleiter das Spiel startet, erscheint hier das Quiz mit den Lösungen.")}</p>}
          {quizView.phase === "loading" && <p className="muted khq-empty">{t("Quiz wird geladen …")}</p>}
          {quizView.phase === "error" && <p className="muted khq-empty">{quizView.message}</p>}
          {quizView.phase === "ready" && (
            <>
              <div className="khq-title">{quizView.quiz.title}</div>
              <p className="tiny muted khq-note">{t("Die Bots nutzen die Lösungen ab der nächsten Frage.")}</p>
              {quizView.quiz.questions.length === 0
                ? <p className="muted khq-empty">{t("Dieses Quiz hat keine Fragen.")}</p>
                : <ol className="khq-list">{quizView.quiz.questions.map((q) => <QuizItem key={q.index} q={q} />)}</ol>}
            </>
          )}
        </Card>
      )}
      <Card
        title={t("Bots")}
        icon={<Bot size={18} />}
        meta={rows.length ? t("{a} von {b} beigetreten", { a: joined, b: rows.length }) : undefined}
        actions={rows.length ? <button className="btn sm" type="button" onClick={stopAll}><X size={14} /> {t("Alle trennen")}</button> : undefined}
      >
        {rows.length === 0 ? <p className="muted">{t("Noch keine Bots – oben PIN und Namen eingeben.")}</p> : (
          <ul className="khb-list">
            {rows.map((r) => (
              <li key={r.id} className={`khb-row ${r.state}`}>
                <span className="khb-name">{r.name}</span>
                <span className="khb-meta">
                  {r.state === "joined" && r.answer && answerTag(r.answer)}
                  <span className="khb-state" role="status">{stateLabel(r)}</span>
                  {(r.state === "error" || r.state === "disconnected") && (
                    <button className="btn sm" type="button" onClick={() => retry(r.id)}>
                      <RotateCcw size={14} /> {t("Erneut versuchen")}
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

/** Own page /kahoot/bots: same panel with its own page heading. */
export default function KahootBots() {
  return (
    <>
      <PageHead eyebrow={t("Spielen")} title={t("Kahoot-Bots")} text={t("Namen eingeben, Spiel-PIN eintragen – die Bots treten bei und beantworten die Quizfragen.")} />
      <div className="stack">
        <KahootBotsPanel />
      </div>
    </>
  );
}
