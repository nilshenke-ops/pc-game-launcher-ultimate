import { describe, expect, it } from "vitest";
import { CHAT_MAX, cleanText, markSent, newMsgId, pendingFor, pushMsg, TEXT_MAX, validMsgId, type ChatBox } from "./friend-chat";

const msg = (id: string, at: number, mine = false, st?: "p" | "s") => ({ id, mine, x: "hi " + id, at, ...(st ? { st } : {}) });

describe("friend chat", () => {
  it("cleans text: no control characters, one line, at most 500 characters", () => {
    expect(cleanText("  hallo\n\tWelt \u0007 ")).toBe("hallo Welt");
    expect(cleanText("a".repeat(900)).length).toBe(TEXT_MAX);
    expect(cleanText(null)).toBe("");
    expect(cleanText("<b>x</b>")).toBe("<b>x</b>"); // shown as text by React, never as HTML
  });
  it("makes valid, different ids", () => {
    const a = newMsgId(1_700_000_000_000, () => 0.1), b = newMsgId(1_700_000_000_000, () => 0.7);
    expect(validMsgId(a)).toBe(true);
    expect(a).not.toBe(b);
    expect(validMsgId("x")).toBe(false);
    expect(validMsgId("A B")).toBe(false);
    expect(validMsgId(5)).toBe(false);
  });
  it("keeps messages in time order and ignores a repeated id", () => {
    let box: ChatBox = {};
    box = pushMsg(box, "ABC234", "Max", msg("aaaaaa", 20));
    box = pushMsg(box, "ABC234", "Max", msg("bbbbbb", 10));
    expect(box.ABC234.m.map((m) => m.id)).toEqual(["bbbbbb", "aaaaaa"]);
    expect(pushMsg(box, "ABC234", "Max", msg("aaaaaa", 99))).toBe(box); // same object: nothing changed
    expect(box.ABC234.n).toBe("Max");
  });
  it("keeps only the last 100 messages", () => {
    let box: ChatBox = {};
    for (let i = 0; i < CHAT_MAX + 20; i++) box = pushMsg(box, "ABC234", "Max", msg("m" + String(i).padStart(5, "0"), i));
    expect(box.ABC234.m).toHaveLength(CHAT_MAX);
    expect(box.ABC234.m[0].id).toBe("m00020");
  });
  it("sends what waits when the friend comes online", () => {
    let box: ChatBox = {};
    box = pushMsg(box, "ABC234", "Max", msg("aaaaaa", 1, true, "p"));
    box = pushMsg(box, "ABC234", "Max", msg("bbbbbb", 2, false));
    box = pushMsg(box, "ABC234", "Max", msg("cccccc", 3, true, "p"));
    expect(pendingFor(box, "ABC234").map((m) => m.id)).toEqual(["aaaaaa", "cccccc"]); // only own, oldest first
    box = markSent(box, "ABC234", "aaaaaa");
    expect(pendingFor(box, "ABC234").map((m) => m.id)).toEqual(["cccccc"]);
    expect(pendingFor(box, "ZZZZZZ")).toEqual([]);
  });
});
