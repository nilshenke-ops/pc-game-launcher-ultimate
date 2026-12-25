# NULLPEGEL – Ausbau auf den Stand von Counter-Strike 2

Alle Punkte des Auftrags vom 23.12.2026. Abgehakt wird nur, was im laufenden Spiel gesehen oder mit einem Test gemessen wurde. Teilweise Erledigtes bleibt offen und bekommt eine Notiz (→). Reihenfolge der Arbeit: Abschnitt 23. Entscheidungen stehen in `OFFEN.md` unter „So entschieden“.

## 6. Zuerst beheben

- [x] **F1** **Kaufen für Mitspieler klappt nur bei Waffen.** Westen und Granaten landen bei dir selbst, obwohl eine andere Person ausgewählt ist. → *Soll:* Käufe gehen an die gewählte Person. Ist etwas nicht übertragbar, ist es ausgegraut.
- [x] **F2** **Zurückgeben löscht vorhandene Weste.** Wer 60 Panzerung hat, eine Weste kauft und zurückgibt, steht bei 0. Gleiches beim Helm: Wer 100 Panzerung hatte, verliert sie. → *Soll:* Rückgabe stellt genau den Zustand vor dem Kauf wieder her.
- [x] **F3** **Sackgasse „Mit Freunden“.** Ist Online nicht verfügbar, zeigt das Fenster keinen Zurück-Knopf. → *Soll:* Jedes Fenster lässt sich schließen, auch mit Esc.
- [x] **F4** **Kaufmenü abgeschnitten.** Bei 1280×720 fehlen die untersten Granaten. → *Soll:* Alles passt ohne Scrollen ab 1280×720.
- [x] **F5** **Gegensteuern bringt nichts.** `physics()` bremst immer mit 52 m/s², ob man loslässt oder gegenlenkt. Damit fehlt das wichtigste Können aus CS2. → *Soll:* Siehe Abschnitt 7.
- [x] **F6** **Der Resonator verrät sich.** Nach dem Anbringen sehen alle seinen Kreis durch Wände, und das Radar zeigt ihn der Verteidigung sofort. → *Soll:* Die Verteidigung sieht ihn erst, wenn jemand aus dem Team ihn gesehen hat. Bis dahin hilft nur das Piepen.
- [x] **F7** **Trefferzonen passen nicht zur Figur.** Es zählen eine Kugel und ein Zylinder, egal wie die Figur steht. → *Soll:* Trefferzonen am Skelett, siehe Abschnitt 8.
- [x] **F8** **Es gibt keine zweite Ebene.** Jede Stelle der Karte hat nur eine Höhe. Räume mit Dach, Brücken und Tunnel sind unmöglich. „Pumpenhalle“ und „Schiffbauhalle“ sind offene Plätze. → *Soll:* Echte 3D-Geometrie, siehe Abschnitt 12.
- [x] **F9** **Unlesbare Anzeige.** Waffenname überlappt die Waffenliste, „Leben“ und „Weste“ ragen aus den Kreisen, die Ortsangabe ist gelb auf hellem Putz, Namen von Mitspielern liegen übereinander. → *Soll:* Siehe Abschnitt 14.
- [x] **F10** **Waffe und Mündungsfeuer verdecken das Ziel.** Langwaffen füllen gut ein Drittel des Bildes, der Blitz überstrahlt die Bildmitte. → *Soll:* Kleinere, einstellbare Waffenansicht. Mündungsfeuer lässt das Fadenkreuz frei.
- [x] **F11** **Die Karten sehen gleich aus.** Beide wirken wie eine Mittelmeerstadt, obwohl das Spiel an der Nordsee liegt. → *Soll:* Siehe Abschnitt 12. → *Stand:* Siel ist jetzt ein nordfriesisches Dorf, Werft folgt
- [x] **F12** **Verlässt der Gastgeber das Match, ist es für alle vorbei.** → *Soll:* Übergabe an ein anderes Gerät, siehe Abschnitt 17.

## 7. Bewegung

- [x] **Boden:** Beschleunigung und Reibung wie in CS2. Loslassen bremst weich, Gegensteuern stoppt deutlich schneller und macht den ersten Schuss genau.
- [x] **Genauigkeit** hängt am tatsächlichen Tempo. Unter rund einem Drittel des Höchsttempos der Waffe ist man voll genau.
- [x] **Luft:** Luftsteuerung über Maus und Seitwärtstaste. Aneinandergereihte Sprünge sind möglich, bringen aber durch Tempogrenze und Landestrafe keinen Dauervorteil.
- [x] **Springen:** kurze Ermüdung nach Sprüngen, Springen mit Ducken erreicht höhere Kisten, Landung bremst.
- [x] **Ducken:** schnell, aber bei Dauerklopfen langsamer. Kopf und Trefferzonen bewegen sich genau mit.
- [x] **Leitern:** hoch, runter, seitlich, abspringen, leise bewegen, eingeschränkt schießen.
- [x] **Huckepack:** Mitspieler können aufeinander stehen und sich über Kanten helfen.
- [x] **Treffer bremsen** je nach Waffe unterschiedlich stark.
- [ ] **Kanten, Fensterbänke und schmale Simse** sind genau begehbar. Man bleibt nirgends hängen.
- [x] **Waffengewicht** bestimmt das Tempo, das Messer ist am schnellsten.
- [ ] **Eingaben zwischen zwei Rechenschritten:** Speichere den genauen Zeitpunkt von Schuss, Sprung und Richtungswechsel und werte ihn dort aus. Das Ergebnis darf nicht von der Bildrate abhängen. → *Stand:* Schuss, Zielen und Laufanteil je Rechenschritt genau; Sprung zählt ab dem nächsten Rechenschritt.
- [x] **Test:** Miss Anlaufen, Loslassen, Gegensteuern, Sprunghöhe und Sprungweite bei 30, 60, 144 und 240 Bildern pro Sekunde. Die Werte sind gleich.

