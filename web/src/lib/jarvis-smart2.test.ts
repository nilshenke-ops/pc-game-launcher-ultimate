// Questions that used to land in the wrong drawer (found by asking the real JARVIS, 2026-12-31), small sums, recipes, follow-ups, and thinking on after 20 seconds.
import { beforeEach, describe, expect, it, vi } from "vitest";
const store = new Map<string, string>(); const mem = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k), get length() { return store.size; }, key: (i: number) => [...store.keys()][i] ?? null, clear: () => store.clear() };
vi.stubGlobal("window", { localStorage: mem, sessionStorage: mem }); vi.stubGlobal("localStorage", mem);
vi.mock("./cloud-account", async (o) => ({ ...(await o<object>()), cloudApi: () => "https://cloud.test" }));
const { playtimeIntent } = await import("./playtime");
const { siteIntent } = await import("./jarvis");
const { answerOffline } = await import("./assistant-offline");
const { everydayMath } = await import("./everyday-math");
const { asksRecipe, recipeFromHtml, recipeText } = await import("./minecraft-recipe");
const { liveAnswer } = await import("./live-answers");
const { focusText } = await import("./answer-fit");
const { isFollowUp } = await import("./web-lookup");
const { asksOpenly } = await import("./gaming-intel");
const { askLocalChain } = await import("./free-ai-local");
const { resetReservePause } = await import("./reserve-ai");
const { resetFreeAiPause, resetFreeAiQueue, resetFreeAiBudget } = await import("./free-ai");
const { resetBackupPause } = await import("./free-ai-backup");
beforeEach(() => { store.clear(); resetReservePause(); resetFreeAiPause(); resetFreeAiQueue(); resetFreeAiBudget(); resetBackupPause(); });

describe("the right drawer", () => {
  it("a download is not a game called 'das'", () => {
    for (const q of ["Ich habe 45 GB zu laden mit 100 Mbit/s, wie lange dauert das?", "Wie lange dauert es?", "Wie lange dauert der Download von 20 GB?"]) expect(playtimeIntent(q), q).toBeNull();
    expect(playtimeIntent("Wie lange dauert Hades?")).toMatchObject({ game: "Hades" });
  });
  it("games for the couch in general are not a question about the own library", () => {
    expect(siteIntent("Welche Spiele kann man gut zu dritt auf der Couch spielen?")).toBeNull();
    expect(siteIntent("Welche meiner Spiele gehen zu zweit?")).toEqual({ kind: "coopGames" });
  });
  it("games for three on the couch are not a list of the own games", () => { expect(answerOffline("Welche Spiele kann man gut zu dritt auf der Couch spielen?", { library: [], paired: false }).unsure).toBe(true); expect(answerOffline("Welche Spiele habe ich?", { library: [], paired: false }).unsure).toBeFalsy(); });
  it("the Discord steps come complete, with the microphone step", () => expect(answerOffline("Mein Mikrofon geht in Discord nicht, was soll ich machen?", { library: [], paired: false }).text).toMatch(/1\. [\s\S]*2\. [\s\S]*3\. [\s\S]*Mikrofon-Durchleitung[\s\S]*4\. /));
  it("leaves no stray stars", async () => { const { tidyAnswer } = await import("./answer-fit"); expect(tidyAnswer("**\"Overcooked! 2\" – weil es Spaß macht.")).toBe("\"Overcooked! 2\" – weil es Spaß macht."); expect(tidyAnswer("2 ** 3 ergibt 8.")).toBe("2 ** 3 ergibt 8."); });
  it("steps are never torn apart", () => { const x = "Damit andere dich hören, richte es einmal ein. Das dauert zwei Minuten und du brauchst nichts weiter.\n1. Kabel installieren.\n2. In Discord das Kabel wählen.\n3. Mikrofon-Durchleitung einschalten und dein Mikrofon wählen."; expect(focusText("Mein Mikrofon geht in Discord nicht", x)).toBe(x); });
  it("a question about RAM in general does not need the PC, a reading does", () => {
    expect(answerOffline("Hilft mehr RAM gegen Ruckler?", { library: [], paired: false }).unsure).toBe(true);
    expect(answerOffline("Wie hoch ist meine CPU-Auslastung?", { library: [], paired: false }).unsure).toBeFalsy();
    expect(answerOffline("Wie viel RAM ist gerade belegt?", { library: [], paired: false }).unsure).toBeFalsy();
  });
  it("wants a recommendation, not an encyclopedia", async () => { const { asksToCreate } = await import("./web-lookup"); for (const q of ["Welche Spiele kann man gut zu dritt auf der Couch spielen?", "Welche Koop-Spiele sind empfehlenswert?", "Was sind die besten Aufbauspiele?", "Was kann ich heute essen?", "Was soll ich meinem Bruder schenken?"]) expect(asksToCreate(q), q).toBe(true); expect(asksToCreate("Welche Spiele habe ich?")).toBe(false); });
  it("a dark game is not a wish for a dark design", async () => { const { designIntent } = await import("./design-ai"), { DEFAULT_THEME } = await import("./prefs-core"); for (const q of ["Warum ist mein Spiel so dunkel?", "Mein Spiel ist zu dunkel", "Der Monitor ist zu hell"]) expect(designIntent(q, DEFAULT_THEME), q).toBeNull(); expect(designIntent("Mach das Design dunkel", DEFAULT_THEME)).not.toBeNull(); });
  it("tells a real question from a complaint", () => {
    for (const q of ["Was ist besser für Shooter, 60 Hz oder 144 Hz?", "Was bedeutet Input Lag?", "Lohnt sich G-Sync?"]) expect(asksOpenly(q), q).toBe(true);
    for (const q of ["Meine Augen brennen nach dem Zocken", "Mein Spiel laggt"]) expect(asksOpenly(q), q).toBe(false);
  });
});

