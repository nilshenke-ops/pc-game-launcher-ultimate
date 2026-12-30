# HÖHENRAUSCH – Bestandsbericht und Umsetzungsplan (30.12.2026)

**Technik vorweg:** Es gibt kein Unity-Projekt. Das Spiel läuft mit Three.js (WebGL 2), TypeScript und React im Browser; Modelle entstehen aus Blender-Skripten. HDRP, URP, Prefabs und Szenen gibt es daher nicht. Entsprechungen: Szene = `client/stage.ts`, Prefabs = Modelle in `public/hoehenrausch/m_*.glb`, Leveldaten = `public/hoehenrausch/level.json`.

**Nicht erreichbar:** Die Seite nilshenke-ops.github.io und das Instagram-Video sind aus der Arbeitsumgebung gesperrt. Geprüft wurde der Quelltext im Repository, aus dem die Seite gebaut wird. Das Video wurde **nicht** ausgewertet.

## Bestand
| Bereich | Stand | Beleg |
|---|---|---|
| Laufen, Sprint, Sprung, Hochziehen, Rettungsgriff | vorhanden, getestet | `sim/climber.ts`, `tests/world.test.ts` |
| 1.560 Sprünge machbar | vorhanden, getestet | Prüfläufer springt jeden mit der Spielphysik |
| Abkürzungen (63), Nebenwege (31), Trampoline/Geysire (31) | vorhanden, getestet | `level.json`, Test „Abkürzungen verlangen mehr“ |
| **Bewegung auf dem Hauptweg** | **fehlt: 0 von 559 Teilen** | Zählung aus `level.json` |
| Mechaniken je Welt | teilweise: bewegt, drehend, bröckelnd, federnd, Geysir, nur auf Nebenwegen | `sim/world.ts` |
| Schwingen, Zeitplattformen, Aufzüge, Förderbänder, Wind, Sirup/Butter | fehlt | – |
| Aufwind | im Code, nirgends eingesetzt | `lifts` in `world.ts` |
| **Umgebung um den Weg** | **fehlt: ein Wahrzeichen je Welt, sonst Himmel** | Kulisse in `level.json` |
| Felsen | teilweise: ein Dutzend Formen, in jeder Welt dieselben | `tools/hoehenrausch/models.py` |
| Schatten | teilweise: eine Karte (32 m), keine Kaskaden, kein Kontaktschatten unter Füßen | `client/stage.ts` |
| Licht je Welt, Wetter, Wolken, Lichtstrahlen | vorhanden, an Einzelbildern geprüft | `client/skies.ts` |
| Solo, Koop, Kette, Ring | vorhanden; zu zweit im Browser getestet, zu dritt/viert nicht | `e2e-hoehenrausch/play.spec.ts` |
| Münzen | teilweise: gelten nur für die laufende Runde | `client/game.ts` |
| **Shop für Kosmetik** | **fehlt** (nur Händler mit Verbrauchsgegenständen im Lauf) | `sim/items.ts` |
| Zeitprüfungen, Erfolge | fehlt | – |
| Skin-Editor, 8 Figuren | vorhanden, getestet | `ui/Pages.tsx`, `client/skin.ts` |
| Speichern | vorhanden, getestet; beschädigte Stände nur teilweise | `client/store.ts` |
| Anzeige des nächsten Rastfeuers | fehlt | – |
| Ton je Untergrund und Welt | vorhanden, nur technisch geprüft (kein Hörtest möglich) | `client/sound.ts` |
| Bildrate auf echter Grafikkarte | **nicht überprüfbar** (Arbeitsrechner ohne Grafikkarte) | – |

## Plan
1. **Neue Welt Savanne** zwischen Riesenwald und Wüstenruinen (Wunsch), damit neun Welten.
2. **Felsen:** gescannte Findlinge statt geschnitzter, je Welt ein eigener Satz.
3. **Umgebung:** schwebende Landschaften rund um den Weg, je Welt eigene Dinge und Leben. Reine Kulisse, ohne Kollision.
4. **Mechaniken:** Schwingen, Zeitplattform, Aufzug, Förderband, Windböen, Aufwind, klebrig und rutschig. Jede Welt besteht aus vier Akten: ankommen, Neues lernen, steigern, kombinieren. Alles weiter mit Prüfläufer.
5. **Schatten:** Kaskaden ab „Hoch“, Kontaktschatten unter Figuren in jeder Stufe.
6. **Fortschritt:** dauerhafte Münzen, Boutique mit rein kosmetischen Dingen, Zeitprüfungen, Erfolge, Anzeige des nächsten Feuers.
7. **Tests:** zu dritt und viert, Kauf und Speichern, beschädigte Stände, Zeichenlast vorher/nachher.

## Entscheidungen
- Der Ballonhändler bleibt, weil er ausdrücklich gewünscht war. Er nimmt nur Münzen aus der laufenden Runde, nie Echtgeld. Die Boutique verkauft ausschließlich Aussehen. Läufe mit Zeltplatz oder Sanduhr werden im Ergebnis gekennzeichnet.
- Schon freigeschaltete Materialien, Spuren und Ketten bleiben erhalten.
