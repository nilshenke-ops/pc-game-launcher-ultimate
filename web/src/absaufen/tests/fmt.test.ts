import { describe, expect, it } from "vitest";
import { fmt } from "../client/i18n";

describe("sentences with amounts", () => {
  it("do not end in two dots", () => {
    expect(fmt("Ihr habt {a}. Weiter.", { a: "5 Mio." })).toBe("Ihr habt 5 Mio. Weiter.");
    expect(fmt("Ihr habt {a}.", { a: "900" })).toBe("Ihr habt 900.");
    expect(fmt("Ihr habt {a} dabei", { a: "5 Mio." })).toBe("Ihr habt 5 Mio. dabei");
  });
});
