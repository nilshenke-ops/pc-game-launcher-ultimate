# ABSAUFEN! – Audit vom 28.12.2026 (Stand 3.278.0)

Mit „Friends“ ist „Gamble With Your Friends“ gemeint. Gespielt habe ich das Vorbild nicht. Was ich darüber weiß, stammt von der Steam-Seite, aus Einträgen anderer Seiten und aus den Bildern des Auftrags. Die ausführliche Gegenüberstellung steht in `ABSAUFEN-VERGLEICH.md`.

## 1. Was es gibt
| Bereich | Inhalt | Zustand |
|---|---|---|
| Technik | React 19, TypeScript, Vite, three.js, zustand; ein Spielkern (`server/room.ts`) für Cloudflare, lokal und Alleinspiel im Browser | vollständig |
| Ablauf | Lobby, Film, Hafen, Beiboot, Einweisung, Runde, Zahltag, 12 Rechnungen, Finale, 4 Enden, Endlosfahrt | vollständig |
| Orte | Umkleide, Hafenviertel mit 4 Häusern und Dächern, 4 Hallen mit je 3 Grundrissen, Aufzug, Geheimraum, Grotte | vollständig |
| Tische | 19, alle mit echter Gewinnchance am Schild | vollständig |
| Dinge | 25 Gegenstände, 4 Verbesserungen, Spielzeug, Essen und Trinken, Sitzplätze | vollständig |
| Aufgaben | 42 Aufträge, 8 Jobs, 8 Hafenaufträge (3 pro Tag zur Wahl), 10 Ereignisse, 75 Erfolge | vollständig |
| Mehrspieler | 1 bis 6 Personen, Code oder Link, Wiederkommen, Kapitänswechsel, Entfernen, Abschließen, Sprachchat | vollständig |
| Sprachen | 14 | vollständig, Erzählstimme als Aufnahme in 11 |

## 2. Vergleich
| Bereich | Friends | Absaufen | Unterschied | Verbesserung |
|---|---|---|---|---|
| Konzept | gemeinsame Kasse, 5 Minuten je Tag, Quote | gemeinsame Kasse, Rechnung je Runde, steigendes Wasser als Uhr | bewusst anders | Wasser steigt durchgehend, Ertrinken hat Folgen |
| Umfang | 17 Spiele, 15+ Gegenstände, 4 Etagen, 3 Enden | 19 Tische, 25 Gegenstände, 4 Hallen, 4 Enden | mehr | – |
| Geschichte | Schulden im Kasino | sinkender Kasinodampfer, Frau Muräne als Gläubigerin | eigenständig | Film nach der Lobby, 63 Sekunden, überspringbar |
| Koop | Tragen, Werfen, gemeinsame Einsätze | dazu Jobs, Hafenaufträge, „Alle Mann!“ | mehr | – |
| Alleinspiel | möglich | 0 bis 5 Computer-Mitspieler | besser | neu in 3.277.0 |
| Zugang | Steam, Kauf | Link im Browser, auch Handy und iPad | bewusst anders | – |
| Grafik | 3D-Kaufspiel für den PC | Browser, vereinfachte Formen | schwächer | Häuser, Wasser und Menüs erneuert |
| Bekanntheit, Mitspielersuche | großes Publikum | nur eigene Freunde | fehlt bewusst | Räume werden nicht öffentlich gelistet |