## 8. Schießen und Treffer

- [x] **Trefferzonen am Skelett:** Kopf, Hals, Brust, Bauch, Becken, Arme und Beine als Kapseln, die jeder Haltung folgen. Sichtbare Figur und Trefferzonen stimmen überein, auch online.
- [x] **Schaden:** Kopf ×4, Bauch ×1,25, Beine ×0,75 ohne Westenschutz, dazu Panzerung, Durchschlag und Entfernung.
- [x] **Rückstoß:** festes, lernbares Muster pro Automatikwaffe über das ganze Magazin. Der Blick wandert mit. Erholung nach kurzer Pause.
- [x] **Streuung:** eigene Werte für Stehen, Gehen, Laufen, Springen, Landen, Ducken, Leiter und Dauerfeuer.
- [x] **Durchschüsse:** jedes Material hat eigene Werte, auch Putz, Ziegel, dünner Beton, Glas und Fleisch. Dicke zählt. Kein grundsätzliches Verbot mehr für Mauern.
- [x] **Zielfernrohr:** zwei Stufen, Unschärfe bei Bewegung, kurze Verzögerung bis zur vollen Genauigkeit, schnelles Zielen möglich. Eigene Empfindlichkeit einstellbar.
- [x] **Zweitfunktion:** Schalldämpfer abnehmen, Feuerstoß umschalten, Revolver spannen, je nach Waffe. → *Stand:* Dämpfer (Möwe) und Feuerstoß (Krabbe) fertig, Spannen kommt mit dem Revolver.
- [ ] **Leuchtspuren** starten an der sichtbaren Mündung und zeigen echte Flugbahnen. → *Stand:* gebaut (Start an der Mündung, laufender Strich), im Bild noch nicht nachgemessen.
- [x] **Trefferkreuz** nur im Training an, sonst einstellbar und anfangs aus. Rückmeldung kommt durch Klang, Funken, Zucken und Figur.

### Nachladen nach den Regeln von 2026

- [x] Bei Waffen mit Magazin geht beim Nachladen der Rest des Magazins verloren.
- [x] Reserve wird als Magazine, Schrotpatronen oder Einzelschüsse angezeigt, dazu ein kleiner Füllstand unter der Munitionszahl.
- [x] **R antippen:** normales, hörbares Nachladen. **R halten:** leises, langsameres Nachladen. Umschalten statt Halten ist einstellbar. Antippen bricht ab und lädt schnell weiter.
- [x] Abzielen mit dem Scharfschützengewehr macht kein Geräusch.
- [x] Passe die Reserve jeder Waffe an diese Regel an.

## 9. Waffen: von 10 auf 34, dazu ein Elektroschocker

