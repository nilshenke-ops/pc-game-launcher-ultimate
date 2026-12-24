// Kahoot quiz data for the bots: parsing the quiz details, picking the known solution per question and loading the
// quiz of a live game through the worker.
import { describe, expect, it } from "vitest";
import { fetchKahootQuiz, parseKahootQuiz, pickQuizAnswer, type KahootQuiz } from "./kahoot-bots";

const GID = "f6d11efb-974e-4663-aada-b2016e919d79";

// Shapes follow real quiz details of play.kahoot.it/rest/kahoots/<id>?checkValid=true.
const RAW = {
  uuid: "4a09d6af-5515-403b-9502-9fe6903234a8",
  title: "Orte der Welt",
  description: "Demo",
  extra: "ignored",
  questions: [
    { type: "quiz", layout: "CLASSIC", question: "Wo steht der Taj Mahal?", choices: [{ answer: "Malaysia", correct: false }, { answer: "Sri Lanka", correct: false }, { answer: "Indien", correct: true }, { answer: "Jemen", correct: false }] },
    { type: "quiz", layout: "TRUE_FALSE", question: "Heißluftballons?", choices: [{ answer: "True", correct: true }, { answer: "False", correct: false }] },
    { type: "quiz", layout: "TRUE_FALSE", question: "Falsche Aussage?", choices: [{ answer: "True", correct: false }, { answer: "False", correct: true }] },
    { type: "multiple_select_quiz", question: "Wähle drei", choices: [{ answer: "a", correct: false }, { answer: "b", correct: false }, { answer: "c", correct: true }, { answer: "d", correct: true }, { answer: "e", correct: false }, { answer: "f", correct: true }] },
    { type: "jumble", question: "Sortiere", choices: [{ answer: "PA", correct: true }, { answer: "R", correct: true }, { answer: "I", correct: true }, { answer: "S", correct: true }] },
    { type: "slider", question: "Wann endete der Zweite Weltkrieg?", choiceRange: { start: 1900, end: 1990, step: 1, correct: 1945, tolerance: 0.05 } },
    { type: "open_ended", question: "Wo ist das?", choices: [{ answer: "Griechenland", correct: true }, { answer: "Hellas", correct: true }, { answer: "Italien", correct: false }] },
    { type: "open_ended", question: "Lange Antwort", choices: [{ answer: "Diese Antwort ist viel zu lang für 20 Zeichen", correct: true }] },
    {
      type: "pin_it",
      question: "Wo ist der Central Park?",
      imageMetadata: { width: 2309, height: 1299, crop: { origin: { x: 180, y: 0 }, target: { x: 1948, y: 1299 }, circular: false } },
      choiceShapes: [{ type: "polygon", points: [{ x: 1088.438042193822, y: 2.5884998407005355 }, { x: 1282.6261026226196, y: 3.289983158595305 }, { x: 1044.3640773521108, y: 431.13600279348793 }, { x: 883.2635498288296, y: 346.73258244701196 }] }],
    },
    { type: "drop_pin", question: "Katzen oder Hunde?" },
    { type: "survey", question: "Welches Land?", choices: [{ answer: "Italien", correct: true }, { answer: "Indien", correct: true }, { answer: "Uruguay", correct: false }] },
    { type: "scale", question: "Wie schwer?", scaleRange: { start: 1, end: 5, type: "likert" } },
    { type: "nps", question: "Weiterempfehlung?" },
    { type: "word_cloud", question: "Erstes Wort?" },
    { type: "brainstorming", question: "<b>Erkläre Halloween</b> &amp; hab Spaß", numberOfAnswersAllowed: 3 },
    { type: "content", title: "Deutschland!", description: "Land der <b>Flüsse</b>" },
  ],
};

