import { describe, expect, it } from "vitest";
import { addFriendTo, liRoom, parseFriend, validMsg } from "./friends-live";

describe("friends live", () => {
  it("reads a code or a friend link", () => {
    expect(parseFriend("abc234")).toEqual({ code: "ABC234", name: "" });
    expect(parseFriend("https://x.io/#/friends?tab=live&add=XYZ789&n=Nils%20K")).toEqual({ code: "XYZ789", name: "Nils K" });
    expect(parseFriend("ABC10")).toBeNull();
    expect(parseFriend("hello world")).toBeNull();
    expect(parseFriend("ABC0O1")).toBeNull(); // 0, O and 1 are not in the alphabet
  });
  it("adds, renames and refuses", () => {
    let r = addFriendTo([], { code: "ABC234", name: "Max" }, "OWN234", 1);
    expect(r.list).toEqual([{ code: "ABC234", name: "Max", added: 1 }]);
    r = addFriendTo(r.list, { code: "ABC234", name: "Maxi" }, "OWN234");
    expect(r.list[0].name).toBe("Maxi");
    expect(addFriendTo([], { code: "OWN234", name: "" }, "OWN234").error).toBeTruthy();
    const full = Array.from({ length: 40 }, (_, i) => ({ code: `AAA${"ABCDEFGHJKLMNPQRSTUV"[i % 20]}${"ABCDEFGHJKLMNPQRSTUV"[i >> 1 > 19 ? 0 : Math.floor(i / 20)]}A`, name: "x", added: 0 }));
    expect(addFriendTo(full, { code: "ZZZZZZ", name: "" }, "OWN234").error).toBeTruthy();
  });
  it("accepts only well-formed messages", () => {
    expect(validMsg({ a: "st", n: "Nils", act: null })).toBe(true);
    expect(validMsg({ a: "st", n: "Nils", act: { game: "chess", room: "ABC234", players: 2 } })).toBe(true);
    expect(validMsg({ a: "st", n: "Nils", act: { game: "chess", room: "<script>", players: 2 } })).toBe(false);
    expect(validMsg({ a: "inv", n: "Nils", c: "ABC234", room: "XYZ789", g: "chess" })).toBe(true);
    expect(validMsg({ a: "inv", n: "Nils", c: "ABC234", room: "bad", g: "chess" })).toBe(false);
    expect(validMsg({ a: "boom" })).toBe(false);
    expect(validMsg({ a: "ty", c: "ABC234" })).toBe(true);
    expect(validMsg({ a: "dl", k: "q", c: "ABC234", id: "lq1abc23" })).toBe(true);
    expect(validMsg({ a: "dl", k: "o", c: "ABC234", id: "lq1abc23" })).toBe(false);
    expect(validMsg({ a: "dl", k: "o", c: "ABC234", id: "lq1abc23", sdp: "v=0" + "a".repeat(9000) })).toBe(false);
    expect(validMsg(null)).toBe(false);
  });
  it("accepts an invite to any online game, but not to an unknown one", () => {
    expect(validMsg({ a: "inv", n: "Nils", c: "ABC234", room: "XYZ789", g: "ttt" })).toBe(true);
    expect(validMsg({ a: "inv", n: "Nils", c: "ABC234", room: "XYZ789", g: "c4" })).toBe(true);
    expect(validMsg({ a: "inv", n: "Nils", c: "ABC234", room: "XYZ789", g: "tetris" })).toBe(false);
    expect(validMsg({ a: "inv", n: "Nils", c: "ABC234", room: "XYZ789", g: "../x" })).toBe(false);
  });
  it("accepts a well-formed chat message only", () => {
    const ok = { a: "chat", n: "Nils", c: "ABC234", id: "lq1abc23", x: "Hallo!" };
    expect(validMsg(ok)).toBe(true);
    expect(validMsg({ ...ok, x: "" })).toBe(false);
    expect(validMsg({ ...ok, x: "a".repeat(601) })).toBe(false);
    expect(validMsg({ ...ok, c: "bad" })).toBe(false);
    expect(validMsg({ ...ok, id: "A B" })).toBe(false);
    expect(validMsg({ ...ok, id: undefined })).toBe(false);
  });
});


describe("lichess rooms", () => {
  it("is the same room for any spelling and a valid code", () => {
    expect(liRoom("Magnus")).toBe(liRoom(" magnus "));
    expect(liRoom("Magnus")).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    expect(liRoom("Magnus")).not.toBe(liRoom("Hikaru"));
  });
  it("accepts the optional code and lichess name in a status message", () => {
    expect(validMsg({ a: "st", n: "x", act: null, c: "ABC234", li: "Magnus" })).toBe(true);
    expect(validMsg({ a: "st", n: "x", act: null, li: "bad name!" })).toBe(false);
  });
});
