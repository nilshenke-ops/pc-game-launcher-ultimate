# GEZEITENWERK

Fabrikspiel in 3D auf dem Mond Nereth. Ebbe und Flut bestimmen, wann was läuft. Fünf Leuchttürme warten auf Licht.

## Spielen
- Auf der Website: Minispiele → Gezeitenwerk (`/spiele/gezeitenwerk`)
- Als einzelne Datei ohne Internet: im Ordner `web` `npm run build:gezeitenwerk`, dann `dist-gezeitenwerk/gezeitenwerk.html` öffnen

Nötig ist ein Browser mit WebGL 2. Ohne zeigt das Spiel eine Erklärung statt eines schwarzen Bildes.

## Tasten (alle änderbar)
WASD laufen, Maus umsehen, Leertaste springen, Umschalt rennen, Strg ducken, E benutzen, B bauen, X abreißen, R drehen, C kopieren, G Raster, Strg+Z/Y zurück/vor, Tab Rucksack, M Karte, L Logbuch, 1 bis 0 Leiste, Esc Pause. Auf dem Handy erscheinen Knöpfe.

## Aufbau
| Ordner | Inhalt |
|---|---|
| `sim` | Simulation, 20 Schritte je Sekunde, reine Daten, ohne Three.js |
| `data` | Waren, Rezepte, Gebäude, Fortschritt, Wetter, Sprachen |
| `world` | Weltgenerator mit festem Startwert |
| `render` | Grafik mit Three.js, alles aus Code erzeugt |
| `build`, `player`, `ui`, `audio`, `story`, `save` | Bauwerkzeuge, Figur, Oberfläche, Klang, Geschichte, Speicherstände |
| `tests` | `npx vitest run src/games/gezeitenwerk` |

Stand und offene Punkte: `FORTSCHRITT.md`. Begründungen: `ENTSCHEIDUNGEN.md`.
