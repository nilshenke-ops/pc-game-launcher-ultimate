# Offen

Aus dem Auftrag ist nichts mehr ungebaut. Was hier steht, sind Entscheidungen und Dinge, die nur echte Geräte zeigen können.

## So entschieden
- **Three.js statt Godot:** Die Vorgabe war ein Browser-Spiel.
- **Wandvorsprünge, Rohre und Kästen** sind nur Optik: keine Deckung, keine Kollision. So bleibt man nirgends hängen.
- **Online rechnet das Gerät des Gastgebers.** Es gibt keinen eigenen Spielserver. Verlässt der Gastgeber den Raum (nach 2,5 s) oder verstummt sein Gerät (nach 7 s), rechnet das nächste Gerät vom letzten empfangenen Stand weiter. Was in diesem Augenblick in der Luft war (Anbringen, Entschärfen, Granaten der Bots), geht dabei verloren.
- **Ton ist synthetisch**, gesprochen wird mit einer Stimme, die auf dem Gerät schon vorhanden ist. Ohne passende Stimme bleibt der Text.

## Hier nicht prüfbar
- **Bildrate auf echter Grafikkarte:** In der Entwicklungsumgebung gibt es keine. Bei „Extra hoch“ sind es 170 bis 360 Zeichenaufrufe und
  0,5 bis 0,8 Millionen Dreiecke, mit Schatten 1,1 bis 1,5 Millionen. Ruckelt es, senkt das Spiel die Grafik in sechs Stufen von selbst.
- **Echte Handys und iPads:** nur mit nachgestellten Bildschirmgrößen geprüft.
- **Klang:** Pegel, Übersteuerung und Knacken sind gemessen, angehört hat ihn niemand.
- **Online über weite Strecken:** mit zwei Browsern auf einem Rechner geprüft, nicht zwischen echten Anschlüssen.
- **Spielgefühl mit Menschen:** Waffenwerte sind über Bot-Matches abgestimmt.
