import { describe, expect, it } from "vitest";
import { channelCode, parseChannel, proofOf } from "./voice-room";
import { validMsg } from "./friends-live";
describe("Sprachkanal", () => {
  const c = { room: "ABCDEF", key: "GHJKLMNPQR", name: "Nils & Co" };
  it("Link und Code lassen sich wieder lesen, Unsinn nicht", () => {
    expect(parseChannel(`https://x.test/#/friends?tab=live&voice=${channelCode(c)}&n=${encodeURIComponent(c.name)}`)).toEqual(c);
    expect(parseChannel("abcdef ghjklmnpqr", "Ben")).toEqual({ ...c, name: "Ben" });
    for (const x of ["ABCDEF", "https://x.test", "ABCDEFGHJKLMNPQ0", ""]) expect(parseChannel(x), x).toBeNull();
  });
  it("die Signatur hängt an Schlüssel, Plätzen und Inhalt", () => {
    const p = proofOf(c.key, "o", "1", 0, 1, "v=0 a"); expect(p).toMatch(/^[0-9a-f]{64}$/);
    for (const q of [proofOf("GHJKLMNPQS", "o", "1", 0, 1, "v=0 a"), proofOf(c.key, "a", "1", 0, 1, "v=0 a"), proofOf(c.key, "o", "1", 1, 0, "v=0 a"), proofOf(c.key, "o", "1", 0, 1, "v=0 b")]) expect(q).not.toBe(p);
  });
  it("Einladungen werden geprüft", () => { expect(validMsg({ a: "vc", n: "N", c: "ABCDEF", v: channelCode(c), o: "Nils" })).toBe(true); expect(validMsg({ a: "vc", n: "N", c: "ABCDEF", v: "zu kurz", o: "Nils" })).toBe(false); });
});
