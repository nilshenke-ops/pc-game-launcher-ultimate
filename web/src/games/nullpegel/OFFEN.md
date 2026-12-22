# Offen

## Nicht gebaut
- **Mehrspieler im Netz/LAN:** gibt es nicht, gespielt wird gegen Bots. (Im Auftrag als Erstes zum Streichen vorgesehen.)
- **Godot-Projekt:** Godot ist hier nicht verfügbar und die Vorgabe war ein Browser-Spiel, deshalb Three.js + TypeScript.
- **Spielmodelle aus Blender:** Waffen, Figuren und Karte entstehen im Code; nur das Kachelbild ist mit Blender gerendert.

## Vereinfacht
- Getroffene Figuren fallen mit einer einfachen Animation, keine volle Gelenkphysik.
- Schatten in Ecken sind vorberechnet (kein SSAO).
- Wandvorsprünge, Rohre und Kästen sind nur Optik: keine Deckung, keine Kollision.
- Ton ist vollständig synthetisch, Funksprüche erscheinen als Text.

## Nicht geprüft
- **Bildrate auf echter Grafikkarte:** hier läuft nur eine Software-Grafik. Auf der Werft rund 980 Zeichenaufrufe und 610.000 Dreiecke pro Bild
  bei „Extra hoch“ (Schatten und Nachbearbeitung mitgezählt). Ob 60 Bilder/s erreicht werden, muss auf echten Geräten gemessen werden
  (Einstellungen → Grafik → Bildrate anzeigen). Die Auflösung sinkt automatisch, wenn es ruckelt.
- **Echte Handys und iPads:** nur im Browser mit nachgestellten Bildschirmgrößen geprüft.
- **Klang:** läuft ohne Fehler, wurde aber nicht angehört.
- **Balance je Bot-Stufe:** über alle Stufen zusammen liegen beide Karten bei rund 50 %. Einzeln gewinnt bei „Leicht“ eher der Angriff,
  bei „Experte“ eher die Verteidigung (Stichprobe rund 60–100 Runden je Stufe, vor der letzten Feinabstimmung).
- **Spielgefühl mit Mensch:** Waffenwerte sind über Bot-Matches abgestimmt.