describe("small sums without any AI", () => {
  it.each([
    ["Ein Spiel kostet 59,99 € und ist um 35 % reduziert, was zahle ich?", "38,99 €"], ["Wie viel sind 20 % Rabatt auf 49,99 €?", "39,99 €"], ["Was kostet ein 70 € Spiel mit 25% Rabatt?", "52,50 €"],
    ["Ich habe 45 GB zu laden mit 100 Mbit/s, wie lange dauert das?", "1 Stunde"], ["Wie lange dauert ein Download von 80 GB bei 250 Mbit/s?", "42 Minuten"], ["Wie lange brauche ich für 500 MB mit 50 Mbit?", "1 Minute 20 Sekunden"],
  ])("%s", (q, want) => expect(everydayMath(q)).toContain(want));
  it("a price with a discount is a sum, not a search for games at that price", async () => expect((await liveAnswer("Ein Spiel kostet 59,99 € und ist um 35 % reduziert, was zahle ich?", (async () => { throw new Error("no net"); }) as typeof fetch))?.text).toContain("38,99 €"));
  it("stays out of everything else", () => { for (const q of ["Was kostet Hades?", "Wie lange dauert Hades?", "Welche Spiele sind 50 % reduziert?", "Reichen 16 GB RAM?"]) expect(everydayMath(q), q).toBeNull(); });
});

describe("recipes", () => {
  const slot = (...x: string[]) => `<span class="invslot">${x.map((n) => `<span class="invslot-item"><a href="/w/${n}" title="${n}"><span class="sprite" title="${n}"></span></a></span>`).join("")}</span>`;
  const table = (rows: string[][][], out: string, n = 1) => `<p>x</p><span class="mcui mcui-Crafting"><span class="mcui-input">${rows.map((r) => `<span class="mcui-row">${r.map((c) => slot(...c)).join("")}</span>`).join("")}</span><span class="mcui-arrow"><br /></span><span class="mcui-output"><span class="invslot invslot-large"><span class="invslot-item"><a title="${out}"><span title="${out}"></span>${n > 1 ? `<span class="invslot-stacksize" title="${out}">${n}</span>` : ""}</a></span></span></span></span>`;
  const DESK = table([[[], ["Buch"], []], [["Diamant"], ["Obsidian"], ["Diamant"]], [["Obsidian"], ["Obsidian"], ["Obsidian"]]], "Zaubertisch"), TORCH = table([[[], [], []], [[], ["Kohle", "Holzkohle"], []], [[], ["Stock"], []]], "Fackel", 4);
  it("reads the real recipe from the wiki, with German names", () => {
    const r = recipeText(recipeFromHtml(DESK)!);
    expect(r).toMatch(/^Für einmal Zaubertisch brauchst du 1× Buch, 2× Diamant und 4× Obsidian\./); expect(r).toContain("oben: – · Buch · –"); expect(r).toContain("unten: Obsidian · Obsidian · Obsidian");
    expect(recipeText(recipeFromHtml(TORCH)!)).toMatch(/^Für 4× Fackel brauchst du 1× Kohle \(oder Holzkohle\) und 1× Stock\./);
    expect(recipeFromHtml("<p>nichts</p>")).toBeNull();
  });
  it("finds the German page for an English name and answers at once", async () => {
    const f = (async (u: string) => Response.json(/action=parse/.test(u) ? { parse: { text: { "*": /Zaubertisch/.test(decodeURIComponent(u)) ? DESK : "" } } } : /de\.minecraft/.test(u) ? { query: { search: [] } } : /langlinks/.test(u) ? { query: { pages: { 1: { langlinks: [{ "*": "Zaubertisch" }] } } } } : { query: { search: [{ title: "Enchanting Table" }] } })) as typeof fetch;
    expect((await liveAnswer("Wie craftet man in Minecraft einen Enchanting Table?", f))?.text).toContain("4× Obsidian");
  });
  it("knows when a recipe is asked for", () => {
    expect(asksRecipe("Wie craftet man in Minecraft einen Enchanting Table?")).toBe("Enchanting Table"); expect(asksRecipe("Rezept für Zaubertisch in Minecraft")).toBe("Zaubertisch"); expect(asksRecipe("Wie baue ich in Minecraft einen Trichter?")).toBe("Trichter");
    expect(asksRecipe("Hast du ein Rezept für Pizza?")).toBeNull(); expect(asksRecipe("Wie besiege ich in Minecraft den Drachen?")).toBeNull();
  });
});

