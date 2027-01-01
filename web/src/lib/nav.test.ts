// "Alle Bereiche": what people use often is one tap away, the rest lies in the big groups – and nothing gets lost.
import { describe, expect, it } from "vitest";
import { HUBS, NAV_DIRECT, navItems } from "./nav";
import { OLD_TIDY_HIDDEN, sanitizePrefs, TIDY_HIDDEN } from "./prefs-core";
const all = navItems(), menu = all.filter((i) => !i.sub);
describe("menu", () => {
  it("shows the often used areas directly, not only the big groups", () => {
    for (const p of ["/", "/deck", "/assistant", "/tools", "/games", "/meine-spiele", "/minispiele", "/friends", "/deals", "/control", "/wake", "/remote", "/monitor", "/soundboard", "/streaming", "/files", "/devices", "/profile", "/settings"]) expect(menu.some((i) => i.path === p), p).toBe(true);
    // What the user marked as not needed (2026-12-31) stays out; everything is still in the group pages and the search.
    expect(menu).toHaveLength(23);
    for (const p of ["/calendar", "/play", "/media", "/audio", "/profiles", "/journal", "/rund-ums-spielen", "/mehr"]) expect(menu.some((i) => i.path === p), p).toBe(false);
  });
  it("keeps the group pages for the rest, and everything stays reachable", () => {
    for (const [hub, inside] of Object.entries(HUBS)) for (const p of [hub, ...inside]) expect(all.some((i) => i.path === p), p).toBe(true);
    for (const i of all.filter((x) => x.sub && !(x.path in HUBS))) expect(Object.values(HUBS).flat().includes(i.path) || ["/notizen", "/aufgaben", "/timer", "/rechner", "/helfer", "/kuerzel", "/wuerfel", "/wetter", "/fussball", "/weltuhr", "/skizze", "/mail", "/memory", "/kahoot", "/aim"].includes(i.path), i.path).toBe(true);
  });
  it("shows them also to people whose saved settings still have the old suggestion – but keeps what somebody hid", () => {
    expect([...NAV_DIRECT].filter((p) => TIDY_HIDDEN.includes(p))).toEqual([]);
    const nav = (hidden: string[], menu?: number) => sanitizePrefs({ nav: { order: [], hidden, bottom: ["/"], colors: false, uniform: true, collapsed: [], tidied: true, ...(menu ? { menu } : {}) } }).nav.hidden;
    expect(nav([...OLD_TIDY_HIDDEN])).toEqual([...TIDY_HIDDEN]);
    // An older mixture (seen on a real phone: friends were missing): the often used ones come back, the own choice stays.
    expect(nav(["/friends", "/deals", "/wiki"])).toEqual(["/wiki"]);
    // Hidden after the new menu: stays hidden.
    expect(nav(["/friends", "/deals"], 2)).toEqual(["/friends", "/deals"]);
  });
});