## 3. Geprüft und gemessen
| Prüfung | Ergebnis |
|---|---|
| Logiktests | 365 von 365 bestanden |
| Browsertests (Allein, 2 und 6 Personen, 12 Runden, alle 4 Enden, schlechtes Netz, Handy, iPad, Controller) | alle 40 bestanden: 36 im großen Lauf, die übrigen vier (drei Tisch-Tests und die sechs Personen) nach einer Korrektur an den Tests |
| Dauertest der Spiellogik mit Zufallseingaben | 184 Spieltage, 738 simulierte Minuten, 291.002 Eingaben, 1 bis 6 Personen: kein negativer Kassenstand, niemand außerhalb der Welt, immer genau ein Kapitän, kein Stillstand |
| Rechenzeit des Servers je Schritt | höchstens 2,8 ms bei 33 ms Spielraum |
| Arbeitsspeicher im Browser, wiederholt Hafen und Halle gewechselt | stabil bei 28 bis 30 MB |
| Texturen im Grafikspeicher, derselbe Test | vorher 11 → 91 in 17 Wechseln, jetzt gleichbleibend 11 |
| Bildschirmgrößen 1920×1080, 2560×1440, 1366×768, iPad quer/hoch, Handy quer/hoch | Lobby, Hafen, Hafenplan, Einstellungen: nichts abgeschnitten (nach Korrektur F3) |
| Zeichenaufwand im Hafen | 17 bis 28 Zeichenaufrufe, rund 270.000 Dreiecke |

**Nicht geprüft:** echte Bildraten (dieser Rechner hat keine Grafikkarte), echte Handys und iPads (nur nachgestellt), der Klang nach Gehör, Sprachchat zwischen zwei echten Mikrofonen, ein Spielabend mit echten Menschen.

## 4. Fehlerliste
| Priorität | Fehler | So trat er auf | Ursache | Lösung | Nachtest |
|---|---|---|---|---|---|
| P1 | F1: Figuren ineinander, andere verdeckt | Lobby ab 3–4 Personen | nur drei Startplätze, Kamera nur auf die eigene Figur | eigener Platz für jede Person, Kamera zeigt die Crew | Logiktest mit 6, Bild mit 3 und mit 5 Figuren |
| P1 | F2: Flackern an Palmen und rund 40 Modellen | nah herangehen, Kopf drehen | zwei Flächen in derselben Ebene | Erkennung beim Bau der Modelle, spätere Fläche liegt 1,2 mm höher | Messskript über alle Modelle, Bilder |
| P2 | F3: Einstellungen am Handy im Hochformat abgeschnitten | Hochformat, Einstellungen öffnen | feste Mindestbreiten | eigene Aufteilung für schmale Bildschirme | Größentest |
| P2 | F4: Texturleck | mehrmals in den Hafen fahren | Preisschilder wurden nie freigegeben | Freigabe beim Szenenwechsel | Speichertest |
| P2 | F5: nach der Ziehung absichern | Ergebnis mitlesen, dann Police benutzen | Ergebnis steht für die Animation schon im gesendeten Zustand | Gegenstände zählen erst für das nächste Spiel | Logiktest |
| P2 | F6: unter Wasser herumlaufen ohne Folgen | Kopf unter Wasser | gab es nicht | Atemluft, Ertrinken, Ende der Runde | Logiktest |
| P2 | F7: Brause nicht trinkbar | Glas vom Tisch nehmen | Glas war nur Wurfgegenstand | trinkbar | Logiktest |
| P3 | F8: Korbstuhl ohne Innenseite | in Halle 1 | Innenflächen falsch herum | neu gebaut | Bild |
| P3 | F9: Kapitänswechsel ohne Meldung | Kapitän verliert die Verbindung | nur beim freiwilligen Übergeben gemeldet | Meldung und Karte „Entfernen / Warten“ | Logiktest |
| P3 | F10: Popcornwagen versperrt die Sicht | Ankunft im Hafen | stand direkt am Startplatz | versetzt | Bild |
| P4 | F11: Film doppelt oder vor der Lobby | Crew gründen | Reihenfolge | Film nach der Lobby | Browsertest |

## 5. Bekannte Einschränkungen
- Bei Automat, Roulette, Steuerrad, Kanonenrad, Krabben, Würfeln, Baccarat, Blasenbrett, Keno und Tiefenlot steht das Ergebnis beim Start der Animation im gesendeten Zustand. Einsätze sind dann geschlossen, und seit F5 lässt sich daraus kein Vorteil mehr ziehen. Vollständig verborgen wäre es erst, wenn alle zehn Animationen umgebaut werden.
- Türkisch, Koreanisch und Chinesisch nutzen für den Film die Stimme des Geräts, weil keine frei nutzbare Aufnahme-Stimme verfügbar war.
- Hochformat am Handy ist nur für Menüs gedacht. Beim Spielen bittet ein Schild, das Gerät zu drehen.