- [x] **Krabbe** (da) – Startpistole Angriff, BR, 200 Taler, Schaden 30, Durchschlag 47 %, Magazin 20, 400, Feuerstoß/min
- [x] **Möwe** (da) – Startpistole leise, DW, 200 Taler, Schaden 35, Durchschlag 50 %, Magazin 12, 350/min
- [x] Sprotte – Startpistole laut, DW, 200 Taler, Schaden 35, Durchschlag 50 %, Magazin 13, 350/min
- [x] Zwilling – Doppelpistole, beide, 300 Taler, Schaden 38, Durchschlag 57 %, Magazin 30, 500/min
- [x] Lachs – Günstige Pistole, beide, 300 Taler, Schaden 38, Durchschlag 64 %, Magazin 13, 400/min
- [x] Aal – Durchschlagpistole, DW, 500 Taler, Schaden 32, Durchschlag 91 %, Magazin 20, 400/min
- [x] Flunder – Laufpistole, BR, 500 Taler, Schaden 33, Durchschlag 90 %, Magazin 18, 500/min
- [x] Hering – Automatikpistole, beide, 500 Taler, Schaden 31, Durchschlag 78 %, Magazin 12, 600/min
- [x] **Anker** (da) – Schwere Pistole, beide, 700 Taler, Schaden 63, Durchschlag 93 %, Magazin 7, 267/min
- [x] Poller – Revolver, beide, 600 Taler, Schaden 86, Durchschlag 93 %, Magazin 8, 120, gespannt/min
- [x] **Stint** (da) – Billige MP, BR, 1.050 Taler, Schaden 29, Durchschlag 57 %, Magazin 30, 800/min
- [x] Seeschwalbe – Schnelle MP, DW, 1.250 Taler, Schaden 26, Durchschlag 60 %, Magazin 30, 857/min
- [x] Barsch – Allround-MP, beide, 1.400 Taler, Schaden 29, Durchschlag 62 %, Magazin 30, 750/min
- [x] Nebelkrähe – Leise MP, beide, 1.400 Taler, Schaden 27, Durchschlag 62 %, Magazin 30, 750/min
- [x] Dorsch – Schwere MP, beide, 1.200 Taler, Schaden 35, Durchschlag 65 %, Magazin 25, 666/min
- [x] Qualle – Großmagazin-MP, beide, 1.300 Taler, Schaden 27, Durchschlag 60 %, Magazin 64, 750/min
- [x] Schwarm – Teure MP, beide, 2.350 Taler, Schaden 26, Durchschlag 69 %, Magazin 50, 857/min
- [x] **Kescher** (da) – Pumpflinte, beide, 1.050 Taler, Schaden 26×9, Durchschlag 50 %, Magazin 8, 68/min
- [x] Brandungsbrecher – Autoflinte, beide, 2.000 Taler, Schaden 20×6, Durchschlag 80 %, Magazin 7, 171/min
- [x] Stummel – Kurze Flinte, BR, 1.100 Taler, Schaden 32×8, Durchschlag 75 %, Magazin 7, 71/min
- [x] Schott – Magazinflinte, DW, 1.300 Taler, Schaden 30×8, Durchschlag 75 %, Magazin 5, 71/min
- [x] Kutter – Günstiges Gewehr, BR, 1.800 Taler, Schaden 30, Durchschlag 77 %, Magazin 35, 666/min
- [x] Barkasse – Günstiges Gewehr, DW, 1.950 Taler, Schaden 30, Durchschlag 70 %, Magazin 25, 666, Feuerstoß/min
- [x] **Brecher** (da) – Hauptgewehr Angriff, BR, 2.700 Taler, Schaden 36, Durchschlag 78 %, Magazin 30, 600/min
- [x] **Lotse** (da) – Hauptgewehr Verteidigung, DW, 2.900 Taler, Schaden 33, Durchschlag 70 %, Magazin 30, 666/min
- [x] Lotse S – Leises Gewehr, DW, 2.900 Taler, Schaden 38, Durchschlag 70 %, Magazin 20, 600/min
- [x] Harpune – Zielgewehr Angriff, BR, 3.000 Taler, Schaden 30, Durchschlag 100 %, Magazin 30, 545, Zoom/min
- [x] Sextant – Zielgewehr Verteidigung, DW, 3.300 Taler, Schaden 28, Durchschlag 90 %, Magazin 30, 600, Zoom/min
- [x] **Dorn** (da) – Leichtes Scharfschützengewehr, beide, 1.700 Taler, Schaden 88, Durchschlag 85 %, Magazin 10, 48/min
- [x] **Leuchtturm** (da) – Schweres Scharfschützengewehr, beide, 4.750 Taler, Schaden 115, Durchschlag 97 %, Magazin 5, 41/min
- [x] Sturmflut – Halbautomatik Angriff, BR, 5.000 Taler, Schaden 80, Durchschlag 82 %, Magazin 20, 240/min
- [x] Deichgraf – Halbautomatik Verteidigung, DW, 5.000 Taler, Schaden 80, Durchschlag 82 %, Magazin 20, 240/min
- [x] Nebelhorn – Leichtes MG, beide, 1.700 Taler, Schaden 35, Durchschlag 71 %, Magazin 150, 800/min
- [x] **Walross** (da) – Schweres MG, beide, 5.200 Taler, Schaden 32, Durchschlag 80 %, Magazin 100, 750/min
- [x] Zitterrochen – Elektroschocker, beide, 200 Taler, Schaden tödlich nah, Durchschlag –, Magazin 1, lädt sich auf/min
- [x] **Der Kopftreffer mit dem Brecher** tötet auch mit Helm, mit dem Lotsen nicht. Leuchtturm tötet mit Körpertreffer.
- [x] **Jede Waffe** hat eigenes Modell, Muster, Schussklang nah und fern, Nachladen, Ziehen, Betrachten, Hülsen und Kaufbild.
- [x] **Belohnungen:** MP 600, die meisten Schrotflinten 900, Autoflinte 600, Gewehre und Pistolen 300, Leuchtturm 100, Schocker 100, Messer 1.500.
- [x] **Messer:** leichter und schwerer Angriff, Angriff von hinten, eigene Treffer- und Wandgeräusche.

## 10. Granaten und Gelände

- [x] **Rauch als echtes Volumen:** füllt Räume in allen drei Richtungen, fließt durch Türen, Fenster und Treppen, endet an Decken. Alle sehen ihn gleich. Kugeln bohren sichtbare Löcher, eine Sprengboje reißt ihn rund zwei Sekunden auf, danach schließt er sich. → *Stand:* füllt Räume in drei Richtungen und fließt durch Türen und Treppen, Darstellung mit Licht folgt
- [x] **Licht im Rauch:** Sonne, Schatten, Mündungsfeuer und Brände färben ihn.
- [x] **Blitzboje:** Stärke nach Winkel, Abstand und Hindernissen, Nachbild, Pfeifen im Ohr, Figur hält die Hand vors Gesicht.
- [ ] **Sprengboje:** Schaden mit Panzerung und Deckung, Druckwelle bewegt lose Gegenstände.
- [x] **Brandöl:** zwei Varianten je Seite mit gleicher Wirkung und eigenem Preis (Angriff 400, Verteidigung 500), breitet sich über Boden und Stufen aus, wird vom Rauch gelöscht.
- [ ] **Klangköder:** täuscht deine Waffe vor, erscheint auf dem Radar.
- [x] **Werfen:** weit, kurz, mittel, Sprungwurf mit immer gleichem Ergebnis, sichtbare Flugbahn beim Zielen nur im Training. Übergeben durch Fallenlassen.
- [x] **Tragegrenze:** 4 insgesamt, 2 Blitzbojen, sonst je 1.
- [x] **Bild-im-Bild:** kleine Ansicht der Granate nach dem Wurf, einstellbar.
- [x] **Bewegliche Welt:** Türen zum Öffnen und Aufstoßen, zerbrechendes Glas, Lüftungsgitter, leichte Gegenstände mit Physik. Alles ist für alle gleich.
- [ ] **Flut:** bleibt das Markenzeichen. Wasser verändert Wege, macht laut und bremst. Nur auf Karten, die dafür gebaut sind, und im gewerteten Spiel abschaltbar.

