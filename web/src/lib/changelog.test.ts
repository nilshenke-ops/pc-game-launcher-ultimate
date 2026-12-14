import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The release workflow refuses to publish when CHANGELOG.md has no "## <VERSION> " line for the current VERSION.
describe("changelog", () => {
  const root = join(__dirname, "..", "..", "..");
  it("has an entry for the current VERSION at the start of a line", () => {
    const v = readFileSync(join(root, "VERSION"), "utf8").trim();
    const log = readFileSync(join(root, "CHANGELOG.md"), "utf8");
    expect(log.split("\n").some((l) => l.startsWith(`## ${v} `))).toBe(true);
    expect(log).toContain("Format: `## MAJOR.MINOR.PATCH – Datum`");
    // …and the entry needs at least one "- item" under "### Neu", "### Verbessert" or "### Behoben"
    const lines = log.split("\n"), start = lines.findIndex((l) => l.startsWith(`## ${v} `));
    let sec = false, items = 0;
    for (const l of lines.slice(start + 1)) {
      if (l.startsWith("## ")) break;
      if (l.startsWith("### ")) sec = ["neu", "verbessert", "behoben"].includes(l.slice(4).trim().toLowerCase());
      else if (sec && l.startsWith("- ")) items++;
    }
    expect(items).toBeGreaterThan(0);
  });
});
