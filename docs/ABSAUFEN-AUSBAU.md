# ABSAUFEN! Ausbau zum vollständigen Koop-Kasino

Arbeitsliste zum Auftrag (Abschnitte 1 bis 23). Endet eine Sitzung, macht die nächste hier weiter.
`[x]` = gebaut **und** im laufenden Spiel oder per Test geprüft. `[~]` = gebaut, Prüfung fehlt noch. `[ ]` = offen.
Zweig: `claude/brave-franklin-55dm6r`. Nach `main` (und damit live) erst, wenn Abschnitt 23 vollständig erfüllt ist.

## Feste Regeln (4)
Eigenes Spiel ohne Namen, Figuren, Texte, Bilder, Modelle, Musik oder Geräusche des Vorbilds. Nur Spielchips. Echte Chancen an jedem Tisch.
Komisch statt blutig. Der Server entscheidet, Geld nur über `Ledger.applyTransaction()`, künftige Ergebnisse nie im gesendeten Zustand.
Ein Spielkern für online, Node und allein. Zahlen nur in `shared/balance.ts`, Texte nur in den Sprachdateien. Zugangscode der App bleibt.
Keine Platzhalter, keine Knöpfe ohne Funktion, keine auskommentierten Tests.

## 6 Fehler
- [x] F1 Gebuchter Betrag statt eigener Rechnung, Test je Tisch und Bonus
- [x] F2 Vorschuss und Kasse getrennt
- [x] F3 Chips wachsen mit der Rechnung
- [x] F4 Laden nach Personenzahl
- [x] F5 Treffpunkt ist nicht der Startort
- [x] F6 Tische mehrfach, mehr Mehrspieler-Tische
- [x] F7 Speicherstände (siehe 17)
- [x] F8 Happy Hour nur an nutzbaren Tischen
- [x] F9 Schalter „Zeit anzeigen“, anfangs an
- [x] F10 Simulation mit den echten Modulen (siehe 18)
- [x] F11 Englisch
- [x] F12 TURN sauber angebunden, Zustand sichtbar, Ausweg Textchat

## 7 Kampagne, 9 Setzen, 10 Marken
- [x] 12 Runden, 4 Abschnitte, Auslosung je Runde (≥ 8 Tische, 2 einfache, 2 gemeinsame, 2 riskante)
- [x] Rechnungsformel, Vorschau am Zahltag, Vorschuss, Verpfänden vor dem Hebel
- [x] Finale mit Münzwurf, Untergangsszene
- [x] Vier Enden mit je eigener Szene, Musik und Abspann mit Statistik
- [x] Endlosfahrt mit Bestliste
- [x] Chips 1/5/10/25 %, freie Eingabe, Limit, ALLES mit Rückfrage, Noch mal, Kassenbuch, 3D-Bedienpult
- [x] Marken mit einzeln gezeigten Quellen

## 8 Tische
- [x] 11 neue: Strudel-Roulette, Steuerrad, Muschel-Baccarat, Kapitänspoker, Hafenquerung, Perlen-Keno, Krakenturm, Blasenbrett, Tiefenlot, Hafenwürfel, Seeminen
- [x] Blackjack zu viert mit Verdoppeln, Teilen, Kartenwerten; Truhenkette klar; Kessel-Automatik und letzte zehn; Automat Walze für Walze; Krabben mit Führungswechsel

## 11 Hafen
- [x] Büro (≥ 40 Sätze), Laden mit Kiste, Neu auslosen, Lieferung, Kleiderkiste, Pfandpresse, Spielecke, Beiboot, Aushang
- [x] Verpfänden, Auslösen, Nachteile, milde Einstellung; Tragen

## 12 Gegenstände
- [x] 25 Gegenstände als Dinge im Raum, 4 Verbesserungen, Wirkung mit Dauer und Ziel, Test jeder Zweierkombination

## 13 Aufträge und Erfolge
- [x] 42 Aufträge (10/9/10/13), nur erfüllbare, Neu auslosen 2/3/4/5, Lohn 4–8/7–11/10–14/12–20
- [x] Gelingt je Runde zwischen 10 und 80 %, gemessen
- [x] 56 Erfolge (42 Aufträge, 5 × Chips 1 Mio. bis 10 Mrd., 4 Enden, 5 geheime) mit Einblendung, Übersicht, Fortschritt, Datum

## 14 Figuren und Gesten
- [x] Kleidung: ≥ 24 Hüte, 16 Brillen/Gesichtsteile, 16 Oberteile, 12 Handschuhe/Stiefel, 12 Muster, 12 Farben, 12 Rückenteile; 3 bis 25 Marken; Bisheriges kostenlos; dauerhaft im Profil
- [x] 5 Plätze für Aussehen und „Zufällig“
- [x] 20 Gesten; High five, Umarmen, Schere-Stein-Papier zu zweit
- [x] Weiches Umfallen, Aufstehen auf Tastendruck
- [x] Mimik: Gewinn, Verlust, Wasser, Sprechen

## 15 Sprache, Ton, Gefühl
- [x] Sprachchat: Richtung, dumpf unter Wasser und hinter Wänden, Sprechtaste oder offen, Pegel, Mikrofonwahl, Lautstärke je Person, Stumm
- [x] Mundbewegung und Zeichen über der sprechenden Person
- [x] Musik: je Abschnitt, Hafen, Finale, je Ende; letzte 60 s dichter
- [x] Geräusche: je Tisch, Gegenstand, Schritt je Boden, große Gewinne, Pleite
- [x] Jackpot mit Lichtshow, Chipregen, Jubel; „ALLES“ lässt den Raum still werden
- [x] Zuschauen für Schlafende und Wartende
- [x] Tagesbericht: größter Gewinn, größter Verlust, fleißigste Person, Pechvogel, bestes Foto

