// The account-free PC link at the cloud (cloud-account-worker/src/link.js): who owns a PC name, and which devices are put through.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JS module of the Worker
import { PcLink } from "../../../cloud-account-worker/src/link.js";

function make() {
  const store = new Map<string, unknown>();
  const ctx = { storage: { get: async (k: string) => store.get(k), put: async (k: string, v: unknown) => { store.set(k, v); } }, setWebSocketAutoResponse() { /* not needed */ } };
  return new PcLink(ctx, {});
}
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const PC = "0123456789abcdef0123456789abcdef";

describe("PC link without an account", () => {
  it("the first PC owns the name, another secret is refused, devices need the announced key", async () => {
    const l = make();
    const key = "k".repeat(43), secret = "s".repeat(43);
    const pc = { role: "companion", pc: PC };
    expect(await l.pcAuth(pc, { t: "auth", id: PC, secret, key: await sha(key) })).toBe(true);
    expect(await l.pcAuth(pc, { t: "auth", id: PC, secret: "x".repeat(43), key: await sha("y".repeat(43)) })).toBe(false);
    expect(await l.pcAuth(pc, { t: "auth", id: "f".repeat(32), secret, key: await sha(key) })).toBe(false);
    const dev = { role: "client", pc: PC };
    expect(await l.pcAuth(dev, { type: "link-auth", token: key })).toBe(true);
    expect(await l.pcAuth(dev, { type: "link-auth", token: "z".repeat(43) })).toBe(false);
    // The PC renews the device key: the old one stops working.
    const key2 = "n".repeat(43);
    expect(await l.pcAuth(pc, { t: "auth", id: PC, secret, key: await sha(key2) })).toBe(true);
    expect(await l.pcAuth(dev, { type: "link-auth", token: key })).toBe(false);
    expect(await l.pcAuth(dev, { type: "link-auth", token: key2 })).toBe(true);
  });
  it("a device cannot get in before the PC was ever there", async () => {
    expect(await make().pcAuth({ role: "client", pc: PC }, { type: "link-auth", token: "k".repeat(43) })).toBe(false);
  });
});
