# HÖHENRAUSCH – Plan und Aufbau

Klettern nach ganz oben, allein oder zu viert, frei oder aneinandergekettet. Browser-Spiel unter `/#/spiele/hoehenrausch`.

## Was die Vorbilder lehren
| Vorbild | Das trägt | Das stört | Unsere Antwort |
|---|---|---|---|
| Only Up! | Sturzangst, freie Wegwahl, Themenwechsel, versteckte Abkürzungen (Betten als Trampolin), automatisches Hochziehen | unfaire Kollisionen, unsichtbare Wände, Fallen ohne Warnung, kein Schliff | Jeder Sprung wird von einem Prüfläufer mit der echten Spielphysik geschafft, sonst kommt er nicht ins Spiel |
| Chained Together | Kette als Werkzeug (ziehen, sichern, umwickeln), Modi Anfänger/Normal/Lava, offene oder geschlossene Kette, 1–4 Leute | Physikaussetzer, Netzversatz | Jeder rechnet die eigene Figur, die Kette zieht weich; bewegte Teile laufen nach gemeinsamer Uhr |

## Entscheidungen
- **Welt:** neun Biome (dazu ringsum schwebende Landschaften als Kulisse) rund um je ein Wahrzeichen, Weg als Spirale; wer fällt, sieht (und trifft vielleicht) den Weg darunter.
  Nebelküste (lernen) → Riesenwald → Wüstenruinen → Schrottstadt → Gletscher → Vulkan → Riesenfrühstück → Sternenmeer (wenig Schwerkraft).
- **Wege:** Hauptweg, dazu Nebenwege und Abkürzungen. Abkürzungen verlangen immer weitere oder höhere Sprünge als der Hauptweg.
- **Modi:** mit Rastfeuern (Speicherpunkte), ohne (Sturz bleibt Sturz), Flut (steigt von unten nach).
- **Münzen:** wenige, abseits des bequemen Wegs. Händler tauchen an manchen Rastinseln auf, mit Ware passend zum Biom.
- **Technik:** Three.js/WebGL 2, Modelle aus Blender (Skripte in `tools/hoehenrausch`), Figuren aus MakeHuman-Daten (CC0) über ara3d (MIT).
- **Online:** Durable Object im bestehenden Worker, vierstellige Runde per Code oder Link.

## Zahlen
838 m hoch, rund 1.500 Teile, 1.635 geprüfte Sprünge, 38 Rastplätze, je Welt etwa 8 Abkürzungen, 4 Nebenwege und 4 Trampoline oder Geysire, 2 Sternenwale.

## Eigenheiten
- **Sternenwal:** wartet unten und oben je 10 Sekunden und trägt drei Rastplätze weit.
- **Rettungsgriff:** im Sturz an einer Kante festkrallen, lädt sich am Rastfeuer auf.
- **Echo:** der eigene beste Aufstieg klettert als Geist mit.

## Lokal
```bash
cd web && npm install
npm run hoehenrausch:server   # Fenster 1: Spielserver auf Port 2568
npm run dev                   # Fenster 2: http://localhost:5173/#/spiele/hoehenrausch
```

## Testen
```bash
npx vitest run src/games/hoehenrausch   # alle 1.560 Sprünge, Physik, Kette, Server, Skin
npm run test:hoehenrausch               # Browser: Sturz, Händler, Ziel, zu zweit an der Kette
```

## Aufbau
- `sim/` ohne Grafik, auf Server, im Test und im Spiel gleich: `climber.ts` (Bewegung), `world.ts` (Teile, Kollision, Wal), `chain.ts`, `items.ts` (Händler), `biomes.ts` (Bausteine und Sprungweiten je Welt), `build.ts` und `runner.ts` (Weltbau mit Prüfläufer), `protocol.ts`.
- `client/`: `stage.ts` (Bild), `materials.ts`, `skies.ts`, `nature.ts`, `figure.ts`, `skin.ts`, `sound.ts`, `controls.ts`, `game.ts` (Ablauf), `showroom.ts` (Menübild).
- `server/`: `room.ts` (Runde), `worker.ts` (Cloudflare), `node.ts` (lokal).

## Ändern
| Was | Wo | Danach |
|---|---|---|
| Sprungweiten, Bausteine | `sim/biomes.ts` | `npm run level:hoehenrausch` (zweite Zahl = andere Welt), dann Tests |
| Modelle | `tools/hoehenrausch/models.py` | `python models.py <ordner> b3`, `merge-col.mjs`, `pack-models.mjs`, Welt neu bauen |
| Figuren | `tools/hoehenrausch/figures.mjs` | zweimal erzeugen (`BARE=1` und ohne), dann `figures-pack.mjs` |
| Texturen | `tools/hoehenrausch/textures.py` | |
| Serverteil | `server/`, `sim/protocol.ts` | `npm run build:hoehenrausch-server` und Ergebnis einchecken |
| Windows-Programm | `hoehenrausch-app/` | Version erhöhen, `bash hoehenrausch-app/build.sh` |

## Online bringen
Wie bei ABSAUFEN!: nach `main` übernehmen. Der Workflow „Cloud-Worker veröffentlichen“ prüft, baut und legt den Speicher für die Runden (`HoehenrauschRoom`) selbst an.