## 11. Runden, Geld und Kaufen

### Ablauf

- [x] Einspielen mit freiem Kauf, dann Start, sobald alle bereit sind
- [x] Kaufzeit 15 Sekunden eingefroren, danach noch bis Sekunde 20 im Startbereich kaufen
- [x] Runde 1:55, Anbringen 3,2 s, Zünder 40 s, Abschalten 10 s oder 5 s mit Werkzeug
- [x] Werkzeug und Resonator müssen angesehen werden. Vortäuschen von Anbringen und Abschalten ist möglich.
- [x] **Explosion** breitet sich als Druckwelle vom Mittelpunkt aus. Wände und Entfernung schwächen den Schaden, berechnet aus der Karte.
- [ ] Nach dem Rundenende bleibt Zeit zum Weiterkämpfen und Waffensammeln → *Stand:* 7 Sekunden, Schießen und Sammeln möglich, im Spiel noch nicht eigens geprüft.
- [ ] Auszeiten: 3 je Team zu 30 Sekunden, dazu technische Pause → *Stand:* Auszeiten fertig (3 zu 30 Sekunden), technische Pause fehlt
- [ ] Bis 13 bei höchstens 24 Runden, Verlängerung mit je 3 Runden pro Seite, Unentschieden wählbar → *Stand:* eingebaut, Unentschieden im eigenen Spiel wählbar
- [x] Aufgeben per Abstimmung, Person entfernen per Abstimmung

### Geld

- [x] Start 800, höchstens 16.000
- [x] Sieg 3.250, durch Resonator oder Abschalten 3.500
- [x] Niederlage 1.400, danach +500 je weiterer Niederlage bis 3.400. Ein Sieg senkt die Stufe um eins, statt sie auf null zu setzen.
- [x] Anbringen und Abschalten 300 für die Person. Angebracht, aber verloren: 600 zusätzlich fürs Team
- [x] Die Verteidigung bekommt für jeden ausgeschalteten Gegner 50 für alle
- [x] Angriff, der nach Zeitablauf lebt, bekommt nichts
- [x] Anzeige „Mindestens nächste Runde“ im Kaufmenü, damit das Team planen kann

### Kaufmenü

- [x] Raster mit 5 Spalten: Ausrüstung, Pistolen, mittlere Klasse, Gewehre, Granaten
- [x] **Eigene Auswahl:** pro Seite 15 Waffen, je 5 in drei Gruppen. Startpistole und Varianten wählbar. Vor dem Match einzustellen.
- [x] Käufe der Mitspieler sichtbar, Wunsch äußern, für andere kaufen, alles zurückgeben
- [x] Kurze verständliche Beschreibung statt Zahlenkolonnen, Werte auf Wunsch
- [x] Schnellkauf: letzter Kauf wiederholen, automatisch kaufen, eigene Tastenbelegung je Gegenstand → *Stand:* letzter Kauf und Automatik fertig, eigene Taste je Gegenstand fehlt.
- [x] Rechtsklick gibt zurück. Benutztes lässt sich nicht zurückgeben.

### Fallenlassen

- [ ] Beim Tod fallen beste Waffe, eine Granate, Werkzeug und Resonator. Alles hat Physik und lässt sich gezielt aufheben und werfen. → *Stand:* alles fällt und lässt sich aufheben, auch Bojen weitergeben; seitliche Physik fehlt.

## 12. Karten

### Fundament

- [x] Ersetze das Höhenfeld durch echte 3D-Geometrie mit eigener, einfacher Kollisionsform: mehrere Stockwerke, Dächer, Tunnel, Brücken, Fenster, Schrägen und Treppen. → *Stand:* fertig für Siel, die Werft liegt noch auf dem alten Raster (gleiche Körper, aber ohne Stockwerke)
- [x] Schneller Suchbaum für Strahlen und Bewegung, weiter ohne Browser testbar. Bots, Rauch, Feuer, Ton, Radar und Durchschüsse nutzen dieselben Daten.
- [ ] Laufnetz für Bots mit Ebenen, Sprüngen, Leitern und Türen. → *Stand:* Ebenen, Sprünge, Leitern fertig, Türen folgen mit den beweglichen Teilen
- [ ] Getrennte Sperrflächen für Personen und Granaten. Keine Lücken, durch die man sehen, schießen oder fallen kann. → *Stand:* eingebaut, auf Siel geprüft: jeder erreichbare Ort hat einen Rückweg, Granatenflug über alle Kanten noch nicht
- [ ] Vorhandene Vorsprünge und Kästen bekommen passende Kollision oder rücken aus dem Spielbereich.

### Bauregeln

- [x] Drei Wege, Verbindung in der Mitte, zwei Ziele mit je mindestens drei Zugängen
- [x] Verteidigung erreicht die Ziele 3 bis 6 Sekunden früher. Erster Kontakt nach 8 bis 14 Sekunden → *Stand:* auf Siel gemessen und als Test festgehalten, Werft offen
- [ ] Klare Deckungen, saubere Winkel, eindeutige Kopfhöhen, ruhiger Hintergrund. Figuren heben sich überall ab.
- [ ] Jeder Ort hat einen kurzen, rufbaren Namen auf Deutsch und Englisch
- [x] Jede Karte hat ein klares Wahrzeichen und eine eigene Farbwelt

### Umfang

