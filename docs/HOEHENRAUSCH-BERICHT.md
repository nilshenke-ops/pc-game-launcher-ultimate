# HÖHENRAUSCH: Bericht zum großen Ausbau

Das Spiel läuft im Browser und ist mit Three.js, React und TypeScript gebaut. **Es gibt kein Unity-Projekt.** Alle Punkte des Auftrags sind deshalb auf diese Technik übertragen. Das verlinkte Video und die verlinkte Seite waren aus der Arbeitsumgebung nicht erreichbar und wurden **nicht** ausgewertet.

## 1. Was vorhanden war
Acht Welten, eigene Kletterphysik mit Prüfläufer, Abkürzungen und Nebenwege, Online-Modus bis vier Personen mit Kette, Ballonhändler, Figuren-Editor, Ton, Handy-, Tastatur- und Controllersteuerung. Bestandsaufnahme mit Messwerten: `docs/HOEHENRAUSCH-AUDIT.md`.

## 2. Was fehlerhaft oder schwach war
- **Fortschritt konnte verloren gehen:** Nach dem ersten Speichern in einer Runde arbeitete der Hub mit einer alten Kopie des Profils weiter und konnte neuere Werte überschreiben (`Hoehenrausch.tsx`).
- 0 von 559 Steinen des Hauptwegs bewegten sich; überall dieselben Felsen; außer dem Weg nur Himmel.
- Ein einziger kleiner Schattenbereich um die Figur.
- Sichtbare senkrechte Naht im Himmel des Sternenmeers (`client/skies.ts`).
- Beschädigte Speicherstände setzten alles zurück, falsche Zahlen wurden übernommen.
- Drei und vier Personen waren nie getestet.
- Beim Ausbau selbst gefunden und behoben: unsichtbares Förderband (Shaderfehler), Wald und Savanne mit gleicher Mechanik, Knick in den Tierbeinen, überlappende Anzeigen am Handy.

## 3. Verbesserungen am Kern
- Strecke neu gebaut: vier Akte je Welt (ankommen, kennenlernen, steigern, verbinden). Ein Reparaturschritt verschiebt verstellte Steine, bis jeder Sprung nachweislich geht (`sim/build.ts`, `sim/runner.ts`).
- Erste Etappe ohne bewegliche Steine; jede neue Mechanik wird beim ersten Betreten einmal kurz erklärt.
- Profil wird beim Laden geprüft und bereinigt, mit Sicherungskopie (`client/store.ts`). Alte Stände werden übernommen: Welten rücken nach, gesammelte Münzen werden gutgeschrieben (höchstens 400), alte Bestzeiten bleiben gesondert sichtbar.

## 4. Neue Funktionen
- **Neunte Welt: Savanne** mit Baobab, Akazien, Termitenhügeln, Löwen, Giraffen, Zebras, Elefanten.
- **Mechaniken:** Schaukeln, Aufzüge, Förderbänder, Zeitplatten, drehende und brüchige Steine, Böen, Aufwind, Sirup, Butter.
- **Boutique** (`client/progress.ts`, `ui/Pages.tsx`): 12 Teile, nur Aussehen, kein echtes Geld, mit Anprobe.
- **18 Zeitprüfungen** mit Glocke, **16 Erfolge**, Anzeige bis zum nächsten Rastfeuer, Windanzeige.

## 5. Grafik
- Gescannte Felsen und Wracks je Welt (Poly Haven, CC0), im Eis mit Schnee, im Wald mit Moos.
- 54 schwebende Landschaften auf „Hoch“ mit Bäumen, Ruinen, Hochhäusern, Autowracks, Wasser- und Lavafällen, dazu Vögel, Delfine, Schiffe und Ringplaneten (`client/scenery.ts`). Reine Kulisse ohne Kollision.
- Kaskadenschatten ab „Hoch“, weicher Bodenschatten unter Figuren auf allen Stufen.
- Vier Stufen: Niedrig, Mittel, Hoch, Sehr hoch.

