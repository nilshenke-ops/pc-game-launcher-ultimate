// All short texts, parsed once.
import { UI } from "./ui";
import { WORLD } from "./world";
export const TEXTS: Record<string, [string, string]> = {};
for (const line of (WORLD + UI).split("\n")) { if (!line) continue; const [k, de, en] = line.split("|"); TEXTS[k] = [de, en]; }
