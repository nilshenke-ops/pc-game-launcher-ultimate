// ONE JARVIS: the brain behind the chat on the assistant page AND the island. Both ask here, so a question is understood the same way
// everywhere (research, bingo, setup of the website, the PC's assistant, the free AIs without a PC) and the same AIs/keys answer.
// Where the answer is shown is the caller's business (hooks): the page puts it into its chat, the island shows it in its card.
import { client } from "./rpc";
import { MAX_ANSWER_MS, startClock } from "./answer-clock";
import { t } from "./i18n";
import { getPrefs } from "./prefs";
import { navItems } from "./nav";
import { getEntry } from "./journal";
import { readCache } from "./offline-cache";
import { jarvisEnabled } from "./jarvis-session";
import type { AssistantReply, ChatState } from "./assistant";
import type { LibraryItem } from "./types";
import type { Card as BingoCard } from "./bingo";
import type { Phase } from "./research-chat";

/** Games of the last loaded library (for "Für welches Spiel?" suggestions) – most recently added first. */
export function readCacheNames(): string[] {
  return (readCache<{ items: LibraryItem[] }>("library.list")?.data.items ?? []).filter((x) => x.kind === "game" && !x.duplicateOf).map((x) => x.name).slice(0, 4);
}

export interface JarvisEnv {
  online: boolean;
  /** AI chosen for this question ("auto" = the PC decides). */
  engine: string;
  /** The switch "Im Internet suchen". */
  web: boolean;
  /** Does the PC have a web search set up? */
  webSearch: boolean;
  bingoProvider: string | null;
  conversationId: string | null;
  /** The chat so far (follow-up questions, the game talked about before). */
  turns: ChatState["turns"];
  requestId: string;
  /** The page the person is on (context for "warum geht das nicht?"); null = unknown. */
  page?: string | null;
  /** Typed or spoken by the person right now (the island): named commands run at once. */
  direct?: boolean;
}
export interface JarvisExtra { bingoWeb?: boolean; lookup?: boolean; ai?: boolean; sources?: boolean; research?: boolean }
export interface JarvisHooks {
  /** Shows an answer; false = it is no longer wanted (cancelled) – then nothing else happens. */
  add(reply: AssistantReply, more?: Partial<ChatState["turns"][number]>, conversationId?: string | null): boolean;
  speak(text: string): void;
  navigate(path: string): void;
  setPhase(p: Phase): void;
  /** Text to show while waiting (a pause of the free service). */
  setLive?(text: string): void;
}

