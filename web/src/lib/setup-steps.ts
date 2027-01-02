// The guided setup: what is done, what comes next. Decided only from what is really the case on this device.
export type SetupId = "account" | "pc" | "ring" | "friends";
export interface SetupFacts { account: string | null; /** connected right now */ pc: boolean; /** was connected once, or may be by the account */ paired: boolean; ring: boolean; ringProblem: string | null; friends: number; skipped: string[] }
export interface SetupStep { id: SetupId; /** wait = prepared, but the PC is off right now; no = not possible on this device */ state: "ok" | "todo" | "skip" | "wait" | "no" }
export const SETUP_IDS: SetupId[] = ["account", "pc", "ring", "friends"];
export function setupSteps(f: SetupFacts): { steps: SetupStep[]; next: SetupId | null } {
  const skip = (id: SetupId, s: SetupStep["state"]): SetupStep => ({ id, state: s === "todo" && f.skipped.includes(id) ? "skip" : s });
  const steps = [skip("account", f.account ? "ok" : "todo"), skip("pc", f.pc ? "ok" : f.paired ? "wait" : "todo"), skip("ring", f.ring ? "ok" : f.ringProblem ? "no" : "todo"), skip("friends", f.friends ? "ok" : "todo")];
  return { steps, next: steps.find((s) => s.state === "todo")?.id ?? null };
}
