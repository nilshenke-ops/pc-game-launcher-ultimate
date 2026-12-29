// Writes docs/ABSAUFEN-BALANCE.md: 10,000 trips for every way to play and a million games for every table, all on the
// real table modules. `npm run balance:absaufen`, about a minute and a half on four cores.
import { fork } from "node:child_process";
import { writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import {
  ADVANCE_RATIO, ALLIN, BACCARAT, BLACKJACK, BOILER, CANNON, CHESTS, CRABS, CRAPS, CROSSING, DICE, HELM, KENO, PART_IDS, PLINKO, POKER, ROULETTE, SLOTS, WAGES,
  chorePay, RISK, crossingFactor, depthFactor, minesFactor, partBill, towerFactor, type GameId,
} from "../shared/balance";
import { play, type Wish } from "./play";
import { EVEN, measure, STYLES, type Measured, type Style } from "./trip";
import { seededRng } from "./helpers";
import { de } from "../client/i18n/de";

const TRIPS = +(process.env.TRIPS ?? 10_000), GAMES = +(process.env.GAMES ?? 1_000_000), CREWS = [1, 3, 6], HARD: [string, number][] = [["Normal", 1], ["Schwer", 1.15], ["Extrem", 1.3]];
const only: Style = { ...STYLES.careful, work: 9, wage: 0, stake: 0, ofTill: 0 }, best: Style = { ...STYLES.planned, work: 0.95, wage: 0.02, stake: 0.6, ofTill: 1 }, bold: Style = { ...best, items: false };
const WAYS: [string, Style][] = [["vorsichtig", STYLES.careful], ["mutig", STYLES.daring], ["planvoll mit Gegenständen", STYLES.planned]];
const EXTRA: [string, Style][] = [["nur Jobs, kein Einsatz", only], ["alle Jobs, dann große Einsätze, ohne Gegenstände", bold], ["alles ausgereizt: Jobs, große Einsätze, Gegenstände", best]];

const choose = (n: number, k: number) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
const keno = (k: number) => (choose(5, k) * choose(35, 10 - k)) / choose(40, 10);
/** [name, table, choice, shown chance to win (0 = the table shows none), shown share that comes back] */
type Quote = [string, GameId, Wish, number, number];
const q = (name: string, g: GameId, w: Wish, p: number, f: number): Quote => [name, g, w, p, p * f];
const dice = (() => { let d = [1]; for (let i = 0; i < DICE.count; i++) { const n = new Array<number>(d.length + 6).fill(0); d.forEach((p, s) => { for (let f = 1; f <= 6; f++) n[s + f] += p / 6; }); d = n; } return d.reduce((a, p, s) => a + (s < DICE.middle ? p : 0), 0); })();
const mines = (m: number, k: number) => choose(25 - m, k) / choose(25, k);
const QUOTES: Quote[] = [
  ...[2, 5].map((f) => q(`Ausstieg bei ×${f}`, "boiler", { stop: f }, BOILER.edge / f, f)),
  q("Koralle", "cannon", { pick: 0 }, CANNON.coral / 24, CANNON.coralFactor), q("Perle", "cannon", { pick: 2 }, CANNON.pearl / 24, CANNON.pearlFactor),
  ["", "slots", {}, 1 - SLOTS.table[0][0], SLOTS.table.reduce((a, [p, f]) => a + p * f, 0)],
  ...CRABS.chances.map((p, i) => q(`Krabbe ${i + 1}`, "crabs", { pick: i }, p, CRABS.factors[i])),
  q("", "allin", {}, ALLIN.chance, ALLIN.factor),
  q("unter 28", "dice", { pick: 0 }, dice, DICE.sideFactor), q("genau 28", "dice", { pick: 2 }, 1 - 2 * dice, DICE.exactFactor),
  ...[1, 3].map((n) => q(`nach ${n}`, "chests", { stop: n }, (CHESTS.count - n) / CHESTS.count, CHESTS.factors[n - 1])),
  ["einfache Strategie", "blackjack", {}, 0, BLACKJACK.measured],
  q("Rot", "roulette", { pick: 37 }, 18 / 37, ROULETTE.half), q("Dutzend", "roulette", { pick: 43 }, 12 / 37, ROULETTE.third), q("eine Zahl", "roulette", { pick: 7 }, 1 / 37, ROULETTE.number),
  ["", "helm", {}, 0, HELM.fields.reduce((a, b) => a + b, 0) / 24],
  ...(["Crew", "Krake"] as const).map((n, i): Quote => [n, "baccarat", { pick: i }, BACCARAT.chances[i], BACCARAT.chances[i] * [BACCARAT.crew, BACCARAT.kraken][i] + BACCARAT.chances[2]]), q("Unentschieden", "baccarat", { pick: 2 }, BACCARAT.chances[2], BACCARAT.tie),
  ["sinnvoll gehalten", "poker", {}, 0, POKER.measured],
  ...[3, 6].map((n) => q(`${n} Spuren`, "crossing", { stop: n }, CROSSING.chance ** n, crossingFactor(n))),
  ["", "keno", { nums: [1, 9, 17, 25, 33] }, [2, 3, 4, 5].reduce((a, k) => a + keno(k), 0), [2, 3, 4, 5].reduce((a, k) => a + keno(k) * KENO.pays[k], 0)],
  ...[1, 3].map((n) => q(`Stockwerk ${n}`, "tower", { stop: n }, (2 / 3) ** n, towerFactor(n))),
  ["", "plinko", { pick: 1 }, 0, PLINKO.pays.reduce((a, f, k) => a + (f * choose(12, k)) / 4096, 0)],
  ...[33, 60].map((n) => q(`${n} %`, "depth", { pick: n }, n / 100, depthFactor(n))),
  q("", "craps", {}, CRAPS.chance, CRAPS.factor),
  ...([[3, 3], [5, 4]] as const).map(([m, k]) => q(`${m} Minen, ${k} Felder`, "mines", { pick: m, stop: k }, mines(m, k), minesFactor(m, k))),
];
const TABLES = (Object.keys(STYLES) as (keyof typeof STYLES)[]).flatMap((k) => STYLES[k].taste).concat([["slots", {}], ["keno", { nums: [1, 2, 3, 4, 5] }], ["plinko", { pick: 1 }]]).filter(([g], i, a) => a.findIndex(([x]) => x === g) === i).map(([g, w]) => EVEN.find(([x]) => x === g) ?? [g, w] as [GameId, Wish]);

interface Job { kind: "trip" | "risk" | "table" | "quote"; at: number[] }
const JOBS: Job[] = [
  ...WAYS.flatMap((_, w) => CREWS.flatMap((p) => HARD.map((_, h) => ({ kind: "trip" as const, at: [w, p, h] })))),
  ...EXTRA.flatMap((_, w) => CREWS.map((p) => ({ kind: "trip" as const, at: [w + WAYS.length, p, 0] }))),
  ...WAYS.flatMap((_, w) => CREWS.flatMap((p) => [1, 2].map((r) => ({ kind: "risk" as const, at: [w, p, r] })))),
  ...TABLES.map((_, i) => ({ kind: "table" as const, at: [i] })), ...QUOTES.map((_, i) => ({ kind: "quote" as const, at: [i] })),
];
function work(j: Job): unknown {
  if (j.kind === "trip") return measure([...WAYS, ...EXTRA][j.at[0]][1], j.at[1], HARD[j.at[2]][1], TRIPS);
  if (j.kind === "risk") return measure(WAYS[j.at[0]][1], j.at[1], 1, TRIPS, 1, j.at[2]).wins;
  if (j.kind === "table") return measure({ ...bold, taste: [TABLES[j.at[0]]], only: true }, 3, 1, TRIPS / 2).wins;
  const [, g, w] = QUOTES[j.at[0]], rng = seededRng(1000 + j.at[0]);
  let staked = 0, back = 0, wins = 0;
  for (let i = 0; i < GAMES; i++) { const [s, p] = play(g, rng, w); staked += s; back += p; if (p > s) wins++; }
  return [wins / GAMES, back / staked];
}

if (process.send) process.on("message", (i: number) => { process.send!([i, work(JOBS[i])]); });
else {
  const out: unknown[] = [], n = Math.min(4, availableParallelism()); let next = 0, done = 0;
  // the long ones first, so that nobody waits at the end
  const order = JOBS.map((_, i) => i).sort((a, b) => Number(JOBS[b].kind === "quote") - Number(JOBS[a].kind === "quote"));
  for (let k = 0; k < n; k++) {
    const c = fork(fileURLToPath(import.meta.url)), give = () => { if (next < order.length) c.send(order[next++]); else c.disconnect(); };
    c.on("message", ([i, r]: [number, unknown]) => { out[i] = r; give(); if (++done === JOBS.length) write(out); });
    give();
  }
}

function write(out: unknown[]) {
  const pc = (v: number, d = 1) => `${(v * 100).toFixed(d).replace(".", ",")} %`, get = (kind: Job["kind"], ...at: number[]) => out[JOBS.findIndex((j) => j.kind === kind && j.at.join() === at.join())], trip = (...at: number[]) => get("trip", ...at) as Measured, risky = (...at: number[]) => get("risk", ...at) as number;
  const share = (p: number, h: number) => WAYS.reduce((a, _, w) => a + trip(w, p, h).wins / Math.max(1e-6, trip(w, p, 0).wins), 0) / WAYS.length;
  const goal = ["15 bis 25 %", "30 bis 45 %", "45 bis 60 %"], thousands = (v: number) => v.toLocaleString("de-DE");
  const sum = (players: number) => Array.from({ length: 60 }, (_, i) => chorePay(1e6, 1, 1, players, i)).filter((x) => x > 20).reduce((a, b) => a + b, 0) / 1e6;
  const quotes = QUOTES.map(([name, , , p, back], i) => { const [w, b] = get("quote", i) as [number, number]; return `| ${de.games[QUOTES[i][1]][0]}${name && `, ${name}`} | ${p ? pc(p, 2) : "–"} | ${p ? pc(w, 2) : "–"} | ${pc(back, 2)} | ${pc(b, 2)} |`; });
  const tables = TABLES.map(([g], i) => [g, get("table", i) as number] as const).sort((a, b) => b[1] - a[1]);
  const md = `# ABSAUFEN! – Balance

Erzeugt mit \`npm run balance:absaufen\` (Ordner \`web\`). Nicht von Hand ändern.

## Was gerechnet wird

${thousands(TRIPS)} Fahrten je Zeile, mit den echten Tischmodulen des Servers, den echten Preisen, Gegenständen, Aufträgen, Löhnen und Rechnungen aus \`web/src/absaufen/shared/balance.ts\`. Jede Person hat 300 Sekunden je Runde, läuft zwischen den Tischen, arbeitet und spielt an den Tischen, die in den offenen Hallen wirklich stehen (mit den Einsatzgrenzen der Hallen). Nicht enthalten: Reden, Umfallen, Ereignisse, geheime Räume und Nebenaufgaben. Echte Crews liegen deshalb je nach Absprache darüber oder darunter.

- **vorsichtig:** erst arbeiten, dann eine Person mit kleinen Einsätzen an ruhigen Tischen, keine Gegenstände
- **mutig:** arbeiten, dann ein großer Einsatz nach dem anderen an riskanten Tischen, keine Gegenstände
- **planvoll:** arbeiten, mittlere Einsätze, Aufträge, Marken für nützliche Gegenstände, Anzugteile auslösen

Die drei Spielweisen sind Annahmen über Menschen, keine Messung an echten Crews. Kleine Änderungen daran verschieben die Werte deutlich, bei der vorsichtigen Crew schon ein um einen Prozentpunkt kleinerer Einsatz.

## Geschaffte Fahrten

| Spielweise | Personen | Ziel Normal | Normal | Schwer | Extrem | Verloren in Abschnitt 1 (Normal) |
|---|---|---|---|---|---|---|
${WAYS.flatMap(([name], w) => CREWS.map((p) => `| ${name} | ${p} | ${goal[w]} | ${HARD.map((_, h) => pc(trip(w, p, h).wins)).join(" | ")} | ${pc(trip(w, p, 0).first)} |`)).join("\n")}

Ziel für Schwer ist etwa die Hälfte von Normal, für Extrem etwa ein Viertel. Die Steigerung der Rechnungen ist dafür je Crewgröße einzeln eingestellt (\`HARD\` in \`balance.ts\`). Im Mittel über die drei Spielweisen bleiben Schwer ${CREWS.map((p) => `${pc(share(p, 1), 0)} (${p} P.)`).join(", ")}, Extrem ${CREWS.map((p) => `${pc(share(p, 2), 0)} (${p} P.)`).join(", ")} von Normal.

### Risikostufen (Schwierigkeit Normal)

Die Regel „Risiko“ hebt die Rechnungen und die Höchsteinsätze an (Hoch: Rechnungen × ${String(RISK[1].bill).replace(".", ",")}, Grenzen × ${String(RISK[1].limit).replace(".", ",")}; Extrem: × ${String(RISK[2].bill).replace(".", ",")} und × ${RISK[2].limit}). Jobs, Vorschuss und Pfandpresse zahlen wie bei Normal, die Gewinnchancen der Tische sind dieselben. Die Spielweisen setzen hier wie bei Normal denselben Anteil der Rechnung.

| Spielweise | Personen | Normal | Hoch | Extrem |
|---|---|---|---|---|
${WAYS.flatMap(([name], w) => CREWS.map((p) => `| ${name} | ${p} | ${pc(trip(w, p, 0).wins)} | ${[1, 2].map((r) => pc(risky(w, p, r))).join(" | ")} |`)).join("\n")}

### Bezahlte Rechnungen je Runde (Normal, 3 Personen)

| Spielweise | ${Array.from({ length: 12 }, (_, i) => i + 1).join(" | ")} |
|---|${"---|".repeat(12)}
${WAYS.map(([name], w) => `| ${name} | ${trip(w, 3, 0).perRound.map((x) => pc(x, 0)).join(" | ")} |`).join("\n")}

## Keine sichere Strategie

| Versuch | ${CREWS.map((p) => (p === 1 ? "1 Person" : `${p} Personen`)).join(" | ")} |
|---|---|---|---|
${EXTRA.map(([name], w) => `| ${name} | ${CREWS.map((p) => pc(trip(w + WAYS.length, p, 0).wins)).join(" | ")} |`).join("\n")}

Warum Jobs allein nie reichen: Jeder Job senkt den Lohn des nächsten in dieser Runde um ${pc(1 - WAGES.tired, 0)}. Unendlich viele Jobs brächten ${[1, 3, 6].map((p) => `${pc(sum(p), 0)} (${p} P.)`).join(", ")} der Rechnung, dazu ${pc(ADVANCE_RATIO, 0)} Vorschuss. Alle Anzugteile einer Crew zusammen decken einmalig ${[1, 3, 6].map((p) => `${pc(PART_IDS.reduce((a, x) => a + partBill(x, p), 0) * p, 0)} (${p} P.)`).join(", ")} einer Rechnung.

Wer pleite ist, bekommt je Job mindestens ${pc(WAGES.floor, 0)} des vollen Lohns, bis wieder ${pc(WAGES.broke, 0)} der Rechnung in der Kasse liegen. Das dauert höchstens eine Minute (Test in \`balance.test.ts\`).

## Kein Tisch ist allen überlegen

${thousands(TRIPS / 2)} Fahrten je Tisch, 3 Personen, alle Jobs und große Einsätze, ohne Gegenstände, und nur dieser eine Tisch steht auf dem Schiff. Im Spiel stehen je Runde nur ausgeloste Tische, und kein Tisch kommt in allen Abschnitten vor.

| Tisch | geschaffte Fahrten |
|---|---|
${tables.map(([g, v]) => `| ${de.games[g][0]} | ${pc(v)} |`).join("\n")}

„Alle Mann!“ zahlt als einziger Tisch mehr aus, als er einnimmt (110 %). Er geht nur einmal je Runde und nur, wenn alle gemeinsam drücken.

## Quoten: angezeigt und gemessen

${thousands(GAMES)} Spiele je Zeile auf den Tischmodulen des Servers. „–“: Der Tisch zeigt keine einzelne Gewinnchance, sondern den Anteil, der zurückkommt.

| Einsatz | Chance angezeigt | gemessen | Rückzahlung angezeigt | gemessen |
|---|---|---|---|---|
${quotes.join("\n")}
`;
  writeFileSync(process.env.OUT ?? "../docs/ABSAUFEN-BALANCE.md", md);
}
