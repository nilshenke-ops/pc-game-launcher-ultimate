# ABSAUFEN! Teil 3 – Checkliste „letzter Schliff“

Ein Haken heißt: im laufenden Spiel gesehen, mit Bild (links vorher, rechts nachher, in `docs/bilder/teil3/`).

## Sichtfehler

- [x] F1 Fliegende Texte stehen unter der oberen Anzeige und ganz im Bild. (Bild: `f2-kessel-nachher.jpg`, kein Vorher-Bild)
- [x] F2 Der Faktor am Druckkessel bleibt auf dem Gerät und im Bild. (`f2-kessel-nachher.jpg`, kein Vorher-Bild)
- [x] F3 Freie Sicht vom Startplatz. (`f3-maschinenhalle.jpg`)
- [x] F4 Figur und Kronleuchter im Ballsaal haben Form und Farbe. (`f4-ballsaal.jpg`)
- [x] F5 Roulette, Würfel und Krabbenrennen sind zum Spieler geneigt. (`f5-roulette.jpg`, `f5-krabben.jpg`)
- [x] F6 Große Handschuhe mit Daumen, die nach einem Gewinn jubeln. (`f6-haende.jpg`)
- [x] F7 Höchstens vier Tischnamen, ohne Überlappung und nicht abgeschnitten. (`f7-namen.jpg`)
- [x] F8 Die Regeltafel kommt beim Anschauen groß vor die Kamera, auch am Handy. (`f8-tafel.jpg`)
- [x] F9 Handy-Lobby: Regelzeile und „Ablegen“ sind beide sichtbar. (`f9-lobby.jpg`)
- [x] F10 Handy-Tischfenster: „ALLES“ steht über die ganze Breite. (`f10-fenster.jpg`)
- [x] F11 Sechs-Personen-Test: auf zwei Kernen bestanden (5,7 Minuten). Auf einem Kern nachgestellt: der Test wartete nur 15 Sekunden auf die Lobby, jetzt 60. Auf nur einem Kern reicht danach seine Gesamtzeit von 7 Minuten noch nicht.

## Hafenviertel (A)

- [x] 40 × 40 m: Kai, Platz, zwei Gassen, Hintergasse, Leuchtturm, Fischstand, Hausboote. (`hafen-rundgang.jpg`)
- [x] Kontor, Barnabas' Laden, Kleiderkiste und Pfandpresse sind Häuser mit Innenraum, der Anleger liegt am Kai.
- [x] Höhen: Kisten aufs Dach, Planken über die Gassen, Rutsche, Netz, Trampolin, Wippe.
- [x] Spielzeug: Korbwurf, Angeln, Dosenwerfen, Wippe, Möwen, die Hüte klauen. (`hafen-spielzeug.jpg`)
- [x] Vier Nachbarn mit eigenen Sätzen in 14 Sprachen.
- [x] Nach einer bezahlten Rechnung: Wimpel, Plakate, Zeitung mit euren Namen. Ab vier Runden dazu Fahnen und roter Teppich (in vier bezahlten Runden gesehen; Kasse und Zeit per Test-Befehl abgekürzt).
- [x] Alle Stationen bleiben über den Hafenplan mit zwei Klicks erreichbar. Am Handy geprüft. (`hafen-handy.jpg`)

## Muränes Grotte (B)

- [x] Höhle mit Schreibtisch, Riesenwaage, Tresor und zwei Krebsen. (`grotte-zahltag-enden.jpg`)
- [x] Zahltag in der Welt: Chipberg gegen Gewicht, alle stehen am Hebel; die Anzeige sitzt am Rand.
- [x] Bezahlt: Konfetti, Muräne schäumt, dann zurück ins Viertel. Nicht bezahlt: Falltür und Wasser. (`grotte-fenster-falltuer.jpg`)
- [x] Die letzte Entscheidung: zwei große Knöpfe am Boden, auf die man sich stellt. Die Tasten am Bildschirm tragen einen hin.
- [x] Die vier Enden spielen in der Grotte; man läuft herum, die Bilanz kommt erst auf Wunsch. Im Bild gesehen: „Gerettet“ und „Abgesoffen“; „Reich“ und „Münze“ nutzen dieselbe Szene mit ihren bisherigen Requisiten.

## Grundrisse der Hallen (6)

- [x] Promenade: offene Halle unter der Kuppel, Brunnen in der Mitte, Palmen zum Klettern. (`hallen-grundrisse.jpg`)
- [x] Maschinenhalle: schmale Wege zwischen Maschinen, drei Ebenen mit Leitern (Boden, Steg, Kranstand), Förderbänder, Dampfdüsen, die wegblasen.
- [x] Ballsaal: runde Ecken, Drehbühne, Logen, große Treppe, schaukelnder Kronleuchter. Die Ecke mit dem Geheimraum bleibt eckig.
- [x] Tiefsee-Tresor: Kammern aus Glaswänden um eine Glaskuppel mit Wal, Tresortür, Meer hinter Glas.
- [x] Je drei Varianten pro Halle, per Los; 4.000 gebaute Schiffe auf Erreichbarkeit geprüft.

## Offen

- [ ] Muränes Grotte
- [x] Wucht am Tisch: eigenes Wahrzeichen je Tisch, große Anzeige, Spannung, Gewinn- und Verlustmoment, Zuschauer – gesehen im Spiel: `docs/bilder/teil3/wucht-am-tisch.jpg`
- [x] Gesamtprüfung in der Testumgebung: Regeltests, 39 Browser-Tests, Balance, alle 19 Tischarten in vier Größen (`docs/bilder/teil3/tische-1280.jpg`, `tische-handy.jpg`), Rechenleistung (unten)
- [ ] Bildrate auf echten Geräten (hier gibt es keine Grafikkarte, Anleitung unten)

## Rechenleistung (sechs Personen, gebaute Version, ohne Grafikchip)

| Halle | Zeichenaufrufe | Dreiecke | Rechenzeit je Bild | mit vierfach gebremstem Prozessor |
| --- | --- | --- | --- | --- |
| Promenade | 184 | 296.000 | 4,1 ms | 17 ms |
| Maschinenhalle | 195 | 278.000 | 4,1 ms | 18 ms |
| Ballsaal | 157 | 278.000 | 4,2 ms | 17 ms |
| Tiefsee-Tresor | 135 | 267.000 | 4,0 ms | 17 ms |

Teil 2 lag bei 123 bis 199 Zeichenaufrufen, 340.000 bis 426.000 Dreiecken und 5,2 bis 7,5 ms. Gemessen ist nur der Rechenanteil, nicht das Malen der Pixel.

## Bildrate auf dem eigenen Gerät messen

1. Spiel öffnen, Zahnrad oben rechts, Haken bei „Bilder pro Sekunde zeigen“.
2. Spielwiese starten, in jeder Halle einmal langsam im Kreis drehen und einen Tisch spielen.
3. Gut: meist 50 bis 60. Unter 30: in den Einstellungen die Grafik eine Stufe niedriger stellen.