### Zweite Überarbeitung der Designs
- **Licht und Farbe:** Frühstücksinsel nicht mehr überstrahlt, Wüste mit blauem Himmel und türkisen Kacheln, Vulkan mit mehr Kontrast, Meer ohne harte Kante am Horizont (`client/skies.ts`, `client/nature.ts`).
- **Schrottstadt:** neue Autos mit Scheiben, Säulen, Felgen, Scheinwerfern, Rost und sieben Lackfarben; Hochhäuser mit Fenstern, Balkonen und Regenspuren (`tools/hoehenrausch/models.py`, `client/materials.ts`).
- **Natürliche Unterschiede:** Fast jeder Stein und Gegenstand hat eine leicht eigene Färbung.
- **Eis, Pinguine, Säulen, Zuckerstangen** überarbeitet; Deko behält ihre Form und steckt seltener ineinander.
- Vier neue fertige Looks: Safari, Zuckerwatte, Glutläufer, Mondkadett.
- Kosten auf „Hoch“ an denselben acht Stellen: 589 auf 609 Zeichenaufrufe, 2,16 auf 2,25 Mio. Dreiecke. Die Kollision blieb unverändert, alle Sprungnachweise gelten weiter.

### Dritte Überarbeitung: Figuren, Tiere, Ziel, Anzeige
- **Ziel:** Mondstation mit Tor, Podest, Flagge, Landefähre, Kuppel, Rover und Lichtstrahl; Siegerehrung mit Feuerwerk (`client/summit.ts`, Gruppe `z` in `tools/hoehenrausch/models.py`).
- **Tiere:** Gelenke, Hufe, Mähnen und Schwanzquasten aus Haarbüscheln, Elefant mit Ohren, Stoßzähnen und Hautfalten (`tools/hoehenrausch/animals.py`). Tiere am Rastfeuer lassen sich streicheln.
- **Figuren:** Kleidung mit Falten und Gewebe, weichere Haut, glänzende Augen, Gurte liegen sauber auf (`client/figure.ts`).
- **Anzeige:** Prozent bis zum Mond, Fortschritt in der Welt, Rekord, Tempo, Abstand zur eigenen Bestzeit an jedem Feuer; einstellbar auf Alles, Schlank, Aus.
- **Dazu:** Fotomodus mit Bilddatei, Zahlen in der Pause, Zwischenzeiten im Ergebnis, drei neue Erfolge.
- Kosten auf „Hoch“ an denselben acht Stellen: Zeichenaufrufe unverändert, Dreiecke 2,25 auf 2,29 Mio.

### Vierte Überarbeitung: Gesichter und Haare
- **Mimik** (`client/face.ts`): Blinzeln, Blicke, Kopfdrehung, dazu Ausdruck passend zur Lage: Lachen, Angst beim Fallen, Anstrengung beim Hochziehen, Schmerz. Vorher war allen acht ein starrer, grimmiger Ausdruck eingestellt.
- **Haare** (`client/locks.ts`, `tools/hoehenrausch/hair`): Frisuren aus 9.000 bis 22.000 Einzelhaaren, an den Kopf angepasst und zu 137 bis 1.000 breiten Bündeln zusammengefasst; jedes Bündel trägt ein Bild seiner eigenen Haare. Grundlage sind die Blender-Demofrisuren von Daniel Bystedt (CC BY-SA, siehe CREDITS.md), Björns Haar und Bart sind selbst erzeugt. Tunde behält sein Kurzhaar.
- Lange Haare schwingen mit; der Bart folgt dem Kiefer. Auf „Niedrig“ entfällt die weiche zweite Schicht. Der Download des Spiels wächst dadurch um rund 25 MB.
- **Gesicht** (`client/figure.ts`): Augen mit Glanz, weiche Brauen und Wimpern, Zähne, Hautstruktur, doppelt so scharfe Haut- und Haartexturen.
- **Editor:** Beim Reiter „Person“ fährt die Kamera ans Gesicht.
- Aus der Entfernung werden Strähnen und weiche Haarränder reduziert. Aus der Nähe kosten Figuren mehr als vorher; eine Bildrate auf echter Grafikkarte ist nicht gemessen.

