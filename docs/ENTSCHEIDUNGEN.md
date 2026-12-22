# Entscheidungen zu „ABSAUFEN!“

Kleine Entscheidungen, die ohne Rückfrage getroffen wurden, jeweils mit Grund.

## Technik
- **Kein Colyseus.** Die Website läuft auf einem Cloudflare-Worker. Dort kann Colyseus nicht laufen, ein zweiter Server hätte Geld gekostet. Der Spielkern (`web/src/absaufen/server/room.ts`) kennt deshalb kein Netzwerk und läuft in einem Durable Object (Website) und in einem kleinen Node-Server (lokal, Docker).
- **Verbindungsabbruch.** Statt `onDrop`/`allowReconnection` von Colyseus gibt es dasselbe selbst gebaut: 60 Sekunden Platz halten, Figur schläft, offene Einsätze werden normal abgerechnet.
- **Zufall.** `crypto.randomInt` gibt es im Worker nicht. Verwendet wird Web Crypto mit Verwerfen ungleich verteilter Werte. Künftige Ergebnisse stehen nie im gesendeten Zustand.
- **Neustart des Servers.** Jede Veröffentlichung startet die Spielräume neu. Der Raum sichert sich alle fünf Sekunden, danach geht die Fahrt weiter. Einsätze auf offenen Tischen werden dabei zurückgezahlt.
- **Keine Physik-Bibliothek.** Laufen, Springen und Schwimmen rechnen Browser und Server mit demselben Code. Das spart Ladezeit und hält beide Seiten gleich.
- **Keine Nachbearbeitung des Bildes.** Leuchten entsteht aus Lichtflecken, der dunkle Rand aus CSS. So bleiben schwache Geräte flüssig.
- **Sprachchat** läuft direkt zwischen den Geräten. In strengen Netzen (manche Firmen, manche Mobilfunkanbieter) kommt ohne TURN-Server keine Sprachverbindung zustande. Ein eigener lässt sich über `VITE_TURN_URL`, `VITE_TURN_USER` und `VITE_TURN_PASS` eintragen.

## Spiel
- **Schlafen.** Wer 20 Sekunden nichts sendet oder den Tab länger als 10 Sekunden versteckt, schläft. Der Kapitän wechselt dann, und niemand muss auf die Person warten. Schläft die ganze Crew, steht die Uhr.
- **Keine Digitaluhr.** „Das Wasser ist die Uhr“: Die Zeit zeigt der Schiffsquerschnitt. Mit eingeschalteter Farbhilfe erscheint zusätzlich eine Zahl.
- **Alle Mann!** zahlt im Schnitt 110 % zurück, geht aber nur einmal pro Runde und nur gemeinsam.
- **Balance.** Gemessen mit je 10.000 simulierten Fahrten: Vorsichtige Bots schaffen 9 % (typisch Ende in Runde 4), mutige 26 % (typisch Runde 6). Echte Gruppen können davon abweichen.
- **Bedienfelder als Schilder über dem Bild** (Hebel, Laden, Finale), damit sie auf dem Handy gut zu treffen sind.

## App
- **Zugangscode.** Nur Einladungslinks mit gültigem Raumcode öffnen das Spiel ohne den vierstelligen Code der App. Alles andere bleibt geschützt.
- Das Spiel wird erst beim Öffnen geladen und gehört nicht zum Offline-Paket der App.
- **Meine Spiele.** Das Spiel steht dort ganz oben und ist auch ohne verbundenen PC da. `/games?filter=own` öffnet die Kategorie direkt.
- **Herunterladen ist freiwillig.** „Auf dem Gerät speichern“ legt die Spieldateien (etwa 7 MB) in einen eigenen Browser-Speicher, „Als eigenes Symbol“ nutzt das Installieren des Browsers. Eine EXE gibt es bewusst nicht.
- **Allein spielen** läuft mit demselben Spielkern direkt im Browser, ohne Server. Darum geht es nach dem Speichern auch ohne Internet. Bei Crews entscheidet weiterhin nur der Server.
- **Nur Querformat auf Handy und iPad.** Im Hochformat verdeckt ein Schild das Spiel. Android dreht nach einem Tipp selbst, Apple erlaubt das Webseiten nicht. Die Runde läuft hinter dem Schild weiter.
- **Controller** geht am Computer, Handy und iPad, auch in allen Menüs. Die Tastenhinweise passen sich an (Xbox oder PlayStation). Tastatur und Maus bleiben die Standardsteuerung.
- **Bild bricht ab.** Beendet der Browser die 3D-Grafik (meist auf Handys), baut das Spiel das Bild selbst neu auf: beim ersten Mal einfacher, beim zweiten Mal in einer Notstufe. Platz, Kasse und Runde bleiben. Das Gerät merkt sich die Stufe 7 Tage oder bis jemand die Grafik selbst wählt.
- **Android startet mit „Einfach“.** Die Grafiktreiber dort sind zu unterschiedlich. „Mittel“ und „Schön“ lassen sich in den Einstellungen wählen.
- **Website folgt `main`.** Jede Änderung wird nach bestandenen Tests veröffentlicht. Dabei starten die Spielräume kurz neu; laufende Fahrten gehen danach weiter.
