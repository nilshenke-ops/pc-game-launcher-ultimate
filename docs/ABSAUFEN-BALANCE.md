# ABSAUFEN! – Balance

Erzeugt mit `npm run balance:absaufen` (Ordner `web`). Nicht von Hand ändern.

## Was gerechnet wird

10.000 Fahrten je Zeile, mit den echten Tischmodulen des Servers, den echten Preisen, Gegenständen, Aufträgen, Löhnen und Rechnungen aus `web/src/absaufen/shared/balance.ts`. Jede Person hat 300 Sekunden je Runde, läuft zwischen den Tischen, arbeitet und spielt an den Tischen, die auf dem Deck wirklich stehen. Nicht enthalten: Reden, Umfallen, Ereignisse, geheime Räume und Nebenaufgaben. Echte Crews liegen deshalb je nach Absprache darüber oder darunter.

- **vorsichtig:** erst arbeiten, dann eine Person mit kleinen Einsätzen an ruhigen Tischen, keine Gegenstände
- **mutig:** arbeiten, dann ein großer Einsatz nach dem anderen an riskanten Tischen, keine Gegenstände
- **planvoll:** arbeiten, mittlere Einsätze, Aufträge, Marken für nützliche Gegenstände, Anzugteile auslösen

Die drei Spielweisen sind Annahmen über Menschen, keine Messung an echten Crews. Kleine Änderungen daran verschieben die Werte deutlich, bei der vorsichtigen Crew schon ein um einen Prozentpunkt kleinerer Einsatz.

## Geschaffte Fahrten

| Spielweise | Personen | Ziel Normal | Normal | Schwer | Extrem | Verloren in Abschnitt 1 (Normal) |
|---|---|---|---|---|---|---|
| vorsichtig | 1 | 15 bis 25 % | 17,5 % | 0,9 % | 0,0 % | 0,5 % |
| vorsichtig | 3 | 15 bis 25 % | 24,8 % | 5,1 % | 1,1 % | 0,6 % |
| vorsichtig | 6 | 15 bis 25 % | 15,7 % | 3,1 % | 0,6 % | 5,5 % |
| mutig | 1 | 30 bis 45 % | 32,3 % | 9,2 % | 2,5 % | 4,0 % |
| mutig | 3 | 30 bis 45 % | 41,6 % | 19,5 % | 9,1 % | 2,7 % |
| mutig | 6 | 30 bis 45 % | 42,4 % | 27,5 % | 17,8 % | 6,8 % |
| planvoll mit Gegenständen | 1 | 45 bis 60 % | 57,9 % | 30,0 % | 12,4 % | 3,6 % |
| planvoll mit Gegenständen | 3 | 45 bis 60 % | 48,3 % | 27,6 % | 16,7 % | 3,4 % |
| planvoll mit Gegenständen | 6 | 45 bis 60 % | 59,2 % | 42,9 % | 25,9 % | 5,7 % |

### Bezahlte Rechnungen je Runde (Normal, 3 Personen)

| Spielweise | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| vorsichtig | 100 % | 98 % | 78 % | 77 % | 76 % | 76 % | 73 % | 73 % | 72 % | 75 % | 77 % | 76 % |
| mutig | 100 % | 85 % | 84 % | 81 % | 81 % | 81 % | 85 % | 84 % | 85 % | 82 % | 83 % | 82 % |
| planvoll mit Gegenständen | 97 % | 88 % | 88 % | 85 % | 85 % | 86 % | 83 % | 84 % | 85 % | 83 % | 85 % | 85 % |

## Keine sichere Strategie

| Versuch | 1 Person | 3 Personen | 6 Personen |
|---|---|---|---|
| nur Jobs, kein Einsatz | 0,0 % | 0,0 % | 0,0 % |
| alle Jobs, dann große Einsätze, ohne Gegenstände | 44,8 % | 22,3 % | 42,4 % |
| alles ausgereizt: Jobs, große Einsätze, Gegenstände | 69,3 % | 63,1 % | 77,1 % |

Warum Jobs allein nie reichen: Jeder Job senkt den Lohn des nächsten in dieser Runde um 27 %. Unendlich viele Jobs brächten 64 % (1 P.), 62 % (3 P.), 59 % (6 P.) der Rechnung, dazu 30 % Vorschuss. Alle Anzugteile einer Crew zusammen decken einmalig 27 % (1 P.), 46 % (3 P.), 46 % (6 P.) einer Rechnung.

Wer pleite ist, bekommt je Job mindestens 20 % des vollen Lohns, bis wieder 5 % der Rechnung in der Kasse liegen. Das dauert höchstens eine Minute (Test in `balance.test.ts`).

## Kein Tisch ist allen überlegen

5.000 Fahrten je Tisch, 3 Personen, alle Jobs und große Einsätze, ohne Gegenstände, und nur dieser eine Tisch steht auf dem Schiff. Im Spiel stehen je Runde nur ausgeloste Tische, und kein Tisch kommt in allen Abschnitten vor.