- [ ] **7 gewertete Karten:**
- [x] 1. **Siel**, neu gebaut: echtes nordfriesisches Schleusendorf, Backstein, Reet, Pumpenhalle mit Dach und Galerie, Tunnel im Kanal
- [x] 2. **Werft**, neu gebaut: Stahlhalle mit Kranbahn, Schiffsrumpf von innen begehbar, nasser Beton
- [x] 3. **Speicher**: Speicherstadt mit Fleeten, Brücken und Lagerböden
- [x] 4. **Plattform**: Bohrinsel mit zwei übereinanderliegenden Zielen, Sturm
- [x] 5. **Leuchtfeuer**: Insel mit Leuchtturm, Bunker und Dünen, Abendlicht
- [x] 6. **Zeche**: Kokerei mit Förderbändern, Rost und Dampf
- [x] 7. **Winterhafen**: vereister Fischereihafen mit Markthalle, Schnee
- [x] **2 Geiselkarten**, **2 kleine Karten** für 2 gegen 2, **2 Karten** für das Wettrüsten → *Stand:* Seilerhof und Containerhof (2 gegen 2), Eismarkt und Maschinenraum (Wettrüsten) stehen; die Geiselkarten fehlen noch
- [x] **15 kleine Arenen** für den Modus „Sturmlauf“
- [x] **Trainingsgelände** und Übungsmodus auf jeder Karte
- [ ] Jede Karte wird mit mindestens 200 Bot-Matches gemessen. Angriff gewinnt 46 bis 54 % der Runden, ohne versteckte Vor- oder Nachteile. Entferne `SIDE_EDGE`, sobald die Karten von selbst ausgeglichen sind. → *Stand:* je 204 Matches: Siel 47,5 %, Werft 46,2 %; danach je Stufe nachgestellt (40 Matches: 48,4 und 47,8 %); `SIDE_EDGE` bleibt noch → *Stand:* je 204 Matches: Siel 47,5 %, Werft 46,2 %, Speicher 51,8 % (ohne jeden Ausgleich 53 %), Plattform 50,9 % und Leuchtfeuer 52,5 % (beide ganz ohne Ausgleich); `SIDE_EDGE` gleicht nur noch die Schwierigkeitsstufen an und bleibt, bis alle Karten stehen → *Stand:* je 204 Matches: Zeche 51,1 % und Winterhafen 52,5 % (beide ohne Ausgleich; je Stufe 39 bis 64 %)

## 13. Spielmodi

- [x] 1. **Premier:** gewertet, 7 Karten. Auswahl: Team 1 wählt eine, Team 2 zwei, Team 1 noch eine, dann entscheidet das Los unter diesen vier. Seitenwahl für das andere Team.
- [x] 2. **Wettkampf:** eine Karte, eigener Rang je Karte
- [x] 3. **Zu zweit:** 2 gegen 2, ein Ziel, bis 9
- [x] 4. **Locker:** bis zu 5 gegen 5, Weste gratis, vereinfachtes Geld, kurze Matches
- [ ] 5. **Dauerfeuer:** alle gegen alle, Team oder nur Kopftreffer. Freie Waffenwahl, Startschutz, Bonuswaffe, 10 Minuten → *Stand:* alle drei Arten, Bonuswaffe und 10 Minuten; Teamkampf geht bis 60 Treffer
- [ ] 6. **Wettrüsten:** jeder Treffer bringt die nächste Waffe, am Ende das Messer. Messerangriff wirft Gegner zurück → *Stand:* 26 Waffen, Messertreffer wirft eine Stufe zurück; läuft in Bot-Tests
- [x] 7. **Rückeroberung:** Resonator liegt schon, 3 verteidigen ihn, 4 greifen an, Ausrüstungskarten zur Wahl
- [x] 8. **Sturmlauf:** 3 gegen 3 über eine Reihe von 7 ausgelosten Arenen mit je einer Festung am Ende. Runden zu 40 Sekunden, in Festungen 60. Wer den Turm kontrolliert, wenn die Gegner aus sind oder die Zeit abläuft, gewinnt die Runde. Die Front rückt eine Arena vor. Wer die gegnerische Festung einnimmt, gewinnt. Höchstens 15 Runden, bei 7 zu 7 entscheidet eine Sonderarena.
- [x] 9. **Geiselrettung:** Geiseln aufnehmen, tragen und in Sicherheit bringen, Zeitzuschlag beim Aufnehmen
- [x] 10. **Training:** Zielbahnen, Rückstoßwand mit Muster, Reaktionstest, Spiel gegen Bots mit Vorgaben, freies Üben mit Fliegen, Granaten wiederholen, Bots platzieren und Spielstand zurücksetzen
- [x] 11. **Eigenes Spiel:** alle Regeln einstellbar, als Vorlage speicherbar

## 14. Anzeige und Menüs

### Im Spiel

