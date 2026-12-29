# ABSAUFEN! Teil 4: Feinarbeit

Bilder liegen in `docs/bilder/teil4/`, jeweils vorher (Stand 3.270.0) und nachher, vom Platz des Spielers aus.

## 1. Zahltagfenster
War seit 3.269.2 erledigt und blieb unangetastet. `tests/payday.test.ts` läuft weiter.

## 2. Beim Spielen sieht man das Spiel
- Nach dem Start fährt der Blick weich zurück, bis Gerät, Pult, Regeltafel und Anzeige im Bild sind. Nach dem Ergebnis geht er wieder zum Startknopf.
- Wer Maus oder Finger bewegt, behält die Kontrolle.
- Druckkessel: Während man zuschaut, heißt **E** »Aussteigen«.

Entscheidungen:
- In der einfachen Steuerung (Standard am Handy) gibt es keinen Schwenk: Das Tischfenster zeigt den Tisch dort schon ganz. Mit ausgeschalteter einfacher Steuerung schwenkt auch das Handy.
- Während des Zuschauens wird dicht vor dem Auge nicht gezeichnet, damit Wimpel und Seile nichts verdecken.

## 3. Abgeschnittene und verdeckte Anzeigen
- Fliegende Texte werden in den sichtbaren Bereich geschoben (auch wenn ihre Mitte schon knapp draußen ist) und über Effekte gezeichnet.
- Gäste halten den Platz zwischen Spieler, Gerät, Pult und Regeltafel frei, beim Zuschauen bis zum Auge. Wer gerade ausweicht, wird in dem Moment nicht gezeichnet.
- Krabbenrennen: Jede Bahn trägt ihren Namen auf eigener Höhe.
- Regeltafel: Würde sie aus dem Bild ragen, klappt sie klein zum Tisch hin ein. Beim Hinschauen wird sie wieder groß.

## 4. »Verbindung weg« beim Szenenwechsel
- Stand die Seite selbst still (Aufbau einer Halle), zählt die Stille nicht. Vor dem Trennen kommen wartende Nachrichten an die Reihe. Echte Ausfälle werden weiter erkannt (`tests/net.test.ts`).
- Die Pulte einer Halle entstehen über mehrere Bilder verteilt.
- Gemessene längste Blockade mit vierfach gebremstem Prozessor (ohne Grafikkarte): PC 0,2 bis 1,2 s, Handy 0,1 bis 1,0 s. Vorher bis 1,3 s. Den größten Rest braucht der erste Aufbau von Grafik und Schiff.
- Die falsche Meldung ließ sich in der Testumgebung weder vorher noch nachher auslösen. Die Bilder `4-verbindung-*` zeigen deshalb denselben Zustand; belegt ist die Reparatur durch die Tests.

## 5. Läden im Hafenviertel
- Kontor: Aktenstapel, Muränes Porträts, eine große Uhr. Laden: Netz, Taue, Fässer, Waage; die kaufbaren Waren stehen als Modelle mit Preisschild im Regal. Kleiderkiste: angezogene Puppen und ein Hutbrett. Pfandpresse: Zahnräder, Rohre, Pfandstücke mit Anhänger.
- Zum Anfassen: Stempel, Ladenglocke, Hutständer, Dampfventil (je ein Geräusch, eine Bewegung und ein Effekt). Der Server prüft Ort und Phase.

## 6. Vier Hallen auf Augenhöhe
- Promenade: großes Lichterrad, davor ein zwei Stufen tiefer Platz mit dem Brunnen (Senke).
- Maschinenhalle: man beginnt in einem engen Rohrgang, der sich öffnet; hinten ein großes Schwungrad.
- Ballsaal: die große Mitteltreppe, darüber eine Orgel, deren Lampen nacheinander leuchten.
- Tiefsee-Tresor: eine Brücke quer durch die Saalmitte (man geht unter ihr durch, das Polster davor wirft hinauf), dahinter ein Riesenkrake im Glas.
- Entscheidungen: Die Schilder der Hallennamen hängen jetzt neben dem Blickziel. In der Senke laufen keine Gäste. Der Fall-Test erlaubt Positionen unter Hallenboden nur innerhalb der Senke. Das Testwerkzeug `go at:x,z` setzt jetzt auf die Höhe der laufenden Halle.

## 7. Geprüft und repariert: Ton, Spielzeug, Enden, lange Fahrten

### Spielzeug im Viertel (alle acht im laufenden Spiel gespielt)
Bilder: `bilder/teil4/7-spielzeug-vorher.jpg` und `7-spielzeug-nachher.jpg`.

- **Angeln, Dosenwerfen:** Reaktion war schon da (Meldung und Ton), unverändert.
- **Korbwurf – echter Fehler:** Im Hafenviertel wurde jeder Gegenstand hinter z = 15,2 zurück auf den Platz gesetzt (die Hallengrenze galt auch draußen). Der Korb hängt bei 14,6, ein Wurf, der knapp dahinter flog, verschwand. Behoben. Dazu neu: Meldung „Korb! Nummer n“ und mehr Münzen.
- **Trampolin:** Sterne und ein höher werdender Ton je Sprung, alle fünf Sprünge Münzen.
- **Rutsche:** Platscher am Ende.
- **Netz:** Der Mast ist jetzt fest, man klettert hinauf; oben Münzen, Fanfare und Meldung.
- **Planken:** Fähnchen zeigen, wo die Wege hinführen; am Ende der Planken Münzen, Fanfare und Meldung.
- **Wippe:** knarrt und staubt auch, wenn man allein darauf läuft.
- Nicht geprüft: die Wippe zu zweit (ein Spieler schleudert den anderen) im Browser; dafür gibt es den Test im Spielkern.