describe("Kahoot-Quiz lesen", () => {
  it("liest Titel, Fragen, Lösungen und Typen aus den Quizdaten", () => {
    const quiz = parseKahootQuiz(RAW);
    expect(quiz).not.toBeNull();
    const q = quiz as KahootQuiz;
    expect(q.id).toBe(RAW.uuid);
    expect(q.title).toBe("Orte der Welt");
    expect(q.description).toBe("Demo");
    expect(q.questions).toHaveLength(16);

    const [single, tfTrue, tfFalse, multi, jumble, slider, open, openLong, pin, dropPin, survey, scale, nps, cloud, brain, content] = q.questions;
    expect(single).toMatchObject({ index: 0, type: "quiz", layout: "CLASSIC", question: "Wo steht der Taj Mahal?" });
    expect(single.choices.map((c) => c.correct)).toEqual([false, false, true, false]);
    expect(tfTrue).toMatchObject({ type: "quiz", layout: "TRUE_FALSE" });
    expect(tfFalse.choices.map((c) => c.correct)).toEqual([false, true]);
    expect(multi.choices.map((c) => c.correct)).toEqual([false, false, true, true, false, true]);
    expect(jumble.choices.map((c) => c.answer)).toEqual(["PA", "R", "I", "S"]);
    expect(slider.slider).toEqual({ min: 1900, max: 1990, step: 1, correct: 1945 });
    expect(open.correctTexts).toEqual(["Griechenland", "Hellas"]);
    expect(openLong.correctTexts).toEqual(["Diese Antwort ist viel zu lang für 20 Zeichen"]);
    // Pin centroid of the polygon, converted with the crop target (1948 × 1299) to percent.
    expect(pin.pin).toEqual({ x: 55.3, y: 15.3 });
    expect(dropPin.pin).toBeNull();
    // Polls mark arbitrary choices as "correct": the flags are dropped.
    expect(survey.choices.every((c) => !c.correct)).toBe(true);
    expect(survey.correctTexts).toEqual([]);
    expect(scale.choices).toEqual([]);
    expect(scale.slider).toBeNull();
    expect(nps.type).toBe("nps");
    expect(cloud.type).toBe("word_cloud");
    expect(brain.question).toBe("Erkläre Halloween & hab Spaß");
    expect(brain.maxAnswers).toBe(3);
    expect(content.question).toBe("Deutschland!");
    expect(content.description).toBe("Land der Flüsse");
  });

  it("benutzt die Bildgröße, wenn kein Ausschnitt gesetzt ist, und lehnt Nicht-Quizze ab", () => {
    const quiz = parseKahootQuiz({ uuid: "x", title: "T", questions: [{ type: "pin_it", imageMetadata: { width: 100, height: 50 }, choiceShapes: [{ type: "polygon", points: [{ x: 0, y: 0 }, { x: 20, y: 0 }, { x: 20, y: 10 }, { x: 0, y: 10 }] }] }] });
    expect(quiz?.questions[0].pin).toEqual({ x: 10, y: 10 });
    expect(parseKahootQuiz(null)).toBeNull();
    expect(parseKahootQuiz({ title: "ohne Fragen" })).toBeNull();
    expect(parseKahootQuiz("text")).toBeNull();
    expect(parseKahootQuiz({ questions: [{ type: "quiz", question: "Q", choices: [{ correct: true }] }] })?.questions[0].choices).toEqual([{ answer: "", correct: true }]);
  });
});

