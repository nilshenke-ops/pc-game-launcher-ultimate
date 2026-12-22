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

## Letzte Messung
- 10 Bot-Matches (kurz, alle vier Stufen): 120 Runden, Angriff 52,5 % / Verteidigung 47,5 %, alle Matches beendet.
  808-mal blieb ein Bot kurz hängen und befreite sich über die Neuplanung des Wegs selbst (`stuckEvents` in `autotest.json`).
- Alle Web-Tests grün (1248), keine Seitenfehler in Match, Jeder gegen jeden und Training.
