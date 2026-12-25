# ABSAUFEN! starten, testen, veröffentlichen

Spieladresse: `/#/spiele/absaufen` (Menü „ABSAUFEN!“ oder Kachel unter Minispiele).

## So läuft eine Fahrt
1. **Anlegen:** Raum gründen oder allein spielen, Hausregeln festlegen (Rundenzeit, Schwierigkeit, Startmarken, Hafenzeit, ohne Tischlimit, Endlosfahrt). Mit dem Ablegen gelten sie fest.
2. **Hafen:** Ein begehbares Viertel. Auftrag bei Frau Muräne im Kontor holen, bei Barnabas einkaufen, umziehen, Anzugteile verpfänden oder auslösen, nebenbei angeln, Körbe oder Dosen werfen. Sitzen alle im Beiboot, geht es los.
3. **Runde:** An den Tischen und mit Jobs die Rechnung zusammenbekommen, bevor das Wasser steigt. Vor dem Tisch auf einen Knopf schauen und drücken, ein Fenster gibt es nur noch als „Einfache Bedienung“.
4. **Zahltag:** In Muränes Grotte. Die Riesenwaage zeigt Kasse gegen Rechnung, alle ziehen am Hebel. Fehlt Geld, hilft einmal der Rettungsring, sonst geht die Falltür auf.
5. Alle drei Runden öffnet eine neue Halle: Promenade, Maschinenhalle, Ballsaal, Tiefsee-Tresor. Der Aufzug verbindet sie. Nach zwölf Runden folgt das Finale in der Grotte: auf einen der zwei Bodenknöpfe stellen, mitnehmen oder alles auf einen Münzwurf.
   Jede Halle hat ihren eigenen Grundriss (drei Varianten): Brunnen; Förderbänder, Dampfdüsen und Leitern; runder Saal mit Drehbühne und Logen; Glaskammern um die Kuppel.

Allein fahren zwei Bordkameraden mit (abschaltbar). Die **Spielwiese** im Menü öffnet jede Halle mit Werkzeugkasten, ohne Erfolge und Spielstände.

Spielstände: fünf Plätze unter „Deine Spielstände“, mit Name, Runde, Kasse und Crew. Im Spiel steht im Pausenmenü (Esc) die Seite „Spielstand“ mit „Jetzt speichern“, „Speichern und neue Fahrt“ und „Speichern und beenden“. Gespeichert wird auch von selbst, mit Anmeldung auch im Konto der App. Der Server versiegelt den Stand, Verändertes öffnet er nicht. Kapitäne können den Raum abschließen, Personen entfernen und den Hut abgeben.

## Lokal
```bash
cd web && npm install
npm run absaufen:server      # Fenster 1: Spielserver auf Port 2567
npm run dev                  # Fenster 2: http://localhost:5173/#/spiele/absaufen
```

## Testen
```bash
npx vitest run src/absaufen  # Kasse, Ablauf, Chancen, Balance (simulierte Fahrten mit den echten Tischen)
npm run balance:absaufen     # rechnet docs/ABSAUFEN-BALANCE.md neu, etwa 2 Minuten
npm run test:absaufen        # Browser: 1, 2 und 6 Personen, Abbruch, ganze Fahrt, vier Enden, Endlosfahrt, Kapitänswechsel, schlechtes Netz, Handy;
                             # dazu jeder Tisch mit Hinschauen, nur Tasten, nur Controller und nur Finger
```

## Online bringen
Der Worker der Website enthält auch den Spielserver, ein eigener Server ist nicht nötig.
1. Nach Änderungen am Serverteil `npm run build:absaufen-server` ausführen und `cloud-account-worker/src/absaufen.js` mit einchecken.
2. Nach `main` übernehmen. „Cloud-Worker veröffentlichen“ startet bei jeder Änderung von selbst, prüft die Tests, baut Website und Worker und legt den Spielraum-Speicher selbst an.
3. Zum Prüfen zwei Geräte öffnen, Raum gründen, mit dem Code beitreten.

Cloudflares kostenlose Stufe hat Tagesgrenzen für Durable Objects. Bei sehr vielen gleichzeitigen Räumen lohnt ein Blick in das Cloudflare-Dashboard.

Spielstände versiegelt der Server mit einem Schlüssel. Ohne Einstellung legt er ihn beim ersten Start selbst an. Wer ihn selbst vergeben will, setzt am Worker das Geheimnis `ABSAUFEN_SAVE_KEY`. Wird es später geändert, lassen sich alte Spielstände nicht mehr öffnen.

## Eigener Server (nur falls gewünscht)
```bash
cd web
docker build -f Dockerfile.absaufen -t absaufen-server .
docker run -p 2567:2567 -e ABSAUFEN_SAVE_KEY=langer-zufallstext absaufen-server
```
Davor gehört ein https-Zugang. Die Website mit `VITE_GAME_SERVER_URL=https://spiel.example.de` bauen.

## Sprachchat in strengen Netzen (TURN)
Der Sprachchat verbindet die Geräte direkt. Manche Firmen- und Mobilfunknetze lassen das nicht zu. Dann zeigt das Spiel einen Hinweis und verweist auf den Textchat.
Abhilfe ist ein TURN-Server (meist kostenpflichtig, bisher **nicht** eingerichtet). Beim Bauen der Website drei Werte setzen:
```bash
VITE_TURN_URL=turn:turn.example.de:3478 VITE_TURN_USER=name VITE_TURN_PASS=passwort npm run build
```
Die Werte stehen danach lesbar in der Website. Nur Zugänge verwenden, die auf dieses Spiel begrenzt sind.

## Aufbau des Programms
- `shared/` läuft auf beiden Seiten: `balance.ts` (alle Zahlen), `halls.ts` (die vier Hallen und ihre Auslosung), `spots.ts` (jeder Knopf an jedem Tisch), `movement.ts` (Laufen, Fallen, Wasser), `protocol.ts` (Nachrichten, mit `zod` geprüft).
- `server/` entscheidet: `economy.ts` (Kasse), `tables.ts` und `games/` (Tische), `hands.ts` (Knopfdrücke), `crowd.ts` (Gäste), `things.ts` (Dinge), `deck.ts` (auch die Spielzeuge im Hafen), `items.ts` (Gegenstände), `harbour.ts` (Hafen), `mates.ts` (Bordkameraden), `room.ts` (Ablauf).
- `client/engine/` zeichnet: `world-*.ts` (Figuren, Gäste, Bewegung, Hände, Schauspiel), `hall.ts` (Hallen), `play.ts` und `desk.ts` (Knöpfe und Bedienpult), `ragdoll.ts` (Schlenkerkörper), `moments.ts` (große Momente und Rückblick).

## Zahlen und Texte ändern
Alle Quoten, Preise und Zeiten stehen in `web/src/absaufen/shared/balance.ts`, die Texte in `web/src/absaufen/client/i18n` (eine Datei je Sprache). Ein Test meldet fehlende Texte, Platzhalter und Zeichen, die in den Schriften fehlen.

## Modelle neu erzeugen
`bash web/absaufen-assets/build.sh` (braucht Blender). Mit `ONLY=rooms` davor nur eine Gruppe. Die Modelle landen in `web/absaufen-assets/models`, `pack.mjs` packt sie nach `web/public/absaufen/models` und schreibt die Größen für den Ladebalken auf.
