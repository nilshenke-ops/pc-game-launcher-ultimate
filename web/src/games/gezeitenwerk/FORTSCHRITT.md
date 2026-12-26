# GEZEITENWERK – Fortschritt

Nur abgehakt, was wirklich gesehen oder gemessen wurde.

## Phasen
- [x] 1 Fundament: Daten, Weltgenerator, Simulation, Speicherformat, Tests
- [x] 2 Spielbarer Kern: Gelände, Wasser, Himmel, Figur, Bauen, HUD, Website
- [x] 3 Gezeiten & Welt
- [x] 4 Volle Produktion
- [x] 5 Transport
- [x] 6 Fortschritt & Geschichte
- [ ] 7 Leben & Klang: Tiere fertig und gesehen; der Klang ist eingebaut, wurde aber noch nicht angehört
- [ ] 8 Komfort: Gamepad nur mit einem nachgebildeten Gerät geprüft (Laufen, Schauen, Bauen, alle Fenster), noch nicht mit einem echten
- [ ] 9 Feinschliff: Bildrate auf echter Grafikkarte fehlt noch

## Automatische Tests
- [x] Rezeptgraph vollständig und in jeder Stufe erreichbar (`tests/data.test.ts`)
- [x] Bänder verlieren und verdoppeln nichts, Durchsatz aller fünf Bandarten (`tests/sim.test.ts`)
- [x] Durchsatz jeder Maschine mit jedem der 50 Rezepte auf 1 % (plus höchstens ein angefangener Takt)
- [x] Stromnetz: Überlast, Sicherung, Prioritätsschalter, Akku, Brennstoffdauer
- [x] Rohre: Menge bleibt erhalten, Nenndurchsatz, keine Vermischung
- [x] Züge stoßen nicht zusammen, Blockaden werden gemeldet
- [x] Speichern/Laden: danach derselbe Ablauf; beschädigte Stände werden gerettet
- [x] Kampagne per Skript von Stufe 0 bis zum Finale

## Prüfung im Spiel
- [x] Einführung mit echten Maus- und Tasteneingaben durchgespielt (ein Teil der Rohstoffe kam per Skript in den Rucksack)
- [x] Alle 7 Regionen, alle 7 Wetterarten, alle 7 Tiere gesehen
- [x] Flut, Ebbe und Springflut gesehen; Maschinenpause, Druckgehäuse und Becken laufen in `tests/sim.test.ts`
- [x] Deichring mit Schöpfwerk im Meer aufgestellt und bei Flut trocken gesehen (per Spielbefehl gebaut, Strom dabei vorgegeben)
- [x] 64 von 67 Gebäuden auf dem Testfeld aufgestellt; Hafen, Tidenrad und Schöpfwerk verlangen dort richtig nach Wasser
- [x] Wattwagen, Gondel und Drachen im Spiel fahren gesehen, Züge in den Tests
- [x] Seilrutsche und Rohrpost im Spiel benutzt; der Kahn wartet bei Ebbe und liefert bei Flut (per Spielbefehl eingerichtet)
- [x] Bauen, Kopieren, Rückgängig, Wiederholen, Streichen, Bauplan speichern und einfügen, Abriss mit echten Klicks
- [x] Alle 5 Turmszenen und das Finale gesehen; die Kampagne läuft im Test per Skript durch, noch nicht am Stück von Hand
- [x] Alle Fenster geöffnet und angesehen
- [x] 777 Bedienelemente in allen Fenstern per Skript gedrückt: kein Fehler (ob jede Wirkung stimmt, ist damit nicht einzeln geprüft)
- [x] Deutsch und Englisch vollständig (`tests/lang.test.ts`), Handygröße im Querformat angesehen
- [x] Speichern und Laden im Browser: derselbe Stand
- [x] 500 Maschinen, 500 Bänder, 2.000 Waren auf Bändern: 0,5 bis 1,7 ms je Simulationsschritt (erlaubt sind 50 ms), 6 bis 19 ms Rechenzeit je Bild
- [x] 500 Maschinen und 6.000 Waren auf Bändern: 0,6 ms je Simulationsschritt, 5 bis 6 ms Rechenzeit je Bild (das erste Bild 32 ms)
- [x] Neuer Grafikstil (3.240.0): Gebäude, Bänder, Rohre, Pflanzen, Himmel bei Tag und Nacht, Bauhologramm, Hand und ein Teil der Fenster auf Bildern angesehen
- [x] Neuer Grafikstil im Vergleich: der Prüfrechner (ohne Grafikkarte) braucht rund 20 % länger je Bild, fast nur wegen des dichteren Grases. 500 Maschinen und 2.000 Waren: 536 Zeichenaufrufe, 1,9 Mio. Dreiecke, 0,5 ms je Simulationsschritt, 4 bis 19 ms Rechenzeit je Bild
- [x] 3.243.0: Umgebung aller fünf Türme, zwei Ruinen und das Handy-Querformat im neuen Stil angesehen
- [x] 3.248.0: Unterholz (weicht Gebäuden aus, gemessen), Rinde, geschichteter Fels; Automatik senkt Auflösung und Qualitätsstufe (mit simulierter niedriger Bildrate geprüft). 500 Maschinen: 552 Zeichenaufrufe, 2,17 Mio. Dreiecke, 0,8 ms je Simulationsschritt
- [x] 3.249.0: Regen, Sturm, Nebel, Salzwind, Abend, Nacht, Strand und drei Höhlen im neuen Stil angesehen und nachgebessert
- [ ] Bildrate auf echter Grafikkarte (der Prüfrechner zeichnet ohne Grafikkarte)
- [x] 30 Spielminuten im Zeitraffer: 0 Fehler, Speicher 13,9 → 15,4 MB
- [x] Einzeldatei startet per `file://` ohne einen einzigen Netzzugriff

