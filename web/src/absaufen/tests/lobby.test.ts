// In the lobby everybody has a place of their own.
import { expect, it } from "vitest";
import { setup } from "./helpers";

type Inner = { players: Map<string, { body: { x: number; z: number } }>; toLobby?(): void };
it("six people stand side by side, nobody inside somebody else", () => {
  const g = setup(6), at = [...(g.room as unknown as Inner).players.values()].map((p) => p.body);
  expect(at).toHaveLength(6);
  for (const a of at) for (const b of at) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.6);
});