describe("follow-ups", () => {
  it("belong to the talk before, orders do not", () => {
    for (const q of ["Und lohnt sich dann auch 240?", "Und welches davon ist das kürzeste?", "Warum das?", "Aber was ist mit Mac?", "Kannst du das genauer erklären?"]) expect(isFollowUp(q), q).toBe(true);
    for (const q of ["Und starte Steam", "Was ist ein Creeper?", "Danke", "Und mach das Licht aus"]) expect(isFollowUp(q), q).toBe(false);
  });
});

describe("no way out", () => {
  const answer = (x: string) => Response.json({ choices: [{ message: { content: x } }], model: "m" });
  it("asks once more without the passages when they do not help, instead of 'keine Daten'", async () => {
    const sent: string[] = [];
    const f = (async (u: string, i?: RequestInit) => { if (/llm7|pollinations/.test(u)) { sent.push(String(i!.body)); return answer(/Textauszüge/.test(String(i!.body)) ? "Dazu liegen keine Daten vor." : "Overcooked und Moving Out."); } if (/duckduckgo/.test(u)) return Response.json({ Heading: "Split Screen", AbstractText: "Split Screen Spiele teilen den Bildschirm zwischen mehreren Spielern auf einem Gerät auf, meist auf der Couch.", AbstractURL: "https://x.test" }); return new Response("{}", { status: 404 }); }) as typeof fetch;
    expect((await askLocalChain("Woran erkennt man gute Split Screen Spiele", [], { fetcher: f })).text).toBe("Overcooked und Moving Out.");
  });
  it("asks once more with a clear word when the AI dodges although nothing was looked up", async () => {
    const f = (async (u: string, i?: RequestInit) => /llm7|pollinations/.test(u) ? answer(/eigenen Wissen/.test(String(i!.body)) ? "Overcooked und Moving Out." : "Zu dieser Frage liegen mir keine Informationen vor.") : new Response("{}", { status: 404 })) as typeof fetch;
    expect((await askLocalChain("Welche Spiele kann man gut zu dritt auf der Couch spielen?", [], { fetcher: f })).text).toBe("Overcooked und Moving Out.");
  });
  it("tells the AI not to make up menus of this app", async () => {
    let body = ""; const f = (async (u: string, i?: RequestInit) => { if (/llm7|pollinations/.test(u)) { body = String(i!.body); return answer("ok"); } return new Response("{}", { status: 404 }); }) as typeof fetch;
    await askLocalChain("Wie mache ich den Ton im Deck lauter?", [], { fetcher: f, loose: true, found: [{ title: "Deck", source: "App", text: "Das Deck ist ein Raster großer Tasten." }] });
    expect(body).toMatch(/Menüs.*dieser App.*nur.*Hinweisen/i);
  });
});

describe("20 seconds are the aim, not the end", () => {
  const sse = (t: string) => new Response(`data: ${JSON.stringify({ t })}\n\ndata: {"done":true,"model":"g"}\n\n`, { headers: { "content-type": "text/event-stream" } });
  it("says that it thinks on, and answers later", async () => {
    let slow = 0;
    const f = (async (u: string) => { if (/cloud\.test/.test(u)) { await new Promise((r) => setTimeout(r, 500)); return sse("Fertig überlegt."); } return new Response("{}", { status: 429 }); }) as typeof fetch;
    const a = await askLocalChain("Warum ist das so?", [], { fetcher: f, soft: 150, onSlow: () => slow++ });
    expect(a.text).toBe("Fertig überlegt."); expect(slow).toBe(1);
  });
  it("says nothing when the answer is there in time", async () => {
    let slow = 0; const f = (async (u: string) => /cloud\.test/.test(u) ? sse("Schnell.") : new Response("{}", { status: 429 })) as typeof fetch;
    await askLocalChain("Warum ist das denn so?", [], { fetcher: f, soft: 400, onSlow: () => slow++ }); await new Promise((r) => setTimeout(r, 450)); expect(slow).toBe(0);
  });
  it("asks the reserve again as well while it thinks on", async () => {
    let n = 0; const f = (async (u: string) => /cloud\.test/.test(u) ? (++n < 2 ? Response.json({ error: "ai-busy" }, { status: 429 }) : sse("Jetzt aber.")) : new Response("{}", { status: 429 })) as typeof fetch;
    expect((await askLocalChain("Warum dauert das so?", [], { fetcher: f, pause: 0.05 })).text).toBe("Jetzt aber.");
  });
});