## Bekannte Schwächen
- Steht die Kamera genau waagerecht auf einer Gitterkante, war im Prüfbrowser ganz unten ein schmaler einfarbiger Streifen zu sehen.
- Die im Auftrag genannte Spielzeit von 12 bis 20 Stunden ist geplant, aber nicht nachgemessen.

## Teil 2 (Auftrag in `AUFTRAG-2.md`)
- [x] Phase 1 Fehler zuerst
  - [x] B1 Pflanzen unter Gebäuden und Leitungen verschwinden, Ernte in den Rucksack, Rückgängig, alte Spielstände (`tests/cover.test.ts`, im Bild gesehen)
  - [x] B11 Hand höchstens 18 % der Bildbreite in allen Formaten (`tests/hand.test.ts`), Größe und Seite einstellbar, Herausnehmen, Benutzen, Wegstecken, Trägheit
  - [x] B12 Bereichsmeldung klein am Rand, nie beim Bauen oder in Fenstern (gesehen); das Warten auf Funksprüche ist eingebaut, aber nicht im Bild geprüft
  - [x] B13 Symbole vorab erzeugt (alle zusammen etwa 1 s ohne Grafikkarte), bis dahin Umrisse
  - [x] B19 keine Tastenhinweise bei Touch (844 × 390 gesehen)
  - [x] nebenbei gefunden: Bäume konnten nach einem Wechsel des Spielstands oder nach schnellem Reisen unsichtbar bleiben (`tests/flora.test.ts`)
- [ ] Phase 2 Stilprobe „Werft und Laterne"
  - [x] Farben und Formensprache, vier Bandstufen, Bohrglocken, Ofen, Presse, Kiste, Turm 1 (im Bild gesehen)
  - [x] Bauvorschau als Kreidezeichnung mit Maßen und Warnzeichen (Tag und Nacht gesehen)
  - [x] Maschinenfenster mit lebendem Modell, Fenster im Seekarten-Stil (gesehen)
  - [ ] Landschaft der Stilprobe (kommt mit Phase 4)
- [ ] Phase 3 Alle Maschinen
  - [x] alle 16 Maschinen aus der Tabelle neu, dazu Akku, Tank, Lagerhaus, Hochregal, Dorflager, Rohrpumpe, Ventil, Rohrkreuz (einzeln im Bild gesehen)
  - [x] Takt folgt dem Fortschritt der Simulation, sichtbare Waren, Bauanimation, sichtbare Ausbauten
  - [x] drei Detailstufen; nah 13.000 bis 49.000 Dreiecke. Das Ziel 8.000 bis 20.000 ist bei großen Maschinen überschritten
  - [ ] Umrisse auf 60 m für jede Maschine einzeln prüfen; Windsegel im Sturm mit gerefften Segeln prüfen