### Ton
- Alle 246 Geräusche offline berechnet: keines übersteuert, keines ist stumm.
- An jedem Tisch Geräusche bei Einsatz, Start und Ergebnis (im laufenden Spiel mitgeschrieben). Beim Turm nur Einsatz und Start: er braucht Klettern von Hand.
- Regler im Menü wirken sofort (auf null: beide Kanäle 0; auf voll: Musik 0,62, Effekte 0,90). Der Stimmenregler wurde nicht mit echtem Sprachchat geprüft.
- Musik wechselt: Lobby, Hafen, Halle, Untergang, Finale, je Ende ein eigenes Stück.
- Nicht geprüft: wie es klingt (Lautsprecher gibt es hier nicht), nur Pegel und Auslöser.

### Enden
Untergang, „Abgesoffen“, „Stinkreich“, „Gerettet“ und „Die Untiefe gehört euch“ nacheinander mit zwei Personen gespielt. Der Erklärtext unter dem Titel war über der Grotte schwer zu lesen; er hat jetzt einen dunklen Hintergrund (`bilder/teil4/7-enden-vorher.jpg` / `7-enden-nachher.jpg`).

### Zwölf Runden mit 2 und 6 Personen
Neuer Test `tests/voyage.test.ts`: eine ganze Fahrt nur mit dem, was Spieler senden können (Aufgaben am Brett lösen, Roulette, Glocke, Beiboot), ohne Testbefehle, ohne geschenktes Geld. 2 und 6 Personen erreichen Runde 12 und das Ende.

Wartezeiten außerhalb der Spielrunde, wenn alle sofort handeln: Überfahrt 14 s, Einsatzbesprechung 9 s, Zahltag 6 s. Nichts davon liegt über 20 s; nichts zu ändern.

Nicht geprüft: eine Fahrt in Echtzeit im Browser mit Menschen (rund 40 Minuten). Ob jemandem an einer Stelle unklar ist, was als Nächstes kommt, kann nur ein Mensch beurteilen.

## 8. Risikostufen
Bilder: `bilder/teil4/8-risiko-pc-vorher.jpg`, `8-risiko-pc-nachher.jpg`, `8-risiko-handy-vorher.jpg`, `8-risiko-handy-nachher.jpg`.

Neue Regel „Risiko“ in „Regeln dieser Fahrt“: Normal, Hoch, Extrem, mit Erklärung darunter. Sie steht in der Lobby, am Zahltag und in der Schlussbilanz. Texte in allen 14 Sprachen. Der Server entscheidet; alte Spielstände sind „Normal“.

**Entscheidungen:**
- „Schwierigkeit“ (Normal/Schwer/Extrem) bleibt bestehen; sie hebt nur, wie schnell die Rechnungen wachsen. „Risiko“ ist davon unabhängig. Nichts Bestehendes wurde entfernt.
- Hoch: Rechnungen × 1,05, Höchsteinsätze × 1,5. Extrem: Rechnungen × 1,15, Höchsteinsätze × 2. Jobs, Vorschuss, Pfandpresse und Sonderbelohnungen zahlen wie bei Normal. Sonst wäre die höhere Stufe nur dasselbe Spiel mit größeren Zahlen.
- Die Werte kommen aus der Fahrten-Rechnung. Steilere Stufen (× 1,25 / × 1,5) waren fast nie zu schaffen und wurden verworfen.
- Gewinnchancen und Quoten sind unverändert.

Nachgerechnet: `tests/risk.test.ts` (jede Stufe über 12 Runden schaffbar, seltener als Normal) und die Tabelle „Risikostufen“ in `ABSAUFEN-BALANCE.md`.

Grenze der Rechnung: Die vorsichtige Spielweise (kleine Einsätze) schafft Hoch und Extrem nur noch selten. Das ist gewollt, die Stufen verlangen größere Einsätze.

## 9. Abschluss
- `npx tsc -b`: ohne Fehler.
- `npm run lint`: gibt es in diesem Projekt nicht (kein solches Skript, kein Linter eingerichtet). Nicht geprüft.
- `npx vitest run src/absaufen`: 329 Tests in 26 Dateien, alle bestanden.
- `npx playwright test -c playwright.absaufen.config.ts`: 39 Tests, alle bestanden.
- Der erste Browser-Durchlauf fand einen Fehler aus Abschnitt 2: Während der Blick auf das Gerät schwenkte, taten Pfeiltasten und Steuerkreuz nichts. Behoben; wer einen Knopf anwählt, hat sofort die eigene Sicht zurück.
- Sechs-Personen-Test: läuft jetzt nach allen anderen und allein, mit mehr Zeit je Schritt. Geprüft wird dasselbe wie vorher. Allein starten: `--project=crew --no-deps`.

## Was nicht geprüft werden konnte
- Kein echtes Handy, iPad oder Controller: alles im Browser mit nachgestellten Größen, Fingern und Controller.
- Keine Grafikkarte: Ruckeln und Aussehen auf echten Geräten ist offen.
- Kein Lautsprecher: Ton nur nach Pegel und Auslöser, nicht nach Gehör. Sprachchat nicht mit echten Mikrofonen.
- Keine zwölf Runden in Echtzeit mit Menschen; Leerlauf und Verständlichkeit nur per Ablauf gemessen.
- Die Wippe wurde im Browser nur allein ausprobiert, nicht zu zweit.
- Die Risikostufen sind nur nachgerechnet; ob sie sich richtig anfühlen, zeigt erst das Spielen.
- Die Live-Seite kann von hier nicht gespielt werden, falls das Netz sie sperrt; geprüft wird dort dann nur, dass die Veröffentlichung durchläuft.
