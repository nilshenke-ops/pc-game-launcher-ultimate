# NULLPEGEL – Fortschritt

Start: siehe `/.startzeit` (Unix-Zeit). Zeitbudget 4 h.

## Entscheidungen
- **Plattform:** Browser-Spiel auf der Website (Route `/nullpegel`, unter Spiele). Godot und die Blender-Anwendung sind im Container
  nicht installiert und würden ohnehin keinen Web-Build in die bestehende Seite liefern → laut Auftrag Ausweichweg
  **Three.js + TypeScript + Vite**. Statt Rapier eigene Kollision über ein Höhenfeld (schneller, exakt für diese Map, headless testbar).
- **Trennung:** `sim/` ist reine Spiellogik ohne DOM/Three (64 Ticks/s) → läuft in Vitest als Zeitraffer-Bot-Match.
  `client/` = Darstellung (Three.js), Klang (WebAudio-Synthese), Eingabe, HUD.
- **Assets:** Modelle per Code (Three.js-Geometrie mit Fasen), Texturen prozedural (Canvas), Sounds zur Laufzeit synthetisiert.

## Plan
1. Sim-Grundgerüst: Map „Siel" als Höhenfeld, Bewegung, Waffen, Treffer
2. Runden, Geld, Resonator, Kaufmenü, HUD
3. Bots (Wahrnehmung, Zielen, A*-Navigation, Teamplan)
4. Darstellung: Figuren, Waffen, Map-Ausgestaltung, Effekte, Flut
5. Sound, Musik
6. Menüs, Einstellungen, Fadenkreuz-Editor, Skins
7. Tests, Abnahme

## Log
15:06 Start, Plan geschrieben
- Spiellogik, Karte „Siel“, 11 Waffen, Bojen, Bots, Runden und Geld fertig; Regeltests grün
- 3D-Client, HUD, Menüs, Kaufmenü, Inventar, Einstellungen, Einbindung unter Spiele
- Browser-Autotest per URL; Bots schauen beim Laufen in Blickrichtung ihres Wegs
- Überarbeitung: neue Figuren mit Arm-IK, Wand- und Bodenshader, Fassadendetails, Waffendetails
- Waffenbilder im Kaufmenü, automatische Auflösung, Himmel bei „Extra hoch“ korrigiert, Kaufmenü schließt nach der Kaufzeit
- Handy und iPad hoch/quer mit nachgestellten Bildschirmgrößen geprüft, Endbildschirm und Punktetabelle geprüft
- Zweite Karte „Werft“ mit eigenem Licht, Schiffsrumpf, Portalkran und Backstein; Kartenwahl mit Plan
- Bots und Spieler werden nicht mehr in Wandecken gedrückt; Verteidiger gehen auf den los, der am Resonator arbeitet
- Alle Langwaffen neu modelliert (Profile, Zielfernrohre, Verschlüsse), je Material zusammengefasst
- Kartenwechsel gibt Texturen und Geometrie wieder frei
- Grafik komplett ersetzt: gescannte Oberflächen, neue Häuser, Schiff, Figuren mit Skelett, Waffen, Lackierungen, Himmel und Mündungsfeuer; alte Modelle entfernt
- Online mit Freunden (Lobby, Seitenwahl, später dazukommen, Rückkehr nach Verbindungsverlust), eigene Vollbildseite, Einladungslink, Herunterladen
- Getroffene Figuren fallen mit Gelenkphysik; Eckenschatten im Bild; Ladegröße 19 → 12,5 MB (Handy 5,7 MB); Häuser in Blöcken gezeichnet
- Funksprüche werden gesprochen (Stimme des Geräts), Ton mit Begrenzer; Seiten je Bot-Stufe ausgeglichen
- Offline-Liste der Website nannte Dateien, die es nicht gab: dadurch fehlte die ganze App ohne Internet, behoben
- Teamkampf, Waffenleiter, Zeigen, Controller, Todesübersicht, Auszeichnungen, Tagesaufgaben
- Ausbau Block 1: Kaufen und Zurückgeben, Bewegung mit Gegensteuern, versteckter Resonator, neue Anzeige, Kaufmenü ohne Scrollen, kleinere Waffenansicht
- Ausbau Block 2: Trefferzonen am Skelett, Durchschüsse nach Material und Dicke, Nachladen nach den Regeln von 2026, Zielfernrohr in zwei Stufen, Feuerstoß, abnehmbarer Dämpfer, Klick im genauen Augenblick
- Ausbau Block 4, erster Teil: neue Geldregeln, Kaufen bis 5 s nach Rundenstart, Automatikkauf, Abschalten mit Blickpflicht, Druckwelle nach Weg, Fallenlassen von Boje und Werkzeug
- Ausbau Block 3, erster Teil: Karten aus echten Körpern mit Stockwerken, Dächern, Rampen und Tunnel, neues Siel, Rauch in drei Richtungen, Verteidiger mit wechselnden Posten und gemeinsamer Rückeroberung
- Ausbau Block 5: 25 neue Waffen mit eigenen Modellen, Mustern, Klängen und Kaufbildern, eigene Waffenauswahl, Team im Kaufmenü mit Wünschen, Tasten je Gegenstand
- Ausbau Block 6, erster Teil: neue Werft aus echten Körpern mit Trapezblech, Rost, Pfützen, Kranen, Containern und Rumpf von innen; alter Ortsstil samt Bildern entfernt