- [ ] Phase 4 Welt (veröffentlicht, Reste unten offen)
  - [x] Gelände mit Felsschichten, Geröll, Wattrillen, nassem Streifen nach der Flut, Fahrspuren (im Bild gesehen)
  - [x] Pflanzen aus Blattkarten mit 2 bis 4 Formen bei Bäumen und Büschen; jede Qualitätsstufe baut fehlerfrei (`tests/flora.test.ts`)
  - [x] Rippenbögen, Schiffswrack, Solebecken, Korallenhäuser mit Treppen, Dampfspalten, Steinzacken (gesehen, `tests/solids.test.ts`)
  - [x] fünf eigene Leuchttürme, innen bis zur Galerie begehbar (`tests/solids.test.ts`), vor der Reparatur beschädigt
  - [x] sieben Wetterarten, Sturm mit Blitz und Brechern, Treibgut, Fischschwärme, Wolken unter der Sturmkrone (gesehen)
  - [x] Umgebungsverdeckung ab „Hoch", ferne Hangschatten, dunklere Innenräume, Nacht mit Turmlicht (gesehen)
  - [ ] Donner nur im Code verzögert, nicht gehört; Hitzeflimmern, Lichtstrahlen unter Wasser und Stimmung im Rippenwald nicht einzeln im Bild geprüft
  - [ ] Pfützen liegen nach Regen und Flut als Fläche, aber ohne eigene Tiefe; Gischt an Felsküsten fehlt
- [ ] Phase 5 Figur, Werkzeuge, Tiere (veröffentlicht, Reste unten offen)
  - [x] Hand höchstens 18 % der Bildbreite, Größe und Seite einstellbar (Phase 1, `tests/hand.test.ts`)
  - [x] Lotsenfigur mit Ölmantel, Seestiefeln, Messingkragen, Laterne, Taucherhelm unter Wasser; sechs Mantelfarben (gesehen)
  - [x] eigene Haltung für Stehen, Gehen, Rennen, Ducken, Rutschen, Springen, Klettern, Schwimmen (gesehen), dazu Gleiten, Seilbahn, Harpune, Fliegen, Hochziehen (nur in `tests/pilot.test.ts` geprüft)
  - [x] Beschleunigung, Schwung beim Rutschen bergab, Kantensteigen bis 1,75 m, federnde Landung, Bandschwung beim Absprung
  - [x] sieben Tierarten mit neuem Körper, eigenem Kopf mit Blickkontakt und Lidschlag, je vier oder mehr Zuständen (gesehen, `tests/animals.test.ts`)
  - [x] Wattläuferlinge beobachten Bänder, schlafen auf laufenden Torfkesseln und tragen Funde bis vor die Füße; die Fabrik bleibt dabei unverändert (Test)
  - [x] Fußspuren von Stiefeln, Läuferlingen und Krabben, die Flut wäscht sie weg
  - [ ] drei Laute je Tierart sind gebaut, aber nicht mit den Ohren geprüft
  - [ ] Rutschen bergab und Bandschwung ohne eigenen Test
- [x] Phase 6 Bauen und Logistik
  - [x] Bauplan-Anschluss an Nachbarn mit Vorschau und Kosten, abschaltbar (Linie gesehen, Rohr, Schiene, Kabel in `tests/lay.test.ts`)
  - [x] Pegelmesser für Band, Lift und Rohr mit Anzeige in der Welt und Verlauf im Fenster (Anzeige gesehen, Bandmenge im Test; Fenster nicht einzeln gesehen)
  - [x] Teiler, Sammler und Weichen direkt in Band oder Lift (gesehen)
  - [x] Linienformen weich, gerade, rechtwinklig; Rohre auch am Boden entlang (rechtwinklig gesehen, übrige im Test)
  - [x] Feinschieben in 0,1/0,5/1 m, auch mit Touch-Tasten (gesehen)
  - [x] Reihen in drei Richtungen mit Anzahl und Kosten (gesehen)
  - [x] Aufwerten der ganzen Strecke, rückgängig machbar (Test, Vorschau gesehen)
  - [x] Beim Bauen sichtbar: Kosten mit Bestand, Höhe über der Flut, Strombedarf und freie Leistung, Lösung zu jedem Hindernis
  - [x] Schilder zeigen ihren Text in der Welt (gesehen)
  - [x] Tankwagen (800 l) fährt Flüssiges zwischen Wagenstationen, Kähne und Züge nehmen es ebenfalls mit; Weg Tank–Rohr–Wagen–Rohr–Tank im Test
  - [x] Wege in der Welt bearbeiten: ziehen, einfügen, löschen; rot heißt versperrt, gold heißt bei Flut zu tief; im Bild gesehen
  - [x] Tiden-Fahrplan je Halt, Tore und Schleusen folgen dem Wasser; im Test
  - [x] Schaltglocke mit 5 Punkten Abstand gegen Flattern; Kopie, Spielstand und Bauplan behalten die Partner; Fenster gesehen
  - [x] Werkhalle: 24 Teile mit durchsichtigem Glas, Balkon, Lampen; außen und innen gesehen, Begehbarkeit im Test
  - [x] neue Formen für Stationen, Verteiler, Masten, Schalter, Tore und alle Fahrzeuge; Bahnhof, Zug, Wagen und Verteiler im Spiel gesehen, Hafen, Seilstation, Drachenport, Kahn, Gondel und Drachen nur einzeln im Modellbild