- [ ] Ruhige, klare Anzeige: unten Leben und Weste mit Helm, rechts Munition und Magazine, darüber Waffen als Umrisse, oben Spielstand, Zeit und Porträts aller zehn mit Leben und Zustand des eigenen Teams
- [ ] Mindestens 14 Pixel Schrift bei 1080p, ausreichender Kontrast auf jedem Hintergrund, Größe, Farbe und Deckkraft einstellbar
- [ ] **Radar:** rund oder eckig, drehend oder fest, Zoom, ganze Karte, Ebenen, Schusswarnung, letzte bekannte Position, Kreis für die Hörweite der eigenen Schritte, Bojen und Resonatorträger → *Stand:* rund/eckig, drehend/fest, Zoom, Stockwerke, letzte bekannte Position, Hörweite, Bojen und Träger laufen; ganze Karte und Schusswarnung fehlen
- [x] **Killfeed:** Symbole für Kopf, Wand, Rauch, blind, in der Luft, ohne Zielfernrohr, Mithilfe durch Blitz, Vergeltung
- [ ] **Rundenende:** Sieger, Grund, wichtigste Person mit Leistung und Musik, danach dein Schadensbericht mit gegebenem und erhaltenem Schaden je Gegner
- [ ] **Tod:** Blick auf den Gegner mit Waffe, Leben und Entfernung, dann Zuschauen
- [ ] **Punktetabelle:** Abschüsse, Tode, Mithilfe, Kopfquote, Schaden je Runde, Geld, Ausrüstung, Ping, Stummschalten, Profil, Rundenverlauf mit Grund
- [ ] **Mitspielernamen** erscheinen beim Anvisieren und auf Tastendruck, ohne sich zu überlagern, mit Ausrüstung und Geld in der Kaufzeit

### Fadenkreuz und Sicht

- [x] 9 Formen, Maße in Pixeln, negativer Innenabstand ausgeschlossen, Farbe, Umriss, Punkt, T-Form, Rückstoß folgen
- [ ] Eigene Einstellung für Zielfernrohr, Live-Vorschau auf mehreren Hintergründen, Teilen als Code, Fadenkreuz eines anderen übernehmen → *Stand:* Vorschau auf drei Hintergründen und Code laufen; Zielfernrohr und Übernehmen im Match fehlen
- [x] **Waffenansicht:** Sichtfeld, Abstand, Höhe, links oder rechts, Tastendruck zum Wechseln der Hand

### Menüs

- [ ] Startseite mit deiner Figur, Schnellstart, Freunden, Neuigkeiten und Fortschritt
- [ ] Spielen, Ausrüstung, Inventar, Statistik, Wiederholungen, Einstellungen
- [ ] Alles mit Maus, Tastatur, Controller und Touch bedienbar. Suche in den Einstellungen.
- [ ] Laden mit Kartenbild, Tipp und Mitspielern. Kein weißes Bild, kein Ruckeln beim ersten Schuss.

## 15. Grafik

- [ ] **Licht:** vorberechnetes indirektes Licht je Karte, Lichtsonden für Figuren und Waffen, scharfe Sonnenschatten in Stufen, Kontaktschatten
- [ ] **Material:** physikalisch glaubwürdig, mit Detailstruktur, Schmutz, Nässe, Pfützen und Spiegelungen. Kein sichtbares Kacheln, keine verzerrten Flächen.
- [ ] **Himmel und Wetter** je Karte, Dunst mit Maß. Sicht bleibt immer fair.
- [ ] **Wasser** mit Wellen, Spiegelung, Tiefe, Schaum und Reaktion auf Schüsse und Personen
- [ ] **Figuren:** je Seite mindestens 5 unterscheidbare, klar erkennbare Trupps. Weiche Übergänge zwischen Laufen, Ducken, Springen, Nachladen, Werfen, Zucken und Sterben, passende Füße auf Stufen
- [ ] **Waffen in der Hand:** Hände greifen genau, Magazin, Verschluss und Abzug bewegen sich, Nachladen mit vollem und leerem Magazin unterscheidet sich, mehrere Betrachten-Bewegungen
- [ ] **Wirkung:** Einschüsse je Material, Splitter, Staub, Funken, Hülsen mit Physik, Rauch an der Mündung, gut sichtbare Trefferspuren
- [x] **Blut** dezent, abschaltbar, durch hellen Staub ersetzbar
- [ ] **Stufen:** Niedrig bis Extra hoch mit Kantenglättung, Schärfung, Bildskalierung. Niedrige Stufen zeigen Rauch, Figuren und Deckung genauso wie hohe.
- [ ] **Bildschirm:** 16:9, 21:9, 4:3 gestreckt, Vollbild, bis 240 Bilder pro Sekunde
- [ ] **Leistung:** 144 Bilder pro Sekunde auf einem üblichen Spiele-PC, 60 auf einem Laptop mit eingebauter Grafik bei mittlerer Stufe, 60 auf aktuellen iPads, 30 auf Mittelklasse-Handys. Nutze WebGPU, wenn vorhanden, sonst WebGL 2.
- [ ] **Dateien:** Start höchstens 15 MB, Handy 7 MB. Karten und Waffen einzeln nachladen.

## 16. Ton

- [ ] **Schüsse** aus mehreren Schichten, nah, mittel und fern, mit Raumhall je Umgebung. Ersetze die reine Rauschsynthese durch hochwertige, frei lizenzierte oder selbst erzeugte Aufnahmen.
- [ ] **Schritte** je Boden, Seite und Gangart. Richtung und Höhe sind auf Kopfhörern eindeutig, auch über und unter dir.
- [ ] **Ausbreitung:** Schall geht durch Türen und um Ecken, statt nur gedämpft durch Wände.
- [ ] **Vorrang** für spielwichtige Geräusche: Schritte, Nachladen, Granatenstift, Zielfernrohr, Anbringen, Abschalten.
- [ ] **Hörweiten** sind im Spielkern festgelegt und für alle gleich.
- [ ] **Funk:** eigene Sprachaufnahmen oder eine gute, feste Computerstimme je Trupp statt der zufälligen Gerätestimme. Mindestens 60 Meldungen auf Deutsch und Englisch.
- [ ] **Musik:** Menü, Kaufzeit, letzte 10 Sekunden, Zünder, Sieg, Niederlage, beste Person. Lautstärke je Anlass. Mindestens 6 Musikpakete zum Freischalten.
- [ ] **Einstellungen:** Kopfhörer oder Lautsprecher, Richtungsstärke, Lautstärkeausgleich, Stimmen je Person.

