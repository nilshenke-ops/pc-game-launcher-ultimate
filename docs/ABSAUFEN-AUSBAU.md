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
- [~] F1 Gebuchter Betrag statt eigener Rechnung, Test je Tisch und Bonus
- [~] F2 Vorschuss und Kasse getrennt
- [~] F3 Chips wachsen mit der Rechnung
- [~] F4 Laden nach Personenzahl
- [~] F5 Treffpunkt ist nicht der Startort
- [~] F6 Tische mehrfach, mehr Mehrspieler-Tische
- [x] F7 Speicherstände (siehe 17)
- [~] F8 Happy Hour nur an nutzbaren Tischen
- [~] F9 Schalter „Zeit anzeigen“, anfangs an
- [x] F10 Simulation mit den echten Modulen (siehe 18)
- [~] F11 Englisch
- [~] F12 TURN sauber angebunden, Zustand sichtbar, Ausweg Textchat

## 7 Kampagne, 9 Setzen, 10 Marken
- [~] 12 Runden, 4 Abschnitte, Auslosung je Runde (≥ 8 Tische, 2 einfache, 2 gemeinsame, 2 riskante)
- [~] Rechnungsformel, Vorschau am Zahltag, Vorschuss, Verpfänden vor dem Hebel
- [~] Finale mit Münzwurf, Untergangsszene
- [ ] Vier Enden mit je eigener Szene, Musik und Abspann mit Statistik
- [~] Endlosfahrt mit Bestliste
- [~] Chips 1/5/10/25 %, freie Eingabe, Limit, ALLES mit Rückfrage, Noch mal, Kassenbuch, 3D-Bedienpult
- [~] Marken mit einzeln gezeigten Quellen

## 8 Tische
- [~] 11 neue: Strudel-Roulette, Steuerrad, Muschel-Baccarat, Kapitänspoker, Hafenquerung, Perlen-Keno, Krakenturm, Blasenbrett, Tiefenlot, Hafenwürfel, Seeminen
- [~] Blackjack zu viert mit Verdoppeln, Teilen, Kartenwerten; Truhenkette klar; Kessel-Automatik und letzte zehn; Automat Walze für Walze; Krabben mit Führungswechsel

## 11 Hafen
- [~] Büro (≥ 40 Sätze), Laden mit Kiste, Neu auslosen, Lieferung, Kleiderkiste, Pfandpresse, Spielecke, Beiboot, Aushang
- [~] Verpfänden, Auslösen, Nachteile, milde Einstellung; Tragen

## 12 Gegenstände
- [~] 25 Gegenstände als Dinge im Raum, 4 Verbesserungen, Wirkung mit Dauer und Ziel, Test jeder Zweierkombination

## 13 Aufträge und Erfolge
- [x] 42 Aufträge (10/9/10/13), nur erfüllbare, Neu auslosen 2/3/4/5, Lohn 4–8/7–11/10–14/12–20
- [x] Gelingt je Runde zwischen 10 und 80 %, gemessen
- [x] 56 Erfolge (42 Aufträge, 5 × Chips 1 Mio. bis 10 Mrd., 4 Enden, 5 geheime) mit Einblendung, Übersicht, Fortschritt, Datum

## 14 Figuren und Gesten
- [x] Kleidung: ≥ 24 Hüte, 16 Brillen/Gesichtsteile, 16 Oberteile, 12 Handschuhe/Stiefel, 12 Muster, 12 Farben, 12 Rückenteile; 3 bis 25 Marken; Bisheriges kostenlos; dauerhaft im Profil
- [x] 5 Plätze für Aussehen und „Zufällig“
- [x] 20 Gesten; High five, Umarmen, Schere-Stein-Papier zu zweit
- [x] Weiches Umfallen, Aufstehen auf Tastendruck
- [~] Mimik: Gewinn, Verlust, Wasser, Sprechen

