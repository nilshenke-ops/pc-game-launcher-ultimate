// The sentences of the story film per language, as voice.py reads them. From web/: node absaufen-assets/film/texts.mjs <out.json>
import { build } from "esbuild"; import { mkdtempSync, writeFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { pathToFileURL, fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../src/absaufen/client/i18n/", import.meta.url)), dir = mkdtempSync(join(tmpdir(), "texts-")), out = {};
for (const lang of ["de", "en", "es", "es-419", "fr", "it", "ja", "pl", "pt-BR", "ru", "uk"]) {
  const file = join(dir, `${lang}.mjs`); await build({ entryPoints: [`${root}${lang}.ts`], bundle: true, format: "esm", outfile: file, logLevel: "error" });
  out[lang] = Object.values(await import(pathToFileURL(file).href)).find((x) => x?.film).film.scenes.map((s) => s.join(" "));
}
writeFileSync(process.argv[2] ?? "texts.json", JSON.stringify(out));