- [x] Phase 7 Oberfläche
  - [x] Seekarten-Stil in allen Fenstern; Schrift mindestens 15 px am Desktop und 16 px mobil (in elf Fenstern im Browser gemessen; nur im Flussbild stehen auf dem Handy 15 px), Kontrast der Farbpaare 4,8:1 bis 10:1 (berechnet)
  - [x] Baumenü mit großer drehbarer Vorschau, nötigen und vorhandenen Teilen, Favoriten, Suche, zuletzt gebaut (gesehen)
  - [x] Maschinenfenster: Ursache und Lösung unter dem Modell, fehlende Ware wird bis zur Quelle zurückverfolgt (gesehen, `tests/flow.test.ts`)
  - [x] Flussbild der Fabrik für 1 min, 10 min, 1 h mit größtem Engpass und Sprung in die Welt (gesehen, `tests/flow.test.ts`)
  - [x] Stromnetze mit Namen, Netzkarte und Warnung vor Überlast (gesehen, Namen im Spielstand im Test)
  - [x] leere Fenster nennen den nächsten Schritt (Baupläne gesehen, übrige nur gebaut)
  - [x] Handy: 48-px-Ziele in den geprüften Fenstern gemessen, eigenes Baulayout hoch und quer (390 × 844 und 844 × 390 gesehen)
  - [ ] nur in nachgestellten Bildschirmgrößen geprüft, nicht auf einem echten Handy
- [x] Phase 8 Inhalt, Balance, Story
  - [x] 18 neue Waren und 24 neue Rezepte in Segelwerk, Klangwerk und Lichtwerk (Modelle gesehen, je zwei Verwendungen in `tests/balance.test.ts`)
  - [x] Algengarten züchtet nach Wahl Leuchtalgen, Seegras oder Kelpholz (Test)
  - [x] Balance-Simulator mit drei Spielertypen, neue Liefermengen in `BALANCE.md` (Rechenmodell, nicht mit echten Spielern gemessen)
  - [x] laufende Aufträge alter Stände behalten ihre Mengen (Spielstand Version 4, Test)
  - [x] Dankpakete nach jedem Drittel eines Auftrags ab Stufe 2 (Test)
  - [x] Vorkommen „fest“ oder „gemischt“ bei neuer Welt (Test, Karte mit gemischter Welt gesehen)
  - [x] 12 kleine Schauplätze mit Geschichte und Rätsel, 4 nur bei Springebbe (alle Modelle gesehen; Lösbarkeit im Test, das Krug-Rätsel im Spiel durchgeklickt, die anderen Fenster nur gesehen)
  - [x] Turmreparatur als Höhepunkt, bleibendes Licht (Szene an Turm 1 und 3 gesehen, Überspringen geprüft; Türme 2, 4 und 5 nutzen dieselbe Szene, einzeln nicht gesehen)
  - [x] Schiffe, Händler, Musik und Bewohner in Regionen mit repariertem Turm (gesehen, Tausch im Spiel geprüft; die zweite Musikstimme ist nicht angehört)
- [ ] Phase 9 Klang
- [ ] Phase 10 Leistung und voller Testlauf
- [ ] Phase 11 Mehrspieler
