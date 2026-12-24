# GEZEITENWERK – Fortschritt

Nur abgehakt, was wirklich gesehen oder gemessen wurde.

## Phasen
- [ ] 1 Fundament: Daten, Weltgenerator, Simulation, Speicherformat, Tests
- [ ] 2 Spielbarer Kern: Gelände, Wasser, Himmel, Figur, Bauen, HUD, Website
- [ ] 3 Gezeiten & Welt
- [ ] 4 Volle Produktion
- [ ] 5 Transport
- [ ] 6 Fortschritt & Geschichte
- [ ] 7 Leben & Klang
- [ ] 8 Komfort
- [ ] 9 Feinschliff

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
- [ ] Neues Spiel und Einführung verständlich
- [ ] Alle 7 Regionen, alle Wetterarten, alle Tiere gesehen
- [ ] Gezeiten: Überflutung, Pausen, Deich, trockengelegtes Becken
- [ ] Alle Maschinen, Rezepte, Energiequellen, Transportmittel benutzbar
- [ ] Alle Werkzeuge benutzt
- [ ] Alle 5 Leuchttürme, Akte und Finale erreicht
- [ ] Jedes Menü und jeder Knopf geprüft
- [ ] Deutsch und Englisch vollständig
- [ ] Belastungstest 500 Maschinen, Bildrate notiert
- [ ] 30 Minuten ohne Absturz, Fehler, wachsenden Speicher
- [ ] Keine Platzhalter
