# ABSAUFEN! starten, testen, veröffentlichen

Spieladresse: `/#/spiele/absaufen` (Menü „ABSAUFEN!“ oder Kachel unter Minispiele).

## Lokal
```bash
cd web && npm install
npm run absaufen:server      # Fenster 1: Spielserver auf Port 2567
npm run dev                  # Fenster 2: http://localhost:5173/#/spiele/absaufen
```

## Testen
```bash
npx vitest run src/absaufen  # Kasse, Ablauf, Chancen, Balance
npm run test:absaufen        # Browser: 2 und 6 Personen, Abbruch, ganze Fahrt, vier Enden, schlechtes Netz
```

## Online bringen
Der Worker der Website enthält auch den Spielserver, ein eigener Server ist nicht nötig.
1. Nach Änderungen am Serverteil `npm run build:absaufen-server` ausführen und `cloud-account-worker/src/absaufen.js` mit einchecken.
2. Nach `main` übernehmen. „Cloud-Worker veröffentlichen“ startet bei jeder Änderung von selbst, prüft die Tests, baut Website und Worker und legt den Spielraum-Speicher selbst an.
3. Zum Prüfen zwei Geräte öffnen, Raum gründen, mit dem Code beitreten.

Cloudflares kostenlose Stufe hat Tagesgrenzen für Durable Objects. Bei sehr vielen gleichzeitigen Räumen lohnt ein Blick in das Cloudflare-Dashboard.

## Eigener Server (nur falls gewünscht)
```bash
cd web
docker build -f Dockerfile.absaufen -t absaufen-server .
docker run -p 2567:2567 absaufen-server
```
Davor gehört ein https-Zugang. Die Website mit `VITE_GAME_SERVER_URL=https://spiel.example.de` bauen.

## Modelle und Musik neu erzeugen
`web/absaufen-assets/build.sh` (braucht Blender). Mit `ONLY="rooms"` nur eine Gruppe.