## 15 Sprache, Ton, Gefühl
- [x] Sprachchat: Richtung, dumpf unter Wasser und hinter Wänden, Sprechtaste oder offen, Pegel, Mikrofonwahl, Lautstärke je Person, Stumm
- [x] Mundbewegung und Zeichen über der sprechenden Person
- [~] Musik: je Abschnitt, Hafen, Finale, je Ende; letzte 60 s dichter
- [x] Geräusche: je Tisch, Gegenstand, Schritt je Boden, große Gewinne, Pleite
- [x] Jackpot mit Lichtshow, Chipregen, Jubel; „ALLES“ lässt den Raum still werden
- [x] Zuschauen für Schlafende und Wartende
- [x] Tagesbericht: größter Gewinn, größter Verlust, fleißigste Person, Pechvogel, bestes Foto

## 16 Oberfläche, Geräte, Sprachen
- [~] Spielbild mit allen Angaben, klein reduziert
- [x] Übersichtskarte des Decks mit gefundenen Tischen und Crew
- [x] Einführung, etwa 3 Minuten, überspringbar
- [x] Nachschlagewerk: Tische, Chancen, Gegenstände, Verbesserungen, Aufträge, Tasten
- [~] Tasten frei belegbar, Tastatur und Controller
- [ ] Schriftgröße, Untertitel, Farbhilfe, weniger Wackeln, kein schnelles Blitzen, Halten oder Umschalten, ohne Maus, Beschriftungen
- [ ] Sprachen: de, en, fr, it, es, es-419, pt-BR, pl, tr, uk, ru, ja, ko, zh-Hans; Test auf fehlende Texte und Platzhalter; Schriften zeigen alles
- [ ] Computer, Android, iPhone quer, iPad, Controller

## 17 Räume und Spielstände
- [x] 3 Spielstände (Name, Runde, Abschnitt, Kasse, Marken, Crew, Datum), fortsetzen, umbenennen, löschen
- [x] Beim Anlegen fest: Normal / Schwer ×1,15 / Extrem ×1,3; 3, 5, 7, 10 min oder ohne; Startgeld, Startmarken; Endlos; ohne Limit
- [~] Ohne Zeit steigt das Wasser mit den Einsätzen, die Crew beendet selbst
- [~] Speichern nach jeder Runde und jedem Hafenbesuch; Cloud-Konto oder Gerät; signiert, Verändertes wird abgelehnt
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
- [ ] 60 Bilder/s Laptop, 30 Mittelklasse-Handy, 6 Personen im vollsten Raum
- [ ] Startpaket ≤ 8 MB, Abschnitte und Musik nachgeladen, Größe beim Speichern aktuell
- [ ] 150 ms und 2 % Verlust gut spielbar; nur Änderungen senden, wenn nötig
- [ ] Kostenlose Stufe: selten schreiben, leere Räume aufräumen
- [ ] Protokollversion; jede Nachricht mit `zod` geprüft und begrenzt; Reichweite, Besitz, Preis, Abklingzeit, Reihenfolge am Server
- [ ] Nichts wird aufgenommen, Fotos bleiben auf dem Gerät

## 22 Prüfung
- [ ] Tische: Regeln, Auszahlung, Chancen, Abbruch, Verbindungsverlust · Kasse nie negativ, nie doppelt, überall gleich
- [ ] Gegenstände allein und zu zweit · Aufträge erfüllbar, zählen, enden · Level mit 1.000 Startwerten · Speichern und Laden in jeder Phase
- [ ] Browser: Kampagne allein und zu zweit, 6 Personen, alle Enden, Endlos über Runde 15, Abbruch, Neuladen, Kapitänswechsel, Nachkommen, Entfernen
- [ ] 1920×1080, 1366×768, iPad quer, 844×390; Bild von jedem Tisch, Raum, Fenster und Ende angesehen
- [ ] `npx tsc -b`, `npx vitest run`, `npm run test:absaufen`, `npm run build`, `npm run build:absaufen-server`

## 23 Abschluss
- [ ] Keine Fehler in der Konsole, Serverdatei neu gebaut und eingecheckt
- [ ] `CHANGELOG.md`, `VERSION`, `CREDITS.md`, `docs/ABSAUFEN.md`, `docs/ENTSCHEIDUNGEN.md`, Texte in „Meine Spiele“ aktuell
- [ ] Nach `main`, veröffentlicht, auf der echten Seite mit zwei Fenstern geprüft; Bericht höchstens eine Seite
