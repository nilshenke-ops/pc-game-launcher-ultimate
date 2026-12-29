# NULLPEGEL

Taktischer 5-gegen-5-Shooter im Browser, auf der Website unter **Spiele → Meine Spiele → Nullpegel** (Route `#/spiele/nullpegel`, füllt das ganze Fenster).
Deichwacht (Verteidigung) gegen Brandung (Angriff) auf sieben Karten:
- **Siel** – Dorf hinterm Deich mit Ziegelhäusern: Pumpenhalle A mit Galerie, Bootshof B, Schleusenhaus mit zwei Stockwerken, Tunnel und Kanal.
- **Werft** – Stahlwerft an der Küste: Schiffbauhalle A mit Kranbahn und Galerie, Kranhof B unter dem Portalkran, Trockendock mit begehbarem Schiffsrumpf, Rohrwerkstatt, Helling und Flutrinne.
- **Speicher** – altes Lagerviertel bei Ebbe: Kaffeelager A mit Lagerboden, Kranplatz B unter dem Hafenkran, dazwischen das Fleet mit drei Brücken, ein Hochsteg vom Gewürzspeicher und Wassertreppen zu beiden Zielen.
- **Plattform** – Bohrinsel im Sturm: Bohrdeck A liegt genau über dem Pumpenraum B, vier Stege über der offenen See, je zwei auf jedem Deck, vier Treppen dazwischen, Bohrturm, Drehkran und Fackel.
- **Leuchtfeuer** – Düneninsel im Abendlicht: ummauerter Hof A am rot-weißen Leuchtturm, halb verschütteter Bunker B, ein Priel mit drei Brücken, Wärterhaus, Geschützstellung und Bohlenweg durch die Dünen.
- **Zeche** – Kokerei unter Dampf: Ofenhof A vor der glühenden Koksbatterie, Gebläsehalle B mit laufenden Schwungrädern, Schachtplatz unter dem Förderturm, Gleisfeld, Sieberei und eine begehbare Bandbrücke über den Gleisen.
- **Winterhafen** – vereister Fischereihafen: Markthalle A mit Fischständen, Kutterkai B, Uhrturm, Räucherei, Gasthaus und Eiswerk. Die Mitte führt über das zugefrorene Hafenbecken zwischen eingefrorenen Booten hindurch.

Kleine Karten für „Zu zweit“ (eine Station):

- **Seilerhof** – Hof hinterm Deich mit aufgebocktem Kutter, Seilhalle in der Mitte und Trockenboden mit Außentreppe.
- **Containerhof** – Umschlagplatz mit Zollschuppen, Containerstapeln, Gleisgasse und Lkw-Gasse.

Arenen für das Wettrüsten (auch Jeder gegen jeden, Nur Kopftreffer und Teamkampf), jede Hälfte ist das gedrehte Spiegelbild der anderen:

- **Eismarkt** – verschneiter Marktplatz mit Lichterketten, in der Mitte die Wärmehalle mit begehbarem Dach.
- **Maschinenraum** – Schiffsmaschinen unter Dach auf zwei Ebenen, Galerien und Brücke.

Zum Üben:

- **Kurhaus** – Seebad mit Ballsaal und Galerie, Gästetrakt, Konzertpavillon, Strandkörben und Badehäuschen (Geiselrettung).
- **Fähre** – Autofähre am Kai: Autodeck unten, Salon, Kabinen und Restaurant darüber (Geiselrettung).
- **Sturmlauf** – 15 kleine Arenen vom Kuhstall bis zum Autodeck, dazu Deichfeste und Brandungswerk als Festungen (nur Modus Sturmlauf).
- **Übungsplatz** – Schießbahn mit Marken bei 10, 20, 30 und 38 m, Rückstoßwand, Granatenhaus mit Türen, Fenstern und Dach, Parcours zum Springen, Kriechen und für Laufstege. Das Training läuft außerdem auf jeder anderen Karte.

In den letzten 45 Sekunden einer Runde läuft der Kanal, die Rinne, das Fleet oder der Priel voll. Auf der Plattform, in der Zeche und im Winterhafen gibt es keine Flut.

## Spielen
| Aktion | Taste | Touch |
|---|---|---|
| Laufen / Umsehen | WASD / Maus | linke / rechte Bildschirmhälfte |
| Schießen / Zielen | linke / rechte Maustaste | roter Knopf / ◎ |
| Springen, Ducken, leise gehen | Leertaste, C, Umschalt | ⤒, ⤓, – |
| Nachladen (halten = leise, aber langsamer), Benutzen/Anbringen | R, E | R, E |
| Kaufmenü, Punktetabelle, Pause | B, Tab, Esc | Kauf, Tab, ❚❚ |
| Waffen | 1–5, Q (3 zweimal: Zitterrochen) | ⇄ |
| Stelle oder Gegner zeigen | T, Mausrad-Klick | gelbe Raute |

Controller: Zuordnung unter Einstellungen → Steuerung.
Loslassen bremst weich, Gegensteuern stoppt sofort. Unter einem Drittel des Höchsttempos ist der erste Schuss genau.

Beim Nachladen geht der Rest des Magazins verloren; die kleine Zahl zeigt volle Magazine. Zielen schaltet das Fernrohr in zwei Stufen, bei der Krabbe den Feuerstoß, bei der Möwe den Dämpfer. Der Poller (Revolver) spannt erst den Hahn, die zweite Taste schießt sofort, aber ungenau.

