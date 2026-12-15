import { describe, expect, it } from "vitest";
import { groupPending } from "./pending-groups";
import { GALLERY } from "./soundboard-gallery-data";
const P = (name: string, extra: object = {}) => ({ id: name, kind: "url" as const, name, size: 0, addedAt: "", ...extra });
describe("Gruppen im Soundboard", () => {
  it("nimmt Gruppe, sonst Galerie-Board, sonst Namen, sonst Weitere – größte Gruppe zuerst, Weitere zuletzt", () => {
    const g = groupPending([P("x", { group: "Fortnite" }), P("y", { url: GALLERY[0].sounds[0].url }), P("Discord Calling"), P("Discord Notification"), P("BRUH")]);
    expect(g.map((x) => x.name)).toEqual(["Discord", "Fortnite", GALLERY[0].title, "Weitere"]);
    expect(g[0].items).toHaveLength(2);
  });
});