## 6. Bewertung (meine Einschätzung aus Code, Tests und Bildern, nicht aus einem Spielabend)
| Bereich | Punkte von 10 | Begründung |
|---|---|---|
| Geschichte | 7 | klar und eigen, der Film erklärt sie, unterwegs erzählt vor allem Frau Muräne weiter |
| Gameplay | 8 | viele Tische und Dinge, die sich gegenseitig beeinflussen |
| Alleinspiel | 7 | Computer-Mitspieler beleben die Halle, ersetzen Freunde aber nicht |
| Mehrspieler | 8 | stabil in allen Tests, Abbrüche werden aufgefangen |
| Leistung | 7 | Server und Speicher unauffällig, Bildraten nicht gemessen |
| Grafik und Animation | 7 | einheitlicher Stil, bewusst einfach |
| Klang | – | nicht angehört |
| Oberfläche | 8 | einheitlich, 14 Sprachen, alle geprüften Größen passen |
| Bedienbarkeit | 8 | Tastatur, Maus, Controller, Finger |
| Abwechslung | 8 | Hallen, Aufträge, Ereignisse und Hafenaufträge wechseln |
| Wiederspielwert | 8 | Endlosfahrt, 75 Erfolge, Kleidung |
| Gesamt | 7,5 | |

**Richtig gut:** eine gemeinsame Kasse mit echtem Druck durch das Wasser, ehrliche Chancen an jedem Tisch, Beitritt per Link ohne Installation.

**Fehlt gegenüber Friends:** die Grafik eines Kaufspiels und ein großes Publikum. Inhaltlich fehlt nach den öffentlichen Angaben nichts.

**Sinnvolle nächste Schritte:** ein Abend mit echten Freunden und danach Feinschliff an Tempo und Schwierigkeit, Bildraten auf einem echten Handy messen, die zehn Animationen aus Abschnitt 5 umbauen, Computer-Mitspieler auch Jobs erledigen lassen.

## 8. Nachtrag 30.12.2026: Wrackweg und Schatten (3.294.0)
**Neu**
- **Wrackweg** vor dem Kai (`shared/wreck.ts`, `server/harbour.ts`, `client/engine/wrecks.ts`, `client/ui/Wreck.tsx`): treibende Flöße, morsche Planken, Aufzug, schwingende Kranhaken, Luken im Takt, drehender Balken, Brücke mit Platte. Vier Rettungspunkte, acht Münzen, Bestzeiten. Spätere Abschnitte laufen schneller.
- **Schatten** (`client/engine/shade.ts`): lange Abendschatten der ganzen Stadt als ein festes Bild (kann nicht flimmern) und ein Schatten unter jeder Figur, auf jeder Grafikstufe.

**Gefunden und behoben**
| Fehler | Ursache | Lösung |
|---|---|---|
| Blick trifft den Knopf am Tisch bei niedriger Bildrate nicht | Blickrichtung nur einmal berechnet, der Kopf bewegte sich noch | Ziel wird während der Drehung nachgeführt |
| Vom Floß gerutscht bei wenigen Bildern je Sekunde | ausgelassene Rechenschritte | gemessen wird ab dem letzten Schritt |
| Vom Floß gefallen bei schlechter Leitung | Server und Browser bewegten die Figur beide | der Server wartet dort 1,5 Sekunden |

**Geprüft:** Ein Prüfläufer schafft jeden Sprung mit der echten Spielphysik in allen vier Abschnitten (`tests/wreck.test.ts`). Server: `tests/wreckroom.test.ts`. Zwei Personen im Browser, auch mit schlechter Leitung: `e2e-absaufen/wreck.spec.ts`.

