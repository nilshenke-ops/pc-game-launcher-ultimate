import { describe, expect, it } from "vitest";
import { whyNot, type Facts } from "./why-not";
const ok: Facts = { net: true, cloud: true, user: "nils", pc: { name: "GAMING", seen: 60_000 }, phase: "offline", cloudLink: "waiting", auth: "none", lan: "search", wifi: true };
const first = (f: Partial<Facts>) => { const l = whyNot({ ...ok, ...f }); return l.find((x) => x.state === "bad") ?? l.find((x) => x.state === "wait")!; };
describe("Warum verbindet es nicht?", () => {
  it("nennt genau den ersten Grund", () => {
    expect(first({ net: false }).id).toBe("net"); expect(first({ cloud: false }).id).toBe("cloud"); expect(first({ user: null }).id).toBe("account");
    expect(first({ pc: null }).text).toContain("nicht mit deinem Konto");
    const off = first({ pc: { name: "GAMING", seen: 16 * 3_600_000 } }); expect(off.id).toBe("pc"); expect(off.text).toContain("GAMING"); expect(off.fix).toBe("wake");
  });
  it("der PC ist an, kommt aber nicht in die Cloud-Verbindung", () => { const x = first({}); expect(x.id).toBe("way"); expect(x.text).toContain("Unterwegs über die Cloud erreichbar"); });
  it("sagt bei Erfolg alles grün, und unbekannt ist nicht rot", () => {
    expect(whyNot({ ...ok, phase: "online", auth: "ok", cloudLink: undefined }).every((x) => x.state === "ok")).toBe(true);
    expect(whyNot({ ...ok, pc: undefined }).find((x) => x.id === "pc")!.state).toBe("wait");
    expect(first({ phase: "online", auth: "revoked", cloudLink: undefined }).id).toBe("auth");
  });
});
