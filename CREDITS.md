# Quellen und Lizenzen von „ABSAUFEN!“

Figuren, Räume, Tische, Gegenstände, Oberfläche, Texte, Musik und Geräusche sind für dieses Spiel selbst gemacht.
Die Modelle entstehen aus Blender-Skripten (`web/absaufen-assets/blender`) und aus Code (`web/src/absaufen/client/engine/kit.ts`),
Muster und Schilder malt der Browser. Die Bordkapelle (`band.ts`), alle Geräusche und die Blubberstimmen rechnet er beim Spielen aus.
Das Titelbild in „Meine Spiele“ ist eine Aufnahme aus dem Spiel. Fremd sind nur diese Teile:

| Teil | Wofür | Lizenz |
|---|---|---|
| Limelight | Überschriften | SIL Open Font License 1.1 (Text liegt bei den Schriften) |
| Atkinson Hyperlegible | alle anderen Texte in lateinischer Schrift | SIL Open Font License 1.1 (Text liegt bei den Schriften) |
| Noto Sans | seltene lateinische Zeichen und Kyrillisch | SIL Open Font License 1.1 (Text liegt bei den Schriften) |
| Noto Sans JP, KR, SC | Japanisch, Koreanisch, Chinesisch | SIL Open Font License 1.1 (Text liegt bei den Schriften) |
| Yeseva One, Kaisei Decol, Black Han Sans, ZCOOL XiaoWei | Überschriften in Kyrillisch, Japanisch, Koreanisch, Chinesisch | SIL Open Font License 1.1 (Text liegt bei den Schriften) |
| three.js, @react-three/fiber | 3D-Darstellung | MIT |
| zustand, zod, nipplejs, qrcode, ws | Zustand, Prüfung der Nachrichten, Touch-Stick, QR-Code, Node-Server | MIT |

# Quellen und Lizenzen von „Nullpegel“

| Teil | Wofür | Lizenz |
|---|---|---|
| Poly Haven | gescannte Oberflächen, Himmel, einige Gegenstände | CC0 1.0 |
| Microsoft Rocketbox | Körper und Skelette der Figuren, Arme | MIT |
| The Free Firearm Sound Library (Ben Jaszczak u. a.) | Schüsse, nah und fern | CC0 1.0 |
| OpenGameArt: Fantozzi, Thimras, Peludo, rubberduck, StarNinjas, SpringySpringo, BMacZero, zer0_sol, LFA | Schritte, Nachladen, Türen, Glas, Einschläge | CC0 1.0 |
| Piper mit den Stimmen Thorsten, Joe (CC0) und Kristin (LibriVox) | Funkstimmen, vorab erzeugt | CC0 1.0 und gemeinfrei |
| three.js mit Meshopt-Entpacker | 3D-Darstellung, gepackte Modelle | MIT |

Der volle Text liegt in `web/public/nullpegel/LICENSE.txt`. Karten, Häuser, die meisten Waffen, Lackierungen, die Musik, die übrigen Klänge und Namen sind selbst gemacht.

Die Lizenzen der übrigen App stehen in `docs/LIZENZEN.md`.

# Quellen und Lizenzen von „Gezeitenwerk“

Modelle, Texturen, Musik und Geräusche entstehen im Programm selbst. Es liegen keine fremden Bild- oder Klangdateien bei.

**Stimmen im Funk** (`web/src/games/gezeitenwerk/audio/voice`): mit dem freien Programm [Piper](https://github.com/OHF-Voice/piper1-gpl) (GPL-3.0, nur als Werkzeug benutzt, nicht enthalten) aus den eigenen Texten des Spiels erzeugt und danach in Tonhöhe und Klangfarbe verändert. Keine Rolle ahmt eine wirkliche Person nach. Grundlage sind frei nutzbare Aufnahmen:

| Sprache | Rollen | Stimme | Lizenz |
|---|---|---|---|
| Deutsch | Jorun, Pim, das Echo | [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice) (`de_DE-thorsten-high`) | CC0 |
| Englisch | Jorun | Aufnahmen von [LibriVox](https://librivox.org) (`en_GB-cori-high`) | gemeinfrei |
| Englisch | Pim | [LJ Speech](https://keithito.com/LJ-Speech-Dataset/) (`en_US-ljspeech-high`) | gemeinfrei |
| Englisch | das Echo | Aufnahmen von [LibriVox](https://librivox.org) (`en_US-norman-medium`) | gemeinfrei |

Neu erzeugen: `web/scripts/gezeitenwerk-stimmen.py de` und `… en`.

## Ortsnamen (Angemeldete Geräte)

`web/public/geo/places-dach.txt`: Orte in Deutschland, Österreich und der Schweiz aus [GeoNames](https://www.geonames.org/), Lizenz CC BY 4.0. Gekürzt auf Name, gerundete Lage und Einwohnerzahl; einzelne englische Namen durch die deutschen ersetzt.

## HÖHENRAUSCH (`web/src/games/hoehenrausch`, Dateien in `web/public/hoehenrausch`)
- **Figuren und Bewegungen:** erzeugt mit [ara3d](https://www.npmjs.com/package/ara3d) (Programm: MIT) aus MakeHuman-Daten (CC0 1.0: Data Collection AB, Joel Palmius, Jonas Hauquier; Kleidung und Frisuren teils aus den MakeHuman-Community-Paketen, CC0). The motion data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
- **Frisuren:** Lena, Yuki, Jonas, Kenji, Sofia und Amara (Dateien `h_*.bin` und `h_*.webp`) sowie der Haaransatz von Björn beruhen auf „Hair Styles“ von Daniel Bystedt, einer [Blender-Demodatei](https://www.blender.org/download/demo-files/#hair), Lizenz CC BY-SA (Version dort nicht angegeben). Geändert: an die Köpfe angepasst, gekürzt, gespiegelt, zu Haarbündeln mit eigener Textur umgerechnet. Diese Haardateien stehen weiter unter CC BY-SA.
- **Oberflächen:** Poly Haven und ambientCG (CC0 1.0): Fels, Moosfels, Sandstein, Rinde, Bretter, Waldboden, Schnee, Metall, Stoff, Sand, Gras, Kies, Ziegel, Beton. Dazu gescannte Pflanzen und Steine von Poly Haven (Farn, Löwenzahn, Gazanie, Mittagsblume, Baumstumpf, Wurzeln, Findlinge, Mondgestein, Küsten-, Moos-, Savannen- und Schneefelsen, Autowrack, Reifen, Tonnen, Schiff, Bäume; Liste in `tools/hoehenrausch/fetch-scans.py`). Teils bezogen über das Paket aframe-enviropacks sowie aus dem Bestand von Nullpegel. Eis, Lava, Basalt, Kristall, Gebäck und weitere sind eigene Muster.
- **Schritte und Aufprallgeräusche:** dieselben CC0-Aufnahmen wie bei Nullpegel (Liste in `web/public/nullpegel/LICENSE.txt`). Musik, Wind und alle übrigen Klänge entstehen im Spiel.
- **Schriften:** Barlow und Barlow Condensed (SIL Open Font License 1.1).
- **Modelle, Welt, Quelltext:** eigens für dieses Spiel gemacht (Blender-Skripte in `tools/hoehenrausch`).
