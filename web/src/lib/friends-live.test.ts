import { describe, expect, it } from "vitest";
import { addFriendTo, parseFriend, validMsg } from "./friends-live";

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
    const full = Array.from({ length: 20 }, (_, i) => ({ code: `AAAA${"ABCDEFGHJKLMNPQRSTUV"[i]}A`, name: "x", added: 0 }));
    expect(addFriendTo(full, { code: "ZZZZZZ", name: "" }, "OWN234").error).toBeTruthy();
  });
  it("accepts only well-formed messages", () => {
    expect(validMsg({ a: "st", n: "Nils", act: null })).toBe(true);
    expect(validMsg({ a: "st", n: "Nils", act: { game: "chess", room: "ABC234", players: 2 } })).toBe(true);
    expect(validMsg({ a: "st", n: "Nils", act: { game: "chess", room: "<script>", players: 2 } })).toBe(false);
    expect(validMsg({ a: "inv", n: "Nils", c: "ABC234", room: "XYZ789", g: "chess" })).toBe(true);
    expect(validMsg({ a: "inv", n: "Nils", c: "ABC234", room: "bad", g: "chess" })).toBe(false);
    expect(validMsg({ a: "boom" })).toBe(false);
    expect(validMsg(null)).toBe(false);
  });
});