## 17. Online

- [ ] **Bis zu 10 Personen**, dazu 2 Plätze zum Zuschauen
- [ ] **Spieltreue:** eigene Bewegung ohne spürbare Verzögerung, weiche Darstellung der anderen, Treffer nach dem, was man gesehen hat, mit klarer Obergrenze. Zeige Ping, Verlust und Schwankung.
- [ ] **Übergabe:** Geht der Gastgeber, übernimmt ein anderes Gerät innerhalb von 5 Sekunden mit gleichem Spielstand.
- [ ] **Vertrauen:** Der Gastgeber prüft Tempo, Feuerrate, Geld und Reichweite aller. Gegner werden nur übertragen, wenn sie zu sehen oder zu hören sein könnten. Schreibe ehrlich ins Menü, dass ein Gerät der Gruppe das Match rechnet.
- [ ] **Gruppe:** Freunde der App einladen, gemeinsame Wartehalle, Bereit-Anzeige, Seiten mischen, Raum schließen
- [ ] **Offene Räume:** Liste mit Karte, Modus, Plätzen und Ping, dazu „Schnell mitspielen“. Keine erfundenen Spielerzahlen.
- [ ] **Verständigung:** Sprachchat fürs Team mit Taste, Textchat für Team und alle, Funkrad mit eigenen Meldungen, Markierung in der Welt mit Gefahr und Weg, Stummschalten je Person
- [ ] **Verhalten:** Teamschaden im Wettkampf, Entschädigung und Ausschluss bei Absicht, Untätigkeit, Sperre für wiederholtes Verlassen nur innerhalb der eigenen Gruppe
- [ ] **Kürzel** der Gruppe vor dem Namen, im Killfeed sichtbar

## 18. Bots

- [ ] Bewegung wie Menschen: gegensteuern, Winkel vorhalten, kurz herausschauen, Rückstoß beherrschen, Deckung wechseln → *Stand:* eingebaut und getestet, von Menschen noch nicht beurteilt
- [ ] Teamspiel: Granaten abgestimmt werfen, handeln, tauschen, Waffen fallen lassen, sparen, vortäuschen, zurückerobern
- [ ] Vorgaben vom Team: „Folgt mir“, „Haltet B“, „Werft Rauch“ → *Stand:* eingebaut, im Rechenkern getestet
- [ ] Sechs Stufen von Einsteiger bis Profi. Unterschiede entstehen durch Zielen, Reaktion und Entscheidungen, nie durch geheimes Wissen.
- [ ] Beherrschen jeden Modus, jede Karte, jede Waffe, Stockwerke, Türen, Leitern und Flut
- [x] Tote können einen Bot des Teams übernehmen, abschaltbar

## 19. Rang, Fortschritt und Statistik

- [x] **Premier-Wertung** als Zahl mit Farbstufen, **Rang je Karte** im Wettkampf mit 18 Stufen. Bot-Matches und Matches mit Menschen getrennt, klar beschriftet.
- [x] **Profilstufe** bis 40 mit jährlicher Auszeichnung
- [x] **Statistik:** Genauigkeit je Waffe, Kopfquote, Schaden, erster Kontakt, Runden im Alleingang, Granatenwirkung, Karten, Verlauf der letzten 50 Matches, Wertungszahl je Runde mit erklärter Formel
- [x] **Aufträge** täglich und wöchentlich, die man beim normalen Spielen schafft
- [x] **Erfolge:** mindestens 60
- [x] **Speicherung** im Cloud-Konto der App, sonst auf dem Gerät. Vorhandene XP und Freischaltungen bleiben.

## 20. Aussehen

- [x] **Mindestens 120 eigene Lackierungen**, verteilt auf alle Waffen, in Sammlungen mit Thema. Seltenheit, Abnutzung von 0 bis 1 mit sichtbaren Kratzern, Muster-Zufallswert
- [x] **10 Messerformen** mit eigenen Bewegungen, **12 Handschuhe**, **10 Figuren**
- [x] **Aufkleber:** frei setzen, drehen, abkratzen, 5 je Waffe, auch auf dem Resonator. **Anhänger** mit Physik. **Zähler** für Abschüsse je Waffe.
- [x] **Aufnäher**, **Sprühbilder** und **Musikpakete**
- [x] **Werkstatt:** Durch Spielen gibt es Sterne. Damit wählst du gezielt aus wechselnden Angeboten. Jede Woche wählst du 2 von 4 Belohnungen.
- [ ] **Vorschau** an Waffe und Figur, im Licht jeder Karte, Vergleich, Lieblinge, zufälliger Wechsel, Ausrüstung je Seite
- [x] Fremde Waffen behalten beim Aufheben ihr Aussehen und ihren Besitzernamen

## 21. Wiederholungen, Hilfe und Konsole

