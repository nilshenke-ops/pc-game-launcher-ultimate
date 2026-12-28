// Holds the running engine for the interface: components call these functions, the engine never imports React.
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { World } from "./engine/world";
import type { Sound } from "./engine/audio";
import { forgetSession, Net, newCode, savedSession, saveSession } from "./net";
import { crewToken, forgetTrip, isGuest, keepTrip, noteTrip, tripFile, type Trip } from "./saves";
import { RULES } from "../shared/balance";
import { resetUi, setUi, ui } from "./store";

export const game: { world: World | null; sound: Sound | null; net: Net | null } = { world: null, sound: null, net: null };
/** Kept while the picture is being rebuilt; the new engine starts with these. */
let story = false;
const missed: { welcome: ServerMessage | null; state: ServerMessage | null } = { welcome: null, state: null };
function deliver(m: ServerMessage) {
  if (ui().tour && (m.t === "save" || m.t === "feat" || m.t === "unlock")) return;
  if (ui().state?.rules.play && (m.t === "save" || m.t === "feat" || m.t === "unlock")) return;
  if ((ui().tour || sandbox) && m.t === "welcome") forgetSession(); // a reload in the middle simply shows the menu
  if (story && m.t === "welcome") { story = false; setUi({ film: {} }); }
  if (ui().tour && m.t === "state" && m.s.phase === "lobby") game.net?.send({ t: "start" }); // alone there is nobody to wait for
  if (sandbox && m.t === "state" && m.s.phase === "lobby") { game.net?.send({ t: "rules", ...RULES, play: true }); game.net?.send({ t: "start" }); }
  if (m.t === "state" && !ui().tour && !m.s.rules.play) { const s = savedSession(); if (s?.code === ui().code) noteTrip(s.code, s.token, ui().solo, ui().you, m.s); }
  if (m.t === "saved") { setUi({ savedAt: Date.now() }); return; }
  if (m.t === "save") { const s = savedSession(); if (s?.code === ui().code) { if (m.file && m.info) { keepTrip(s.code, s.token, ui().solo, m.file, m.info); setUi({ savedAt: Date.now() }); } else forgetTrip(s.code); } return; }
  if (game.world) game.world.message(m);
  else if (m.t === "welcome" || m.t === "state") missed[m.t] = m;
}
/** Connects a new engine to the running game, exactly where the old one stopped. */
export function attach(w: World) {
  game.world = w; w.net = game.net;
  if (!game.net) return;
  const now = ui().state;
  if (missed.welcome) w.message(missed.welcome);
  if (missed.state) w.message(missed.state); else if (now && ui().screen === "game") w.message({ t: "state", s: now });
  missed.welcome = missed.state = null;
}
export const send = (m: ClientMessage) => game.net?.send(m);
export const click = () => game.sound?.play("click");

type Bet = Extract<ClientMessage, { t: "bet" }>;
let lastBets: { key: string; bets: Bet[] }[] = [];
const betKey = (table: string) => `${ui().state?.seed}/${table}`;
export const lastBet = (table: string): Bet[] => lastBets.find((l) => l.key === betKey(table))?.bets ?? [];
/** Every bet goes through here, so the same stake can be placed again with one key. */
export function placeBet(m: Bet) {
  const mine = ui().state?.tables.find((t) => t.id === m.table)?.bets.some((b) => b.pid === ui().you);
  const bets = [...(mine ? lastBet(m.table) : []), { ...m, all: undefined }];
  lastBets = [...lastBets.filter((l) => l.key !== betKey(m.table)).slice(-20), { key: betKey(m.table), bets }];
  send(m);
}
export function repeatBet(table: string) {
  const t = ui().state?.tables.find((x) => x.id === table), bets = lastBet(table);
  if (!t || !bets.length || (t.state !== "idle" && t.state !== "betting") || t.bets.some((b) => b.pid === ui().you)) return;
  for (const b of bets) send(b);
}

/** Seconds left in the current phase, smooth between two server messages. */
export function phaseLeft(): number {
  const s = ui().state, w = game.world;
  if (!s) return 0;
  const now = w ? w.serverNow() : s.now;
  return Math.max(0, s.phase === "round" ? (s.rules.minutes && !s.frozen ? s.timeLeft - Math.max(0, now - s.now) : s.timeLeft) : s.phaseUntil ? s.phaseUntil - now : 0);
}

/** A practice round alone, about three minutes. */
export const startTour = (name: string) => join(newCode(), name, true, true, true);
/** The playground alone: it opens at once. */
let sandbox = false;
export function startPlay(name: string) { const go = join(newCode(), name, true, true); sandbox = true; return go; }

let solo: typeof import("./solo") | null = null;
let joining = 0;
/** `alone`: no server, the game core runs in this page. */
export async function join(code: string, name: string, create: boolean, alone = false, tour = false) {
  const turn = ++joining; sandbox = false; story = false;
  // somebody who was aboard before gets the own figure back, also after the browser was closed
  const known = create || savedSession()?.code === code ? "" : crewToken(code);
  if (known) saveSession({ code, token: known });
  game.net?.stop(); missed.welcome = missed.state = null;
  setUi({ screen: "connecting", error: "", code, solo: alone, tour, state: null, net: "ok", notes: [] });
  if (alone) {
    try { solo ??= await import("./solo"); } catch { leave(); setUi({ error: "assets" }); return; }
    solo.practise(tour);
    if (turn !== joining) return; // left the page or joined another crew meanwhile
  }
  let attempts = 0;
  const open = (c: string) => {
    const net: Net = new Net(c, name, create, tripFile(c), {
      message: deliver,
      status: (s, tries) => {
        if (s !== "open") game.world?.input.unlock();
        setUi({ net: s === "open" ? "ok" : s, tries, ...(s === "open" ? {} : { table: null }) });
      },
      refused: (why) => {
        if (why === "exists" && create && attempts++ < 4) { open(newCode()); return; }
        const trip = !create && why === "notfound" && savedSession()?.code === c, guest = trip && isGuest(c);
        // the trip of somebody else sleeps until its founder continues it; the ticket stays good
        if ((trip && !guest) || why === "kicked") forgetTrip(c);
        leave(); setUi({ error: guest ? "sleeps" : trip ? "gone" : why });
      },
    }, alone ? solo!.soloSocket : undefined);
    game.net = net;
    if (game.world) game.world.net = net;
  };
  open(code);
}
/** Called right after join(): the story film starts as soon as the lobby is there. */
export function storyOnArrival() { story = true; }
/** Continues a saved trip with the own figure. */
export function resume(t: Pick<Trip, "code" | "token" | "solo">, name: string) { saveSession({ code: t.code, token: t.token, ...(t.solo ? { solo: true } : {}) }); void join(t.code, name, false, t.solo); }
export function leave() {
  joining++;
  game.net?.stop(); game.net = null;
  if (ui().solo) solo?.endSolo();
  forgetSession();
  game.world?.leave();
  const ready = ui().ready3d;
  resetUi(); setUi({ ready3d: ready });
}
/** The trip stays in its slot, and a new one of the same kind starts in the next free slot. */
export function startFresh(name: string) { const alone = ui().solo; leave(); void join(newCode(), name, true, alone); }
export const canResume = () => savedSession();
/** The page is closed, the run may continue later. */
export function detach() { joining++; game.net?.stop(); game.net = null; }
