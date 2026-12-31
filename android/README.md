# Android-App (APK)

Eine schlanke Hülle um die Web-App: Sie öffnet `https://nilshenke-ops.github.io/pc-game-launcher-ultimate/` in
einem eigenen Fenster (eigener Speicher, bleibt angemeldet) und bringt den Update-Weg mit, den auch die
PC-Software hat.

## Symbol und Name

Der Startbildschirm zeigt **Nexus** (kurz, passt unter das Symbol) – derselbe Kurzname wie bei der
installierten Webseite. Im System (App-Info, Installer, Berechtigungen) steht weiter „Nexus Gaming Hub“.

Das Symbol ist im Marken-Look der Seite: Verlauf von Cyan nach Violett, dunkle Platte, Play-Zeichen. Es liegt
als adaptives Symbol (Android 8+, `mipmap-anydpi-v26`) für runde, eckige und themenfarbige Symbole vor, dazu
PNG-Varianten für alle Dichten. Erzeugt wird alles aus Code:

```bash
python3 scripts/make-android-icon.py   # braucht Pillow
```

## Geräte wecken (ab 1.1.0)

`Lan.java` sendet Wake-on-LAN-Pakete ins WLAN und prüft, ob ein Gerät antwortet. Die Webseite ruft das über `window.NexusLan` auf
(`postMessage`, siehe `web/src/lib/lan-wake.ts`). Das Objekt gibt es nur für die eigene Adresse und nur im Hauptfenster – eingebettete fremde
Seiten kommen nicht heran. Ziele sind nur Adressen im Heimnetz. `WakeActivity` steckt hinter den Symbolen auf dem Startbildschirm.

## Widgets und direkte Verbindung (ab 1.2.0)

- `Widgets.java`, `WidgetPick.java`: ein Gerät oder Liste. Die Webseite übergibt die Geräteliste (`devices`) und bittet um das Ablegen (`widget`).
- `LanLink.java`: PC und Handy mit demselben Konto finden sich im WLAN ohne Cloud. Der PC ruft per UDP (Port 47810), die App antwortet mit einem
  TCP-Port, der PC verbindet sich dorthin. Beide Seiten weisen das Konto mit einem daraus abgeleiteten Schlüssel nach, der Inhalt ist mit AES-GCM
  verschlüsselt. Gegenstück: `companion/src/Companion.Core/Hosting/LanLink.cs`, Webseite: `web/src/lib/lan-link.ts`. Gesucht wird nur, solange die App offen ist.

## Genauer Ort (ab 1.3.0)

Nur wenn auf der Seite „Genauen Ort anzeigen“ eingeschaltet wird, fragt Android nach dem ungefähren Standort. Nur die eigene Adresse darf fragen.

## Updates

1. **Von selbst (ab 1.6.0, Android 12 und neuer):** Beim Start und danach alle 6 Stunden fragt die App `…/android/latest.json` ab.
   Eine höhere `versionCode` wird still geladen, per SHA-256 geprüft und eingespielt, sobald man die App verlässt (nicht während Musik,
   Anruf oder Bildauswahl). Einmalige Voraussetzung: „Unbekannte Apps installieren“ ist für die App erlaubt. Siehe `Quiet.java`.
   Fragt Android trotzdem nach oder ist es älter, erscheint wie früher oben die Leiste mit **Installieren** und **Später**.
2. **Von Hand:** In der App auf der Seite „Cloud“ (Karte „Android-App“) auf **Nach Updates suchen** tippen –
   das geht über die Brücke `window.JarvisApp` direkt an die App.

## Neue Version veröffentlichen

1. `android/version.properties`: `versionCode` **erhöhen** (z. B. 2) und `versionName` setzen (z. B. 1.0.1).
2. Auf `main` pushen – der Workflow „Android-App bauen“ baut die APK, lädt sie an das Release `android-latest`
   und schreibt `android/latest.json` auf gh-pages. Danach bietet jede installierte App das Update an.

Die APK liegt dauerhaft unter
`https://github.com/nilshenke-ops/pc-game-launcher-ultimate/releases/download/android-latest/jarvis-android.apk`.

## Bauen ohne GitHub

`cd android && gradle assembleRelease` (JDK 17, Android SDK mit Platform 34). Die fertige Datei liegt unter
`app/build/outputs/apk/release/app-release.apk`.