## 9. Nachtrag: Figuren (3.296.0)
- `client/engine/avatar.ts`: vier neue Gelenke (Ellenbogen, Knie) mit weichen Ärmeln und Hosenbeinen, Beine aus der Fußstellung berechnet, Federn für Landung und Absprung, Neigung in Kurven und beim Bremsen, Gang auch rückwärts und seitwärts, alle Gesten angepasst.
- `client/engine/materials.ts`: Gewebe, Nähte und Kantenlicht auf Stoff.
- `client/engine/town.ts`, `quarter.ts`: Stadtbewohner mit bewegten Armen und Beinen.
- Geprüft in `e2e-absaufen/figures.spec.ts`: Füße bleiben am Boden, Knie geben beim Landen nach, jede Geste bleibt heil.

## 10. Nachtrag: Rummelplatz, Seilbahn und Casinohallen (3.298.0)
- `shared/rides.ts`: Riesenrad (8 Kabinen), Freier Fall und Seilbahn (2 Kabinen auf eigenen Seilen) hängen nur an der Uhr des Servers, das Mitfahren nutzt `ride/at` wie der Wrackweg. Das Karussell ist eine Drehscheibe wie in den Hallen.
- `shared/city.ts`: Stadtgrenze im Norden von -50 auf -86, drei Läden, vier Blocks, sechs Fundstellen, vier Spazierwege. `client/engine/fair.ts` zeichnet den Rummel.
- `client/engine/hall.ts`: Kassettendecken unter den Emporen, Teppich, Lampe und Lichtkreis je Tisch, zwei Scheinwerfer (nur gute Grafik). `GUESTS.min` 14 statt 10. Quoten und Einsätze sind unverändert.
- Gewicht: Rückseiten am Stadtrand und Unterseiten der Platten werden nicht mehr gezeichnet, die Fernfassung bleibt unter 300.000 Dreiecken (`tests/weight.test.ts`).
- Beim Bauen gefunden: Beide Seilbahnkabinen hatten zuerst dasselbe Seil und nahmen sich in der Mitte die Fahrgäste ab (`tests/rides.test.ts`).
- Geprüft in `tests/rides.test.ts` und zu zweit im Browser in `e2e-absaufen/fair.spec.ts`.
- **Lose Dinge:** Ball (10 cm) und Kiste (17 cm) lagen zu tief, Rundes drehte sich um den untersten Punkt und tauchte beim Rollen ein. Jetzt setzt `layDown` in `client/engine/things.ts` den tiefsten Punkt auf den Boden. `server/things.ts`: echte Größe an Wänden, Oberseiten tragen, Steckengebliebenes rutscht heraus, Fahrgeschäfte und Drehscheiben nehmen Dinge mit. Geprüft in `tests/things.test.ts` mit wilden Würfen in allen Hallen und in der Stadt.

## 11. Nachtrag: Spielarten und Hallen mit Charakter (3.299.0)
- `shared/ways.ts` enthält alle Spielarten mit Chancen und Auszahlungen, Hallenlimits und Goldtische. Felder sind `10 × Art + Feld`, ein Einsatz sagt also selbst, worauf er liegt. Umgeschaltet wird nur, solange nichts auf dem Tisch liegt.
- Jede Art zahlt im Schnitt 95 bis 99 % zurück, exakt gerechnet oder am echten Servermodul gespielt (`tests/ways.test.ts`). Der Automat hat drei unabhängige Walzen, das Ergebnis wird nicht vorher in Stufen gezogen.
- Verteilung der Spiele nach Etagen: Das Vorbild (Übersichten in Spieleratgebern) hat feste Lieblingsspiele je Etage und unten nur Bekanntes. Übernommen ist nur diese Idee.
- Auf der Empore stehen ruhige und andere Spiele gemischt, weil nur diese Tische bis zum Schluss trocken bleiben (`tests/floor.test.ts`).
- **Feste Karte:** `tests/solid.test.ts` vergleicht alles Gezeichnete der Stadt mit den Wänden. Fehlende Flächen stehen in `shared/solid-town.ts` und werden mit `BAKE=1` neu berechnet. Beim ersten Lauf waren es rund 300 Stellen.
