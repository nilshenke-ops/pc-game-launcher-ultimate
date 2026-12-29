// "Mit Code anmelden": hands the account of a signed-in device to another one (cloud-account-worker/src/handover.js). The code never reaches the cloud.
import { cloudCall } from "./cloud-sync";
import { cloudHandTake } from "./cloud-account";
import { openBlob, sealBlob } from "./cloud-seal";
import { session, signInWithKeys } from "./design-account";
import { sha256, toHex, utf8 } from "./sha256";
import { t } from "./i18n";

const ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";                                    // 32 signs, none that looks like another
/** What somebody typed: spaces, dashes and small letters do not matter. */
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z2-9]/g, "").slice(0, 12);
export const showCode = (c: string) => c.match(/.{1,4}/g)?.join("-") ?? "";
const idOf = (code: string) => toHex(sha256(utf8("nexus-hand-id:" + code))).slice(0, 32);
async function keyOf(code: string) {
  const base = await crypto.subtle.importKey("raw", utf8(code) as BufferSource, "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: utf8("nexus-hand-v1") as BufferSource, iterations: 250_000 }, base, 256));
  let s = ""; for (const b of bits) s += String.fromCharCode(b); return btoa(s);
}
export async function makeCode(): Promise<{ code: string; until: number }> {
  const s = session(); if (!s?.cloud) throw new Error(t("Dafür musst du mit deinem Cloud-Konto angemeldet sein."));
  const code = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => ABC[b % 32]).join("");
  await cloudCall("handput", { id: idOf(code), box: await sealBlob(await keyOf(code), JSON.stringify({ user: s.user, auth: s.auth, enc: s.enc })) });
  return { code, until: Date.now() + 600_000 };
}
export async function signInByCode(typed: string): Promise<string> {
  const code = cleanCode(typed); if (code.length !== 12) throw new Error(t("Der Code hat 12 Zeichen."));
  const k = JSON.parse(await openBlob(await keyOf(code), await cloudHandTake(idOf(code)))) as { user: string; auth: string; enc: string };
  await signInWithKeys(k); return k.user;
}