**36 Waffen:** 10 Pistolen, 7 Maschinenpistolen, 4 Schrotflinten, 2 Maschinengewehre, 7 Sturm- und 4 Weitschussgewehre, Messer und der Elektroschocker Zitterrochen. Unter **Waffenauswahl** legst du fest, welche 15 davon je Seite im Kaufmenü stehen. Dort siehst du auch, was das Team hat und sich wünscht, kannst für andere kaufen und selbst etwas wünschen. Eigene Tasten je Gegenstand: Einstellungen → Steuerung → Schnellkauf.

Alle Tasten lassen sich in den Einstellungen ändern. Modi: Kurzes Match (bis 7), Premier (gewertet: beide Teams wählen vier Karten, das Los entscheidet), Wettkampf (gewertet, eigener Rang je Karte, bis 13), Locker (bis 8, Weste gratis), Zu zweit (2 gegen 2, eine Station), Rückeroberung (4 gegen 3, der Resonator läuft schon), Jeder gegen jeden, Nur Kopftreffer, Teamkampf, Wettrüsten (26 Waffen), Eigenes Spiel (alle Regeln, mit Vorlagen), Training. Die Regeln je Modus stehen in `sim/rules.ts`. Vier Bot-Stufen.

**Mit Freunden:** Raum öffnen, Link oder Code verschicken, 2 bis 8 Leute, Bots füllen auf. Eingeladene brauchen keinen Zugangscode der App.
**Karriere:** Premier-Wertung, Rang je Karte, Statistik, Waffen, die letzten 50 Matches und 66 Erfolge. Matches gegen Bots und gegen Menschen zählen getrennt. Mit Konto reist alles mit.
**Inventar und Werkstatt:** 120 Lackierungen mit Abnutzung und Muster, 10 Messerformen, 12 Handschuhe, 10 Figuren, Aufkleber zum freien Setzen, Anhänger, Abschusszähler, Aufnäher, Sprühbilder (Taste V) und 6 Musikpakete. Gespielte Matches bringen Sterne, mit denen man gezielt aussucht. Alles ist nur Aussehen.
**Herunterladen:** freiwillig (PC rund 26 MB, Handy und iPad rund 14 MB); danach läuft das Spiel gegen Bots ohne Internet.

## Aufbau
- `sim/` – reine Spiellogik ohne Browser (64 Ticks/s): Karte, Bewegung, Waffen, Runden, Geld, Bots.
- `client/` – Three.js-Darstellung, Ton (Aufnahmen, Ausbreitung um Ecken in `echo.ts`, Funk aus Bausteinen in `speech.ts`), Eingabe, Waffen in Ich-Ansicht, Figuren mit Arm-IK, Oberflächen-Shader.
- `sim/net.ts` – Netzspiel: das Gerät des Gastgebers rechnet das Match, die anderen schicken Eingaben und sagen die eigene Bewegung voraus; Treffer werden um die Verzögerung zurückgerechnet.
- `Online.tsx` – Lobby und Verbindung über die Online-Räume der App (`lib/play-online.ts`, direkt zwischen den Geräten, sonst über den Raum).
- `Store.tsx`, `client/store.ts` – Herunterladen und als App hinzufügen.
- `Nullpegel.tsx`, `nullpegel.css` – Menüs, HUD, Kaufmenü, Inventar, Einstellungen.

- `public/nullpegel/` – fertige Modelle und Oberflächen (GLB/WebP, 24 MB; `s/` ist der kleine Satz für Handy und iPad mit 12 MB), gepackt mit `tools/nullpegel/pack.mjs`.

## Modelle und Lizenzen
Die Modelle entstehen mit Blender (`bpy`) aus den Skripten in `tools/nullpegel/`:
```
python3 fetch.py <cache>                          # lädt die freien Vorlagen (Poly Haven, CC0)
python3 world.py …  |  guns.py …  |  people.py …  # Aufruf steht oben in jeder Datei
```
- Gescannte Oberflächen, Himmel und einige Gegenstände: **Poly Haven, CC0**.
- Schüsse, Schritte, Türen, Glas: freie Aufnahmen (CC0), Funkstimmen vorab mit Piper gesprochen. Neu erzeugen: `tools/nullpegel/sounds.py` und `voice.py`.
- Körper und Skelette der Figuren: **Microsoft Rocketbox, MIT** (Lizenztext in `web/public/nullpegel/LICENSE.txt`).
- Häuser, die meisten Waffen, Bojen, Lackierungen, Karten, Klänge und Namen sind selbst gemacht. Aus anderen Spielen ist nichts übernommen.

## Prüfen
```
cd web
npx vitest run src/games/nullpegel                                    # Regeln, Waffen, Karte
AUTOTEST=1 npx vitest run src/games/nullpegel/sim/autotest.test.ts    # 10 Bot-Matches im Zeitraffer (AUTOTEST_MAP=siel|werft|speicher|plattform|leuchtfeuer|zeche|winterhafen, AUTOTEST_N, AUTOTEST_OUT)
```
`autotest.json` enthält die letzte Messung mit 40 Matches je Karte.
Im Browser spielt `#/spiele/nullpegel?autotest=1&mode=short&speed=6` ein Match selbst (`map=siel|werft|speicher|plattform|leuchtfeuer|zeche|winterhafen`, `mode=dm|train|short`, `level`, `side`, `seed`).

Was fehlt oder ungeprüft ist, steht in `OFFEN.md`, der Verlauf in `FORTSCHRITT.md`, Bilder in `screenshots/`.