## Letzte Messung
- Speicher: 204 kurze Bot-Matches, alle beendet, 2326 Runden, Angriff 51,8 % (leicht 54, normal 56, schwer 47, Experte 50). Zu zweit 47,9 %, Rückeroberung 47,4 % (je 24 Matches).
- 40 Bot-Matches je Karte (kurz, alle vier Stufen, alle Waffen), alle beendet: Siel 496 Runden, Angriff 50,2 %; neue Werft 441 Runden, Angriff 45,4 % (davor 449 Runden, 48,6 %). Zu zweit auf der Werft 54,5 %, Rückeroberung 50 % (je rund 100 Runden).
- Trefferzonen gegen die sichtbare Figur in 11 Haltungen: 79 bis 87 % der Oberfläche liegen in den Zonen (2 cm Spielraum), der Rest ist vor allem Ausrüstung; weitester Punkt 7 cm.
- Bewegung bei 30, 60, 144 und 240 Bildern pro Sekunde gleich (`sim/core.test.ts`).
- Online mit zwei Browsern über die echte Raum-Klasse des Servers geprüft, mit und ohne Direktverbindung.

## Modi und Spielregeln (24.12.)
`sim/rules.ts` hält die Regeln je Modus. Neu: Locker, Zu zweit, Rückeroberung, Nur Kopftreffer, Eigenes Spiel, Einspielen, Auszeiten, Abstimmungen, Porträts neben der Uhr. Gemessen mit Bots, Handy hoch/quer und PC im Browser angesehen, Abstimmungen über die nachgestellte Leitung getestet.
- Bewegliche Welt (Türen, Glas, Gitter, lose Dinge), Rauch mit Licht und Löchern, zwei Brandöle, Sprungwurf, Bojenbild, Nachbild nach dem Blitz
- Anzeige: Killfeed-Zeichen, Radar mit Stockwerken und letzter Position, neun Fadenkreuze mit Code, Maus-Umrechnung, gedämpfter Blitz
- Training: Wurf wiederholen, Ziele aufstellen, Reaktionstest, Rückstoßbild, Fliegen, Zurücksetzen
- Wer ausgeschaltet ist, spielt auf Wunsch als Bot des eigenen Teams weiter (abschaltbar); Waffenhand per Taste H wechseln
- Dritte Wettkampfkarte „Speicher“: Backsteinspeicher mit Kupferdächern, Winden und Uhrturm, Fleet mit drei Brücken und Schuten, zwei begehbare Lagerböden mit Hochsteg, Wassertreppen, Hafenkran
- Vierte Wettkampfkarte „Plattform“: Bohrinsel mit zwei Zielen übereinander, Wellen, Regen mit Dächern als Schutz, ziehende Sturmwolken, fernes Wetterleuchten, Regen- und Donnerklang, Radar mit eigenem Bild je Deck
- Fünfte Wettkampfkarte „Leuchtfeuer“: Düneninsel mit gescannter Sandoberfläche, Strandhafer im Wind, Leuchtturm, Bunker mit eingestürztem Dach, altem Küstengeschütz und eigenem Abendhimmel
- Sechste Wettkampfkarte „Zeche“: Kokerei mit glühenden Ofentüren, Förderturm mit drehenden Seilscheiben, Trichterwagen auf Gleisen, Gebläse mit laufenden Schwungrädern, begehbarer Bandbrücke, Waschkaue mit Kleiderkörben und Dampf über den Dächern
- Siebte Wettkampfkarte „Winterhafen“: begehbares Eis im Hafenbecken, verschneite Holzhäuser mit Eiszapfen, Markthalle mit Fischständen, Uhrturm, Räucherei, Lichterketten und Schneefall. Damit stehen alle sieben Wettkampfkarten
- Zwei kleine Karten für 2 gegen 2 (Seilerhof, Containerhof) und zwei Arenen für das Wettrüsten (Eismarkt, Maschinenraum). Die Kartenwahl zeigt nur, was zum Modus passt, passende Karten zuerst. Behoben: Im Wettrüsten konnte ein Schuss mit einer noch nicht geladenen Waffe ein Bild verschlucken.
- Übungsplatz als eigenes Trainingsgelände, Training auf jeder Karte wählbar, Ziele schauen zum Start. Behoben: Zwei Trainingsziele auf Siel steckten in einer Mauer.
- Geiselrettung als neuer Modus mit zwei eigenen Karten (Kurhaus, Fähre). Bots retten, tragen, geben Deckung und schneiden den Rückweg ab.
- Sturmlauf als neuer Modus mit 15 Arenen auf einer Karte. 300 Bot-Matches (3.560 Runden): 49,4 % für die Deichwacht, je Spielstärke 48,9 bis 49,9 %; 94 Matches endeten mit einer gefallenen Festung, 48 in der Sonderarena.
- Premier (vier Karten wählen, Los, Seitenwahl) und Wettkampf (18 Ränge je Karte), Karriere-Seite mit Rang, Statistik, Waffen, Verlauf und 66 Erfolgen, Wochenaufträge, Speicherung im Konto. Geprüft: allein auf drei Bildschirmgrößen, online mit zwei Browsern (Sieg +942, Niederlage −338), Konto mit nachgestellter Cloud. Behoben: Eine Vorlage bekommt nur noch, wer am meisten geholfen hat.
- Neue Bots: sechs Stufen, sehen und hören nur, was wirklich zu sehen und zu hören ist, folgen Vorgaben des Teams
- Inventar neu mit Vorschau im Licht jeder Karte, sechs neue Figuren aus freien Körpern (MIT), neun neue Messer, Aufkleber, Anhänger, Zähler, Sprühbilder, Musikpakete, Werkstatt. Angesehen auf PC, iPad quer und Handy hoch/quer
