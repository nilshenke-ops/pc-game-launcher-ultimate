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

## Letzte Messung
- 40 Bot-Matches je Karte (kurz, alle vier Stufen), alle beendet: Siel 482 Runden, Angriff 50,2 %; Werft 461 Runden, Angriff 49,2 %.
  Hängenbleiber: 55 (Siel) und 51 (Werft) in je 40 Matches, vorher 808 in 10. Einzelwerte in `autotest.json`.
- Alle Web-Tests grün (1277), keine Seitenfehler auf beiden Karten.