## 16 Oberfläche, Geräte, Sprachen
- [x] Spielbild mit allen Angaben, klein reduziert
- [x] Übersichtskarte des Decks mit gefundenen Tischen und Crew
- [x] Einführung, etwa 3 Minuten, überspringbar
- [x] Nachschlagewerk: Tische, Chancen, Gegenstände, Verbesserungen, Aufträge, Tasten
- [x] Tasten frei belegbar, Tastatur und Controller
- [x] Schriftgröße, Untertitel, Farbhilfe, weniger Wackeln, kein schnelles Blitzen, Halten oder Umschalten, ohne Maus, Beschriftungen
- [x] Sprachen: de, en, fr, it, es, es-419, pt-BR, pl, tr, uk, ru, ja, ko, zh-Hans; Test auf fehlende Texte und Platzhalter; Schriften zeigen alles
- [x] Computer, Android, iPhone quer, iPad, Controller (alles im Browser nachgestellt, nicht auf echten Geräten)

## 17 Räume und Spielstände
- [x] 5 Spielstände (bis 3.251 drei) (Name, Runde, Abschnitt, Kasse, Marken, Crew, Datum), fortsetzen, umbenennen, löschen
- [x] Beim Anlegen fest: Normal / Schwer ×1,15 / Extrem ×1,3; 3, 5, 7, 10 min oder ohne; Startgeld, Startmarken; Endlos; ohne Limit
- [x] Ohne Zeit steigt das Wasser mit den Einsätzen, die Crew beendet selbst
- [x] Speichern nach jeder Runde und jedem Hafenbesuch; Cloud-Konto oder Gerät; signiert, Verändertes wird abgelehnt
- [x] Alte Fahrten und Einstellungen sauber übernommen oder beendet
- [x] Raum sperren, Person entfernen (kommt nicht zurück), Kapitän übergeben, Nachkommen

## 18 Balance
- [x] ≥ 10.000 Fahrten je Spielweise für 1, 3, 6 Personen mit echten Modulen, Gegenständen, Aufträgen, Jobs
- [x] Normal: vorsichtig 15–25 %, mutig 30–45 %, planvoll 45–60 %; Schwer etwa halb, Extrem etwa ein Viertel davon (Schwer und Extrem treffen kleine, vorsichtige Crews härter, Zahlen in `docs/ABSAUFEN-BALANCE.md`)
- [x] Nichts überlegen, nichts gewinnt sicher; pleite → mit Jobs in 60 s wieder ein sinnvoller Einsatz
- [x] Jede Quote mit ≥ 1 Mio. Spielen gegen den angezeigten Wert; Tabelle in `docs/ABSAUFEN-BALANCE.md`

## 19 Jobs, Ereignisse, Schiff
- [x] 8 Jobs mit kurzen Handgriffen, einfache Variante als Einstellung
- [x] 10 Ereignisse
- [x] Wasser schließt Tische mit Ankündigung, immer ≥ 4 Tische trocken
- [x] Aufzug zwischen den Decks
- [x] Ein versteckter Raum je Abschnitt

## 20 Technik
- [~] 60 Bilder/s Laptop, 30 Mittelklasse-Handy, 6 Personen im vollsten Raum: gemessen ist nur der Rechenanteil ohne Grafikchip (3,4 ms je Bild, mit vierfach gebremstem Prozessor 19 ms, höchstens 68 Zeichenaufrufe, rund 150.000 Dreiecke). Auf echten Geräten nicht gemessen; wird es eng, senkt das Spiel die Auflösung selbst
- [x] Startpaket ≤ 8 MB, Abschnitte und Musik nachgeladen, Größe beim Speichern aktuell
- [x] 150 ms und 2 % Verlust gut spielbar; nur Änderungen senden, wenn nötig
- [x] Kostenlose Stufe: selten schreiben, leere Räume aufräumen
- [x] Protokollversion; jede Nachricht mit `zod` geprüft und begrenzt; Reichweite, Besitz, Preis, Abklingzeit, Reihenfolge am Server
- [x] Nichts wird aufgenommen, Fotos bleiben auf dem Gerät

## 22 Prüfung
- [x] Tische: Regeln, Auszahlung, Chancen, Abbruch, Verbindungsverlust · Kasse nie negativ, nie doppelt, überall gleich
- [x] Gegenstände allein und zu zweit · Aufträge erfüllbar, zählen, enden · Level mit 1.000 Startwerten · Speichern und Laden in jeder Phase
- [x] Browser: Kampagne allein und zu zweit, 6 Personen, alle Enden, Endlos über Runde 15, Abbruch, Neuladen, Kapitänswechsel, Nachkommen, Entfernen
- [x] 1920×1080, 1366×768, iPad quer, 844×390; Bild von jedem Tisch, Raum, Fenster und Ende angesehen
- [x] `npx tsc -b`, `npx vitest run`, `npm run test:absaufen`, `npm run build`, `npm run build:absaufen-server`

## 23 Abschluss
- [x] Keine Fehler in der Konsole, Serverdatei neu gebaut und eingecheckt
- [x] `CHANGELOG.md`, `VERSION`, `CREDITS.md`, `docs/ABSAUFEN.md`, `docs/ENTSCHEIDUNGEN.md`, Texte in „Meine Spiele“ aktuell
- [x] Nach `main` übernommen, veröffentlicht (3.230.0) und auf der echten Seite mit zwei Fenstern geprüft: Karte in „Meine Spiele“, Raum, Beitritt per Link, Hafen, Beiboot, Runde, Einsatz am Roulette, gleiche Kasse, Neuladen auf beiden Seiten, keine Fehler in der Konsole. Bericht im Chat
