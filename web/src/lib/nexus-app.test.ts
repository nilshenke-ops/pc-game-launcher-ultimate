
import { describe as d5, expect as e5, it as i5 } from "vitest";
import { cannotPick } from "./nexus-app";
d5("Bild auswählen in der App", () => {
  i5("nur die App vor 1.5.0 kann keine Dateien wählen (versionCode unter 8)", () => {
    e5(cannotPick({ versionCode: () => 7 })).toBe(true); e5(cannotPick({ versionCode: () => 8 })).toBe(false); e5(cannotPick(undefined)).toBe(false);
  });
});
