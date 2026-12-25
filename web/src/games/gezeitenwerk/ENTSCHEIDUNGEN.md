# GEZEITENWERK – Entscheidungen

- **Ort:** `web/src/games/gezeitenwerk`, eigene Seite `/spiele/gezeitenwerk` der Website, dazu eine einzelne HTML-Datei ohne Netz.
- **Vorbild:** Spielgefühl der Gattung (Ich-Sicht, Bauvorschau, sichtbare Waren auf Bändern), aber alle Namen, Formen, Karten, Texte, Klänge sind eigene.
- **Simulation:** 20 Schritte je Sekunde, reine Daten (JSON), kein Three.js. Jede Änderung ist ein Befehl (`sim/commands.ts`), gleiche Eingabe ergibt gleiches Ergebnis.
- **Wasser:** Pegel der See plus Becken. Für jedes 4-m-Feld ist bekannt, über welche Kante Wasser hinein muss. Deiche heben Felder an, Schöpfwerke leeren Becken. Keine Strömungsrechnung: stabil und schnell.
- **Pegel:** Ebbe −11 m, Flut +2 m, Springflut +6 m, Springebbe −15 m. Das Startplateau (9,5 m) bleibt immer trocken.
- **Rohre:** ein Netz je Abschnitt zwischen Pumpen und Ventilen, eine Flüssigkeit je Netz, Förderhöhe 12 m ab Quelle, 32 m ab Pumpe.
- **Überlast:** erst wirft das Netz Prioritätsschalter ab (höchste Zahl zuerst), dann fällt nach 2 Sekunden die Sicherung.
- **Züge:** 22 m lang, passen genau in einen Bahnhof, reservieren Gleisabschnitte zwischen Signalen und wenden nur, wenn es vorwärts keinen Weg gibt.
- **Fahrplan ändern** setzt einen fahrenden Zug an seinen letzten Bahnhof zurück.
- **Höhlen** sind Schluchten im Höhenfeld mit aufgesetztem Dach.
- **Einzeldatei:** eigener Bau (`vite.gezeitenwerk.config.ts`), Schriften und Rechenhelfer stecken mit in der HTML-Datei.
- **Bauplan-Auswahl:** ein Gebäude zählt, sobald ein guter Teil im Rahmen liegt oder eine Ecke darauf gesetzt wurde.
- **Bereichsmeldungen** schweigen in Filmszenen, damit nichts über dem Bild liegt.
- **Eingedeichtes Wasser:** hinter einem neuen Deich bleibt höchstens der Stand einer normalen Flut stehen, das Schöpfwerk senkt ihn bis unter den Boden. Die Meeresfläche wird dort nicht gezeichnet, solange der Pegel unter der Deichkrone liegt.
- **Gamepad in Fenstern:** der Fokus springt zum nächsten Element in Richtung des Sticks. Die Sterne für Favoriten auf den Kacheln lässt er aus, sonst wäre jeder zweite Schritt ein Stern.
- **Salzterrassen:** die Stufen haben sanftere Kanten, damit sie auf dem 4-m-Gitter nicht zacken.
- **Schrift:** Atkinson Hyperlegible (SIL Open Font License) statt Overlock, gut lesbar und schon Teil der Webseite.
- **Rauch und Dampf** gibt es nur an laufenden Maschinen in der Nähe, damit er zugleich zeigt, was arbeitet.
- **Bauplatz räumen (Teil 2, B1):** Was unter einem Gebäude oder einer Leitung wächst, wird aus den Gebäuden selbst berechnet und nicht gespeichert. Darum gilt es auch für alte Spielstände, ohne neues Speicherformat. Die Ernte kommt in den Rucksack, Rückgängig stellt Pflanze und Ernte wieder her. Nach einem Abriss wächst es nach der üblichen Zeit nach.
- **Unterholz** ist reine Anzeige und hält Abstand zu Gebäuden.

## Teil 2 (Auftrag in `AUFTRAG-2.md`)
- **Stil „Werft und Laterne":** ersetzt den bisherigen Grafikstil. Elfenbeinkeramik, Petrol, gealtertes Messing, Kelpholz und Segeltuch; Koralle nur für Warnung und Akzent, Algenlicht nur für „läuft". Vorbilder sind echte Werften, Leuchttürme, Schleusen und Brennöfen, keine anderen Spiele.
- **Hand:** Die Größe wird gemessen und nicht geschätzt: Das Werkzeug wird so weit verkleinert, bis es höchstens 18 % der Bildbreite einnimmt, in jedem Bildformat. Größe (50–100 %) und Seite sind einstellbar.
- **Petrol** ist im Modell etwas heller angelegt (#144F59) als in der Farbtafel (#0E3B43), weil es im Licht des Spiels sonst schwarz wirkt.
- **Bauanimation:** Die Maschine wächst mit leuchtender Schnittkante vom Boden nach oben, höchstens 1,15 s. Das kostet keine eigenen Modelle. „Weniger Bewegung" schaltet sie ebenfalls aus.
- **Ausbauten** sind eigene kleine Modelle neben der Maschine: Rohrkragen und Taucherhelm für abgedichtet, Fliehkraftregler für höheren Takt.
- **Bereichsmeldungen** stehen klein am linken Rand unter der Gezeitenuhr. Sie warten, solange gebaut, gelesen oder gefunkt wird, und verfallen nach einer Minute.
- **Symbole** entstehen vorab im Menü und nebenbei im Spiel. Bis dahin steht ein Umriss in der Farbe der Ware dort, nie eine leere Kachel.
- **Berührung:** Auf Geräten mit Touch-Knöpfen erscheinen keine Tastenhinweise.
- **Landmarken** (Rippen, Wrack, Häuser, Becken, Spalten) entstehen aus dem Gelände und stehen nicht im Spielstand. Alte Spielstände laden darum unverändert. Sie halten Abstand zu den bisherigen Fundorten.
- **Ferne Schatten:** statt einer zweiten Schattenkarte läuft der Bodenshader neun Schritte durch die Höhenkarte zur Sonne. Das spart einen ganzen Zeichendurchgang.
- **Wolkenmeer** erscheint erst oberhalb von 122 m Augenhöhe, damit von unten keine flache Wolkendecke zu sehen ist.
- **Donner** folgt dem Blitz mit Entfernung geteilt durch 340 m/s. „Weniger Bewegung" dämpft das Blitzlicht auf 15 %.
- **Grafik bleibt WebGL 2:** Ein Vergleich mit WebGPU ist hier ohne echte Grafikkarte nicht messbar; er steht für Phase 10 an.