describe("pickQuizAnswer: die richtige Antwort aus dem Quiz", () => {
  const quiz = parseKahootQuiz(RAW) as KahootQuiz;
  const quizQ = (index: number) => ({ kind: "choice" as const, type: "quiz" as const, index, layout: index === 1 || index === 2 ? "TRUE_FALSE" : "CLASSIC", choices: index === 1 || index === 2 ? 2 : 4 });
  const auto = { mode: "auto" as const, color: 0 as const };

  it("wählt die richtige Farbe, auch bei Richtig/Falsch", () => {
    expect(pickQuizAnswer(quizQ(0), quiz, auto, () => 0)).toEqual({ kind: "choice", color: 2 });
    // True is choice 0 and sits on the blue diamond (colour 1); False is choice 1 on the red triangle (colour 0).
    expect(pickQuizAnswer(quizQ(1), quiz, auto, () => 0)).toEqual({ kind: "choice", color: 1 });
    expect(pickQuizAnswer(quizQ(2), quiz, auto, () => 0)).toEqual({ kind: "choice", color: 0 });
  });

  it("lässt die manuelle Farbe in Ruhe und rät bei Umfragen weiter", () => {
    expect(pickQuizAnswer(quizQ(0), quiz, { mode: "manual", color: 0 }, () => 0)).toBeNull();
    const poll = { kind: "choice" as const, type: "survey" as const, index: 10, layout: "", choices: 4 };
    expect(pickQuizAnswer(poll, quiz, auto, () => 0)).toBeNull();
    const pollChoice = { kind: "choice" as const, type: "poll" as const, index: 0, layout: "", choices: 4 };
    expect(pickQuizAnswer(pollChoice, quiz, auto, () => 0)).toBeNull();
    expect(pickQuizAnswer(quizQ(0), null, auto, () => 0)).toBeNull();
    expect(pickQuizAnswer({ kind: "choice", type: "quiz", index: 99, layout: "CLASSIC", choices: 4 }, quiz, auto, () => 0)).toBeNull();
  });

  it("wählt alle richtigen Antworten der Mehrfachauswahl", () => {
    const q = { kind: "multi" as const, type: "multiple_select_quiz" as const, index: 3, choices: 6 };
    expect(pickQuizAnswer(q, quiz, auto, () => 0)).toEqual({ kind: "multi", choices: [2, 3, 5] });
    expect(pickQuizAnswer({ ...q, type: "multiple_select_poll" }, quiz, auto, () => 0)).toBeNull();
  });

  it("nennt den richtigen Schieberegler-Wert und den richtigen Text", () => {
    expect(pickQuizAnswer({ kind: "slider", type: "slider", index: 5, min: 1900, max: 1990, step: 10 }, quiz, auto, () => 0)).toEqual({ kind: "slider", value: 1945 });
    // Out of the game's range -> no known answer.
    expect(pickQuizAnswer({ kind: "slider", type: "slider", index: 5, min: 0, max: 100, step: 1 }, quiz, auto, () => 0)).toBeNull();
    const open = { kind: "text" as const, type: "open_ended" as const, index: 6, maxLength: 20 };
    expect(pickQuizAnswer(open, quiz, auto, () => 0)).toEqual({ kind: "text", type: "open_ended", text: "Griechenland" });
    expect(pickQuizAnswer(open, quiz, auto, () => 0.99)).toEqual({ kind: "text", type: "open_ended", text: "Hellas" });
    expect(pickQuizAnswer({ kind: "text", type: "word_cloud", index: 6, maxLength: 20 }, quiz, auto, () => 0)).toBeNull();
    // The only accepted answer is too long for the 20-character field -> guess instead.
    expect(pickQuizAnswer({ ...open, index: 7 }, quiz, auto, () => 0)).toBeNull();
    expect(pickQuizAnswer({ ...open, index: 13 }, quiz, auto, () => 0)).toBeNull();
  });

  it("setzt den Pin in die Zielfläche und rät bei den übrigen Typen", () => {
    expect(pickQuizAnswer({ kind: "pin", type: "pin_it", index: 8 }, quiz, auto, () => 0)).toEqual({ kind: "pin", type: "pin_it", x: 55.3, y: 15.3 });
    expect(pickQuizAnswer({ kind: "pin", type: "drop_pin", index: 8 }, quiz, auto, () => 0)).toBeNull();
    expect(pickQuizAnswer({ kind: "pin", type: "pin_it", index: 9 }, quiz, auto, () => 0)).toBeNull();
    expect(pickQuizAnswer({ kind: "jumble", type: "jumble", index: 4, tiles: 4 }, quiz, auto, () => 0)).toBeNull();
    expect(pickQuizAnswer({ kind: "scale", type: "scale", index: 11, min: 1, max: 5 }, quiz, auto, () => 0)).toBeNull();
    expect(pickQuizAnswer({ kind: "scale", type: "nps", index: 12, min: 0, max: 10 }, quiz, auto, () => 0)).toBeNull();
  });
});

describe("fetchKahootQuiz: Quiz über den Worker laden", () => {
  const call = (body: unknown, status = 200, base: string | null = "https://cloud.example") => {
    const calls: string[] = [];
    const fetchImpl = (async (u: string) => { calls.push(u); return new Response(JSON.stringify(body), { status }); }) as unknown as typeof fetch;
    return { calls, run: () => fetchKahootQuiz(GID, fetchImpl, base) };
  };

  it("lädt das Quiz und ordnet pending, Fehler und Rate-Limit zu", async () => {
    const ok = call({ ok: true, pending: false, quizId: RAW.uuid, quiz: RAW });
    const ready = await ok.run();
    expect(ready.status).toBe("ready");
    expect(ok.calls).toEqual([`https://cloud.example/api/kahoot/quiz?gameId=${GID}`]);
    if (ready.status === "ready") expect(ready.quiz.title).toBe("Orte der Welt");

    expect(await call({ ok: true, pending: true }).run()).toEqual({ status: "pending" });
    expect(await call({ ok: false, error: "rate-limited" }, 429).run()).toEqual({ status: "error", code: "rate-limited" });
    expect(await call({ ok: false, error: "not-found" }, 404).run()).toEqual({ status: "error", code: "not-found" });
    expect(await call({ ok: false, error: "upstream-error" }, 502).run()).toEqual({ status: "error", code: "service" });
    expect(await call({ ok: true, pending: false, quiz: { title: "kaputt" } }).run()).toEqual({ status: "error", code: "service" });
    expect(await call({ ok: true, pending: false, quiz: RAW }, 200, null).run()).toEqual({ status: "error", code: "service" });

    const never = (async () => { throw new Error("darf nicht aufgerufen werden"); }) as unknown as typeof fetch;
    expect(await fetchKahootQuiz("kein-uuid", never, "https://cloud.example")).toEqual({ status: "error", code: "not-found" });
    const offline = (async () => { throw new Error("offline"); }) as unknown as typeof fetch;
    expect(await fetchKahootQuiz(GID, offline, "https://cloud.example")).toEqual({ status: "error", code: "service" });
  });
});
