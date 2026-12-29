// Everything the account carries and the PC needs by itself is applied here: the memory folder and rules, the place
// weather questions use, and which free AI answers first. Runs at start, after signing in to the PC and after
// switching the account.
import { client, readJson } from "./rpc";
import { adoptPc } from "./lan-wake";
import { applyMemoryToPc } from "./memory-sync";
import { applyHomePlaceToPc } from "./home-place-sync";
import { applyAiChoiceToPc } from "./ai-choice-sync";

/** The PC's own wake address, kept on this device: later it can be woken in the Wi-Fi without the cloud. */
const rememberWake = async () => { if (client.status.phase !== "online" || client.status.auth !== "ok") return; const w = await client.call<{ suggestedMac?: string | null; adapters: { mac: string; ip?: string | null }[] }>("wol.info").catch(() => null); if (w?.suggestedMac) adoptPc(client.status.hello?.info.pcName ?? "PC", w.adapters.find((a) => a.mac === w.suggestedMac)); };
/** In the PC's own window: the PC learns which account is signed in here. From then on phones with the same account find it in the Wi-Fi, also without the cloud. */
const tellPcAccount = async () => {
  const s = readJson<{ user?: string; enc?: string }>("pgl.designAccount"); if (!client.status.me?.isLocal || !s?.user || !s.enc) return;
  await client.call("account.here", { user: s.user, enc: s.enc }).catch(() => { /* older companion */ });
};
/** Signs the two apply steps onto the connection. Returns the cleanup. */
export function startAccountAutoApply() {
  const run = () => { void applyMemoryToPc(); void applyHomePlaceToPc(); void applyAiChoiceToPc(); void rememberWake(); void tellPcAccount(); };
  if (client.status.auth === "ok") run();
  const off = client.on("authenticated", run);
  window.addEventListener("online", run);
  window.addEventListener("pgl-account", run);
  return () => {
    off();
    window.removeEventListener("online", run);
    window.removeEventListener("pgl-account", run);
  };
}
