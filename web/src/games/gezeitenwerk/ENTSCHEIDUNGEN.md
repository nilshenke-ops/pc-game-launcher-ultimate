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
