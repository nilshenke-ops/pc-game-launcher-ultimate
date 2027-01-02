import { describe, expect, it } from "vitest";
import { ringFrom, sealPush, validRing } from "./ring";
// @ts-expect-error plain JS module of the worker
import { handleRing, resetRing } from "../../../cloud-account-worker/src/ring.js";
// @ts-expect-error plain JS module of the worker
import { encryptPayload } from "../../../cloud-account-worker/src/push.js";
const b64u = (b: ArrayBuffer | Uint8Array) => Buffer.from(b as Uint8Array).toString("base64url");
async function phone() {
  const ua = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  return { e: "https://fcm.googleapis.com/fcm/send/abc", p: b64u(await crypto.subtle.exportKey("raw", ua.publicKey)), a: b64u(crypto.getRandomValues(new Uint8Array(16))) };
}
const keysEnv = async () => {
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const row = { pub: b64u(await crypto.subtle.exportKey("raw", pair.publicKey)), priv: JSON.stringify(await crypto.subtle.exportKey("jwk", pair.privateKey)) };
  const s = { bind: () => s, first: async () => row, run: async () => ({}) };
  return { ALLOWED_ORIGINS: "*", DB: { prepare: () => s, batch: async () => [] } };
};
const post = (body: unknown) => new Request("https://w.test/api/play/ring", { method: "POST", body: JSON.stringify(body), headers: { "cf-connecting-ip": "1.2.3.4" } });
describe("Klingeln bei geschlossener Seite", () => {
  it("verschlüsselt auf dem Gerät genauso wie der geprüfte Weg der Cloud", async () => {
    const r = await phone(), eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]), salt = crypto.getRandomValues(new Uint8Array(16));
    expect(b64u(await sealPush(r, "Hallo Ben", { eph, salt }))).toBe(b64u(await encryptPayload({ p256dh: r.p, auth: r.a }, "Hallo Ben", { eph, salt })));
  });
  it("nimmt nur Adressen der großen Push-Dienste an", async () => {
    const r = await phone(); expect(validRing(r)).toBe(true);
    for (const e of ["http://fcm.googleapis.com/x", "https://evil.test/x", "https://fcm.googleapis.com.evil.test/x", "https://192.168.1.1/x"]) expect(validRing({ ...r, e }), e).toBe(false);
    expect(validRing({ ...r, p: "kurz" })).toBe(false); expect(validRing(null)).toBe(false);
  });
  it("die Cloud leitet nur weiter: fremde Ziele nie, zu viele Anrufe werden gebremst, Abgelaufenes gemeldet", async () => {
    const env = await keysEnv(), sent: { url: string; h: Record<string, string>; n: number }[] = []; let status = 201; resetRing();
    const f = async (url: string, o: { headers: Record<string, string>; body: Uint8Array }) => { sent.push({ url, h: o.headers, n: o.body.length }); return new Response(null, { status }); };
    const go = (b: unknown) => handleRing(post(b), env, new URL("https://w.test/api/play/ring"), f) as Promise<Response>, b = b64u(new Uint8Array(200));
    expect((await go({ e: "https://fcm.googleapis.com/x", b, ttl: 45 })).status).toBe(200);
    expect(sent[0].h.TTL).toBe("45"); expect(sent[0].h.Authorization).toMatch(/^vapid t=/); expect(sent[0].n).toBe(200);
    expect((await go({ e: "https://evil.test/x", b, ttl: 45 })).status).toBe(400); expect((await go({ e: "https://fcm.googleapis.com/x", b: "!", ttl: 45 })).status).toBe(400); expect(sent.length).toBe(1);
    status = 410; expect((await go({ e: "https://fcm.googleapis.com/x", b, ttl: 45 })).status).toBe(410); status = 201;
    let last = 0; for (let i = 0; i < 40; i++) last = (await go({ e: "https://fcm.googleapis.com/x", b, ttl: 45 })).status; expect(last).toBe(429);
    const k = await handleRing(new Request("https://w.test/api/play/ringkey"), env, new URL("https://w.test/api/play/ringkey"), f) as Response; expect((await k.json() as { publicKey: string }).publicKey.length).toBe(87);
  });
  it("liest gespeicherte Nachrichten der Klingel, Unsinn nicht", () => {
    expect(ringFrom({ k: "chat", n: "Ben", c: "ABCDEF", id: "abcdefgh12", x: "Hi" })).toMatchObject({ a: "chat", x: "Hi" });
    expect(ringFrom({ k: "chat", n: "Ben", c: "0", id: "abcdefgh12", x: "Hi" })).toBeNull(); expect(ringFrom({ k: "call", n: "Ben", c: "ABCDEF" })).toBeNull();
  });
});
