// "Alle Bereiche": what people use often is one tap away, the rest lies in the big groups – and nothing gets lost.
import { describe, expect, it } from "vitest";
import { HUBS, NAV_DIRECT, navItems } from "./nav";
import { OLD_TIDY_HIDDEN, sanitizePrefs, TIDY_HIDDEN } from "./prefs-core";
const all = navItems(), menu = all.filter((i) => !i.sub);
describe("menu", () => {
  it("shows the often used areas directly, not only the big groups", () => {
    for (const p of ["/", "/deck", "/assistant", "/tools", "/games", "/meine-spiele", "/friends", "/calendar", "/journal", "/media", "/deals", "/control", "/wake", "/remote", "/monitor", "/profiles", "/soundboard", "/profile", "/settings"]) expect(menu.some((i) => i.path === p), p).toBe(true);
    // Clear at a glance: full rows of four on the phone, six in all.
    expect(menu).toHaveLength(24);
    for (const g of new Set(menu.map((i) => i.group))) expect(menu.filter((i) => i.group === g).length % 4, g).toBe(0);
  });
  it("keeps every group page, after the single areas, and everything inside it stays reachable", () => {
    for (const [hub, inside] of Object.entries(HUBS)) {
      const h = menu.find((i) => i.path === hub)!; expect(h, hub).toBeTruthy();
      const same = menu.filter((i) => i.group === h.group && !(i.path in HUBS) && i.path !== "/settings"); expect(Math.max(...same.map((i) => menu.indexOf(i)))).toBeLessThan(menu.indexOf(h));
      for (const p of inside) expect(all.some((i) => i.path === p), p).toBe(true);
    }
  });
  it("shows them also to people whose saved settings still have the old suggestion – but keeps what somebody hid", () => {
    expect([...NAV_DIRECT].filter((p) => TIDY_HIDDEN.includes(p))).toEqual([]);
    const nav = (hidden: string[]) => sanitizePrefs({ nav: { order: [], hidden, bottom: ["/"], colors: false, uniform: true, collapsed: [], tidied: true } }).nav.hidden;
    expect(nav([...OLD_TIDY_HIDDEN])).toEqual([...TIDY_HIDDEN]);
    expect(nav([...OLD_TIDY_HIDDEN].reverse())).toEqual([...TIDY_HIDDEN]);
    expect(nav(["/friends", "/deals"])).toEqual(["/friends", "/deals"]);
  });
});