## 6. Leistung
Gemessen wurden Zeichenaufrufe und Dreiecke je Bild entlang des Wegs, **keine Bildraten auf echter Grafikkarte**. Vorher ist die veröffentlichte Fassung.

| Stufe | Zeichenaufrufe vorher | nachher | Dreiecke vorher | nachher |
|---|---|---|---|---|
| Niedrig | 114 | 185 | 0,49 Mio. | 0,65 Mio. |
| Mittel | 216 | 294 | 1,12 Mio. | 1,30 Mio. |
| Hoch | 254 | 589 | 1,28 Mio. | 2,16 Mio. |

Mittelwerte über 24 Stellen, nur „Hoch nachher“ über 8. Das Spiel ist also **aufwendiger** als vorher, auf „Hoch“ deutlich, wegen Umgebung und Kaskadenschatten. Dagegen helfen vereinfachte Fernmodelle, begrenzte Schattenweite, das Weglassen unsichtbarer Tiere und die automatische Auflösung. Die erste Fassung der Umgebung lag noch bei bis zu 1.569 Aufrufen. Daten: rund 53 MB statt rund 42 MB.

## 7. Ausgeführte Tests
Alle hier genannten Läufe wurden wirklich ausgeführt.

- **Gesamte App:** 2.464 Einheitentests bestanden, 15 übersprungen, keiner fehlgeschlagen. Darin 59 für dieses Spiel (`web/src/games/hoehenrausch/tests/`).
- **Jeder der 1.635 Sprünge** der ausgelieferten Welt ist mit der echten Spielphysik geschafft worden, nach Welten getrennt; der Hauptweg ist von Feuer zu Feuer lückenlos; alle 18 Zeitprüfungen schafft der Prüfläufer unter der Vorgabe.
- **Mechaniken einzeln:** Schaukel, Aufzug, Förderband, Zeitplatte, Sirup, Butter, Böen, Aufwind.
- **Boutique und Speichern:** Kauf, Doppelkauf, zu wenig Geld, nie unter null, Neuladen, abgeschnittene und gefälschte Stände, voller Speicher, Übernahme alter Stände.
- **Online zu dritt und zu viert:** gegenseitige Sicht, Ring und Reihe, zwei Feuer im selben Moment, Abbruch und Rückkehr, Wechsel der Leitung, Sturz an der Kette.
- **Browser:** 8 Abläufe (`web/e2e-hoehenrausch/play.spec.ts`). Der Ablauf zu zweit überschritt zunächst zweimal die Zeitgrenze. Ursache war unnötige Rechenlast durch unsichtbare Tiere; nach der Korrektur besteht er.

## 8. Verbleibende Schwächen
- Die Tiere sind selbst modelliert und einfach animiert, keine Filmqualität.
- Der Weltbau gelingt nicht mit jeder Startzahl; ausgeliefert wird eine fertig geprüfte Welt (Startzahl 9).
- Die Boutique speichert auf dem Gerät. Wer dort die Daten von Hand ändert, kann sich Münzen geben. Das verschafft keinen Vorteil im Spiel.

## 9. Nicht überprüfbar
- Bildrate und Bildeindruck auf echten Grafikkarten und Handys.
- Höreindruck: Die Klänge sind eingebaut, aber niemand hat sie hier gehört.
- Ob ein Mensch jede Stelle als fair empfindet. Bewiesen ist nur, dass jeder Sprung mit der Spielphysik geht.
- Vier vollständige Spiele gleichzeitig: Getestet wurde ein echter Browser mit drei echten Serververbindungen ohne eigenes Bild.

## 10. Nächste Schritte
1. Am eigenen PC auf „Hoch“ spielen und die Bildrate ansehen (Einstellungen, „Bildrate anzeigen“).
2. Zu dritt oder viert an der Kette spielen und schwierige Stellen melden.
3. Danach Schwierigkeit und Preise nach echten Erfahrungen nachstellen.
