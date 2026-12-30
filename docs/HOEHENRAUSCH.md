# HÖHENRAUSCH – Plan und Aufbau

Klettern nach ganz oben, allein oder zu viert, frei oder aneinandergekettet. Browser-Spiel unter `/#/spiele/hoehenrausch`.

## Was die Vorbilder lehren
| Vorbild | Das trägt | Das stört | Unsere Antwort |
|---|---|---|---|
| Only Up! | Sturzangst, freie Wegwahl, Themenwechsel, versteckte Abkürzungen (Betten als Trampolin), automatisches Hochziehen | unfaire Kollisionen, unsichtbare Wände, Fallen ohne Warnung, kein Schliff | Jeder Sprung wird von einem Prüfläufer mit der echten Spielphysik geschafft, sonst kommt er nicht ins Spiel |
| Chained Together | Kette als Werkzeug (ziehen, sichern, umwickeln), Modi Anfänger/Normal/Lava, offene oder geschlossene Kette, 1–4 Leute | Physikaussetzer, Netzversatz | Jeder rechnet die eigene Figur, die Kette zieht weich; bewegte Teile laufen nach gemeinsamer Uhr |

## Entscheidungen
- **Welt:** acht Biome rund um je ein Wahrzeichen, Weg als Spirale; wer fällt, sieht (und trifft vielleicht) den Weg darunter.
  Nebelküste (lernen) → Riesenwald → Wüstenruinen → Schrottstadt → Gletscher → Vulkan → Riesenfrühstück → Sternenmeer (wenig Schwerkraft).
- **Wege:** Hauptweg, dazu Nebenwege und Abkürzungen. Abkürzungen verlangen immer weitere oder höhere Sprünge als der Hauptweg.
- **Modi:** mit Rastfeuern (Speicherpunkte), ohne (Sturz bleibt Sturz), Flut (steigt von unten nach).
- **Münzen:** wenige, abseits des bequemen Wegs. Händler tauchen an manchen Rastinseln auf, mit Ware passend zum Biom.
- **Technik:** Three.js/WebGL 2, Modelle aus Blender (Skripte in `tools/hoehenrausch`), Figuren aus MakeHuman-Daten (CC0) über ara3d (MIT).
- **Online:** Durable Object im bestehenden Worker, vierstellige Runde per Code oder Link.

## Reihenfolge
1. Figuren und Modelle, 2. Physik und Prüfläufer, 3. Weltbau, 4. Bild und Ton, 5. Hub und Skin-Editor, 6. Online und Kette, 7. Einbau, Herunterladen, Tests.
