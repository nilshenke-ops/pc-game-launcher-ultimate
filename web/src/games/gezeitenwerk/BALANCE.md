# Balance

Die Zahlen stammen aus dem Simulator `sim/balance.ts`; `tests/balance.test.ts` hält sie fest. Es ist ein Rechenmodell, **keine Messung an echten Spielern**.

## So rechnet das Modell

- Für jede Ware wird die Arbeit in Maschinenminuten bestimmt, vom Erz aufwärts und mit den normalen Rezepten.
- Drei Spielweisen bauen verschieden schnell, sind verschieden oft unterwegs und nutzen ihre Maschinen verschieden gut:

| | Maschinen je Minute | Anteil unterwegs | nützliche Maschinenzeit | erste neue Linie |
|---|---|---|---|---|
| gemütlich | 0,22 | 40 % | 50 % | 5 min |
| normal | 0,38 | 30 % | 60 % | 3,5 min |
| geübt | 0,75 | 20 % | 72 % | 2 min |

- Mit jeder Stufe sinkt die nützliche Zeit um ein Zehntel des Ausgangswerts, weil längere Ketten öfter leerlaufen. Neue Linien dauern je Stufe ein Drittel länger.
- Der Bau der Maschinen samt Bändern, Masten und Boden kostet Ware und zählt mit.
- Die Mengen sind so gewählt, dass „normal“ in der Mitte des Ziels landet. Der erste Auftrag bleibt bei 40 Rosteisen, weil die Einführung darauf aufbaut. Türme wachsen langsamer als Aufträge, weil man ihre Teile selbst trägt.

## Ergebnis

| Stufe | gemütlich | normal | geübt | Maschinen (normal) | Arbeit in Maschinenminuten |
|---|---|---|---|---|---|
| 0 Gestrandet | 29 min | 21 min | 14 min | 7 | 34 |
| 1 Das kleine Licht | 74 min | 48 min | 32 min | 12 | 255 |
| 2 Zahn um Zahn | 141 min | 94 min | 63 min | 24 | 855 |
| 3 Schwarzer Stahl | 166 min | 113 min | 77 min | 35 | 1.394 |
| 4 Mit der Tide | 228 min | 155 min | 106 min | 63 | 2.417 |
| 5 Unter Wasser | 258 min | 175 min | 120 min | 85 | 3.615 |
| 6 Der Graben | 293 min | 198 min | 135 min | 132 | 4.307 |
| 7 Das neue Leuchtfeuer | 326 min | 220 min | 150 min | 170 | 5.489 |

| Stufen | Ziel | gemütlich | normal | geübt | Fabrik (Ziel) | Fabrik (gemütlich / normal / geübt) |
|---|---|---|---|---|---|---|
| 0–1 | 60–75 min | 103 min | 69 min | 46 min | 8–15 | 9 / 12 / 14 |
| 2–3 | 180–240 min | 307 min | 207 min | 140 min | 25–45 | 28 / 35 / 43 |
| 4–5 | 300–360 min | 486 min | 330 min | 226 min | 60–110 | 68 / 85 / 105 |
| 6–7 | 360–480 min | 619 min | 418 min | 285 min | 120–220 | 135 / 170 / 210 |

Das Modell lässt „geübt“ deutlich schneller werden als den Zielbereich und „gemütlich“ langsamer. Das ist gewollt: Das Ziel gilt für „normal“.

## Etwas Neues alle 10 bis 15 Minuten

Ab Stufe 2 schickt Jorun nach jedem Drittel eines Auftrags ein Dankpaket mit Dingen für die Forschung. Mit Aufträgen und Türmen zusammen liegen im Modell bei „normal“ höchstens 15 Minuten zwischen zwei Neuigkeiten; Funde, Funksprüche und Schauplätze kommen dazu.

## Alte Spielstände

Die laufende Stufe behält die alten Mengen (`data/plan3.ts`, Feld `keep`). Neue Aufträge und spätere Stufen gelten mit den neuen Mengen.

## Liefermengen


**Stufe 0 Gestrandet:** Erstes Eisen: 40 Rosteisen; Stäbe und Blech: 50 Stab, 26 Blech; Kupfer und Draht: 50 Grünkupfer, 75 Draht; Vorrat anlegen: 150 Rosteisen, 100 Niete.

**Stufe 1 Das kleine Licht:** Kesselblech: 210 Blech; Gut verteilt: 300 Stab, 300 Niete; Fester Boden: 210 Kalkmörtel; Viele Hände: 650 Draht, 650 Niete; Schwarzes Gold: 300 Schwarztorf, 300 Blech. Turm der Kieler Bank: 180 Rosteisen, 140 Draht, 90 Kalkmörtel.

**Stufe 2 Zahn um Zahn:** Hüllen: 190 Gehäuse; Räder und Glas: 400 Zahnrad, 290 Glas; Es rollt: 75 Laufwerk; Gewickelt: 400 Spule; Das Dorflager: 290 Gehäuse, 750 Kalkmörtel.

**Stufe 3 Schwarzer Stahl:** Das erste Tau: 280 Tau; Klarer Blick: 400 Klarglas; Zäher Stahl: 850 Schwarzstahl; Schienen: 280 Träger; Pläne: 170 Laufwerk, 350 Spule; Tempo: 400 Träger, 1.000 Kalkmörtel; Über den Dingen: 170 Linse. Turm im Rippenwald: 110 Träger, 26 Linse, 110 Spule.

**Stufe 4 Mit der Tide:** Segel setzen: 700 Segeltuch, 230 Takelage; Der erste Ton: 700 Klangschale; Lichtfang: 450 Spiegel, 170 Stufenlinse; Öl und Harz: 550 Träger, 450 Gehäuse; Die Kraft der Tide: 110 Tidenmotor; Trockene Füße: 450 Harz; Tief Luft holen: 1.400 Glas, 450 Gehäuse; Für stille Tage: 110 Signallampe, 350 Harz. Turm der Terrassen: 20 Tidenmotor, 35 Signallampe, 140 Harz, 14 Nebelglocke.

**Stufe 5 Unter Wasser:** Wetterfest: 700 Öltuch; Licht um die Ecke: 3.600 Lichtfaden; Schwingung: 270 Resonator, 700 Stimmgabel; Dicht: 1.100 Dichtmasse; Kluge Weichen: 1.100 Schaltplatte; Leinen los: 210 Druckgehäuse; Es rechnet: 110 Rechenwerk; Gewitterernte: 450 Signallampe, 270 Tidenmotor.

**Stufe 6 Der Graben:** Hoch hinaus: 140 Drachensegel; Nachtschein: 1.100 Leuchtglas; Noch tiefer: 140 Rechenwerk, 220 Druckgehäuse; Mondsilber: 850 Mondsilber; Reines Licht: 1.700 Leuchtextrakt; Schwere Lasten: 550 Tidenmotor, 2.200 Träger. Turm am Graben: 75 Druckgehäuse, 150 Mondsilber, 22 Rechenwerk, 30 Resonator.

**Stufe 7 Das neue Leuchtfeuer:** Ein Lied für den Turm: 150 Glockenspiel; Weiter Strahl: 150 Turmoptik; Prismen: 220 Prisma; Glut: 220 Glutzelle; Alles bereit: 550 Rechenwerk, 3.600 Leuchtextrakt; Der erste Kern: 35 Leuchtfeuerkern. Turm der Sturmkrone: 12 Leuchtfeuerkern, 260 Mondsilber, 170 Linse, 4 Glockenspiel, 8 Turmoptik.