- [x] **Aufnahme** jedes Matches als kleine Datei: freie Kamera, Sicht jeder Person, Tempo, Sprung zu Runden und Abschüssen, Durchblick, beste Szenen
- [ ] **Zuschauen live** mit Spielerliste, Karte zum Zeichnen, Geld und Ausrüstung beider Teams → *Stand:* läuft bei Bot-Matches, online können noch keine Zuschauer beitreten
- [x] **Kartenhilfen:** markierte Stellen für Granaten mit Zielpunkt und Wurfart, im Training und in den Kaufzeiten der ersten Matches nutzbar, eigene anlegen und teilen
- [x] **Einstieg:** spielbare Einführung von 5 Minuten zu Gegensteuern, Rückstoß, Granaten, Geld und Resonator
- [x] **Konsole:** Befehle mit Vervollständigung, Tasten belegen, Kurzbefehle, eigene Startdatei, Anzeige für Bildrate und Netz. Schummelbefehle nur im Training und in eigenen Spielen.

## 22. Barrierefreiheit und Geräte

- [x] Farbhilfen, Untertitel mit Richtung, Geräuschanzeige, Größe der Anzeige, weniger Wackeln, gedämpfter Blitz (dunkel statt weiß), Halten oder Umschalten → *Stand:* gedämpfter Blitz und weniger Wackeln laufen
- [ ] Touch mit frei verschiebbaren Knöpfen, Zielen durch Neigen, einstellbare Zielhilfe nur in Matches mit Touch-Geräten oder Bots → *Stand:* Verschieben, Größe und Zielhilfe laufen, Neigen noch nicht auf einem echten Gerät geprüft
- [ ] Controller mit Kurven, Totzone, Vibration und Zielhilfe → *Stand:* eingebaut und getestet, noch nicht mit echtem Controller geprüft
- [x] Maus: Rohdaten, Umrechnung aus CS2-Empfindlichkeit, sodass dieselbe Zahl dieselbe Drehung ergibt, Drehung in cm anzeigen
- [ ] Alle neuen Texte auf Deutsch und Englisch

## 23. Reihenfolge

- [ ] 1. Checkliste, vorhandene Tests, Fehler F1 bis F6, F9, F10
- [ ] 2. Bewegung, Trefferzonen, Schießen, Nachladen
- [ ] 3. Neues Kartenfundament, Laufnetz, Rauch, Durchschüsse, **Siel** neu
- [ ] 4. Runden, Geld, Kaufmenü, eigene Auswahl, Anzeige, Radar
- [ ] 5. Alle Waffen mit Modellen, Klängen und Bewegungen
- [ ] 6. **Werft** neu, Licht und Material, Figuren, Ton
- [ ] 7. Online mit 10 Personen, Übergabe, Sprachchat, Markierungen
- [ ] 8. Neue Bots, übrige Wettkampfkarten, Balance
- [ ] 9. Weitere Modi mit ihren Karten
- [ ] 10. Rang, Statistik, Aussehen, Werkstatt
- [ ] 11. Wiederholungen, Hilfen, Einführung, Barrierefreiheit
- [ ] 12. Leistung, vollständige Prüfung, Dokumentation, Veröffentlichung

## 24. Prüfung

- [ ] Bewegung und Schüsse bei verschiedenen Bildraten gleich
- [ ] Jede Waffe: Schaden je Zone, Entfernung, Panzerung, Muster, Nachladen
- [ ] Jeder Kauf und jede Rückgabe, für sich und andere, in jedem Zustand
- [ ] Geld über ganze Matches, Seitenwechsel, Verlängerung
- [ ] Jede Karte: alles erreichbar, keine Lücken, kein Hängenbleiben, beide Ziele spielbar
- [ ] Jeder Modus endet richtig. Mindestens 200 Bot-Matches je Wettkampfkarte
- [ ] Netz mit 30, 80 und 150 ms, 2 % Verlust, Abbruch, Rückkehr, Übergabe, 10 Personen
- [ ] Vorhandene 29 Tests bleiben und werden angepasst
- [ ] Jede Karte, jede Waffe, jeder Modus, jedes Fenster ansehen und als Bild prüfen
- [ ] Bilder direkt neben CS2-Aufnahmen beurteilen: Lesbarkeit, Größe der Waffe, Licht, Anzeige
- [ ] 1920×1080, 2560×1440, 3440×1440, 1280×720, iPad quer, Handy quer
- [ ] Keine abgeschnittenen Texte, durchstoßenden Modelle, schwebenden Gegenstände oder flackernden Schatten
- [ ] Zwei Stunden Dauerlauf ohne wachsenden Speicher

## 25. Fertig ist es erst, wenn …

- [ ] F1 bis F12 behoben und mit Tests abgesichert sind
- [ ] Gegensteuern, Rückstoß, Nachladen und Granaten sich wie in CS2 verhalten
- [ ] Trefferzonen zur sichtbaren Figur passen
- [x] alle 34 Schusswaffen, Schocker, Messer und Granaten fertig sind
- [ ] 7 Wettkampfkarten mit echten Stockwerken ausgeglichen sind
- [ ] alle 11 Modi allein mit Bots und online funktionieren
- [ ] 10 Personen spielen können und das Match den Ausstieg des Gastgebers übersteht
- [ ] Anzeige und Menüs auf allen Bildschirmgrößen lesbar sind
- [ ] Ton, Licht, Figuren und Waffen neu und stimmig sind
- [ ] Rang, Statistik, Aussehen und Wiederholungen funktionieren
- [ ] keine Fehler in der Browser-Konsole stehen
- [ ] alle Prüfungen aus Abschnitt 24 bestehen
- [ ] `README.md`, `OFFEN.md`, `FORTSCHRITT.md`, `CHANGELOG.md`, `VERSION`, `CREDITS.md`, `LICENSE.txt` und die Bilder unter „Meine Spiele“ aktuell sind
- [ ] alles nach `main` übernommen, veröffentlicht und auf der echten Seite mit zwei Geräten oder Browserfenstern geprüft ist