| Tisch | geschaffte Fahrten |
|---|---|
| Tiefenlot | 29,5 % |
| Muschel-Baccarat | 29,4 % |
| Truhenkette | 27,6 % |
| Angel-Blackjack | 27,5 % |
| Hafenwürfel | 24,5 % |
| Hafenquerung | 23,8 % |
| Druckkessel | 23,6 % |
| Strudel-Roulette | 22,1 % |
| Achtarm-Würfeln | 21,3 % |
| Krakenturm | 20,4 % |
| Kanonenrad | 19,2 % |
| Seeminen | 18,3 % |
| Krabbenrennen | 13,1 % |
| Kapitänspoker | 7,9 % |
| Steuerrad des Glücks | 5,7 % |
| Perlen-Keno | 3,6 % |
| Blasenbrett | 1,5 % |
| Muschel-Automat | 1,1 % |

„Alle Mann!“ zahlt als einziger Tisch mehr aus, als er einnimmt (110 %). Er geht nur einmal je Runde und nur, wenn alle gemeinsam drücken.

## Quoten: angezeigt und gemessen

1.000.000 Spiele je Zeile auf den Tischmodulen des Servers. „–“: Der Tisch zeigt keine einzelne Gewinnchance, sondern den Anteil, der zurückkommt.

| Einsatz | Chance angezeigt | gemessen | Rückzahlung angezeigt | gemessen |
|---|---|---|---|---|
| Druckkessel, Ausstieg bei ×2 | 48,50 % | 48,56 % | 97,00 % | 97,11 % |
| Druckkessel, Ausstieg bei ×5 | 19,40 % | 19,41 % | 97,00 % | 97,05 % |
| Kanonenrad, Koralle | 45,83 % | 45,80 % | 96,25 % | 96,18 % |
| Kanonenrad, Perle | 8,33 % | 8,37 % | 98,33 % | 98,81 % |
| Muschel-Automat | 32,00 % | 32,00 % | 97,00 % | 96,67 % |
| Krabbenrennen, Krabbe 1 | 35,00 % | 34,94 % | 98,00 % | 97,84 % |
| Krabbenrennen, Krabbe 2 | 25,00 % | 24,95 % | 97,50 % | 97,32 % |
| Krabbenrennen, Krabbe 3 | 18,00 % | 18,02 % | 97,20 % | 97,31 % |
| Krabbenrennen, Krabbe 4 | 13,00 % | 13,01 % | 97,50 % | 97,55 % |
| Krabbenrennen, Krabbe 5 | 9,00 % | 9,01 % | 97,20 % | 97,31 % |
| Alle Mann! | 50,00 % | 49,99 % | 110,00 % | 109,99 % |
| Achtarm-Würfeln, unter 28 | 45,95 % | 45,97 % | 96,50 % | 96,54 % |
| Achtarm-Würfeln, genau 28 | 8,09 % | 8,04 % | 97,13 % | 96,52 % |
| Truhenkette, nach 1 | 83,33 % | 83,30 % | 96,67 % | 96,62 % |
| Truhenkette, nach 3 | 50,00 % | 50,00 % | 97,00 % | 96,99 % |
| Angel-Blackjack, einfache Strategie | – | – | 99,10 % | 99,19 % |
| Strudel-Roulette, Rot | 48,65 % | 48,65 % | 97,30 % | 97,30 % |
| Strudel-Roulette, Dutzend | 32,43 % | 32,40 % | 97,30 % | 97,20 % |
| Strudel-Roulette, eine Zahl | 2,70 % | 2,69 % | 97,30 % | 96,81 % |
| Steuerrad des Glücks | – | – | 95,83 % | 95,90 % |
| Muschel-Baccarat, Crew | 44,62 % | 44,60 % | 98,76 % | 98,69 % |
| Muschel-Baccarat, Krake | 45,86 % | 45,87 % | 98,95 % | 98,92 % |
| Muschel-Baccarat, Unentschieden | 9,52 % | 9,51 % | 95,20 % | 95,05 % |
| Kapitänspoker, sinnvoll gehalten | – | – | 97,70 % | 98,10 % |
| Hafenquerung, 3 Spuren | 61,41 % | 61,42 % | 97,03 % | 97,05 % |
| Hafenquerung, 6 Spuren | 37,71 % | 37,73 % | 96,93 % | 96,96 % |
| Perlen-Keno | 36,69 % | 36,67 % | 97,12 % | 96,81 % |
| Krakenturm, Stockwerk 1 | 66,67 % | 66,67 % | 97,33 % | 97,34 % |
| Krakenturm, Stockwerk 3 | 29,63 % | 29,63 % | 96,89 % | 96,88 % |
| Blasenbrett | – | – | 97,01 % | 96,97 % |
| Tiefenlot, 33 % | 33,00 % | 32,99 % | 96,69 % | 96,65 % |
| Tiefenlot, 60 % | 60,00 % | 59,96 % | 96,60 % | 96,54 % |
| Hafenwürfel | 49,29 % | 49,24 % | 98,59 % | 98,47 % |
| Seeminen, 3 Minen, 3 Felder | 66,96 % | 66,99 % | 96,42 % | 96,47 % |
| Seeminen, 5 Minen, 4 Felder | 38,30 % | 38,23 % | 96,90 % | 96,72 % |