/** Best within 20 seconds. Nothing on the screen until then: JARVIS says that he thinks on – and does so, whichever way the question goes. */
export async function askJarvis(question: string, env: JarvisEnv, extra: JarvisExtra, hooks: JarvisHooks): Promise<void> {
  let shown = false;
  const live = hooks.setLive && ((x: string) => { shown = true; hooks.setLive!(x); });
  const timer = setTimeout(() => { if (!shown) hooks.setLive?.(t("Das braucht etwas länger – ich überlege noch weiter …")); }, MAX_ANSWER_MS);
  try { await askJarvisNow(question, env, extra, { ...hooks, ...(live ? { setLive: live } : {}) }); } finally { clearTimeout(timer); }
}
async function askJarvisNow(question: string, env: JarvisEnv, extra: JarvisExtra, hooks: JarvisHooks): Promise<void> {
  const add = hooks.add;
  startClock();   // an answer within 20 seconds: from here on
  // JARVIS 3.0 control centre: preparing a session, "wenn ich X starte …" or a technical problem becomes a plan of fixed,
  // confirmable steps with real measurements (built on the PC, nothing runs before the person confirms).
  if (env.online && !extra.lookup && !extra.ai && !extra.research && !extra.sources) {
    const { maybeAgentRequest, planTask, currentPage } = await import("./jarvis-agent");
    if (maybeAgentRequest(question)) {
      const task = await planTask(question, env.page !== undefined ? env.page : currentPage()).catch(() => null);
      if (task) {
        add({ text: task.summary, actions: [], sources: [t("JARVIS-Steuerzentrale")], suggestions: [], mode: "local" }, { agentTask: task });
        if (jarvisEnabled()) hooks.speak(task.summary);
        return;
      }
    }
  }
    // Lock-screen notifications: "Erinner mich jeden Morgen um 8 ans Wetter", "Pin mir den Spielstand von Bayern" – on this device and the cloud, no PC needed.
    if (!extra.lookup && !extra.ai && !extra.sources && !extra.research) {
      const { parseReminder } = await import("./reminders-parse");
      if (parseReminder(question)) {
        const { reminderAnswer } = await import("./reminders");
        const a = await reminderAnswer(question).catch(() => null);
        if (a) { if (add(a) && jarvisEnabled()) hooks.speak(a.text); return; }
      }
    }
    // "Mach den PC an": only the PC's owner devices (or invited accounts) can do that – the answer says what really happened.
    // Also another device of the wake list ("weck den Fernseher") and a further order for afterwards ("… und öffne dann Steam").
    if (!extra.lookup && !extra.ai && !extra.sources && !extra.research) {
      const lan = await import("./lan-wake"), others = lan.lanDevices().filter((d) => !d.main), main = lan.mainDevice()?.name;
      const w = (await import("./wake-intent")).wakeOrder(question, [...others.map((d) => d.name), ...(main ? [main] : [])]);
      if (w && w.device !== null && w.device === main) w.device = null;
      if (w && w.device === null && env.online && w.then) return askJarvis(w.then, env, extra, hooks);   // it is on already: only the rest is left to do
      if (w) {
        let text: string;
        if (w.device !== null) { try { await lan.wakeDevices([others.find((d) => d.name === w.device)!]); text = t("Startsignal an „{n}“ gesendet.", { n: w.device }); } catch (e) { text = (e as Error).message; } }
        else if (env.online) text = t("Der PC ist schon an.");
        else {
          const wk = await import("./wake"); text = await wk.wakeByVoice();
          if (w.then && wk.wakeRunning()) { (await import("./queued-orders")).addOrder({ text: w.then, every: false }); text += " " + t("Danach mache ich: „{x}“.", { x: w.then }); }
        }
        if (add({ text, actions: env.online ? [] : [{ kind: "navigate", label: t("Start ansehen"), path: "/wake" }], sources: [t("PC einschalten")], suggestions: [], mode: "device" }) && jarvisEnabled()) hooks.speak(text);
        return;
      }
    }
    // Orders that wait for the PC: "Auftrag: immer wenn ich den PC verbinde, starte Steam" – or a plain command while the PC is away. Kept on this device.
    if (!extra.lookup && !extra.ai && !extra.sources && !extra.research) {
      const qo = await import("./queued-orders");
      const oi = qo.orderIntent(question) ?? (!env.online && qo.offlineCommand(question) ? { text: question.trim().replace(/[.!]+$/, ""), every: false } : null);
      if (oi) {
        const o = qo.addOrder(oi);
        const text = o.every ? t("Vorgemerkt: „{x}“ – bei jeder Verbindung mit dem PC. Löschen kannst du es im Tab „Aufträge“.", { x: o.text }) : t("Der PC ist gerade nicht erreichbar – „{x}“ ist vorgemerkt und läuft, sobald er da ist. Löschen kannst du es im Tab „Aufträge“.", { x: o.text });
        if (env.online) void qo.runOrders();
        if (add({ text, actions: [], sources: [t("Auf diesem Gerät vorgemerkt")], suggestions: env.online ? [] : [t("PC einschalten")], mode: "device" }) && jarvisEnabled()) hooks.speak(text);
        return;
      }
    }
    // Stockfish: a pasted position (FEN) or game (PGN), or a question about the engine – answered on this device, with or without the PC.
    if (!extra.lookup && !extra.ai && !extra.sources && !extra.research) {
      const sfm = await import("./jarvis-chess");
      if (sfm.findFen(question) || sfm.findPgn(question) || sfm.mentionsStockfish(question)) {
        hooks.setLive?.(t("Stockfish rechnet …"));
        const a = await sfm.stockfishAnswer(question, (d, n) => hooks.setLive?.(t("Stockfish prüft Stellung {d} von {n} …", { d, n }))).catch(() => null);
        if (a) { if (add(a) && jarvisEnabled()) hooks.speak(a.text); return; }
      }
    }
    // Live questions without any key (also without the PC): "Spiel für 10 € auf Steam" from the website's Steam price list,
    // "neuestes Video von …" from the open Invidious API. Anything else goes on as before.
    if (!extra.lookup && !extra.ai && !extra.sources && !extra.research) {
      const { liveAnswer } = await import("./live-answers");
      const live = await liveAnswer(question).catch(() => null);
      if (live) { if (add(live) && jarvisEnabled()) hooks.speak(live.text); return; }
    }
    const lastBot = [...env.turns].reverse().find((x) => x.role === "bot");
    const lastBingo = [...env.turns].reverse().find((x) => x.bingoId)?.bingoId ?? null;
    const afterBingo = !!lastBot?.bingoId || (extra.bingoWeb !== undefined && !!lastBingo);
    if (afterBingo && lastBingo) {
      const { isBingoFollowUp } = await import("../lib/bingo");
      if (isBingoFollowUp(question)) {
        const { bingoFromChat } = await import("../lib/bingo-chat");
        const b = await bingoFromChat(question, lastBingo, { online: env.online, provider: env.online ? env.bingoProvider : null, web: extra.bingoWeb });
        if (add(b.reply, { bingoId: b.bingoId }) && jarvisEnabled()) hooks.speak(b.reply.text);
        return;
      }
    }
    // The decision before every answer: research (B) and "which game?" (clarify) here; the rest as before.
    const { routeQuestion, research, clarifyReply, chatContext } = await import("../lib/research-chat");
    const { coachIntent } = await import("../lib/game-coach");
    // Messages in one chat build on each other: the game from before and the last turns go along.
    const ctx = chatContext(env.turns, (id) => getEntry<BingoCard>(id)?.data.gameName ?? null);
    const route = extra.research ? { ...routeQuestion(question, { force: true, contextGame: ctx.game }), kind: "research" as const } : routeQuestion(question, { force: env.web, coach: !!coachIntent(question), contextGame: ctx.game });
    if (route.kind === "clarify") {
      const lib = readCacheNames();
      add(clarifyReply(question, lib));
      return;
    }
    if (route.kind === "research" && extra.lookup !== false) {
      const { webPermission } = await import("../lib/web-lookup");
      const perm = webPermission();
      // Going online needs the user's yes – the switch "Im Internet suchen" or "Such im Internet …" is that yes.
      // Without the PC and with the free AI on, that AI answers right away (the device said yes once) – no further question.
      const { freeAiConsent: fac } = await import("../lib/free-ai");
      const aiDirect = !env.online && fac() === "yes";
      if (!route.force && !extra.lookup && perm !== "always" && !aiDirect) {
        if (perm === "never") { add({ text: t("Das bräuchte aktuelle Infos aus dem Internet – nachsehen ist ausgeschaltet (JARVIS → Stimme & Ton). Ohne Suche kann ich das nicht verlässlich beantworten."), actions: [], sources: [], suggestions: [], mode: "device" }); return; }
        add({ text: t("Dafür brauche ich aktuelle Infos. Darf ich im Internet nachsehen? Gesendet wird nur deine Frage – an die Websuche am PC (falls eingerichtet) bzw. an offene Wikis und offizielle Patchnotes."), actions: [
          { kind: "lookupChoice", label: t("Ja, nachsehen"), params: { question, ok: true } },
          { kind: "lookupChoice", label: t("Ja, immer erlauben"), params: { question, ok: true, always: true } },
          { kind: "lookupChoice", label: t("Nein"), params: { question, ok: false } },
        ], sources: [], suggestions: [], mode: "device" });
        return;
      }
      const r = await research(question, { pc: env.online ? { call: (m, p) => client.call(m, p) } : null, webSearch: env.webSearch, route, requestId: env.requestId, engine: env.engine, onPhase: hooks.setPhase, history: ctx.history, onWait: (sec) => hooks.setLive?.(t("Die kostenlosen KI-Dienste sind gerade ausgelastet – ich warte {s} s und frage dann automatisch noch einmal …", { s: sec })), onPartial: (txt) => hooks.setLive?.(txt) });
      add(r);
      return;
    }
    if (jarvisEnabled()) {
      // JARVIS: understands the request, runs named gaming actions and website changes directly, reports the real result.
      const { jarvisAsk } = await import("../lib/jarvis-chat");
      const previousBingo = [...env.turns].reverse().find((x) => x.bingoId)?.bingoId ?? null;
      const r = await jarvisAsk(question, { online: env.online, conversationId: env.conversationId, previousBingo, bingoProvider: env.bingoProvider, bingoWeb: extra.bingoWeb, lookup: extra.lookup, ai: extra.ai, sources: extra.sources, engine: env.engine, requestId: env.requestId, contextGame: ctx.game, history: ctx.history, live: hooks.setLive, direct: env.direct });
      if (!add(r.reply, { bingoId: r.bingoId, undo: r.undo }, r.conversationId)) return;
      hooks.speak(r.reply.text);
      if (r.navigate) hooks.navigate(r.navigate);
      return;
    }
    // Setting up this device ("Mach das Design hell", "Pack das Deck in die Leiste") is answered here – with or without the PC.
    const { setupReply } = await import("../lib/assistant-setup");
    const setup = setupReply(question, getPrefs(), navItems());
    if (setup) { add(setup); return; }
    // Bingo ("Erstelle ein 4×4-Bingo für Minecraft auf mittel"): made here, tasks from the PC's AI or the catalog.
    const previousBingo = [...env.turns].reverse().find((x) => x.bingoId)?.bingoId ?? null;
    const { isBingoRequest } = await import("../lib/bingo");
    if (isBingoRequest(question, !!previousBingo)) {
      const { bingoFromChat } = await import("../lib/bingo-chat");
      const b = await bingoFromChat(question, previousBingo, { online: env.online, provider: env.online ? env.bingoProvider : null, web: extra.bingoWeb });
      add(b.reply, { bingoId: b.bingoId });
      return;
    }
    if (!env.online) {
      // Without a PC: the help built into the app answers right here in the browser (no internet, 0 €).
      const [{ answerOffline }, lib] = await Promise.all([import("../lib/assistant-offline"), client.call<{ items: LibraryItem[] }>("library.list").catch(() => ({ items: [] as LibraryItem[] }))]);
      let r = answerOffline(question, { library: lib.items ?? [], paired: !!client.credentials });
      // Not a question about the app: a general question goes to the free AI (only with this device's yes – asked once).
      if (r.unsure) { const { freeAiAnswer } = await import("../lib/free-ai-chat"); r = await freeAiAnswer(question, env.turns.map((x) => ({ role: x.role, text: x.role === "user" ? x.text ?? "" : x.reply?.text ?? "" })).filter((x) => x.text), r, (s) => hooks.setLive?.(t("Die kostenlosen KI-Dienste sind gerade ausgelastet – ich warte {s} s und frage dann automatisch noch einmal …", { s })), (txt) => hooks.setLive?.(txt)); }
      add(r);
      return;
    }
    const r = await client.call<{ conversationId: string; reply: AssistantReply }>("assistant.ask", { conversationId: env.conversationId, text: question, engine: env.engine, requestId: env.requestId, ...(env.direct ? { direct: true } : {}), ...((await import("./web-lookup")).webPermission() === "never" ? { noWeb: true } : {}) });
    add(r.reply, {}, r.conversationId);
}
