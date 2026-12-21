import { describe, expect, it } from "vitest";
import { fmtDuration, validCallMsg } from "./friend-call";

const offer = { a: "call", k: "offer", n: "Nils", c: "ABC234", id: "lq1abc23", sdp: "v=0\r\no=- 1 2 IN IP4 0.0.0.0\r\n" };
describe("friend call messages", () => {
  it("accepts well-formed offer, answer and the short messages", () => {
    expect(validCallMsg(offer)).toBe(true);
    expect(validCallMsg({ ...offer, k: "answer" })).toBe(true);
    for (const k of ["end", "decline", "busy"]) expect(validCallMsg({ a: "call", k, n: "x", c: "ABC234", id: "lq1abc23" })).toBe(true);
  });
  it("refuses anything else", () => {
    expect(validCallMsg({ ...offer, sdp: undefined })).toBe(false);          // an offer needs a description
    expect(validCallMsg({ ...offer, sdp: "hello" })).toBe(false);
    expect(validCallMsg({ ...offer, sdp: "v=0" + "x".repeat(6000) })).toBe(false);
    expect(validCallMsg({ ...offer, k: "boom" })).toBe(false);
    expect(validCallMsg({ ...offer, c: "bad" })).toBe(false);
    expect(validCallMsg({ ...offer, id: "A B" })).toBe(false);
    expect(validCallMsg({ a: "call", k: "end", n: "x", c: "ABC234", id: "lq1abc23", sdp: "v=0" })).toBe(false);
  });
  it("shows the length of a call", () => {
    expect(fmtDuration(0)).toBe("0:00");
    expect(fmtDuration(65_000)).toBe("1:05");
    expect(fmtDuration(-5)).toBe("0:00");
  });
});
