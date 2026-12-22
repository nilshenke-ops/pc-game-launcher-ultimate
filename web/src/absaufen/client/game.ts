// Holds the running engine for the interface: components call these functions, the engine never imports React.
import type { ClientMessage } from "../shared/protocol";
import type { World } from "./engine/world";
import type { Sound } from "./engine/audio";
import { forgetSession, Net, newCode, savedSession } from "./net";
import { resetUi, setUi, ui } from "./store";

export const game: { world: World | null; sound: Sound | null; net: Net | null } = { world: null, sound: null, net: null };
export const send = (m: ClientMessage) => game.net?.send(m);
export const click = () => game.sound?.play("click");

/** Seconds left in the current phase, smooth between two server messages. */
export function phaseLeft(): number {
  const s = ui().state, w = game.world;
  if (!s) return 0;
  const now = w ? w.serverNow() : s.now;
  return Math.max(0, s.phase === "round" ? s.timeLeft - Math.max(0, now - s.now) : s.phaseUntil - now);
}

let solo: typeof import("./solo") | null = null;
let joining = 0;
/** `alone`: no server, the game core runs in this page. */
export async function join(code: string, name: string, create: boolean, alone = false) {
  const turn = ++joining;
  game.net?.stop();
  setUi({ screen: "connecting", error: "", code, solo: alone, state: null, net: "ok", notes: [] });
  if (alone) {
    try { solo ??= await import("./solo"); } catch { leave(); setUi({ error: "assets" }); return; }
    if (turn !== joining) return; // left the page or joined another crew meanwhile
  }
  let attempts = 0;
  const open = (c: string) => {
    const net: Net = new Net(c, name, create, {
      message: (m) => game.world?.message(m),
      status: (s, tries) => {
        if (s !== "open") game.world?.input.unlock();
        setUi({ net: s === "open" ? "ok" : s, tries, ...(s === "open" ? {} : { table: null }) });
      },
      refused: (why) => {
        if (why === "exists" && create && attempts++ < 4) { open(newCode()); return; }
        leave(); setUi({ error: why });
      },
    }, alone ? solo!.soloSocket : undefined);
    game.net = net;
    if (game.world) game.world.net = net;
  };
  open(code);
}
export function leave() {
  joining++;
  game.net?.stop(); game.net = null;
  if (ui().solo) solo?.endSolo();
  forgetSession();
  game.world?.leave();
  const ready = ui().ready3d;
  resetUi(); setUi({ ready3d: ready });
}
export const canResume = () => savedSession();
/** The page is closed, the run may continue later. */
export function detach() { joining++; game.net?.stop(); game.net = null; }
