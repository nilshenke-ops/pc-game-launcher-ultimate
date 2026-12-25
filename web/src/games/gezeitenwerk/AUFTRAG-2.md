# AUFTRAG: GEZEITENWERK, Teil 2 – eigenes Gesicht, lebendige Maschinen, mehr Tiefe

Repository: `nilshenke-ops/pc-game-launcher-ultimate`
Spiel: `web/src/games/gezeitenwerk` (geprüfter Stand: Version 3.247.0)

Das Spiel existiert, läuft und hat 89 grüne Tests. **Baue es nicht neu.** Verbessere es so, dass es sich wie ein eigenständiges, hochwertiges Fabrikspiel anfühlt.

---

## 1. Arbeitsweise

1. Lies zuerst `README.md`, `FORTSCHRITT.md`, `ENTSCHEIDUNGEN.md`, dann `sim/`, `render/`, `data/`.
2. **Stelle keine Fragen.** Entscheide selbst und halte Entscheidungen in `ENTSCHEIDUNGEN.md` fest.
3. Arbeite alle Phasen aus Abschnitt 13 ab. Führe die Checkliste in `FORTSCHRITT.md`. Reicht der Kontext nicht, setze dort fort.
4. **Du darfst alles nutzen:** Terminal, Browser, Screenshots, Blender, Bild-, 3D- und Audiowerkzeuge, Websuche, Videos, Skills, Subagenten. Kostenpflichtige Erzeugung nur, wenn Guthaben vorhanden ist. Fehlt ein Werkzeug, löse es per Code.
5. **Alte Spielstände müssen weiter laden.** Jede Formatänderung bekommt eine Migration in `save/codec.ts` und einen Test.
6. Simulation bleibt deterministisch, befehlsbasiert und frei von Three.js.
7. Keine Platzhalter, keine toten Knöpfe, alle Texte auf Deutsch und Englisch.
8. Nach jeder Phase: Typprüfung, Tests, Spiel starten, Screenshots ansehen, Schwächen beheben, sichern.
9. Hake nur ab, was du gesehen oder gemessen hast.

### Eigenständigkeit (verbindlich)

- Andere Fabrikspiele dienen nur als Maßstab für **Qualität, Komfort und Umfang**.
- Baue keine Modelle, Farben, Fenster, Symbole, Karten, Figuren, Texte, Klänge oder Musik anderer Spiele nach, auch nicht leicht verändert. Lade keine fremden Spielinhalte herunter.
- Bilder und Videos nutzt du für reale Vorbilder: Schiffswerften, Leuchttürme, Hafenkräne, Schleusen, Keramiköfen, Küsten, Korallen.
- **Streiche den Eintrag „Grafikstil (3.240.0)“ aus `ENTSCHEIDUNGEN.md`.** Er richtet das Aussehen an einem fremden Spiel aus. Abschnitt 3 ersetzt ihn.

---

## 2. Befund aus dem Test

### Das ist gut und bleibt
- Ebbe, Flut und Springflut als Kernidee, samt Deichen und Schöpfwerk
- Stabile Simulation, Planer, Statistik, Engpassanzeige, Baupläne, Rückgängig
- Himmel mit Ringplanet, Sonnenuntergang, Gischt am Ufer, sichtbare Waren auf Bändern
- Story, Figuren, zwei Sprachen, Barrierefreiheit

### Das ist schwach

| Nr. | Beobachtung | Beleg |
|---|---|---|
| B1 | **Bäume wachsen durch Maschinen.** | Feinwerk mit Baumkrone im Dach; `checkBuild` und `collides` in `sim/commands.ts` prüfen keine Pflanzen |
| B2 | Fast alle Maschinen sehen gleich aus: orange Kästen auf dunkler Platte mit derselben Öffnung | `render/models.ts`, `mouth`, `base`, `amber` |
| B3 | Der Stil ist nicht eigen. Geplant waren Keramik, Messing, Segeltuch und Laternen. | `C` in `render/kit.ts` |
| B4 | Felswände wirken wie Pflastersteine, Hänge haben kaum Form | Kieler Bank, bei hoher Grafikstufe |
| B5 | **Sturmkrone sieht aus wie das Startgebiet:** grüne Hügel, dieselben Bäume | Umgebung von Turm 5 |
| B6 | Alle fünf Leuchttürme nutzen dasselbe Modell in anderen Farben | Türme 1–5 |
| B7 | Landschaft wirkt leer: einzelne Bäume, kaum Wald, Unterholz, Felsen | Startgebiet, Salzterrassen |
| B8 | Baumkronen aus großen, harten Blattflächen | überall |
| B9 | Sturm ist hell und harmlos, der Regen besteht aus dünnen Strichen | Wetter „Sturm“ |
| B10 | Unter Wasser: eintönige Fläche, dunkle Wand, kaum Leben | Korallenstadt bei Wasser |
| B11 | Das Werkzeug in der Hand ist riesig und verdeckt die rechte Bildmitte | Ich-Ansicht |
| B12 | Regionsname liegt über Baumenü, Bauvorschau und anderen Fenstern | „Kieler Bank“ beim Bauen und bei Aufträgen |
| B13 | Icons fehlen anfangs, z. B. Destille, Glas, Torfkoks | Baumenü, Maschinenfenster |
| B14 | Fenster sind nüchtern: viel leere dunkle Fläche, kleine Schrift | Statistik, Bauen, Strom |
| B15 | Musik, Stimmen und Maschinen klingen rein synthetisch; Funkstimmen sind nur Silben | `audio/audio.ts` (aus dem Code geschlossen, nicht angehört) |
| B16 | Sehr kleine Liefermengen, im Finale z. B. nur 2 + 3 Leuchtfeuerkerne | `data/progress.ts` |
| B17 | Eingefügte Baupläne verbinden sich nicht mit vorhandenen Anschlüssen | `place` in `sim/commands.ts` |
| B18 | Es fehlen Durchflussanzeige, Verteiler am Lift, Tankwagen, zufällige Vorkommen und Mehrspieler | `data/buildings.ts`, `world/sites.ts` |
| B19 | Mobil sind Tastenhinweise für B, Tab, M und L zu sehen | Ansicht 844 × 390 mit Maus; auf echtem Touch prüfen |

Nicht geprüft: Bildrate auf echter Grafikkarte, Klang, komplette Kampagne von Hand, alle Tiere aus der Nähe. Hole das nach.

---

## 3. Neues eigenes Aussehen: „Werft und Laterne“

**Leitbild:** Eine Fabrik, die Schiffbauer, Töpfer und Laternenmacher gebaut haben. Nichts wirkt wie ein moderner Baumaschinenpark.

### Grafikniveau: realistisch und hochwertig (oberste Priorität)

Das Spiel soll wie eine moderne große 3D-Produktion wirken, nicht wie Comic oder Low-Poly. Formen, Farben und Entwürfe bleiben dabei eigene.

- **Material:** Physikalisch glaubhafte Oberflächen mit Farbe, Normalen, Rauheit, Metall und Verdeckung. Glasur, Messing, Stahl, Holz, Tuch, Gummi und Glas müssen im Licht klar verschieden reagieren.
- **Texturen:** 2K-Atlas für große Maschinen, 1K für kleine, dazu feine Detailtexturen für die Nähe. Kratzer an Kanten, Öl an Lagern, Salzränder, Ruß an Auslässen, Rost nur an passenden Stellen.
- **Modelle:** In Blender hochaufgelöst bauen und Details auf leichte Spielmodelle backen. Sichtbare Schrauben, Schweißnähte, Kabel, Ventile, Scharniere. Runde Kanten statt harter Kästen.
- **Größe und Gewicht:** Maschinen überragen den Spieler. Leitern, Geländer und Türen zeigen den Maßstab, schwere Teile bewegen sich träge.
- **Licht:** HDR, filmische Farbabstimmung, automatische Belichtung, Umgebungsreflexionen je Region und Tageszeit, Kontaktschatten, Umgebungsverdeckung, Lichtstrahlen im Dunst.
- **Landschaft:** Dichte Wiesen, große Bäume mit weichen Kronen, realistische Felsen, weite Sicht mit Dunst in Schichten, Spiegelungen und Lichtbrechung im Wasser.
- **Effekte:** Weicher Rauch und Dampf, Funken mit Licht, Hitzeflimmern, nasse Flächen, Staub im Gegenlicht.
- **Technik:** Prüfe WebGPU über Three.js mit WebGL2 als Rückfall. Wähle, was messbar besser aussieht und die Leistungsziele hält. Teure Effekte erst ab Stufe Hoch oder Ultra.
- **Qualitätsprobe:** Brennofen, Bohrglocke, Band und 100 × 100 m Landschaft zuerst vollständig fertigstellen. Bilder aus 2 m, 10 m und 80 m bei Mittag, Abend und Nacht ansehen. Mindestens drei Verbesserungsrunden, erst dann auf alles übertragen.

### Farben

| Rolle | Farbe | Anteil |
|---|---|---|
| Elfenbeinkeramik | `#EFE4CF` | 45 % |
| Tiefes Petrol | `#0E3B43` | 25 % |
| Gealtertes Messing | `#B08A4A` | 15 % |
| Kelpholz und Segeltuch | `#76563D`, `#D8C9A6` | 10 % |
| Koralle, nur für Warnung und Akzent | `#E8705A` | höchstens 5 % |
| Algenlicht, nur für „läuft“ | `#7BE0C3` | Lichter |

**Orange-gelbe Blechflächen, Warnstreifen und achteckige Einheitsöffnungen verschwinden.** Bereits vom Spieler gewählte Lackfarben bleiben erhalten.

### Formen
- Bauchige Keramikkörper mit Glasurrissen und Tropfkanten statt Kästen
- Genietete Spanten, Bullaugen, Taue, Flaschenzüge, Kiele, Steuerräder, Segel
- Bandanschlüsse als Muschelmund mit Messinglippe, Rohranschlüsse als Schiffsflansch
- Sockel je nach Untergrund: Steinring an Land, Pfähle im Watt, Druckfüße im Graben
- Alterung durch Salz, Muscheln und Algen bis zur Flutmarke; nach langer Nässe sichtbar mehr
- Bauvorschau als **leuchtende Kreidezeichnung mit Maßlinien** in Algenlicht; Koralle plus Symbol, wenn es nicht passt

### Drei Prüfungen für jede Maschine
1. Als schwarze Silhouette aus 60 m eindeutig erkennbar
2. Funktion ohne Text verständlich: Man sieht, was hineingeht und was damit geschieht
3. Neben allen anderen Maschinen klar verschieden in Höhe, Umriss und Bewegung

---

## 4. Maschinen, die man gern beobachtet

Jede Maschine erhält **Anlauf, Arbeitstakt, Leerlauf, Stau, Strommangel und Stopp**. Der Takt folgt dem echten Fortschritt der Simulation. Die sichtbare Ware entspricht dem gewählten Rezept.

| Maschine | Neue Gestalt | Arbeitstakt |
|---|---|---|
| Bohrglocke I–III | Taucherglocke unter Dreibein, Kette und Schwungrad; II mit zwei Glocken, III als Bohrturm mit Druckkammer | Glocke sinkt, schlägt auf, hebt Gestein, kippt es in den Muschelmund |
| Solepumpe | Drei Blasebälge um eine Glassäule | Bälge pumpen versetzt, Sole steigt sichtbar |
| Ölheber | Langhalsiger Wippkran wie ein Reiher | Kopf taucht ein, Hals pulsiert |
| Gashaube | Segeltuchhaube über einem Spalt | Tuch bläht sich, Ventile seufzen |
| Algengarten | Gestufte Keramikschalen mit Wasserrad | Schalen drehen, Rechen erntet |
| Brennofen | Bauchiger Töpferofen mit Eisentür | Tür öffnet, Glut, Funken, Ausstoß |
| Presse | Hohe Spindelpresse mit Steuerrad | Rad dreht, Stempel fällt, Ware federt |
| Schmelzmischer | Zwei Schmelztiegel gießen in eine Wanne | Tiegel kippen, Ströme mischen sich |
| Montagebank | Werftbock mit zwei Kranarmen | Arme greifen, fügen, nieten |
| Feinwerkstatt | Rundes Uhrmacherhaus mit Glasdach | Vier Arme um einen Drehtisch |
| Destille | Schlanke Glasspirale im Messinggerüst | Tropfen steigen, trennen sich farbig |
| Reaktionsbad | Offenes Becken mit Ankerrührwerk | Flüssigkeit wechselt Farbe, schäumt |
| Leuchtkammer | Aufklappende Riesenmuschel mit Lichtkern | Öffnet sich, bündelt Strahlen, Lichtstoß |
| Torfkessel | Schiffskessel mit Heizklappe | Schaufel, Glut, Dampfpfeife |
| Windsegel | Rad aus Segeltuch, dreht sich in den Wind | Segel reffen sich im Sturm |
| Tidenrad | Großes Schaufelrad am Pfahlwerk | Richtung wechselt mit der Tide |
| Ölturbine | Liegende Schiffsmaschine | Kolben und Kurbelwelle |
| Glutschacht | Gemauerter Brunnen mit Kühlrinnen | Glut hebt und senkt sich, Dampfkranz |

- **Ausbauten bleiben sichtbar:** Druckgehäuse, höheres Tempo und Verschmutzung verändern das Modell.
- **Nähe zählt:** In 3 m Abstand sind Nieten, Rohre, Ölspuren und Bewegung sauber lesbar.
- **Bau-Animation:** Höchstens 1,2 s, Teile setzen sich zusammen, kurzer Staub, satter Klang; abschaltbar.
- Bänder: Zugleinen und Holzlamellen, sichtbar laufende Rollen; vier Stufen unterscheiden sich im Bau, nicht nur in der Farbe.
- Waren: Alle Gegenstände auf dem Band an Form und Farbe unterscheidbar.

### Umsetzung
- Blender per Skript, Quellen unter `tools/gezeitenwerk/blender/`, Ausgabe als komprimiertes glTF. Steht Blender nicht bereit, erweitere `render/kit.ts`.
- Richtwerte: normale Maschine 8.000–20.000 Dreiecke nah, 3 LOD-Stufen, Einzelteile für Bewegung, gemeinsamer Texturatlas.
- Instanzierung beibehalten. Die Einzeldatei muss weiter offline laufen und **unter 60 MB** bleiben.

---

## 5. Welt und Landschaft

### Gelände
- Felswände mit Schichten, Überhängen aus gesetzten Felsmodellen, Geröll am Fuß, dreifacher Texturprojektion und Detailnormalen. Kein Pflastermuster.
- Weiche Übergänge zwischen Gras, Sand, Schlick und Fels; nasser Streifen nach jeder Flut, der langsam trocknet.
- Fahrspuren, Trampelpfade und Rillen im Watt.

### Jede Region braucht ein eigenes Bild

| Region | Muss sofort auffallen |
|---|---|
| Kieler Bank | Goldenes Dünengras, Priele, Schiffswrack, flaches Morgenlicht |
| Rippenwald | Bis 40 m hohe Rippenbögen, dichter Algenvorhang, grünes Dämmerlicht |
| Salzterrassen | Spiegelnde Becken, weiße Kanten, rosa Sole, Hitzeflimmern |
| Korallenstadt | Bewohnte Wohnkorallen mit Treppen, Fenstern, Brücken, Plätzen |
| Schwarzer Hang | Glänzender Schiefer, Dampfspalten, Ölrinnsale, Rutschhänge |
| Der Graben | Steile Wände, Leuchtwesen, Lichtstrahlen, riesige Tiefe |
| Sturmkrone | **Kahles, windgepeitschtes Hochplateau:** schiefe Steinzacken, flaches Silbergras, ziehende Wolken unter dem Rand, keine normalen Laubbäume |

### Leuchttürme
Fünf eigene Bauwerke, innen begehbar, vor der Reparatur sichtbar beschädigt:
1. Alter Backsteinturm mit Wärterhaus
2. Salzkristallturm auf Pfählen
3. In eine Koralle gewachsener Turm
4. Schwimmender Turm an Ketten
5. Zerbrochener Sturmturm mit schwebendem Ring aus Spiegeln

### Pflanzen
- Neue Bäume mit weichen Kronen aus Blattkarten, Windbewegung und 3–5 Varianten je Art
- Gruppen statt gleichmäßiger Streuung: Hain, Unterholz, Lichtung, Totholz
- **B1 beheben:** Bauplatz räumt Pflanzen und kleine Steine automatisch, legt die Ernte in den Rucksack oder als Bündel ab und lässt dort nichts nachwachsen. Rückgängig stellt sie wieder her. Gilt für alle Baubefehle, Bänder, Schienen, Baupläne und alte Spielstände.

### Wasser und Wetter
- Flutfront läuft sichtbar durch Priele, Schaum trägt Treibgut, abfließendes Wasser hinterlässt Pfützen.
- Unter Wasser: Lichtstrahlen, Schwebeteilchen, Fischschwärme, Seegraswiesen, weiche Farbtiefe statt schwarzer Wand.
- **Sturm:** dunkler Himmel, schräger dichter Regen, Böen in Gras und Segeln, nasse glänzende Flächen, Blitzlicht mit verzögertem Donner, Brecher an der Küste.
- Jede der 7 Wetterarten muss auf einem Bild ohne Text erkennbar sein.

### Licht
- Umgebungsverdeckung, bessere Schattenkaskaden, ruhige Kantenglättung, dezentes Bloom, stimmige Nacht mit warmen Laternen.
- Innenräume und Hallen bekommen glaubhaft weniger Himmelslicht.

---

## 6. Figur, Werkzeuge und Tiere

- Handwerkzeuge höchstens 18 % der Bildbreite, mit Trägheit und eigenen Bewegungen für Nehmen, Nutzen und Wegstecken. Größe und Seite einstellbar.
- Eigene Lotsenfigur in Ölmantel, Seestiefeln, Messingkragen und Laterne; saubere Animationen für alle Bewegungen, wählbare Farben.
- Bewegung: spürbare Beschleunigung, Schwung beim Rutschen, Mitfahren auf Bändern, Kantensteigen, sanfte Landung.
- Tiere mit klaren Körpern, Blickkontakt und Spuren. Jedes hat mindestens vier Zustände und drei Laute.
- Wattläuferlinge reagieren auf Fabriken: beobachten Bänder, schlafen auf warmen Kesseln, tragen kleine Funde herbei. Fabriken beschädigen sie nie.

---

## 7. Bauen und Logistik

**Neu oder besser:**

1. **Bauplan-Anschluss:** Bänder, Rohre, Schienen und Kabel eines Bauplans verbinden sich auf Wunsch mit passenden Anschlüssen in der Nähe. Verbindungen vor dem Setzen anzeigen.
2. **Pegelmesser:** Aufsteckbare Anzeige für Waren pro Minute, Auslastung und Verlauf.
3. **Lift-Etagen:** Teiler und Sammler direkt an Lifte setzen.
4. **Linienformen:** Gerade, rechtwinklig, weicher Bogen; Rohre zusätzlich mit sauberer Bodenführung.
5. **Feinschieben:** Vorschau festhalten und in 0,1-, 0,5- und 1-m-Schritten bewegen.
6. **Reihenbau** in alle drei Richtungen mit Mengen- und Kostenanzeige.
7. **Massenaufwertung:** Zusammenhängende Bänder oder Rohre auf einmal aufrüsten.
8. **Tankwagen** und Flüssigkeitstransport per Kahn.
9. **Wegpunkte** für Fahrzeuge direkt in der Welt ziehen, löschen und einfügen; blockierte Stellen anzeigen.
10. **Tiden-Fahrplan:** Züge, Kähne und Tore nach Wasserstand schalten.
11. **Schaltglocke:** Einfache Logik ohne Programmieren: „Wenn Lager voller als 80 %, dann Kessel aus.“
12. **Werkhalle:** Hallenbausatz mit Spanten, Glasdächern, Balkonen, Beleuchtung und 24 neuen Architekturteilen.

Beim Bauen immer sichtbar: Kosten, Bestand, Höhe über Flut, erwarteter Stromverbrauch und eine verständliche Lösung statt nur „geht nicht“.

---

## 8. Inhalt, Balance und Story

- **Mehr Produktionsstufen:** 18 neue Waren und 24 neue Rezepte in drei eigenen Zweigen: *Segelwerk* (Tuche, Taue, Drachen), *Klangwerk* (Glocken, Resonatoren), *Lichtwerk* (Linsen, Spiegel, Leuchtglas). Jede Ware braucht mindestens zwei Verwendungen, außer Endprodukten.
- Bestehende Rezepte und Kennungen bleiben gültig.
- **Liefermengen neu berechnen.** Ziel ist nicht Warten, sondern ein Grund zum Ausbauen:

| Stufe | Zielzeit | Erwartete Fabrik |
|---|---|---|
| 0–1 | 60–75 min | 8–15 Maschinen |
| 2–3 | 3–4 h | 25–45 |
| 4–5 | 5–6 h | 60–110 |
| 6–7 | 6–8 h | 120–220 |

- Schreibe einen Balance-Simulator mit drei Spielertypen: gemütlich, normal, geübt. Passe Mengen nach dessen Ergebnis an und dokumentiere sie. Laufende Aufträge alter Stände behalten ihre alten Mengen.
- Spätestens alle 10–15 Minuten etwas Neues: Fund, Bauteil, Szene oder Abkürzung.
- **Vorkommen auf Wunsch zufällig:** Bei neuer Welt „fest“ oder „gemischt“, immer mit garantiert schaffbarem Start.
- 12 kleine Schauplätze mit eigener Geschichte und Rätsel, davon 4 nur bei Springebbe erreichbar.
- Turmreparatur als gemeinsamer Höhepunkt: Teile fahren sichtbar ein, der Turm baut sich um, das Licht verändert die Umgebung dauerhaft.
- Reparierte Türme bringen Schiffe, Händler, Musik und Bewohner in ihre Region.

---

## 9. Oberfläche

- Eigenes Thema: Seekarte, geätztes Messing, dunkles Petrolglas, Koralle nur für Warnungen. Kein grauer Kasten mit orangem Rand.
- Mindestschrift 15 px am Desktop, 16 px mobil. Kontrast nach WCAG AA.
- **Bauen:** Große drehbare Vorschau, benötigte und vorhandene Teile, Lieblingsleiste, Suche, zuletzt gebaut.
- **Maschine:** Links Zutaten, Mitte lebende Maschine, rechts Produkt; darunter Ursache und Lösung bei Stillstand.
- **Statistik:** Flussdiagramm der Fabrik, Zeitraum 1 min / 10 min / 1 h, Klick zeigt Engpass in der Welt.
- **Strom:** Netzen Namen geben, Netzkarte, Vorwarnung vor Überlast.
- Leere Fenster zeigen den nächsten sinnvollen Schritt.
- Regionsmeldungen erscheinen klein am Rand und nie während Bauen, Funk oder offenen Fenstern (B12).
- Alle Icons vor dem ersten Öffnen laden oder sofort eine passende Silhouette zeigen (B13).
- Mobil: keine Tastenhinweise, Daumenzonen, 48-px-Ziele, eigenes Baulayout.

---

## 10. Klang

- Vollwertige Klangbibliothek: selbst aufgenommen, selbst erzeugt oder frei lizenziert. Herkunft in `CREDITS.md`.
- Jede Maschine: Anlauf, drei Taktvarianten, Leerlauf, Stau, Stopp. Der Klang trifft den sichtbaren Takt.
- Material hörbar: Keramik, Messing, Holz, Tuch, Wasser. Hallen, Höhlen und Unterwasser klingen verschieden.
- Musik: 10 eigene Stücke mit weichen Übergängen und Pausen, passend zu Region, Wetter und Fabrikgröße.
- Jorun, Pim und das Echo mit natürlichen Stimmen auf Deutsch und Englisch; Untertitel bleiben. Ohne Sprachdateien Rückfall auf Text und Funkgeräusch.
- Keine Übersteuerung bei 500 Maschinen, höchstens 48 Stimmen gleichzeitig.

---

## 11. Zusammen spielen

Als letzte große Phase, erst nach allem anderen:
- 2–4 Personen, Einladung per Code, Hostwelt
- Vorhandene Serverstruktur des Projekts prüfen und wiederverwenden
- Server prüft Befehle; Beitritt mitten im Spiel, Wiederverbinden, Speichern beim Host
- Sichtbare Mitspieler, Namen, Markierungen, gemeinsamer Fortschritt, Rechte fürs Abreißen
- Einzelspieler läuft unverändert ohne Netz

Ist kein Server erreichbar, erscheint eine klare Meldung und der Einzelspieler bleibt unberührt.

---

## 12. Leistung

| Fall | Ziel |
|---|---|
| Laptop mit integrierter Grafik, 1080p, Stufe Niedrig | 30 FPS |
| Mittelklasse-Grafikkarte, 1080p, Stufe Hoch, 500 Maschinen | 60 FPS |
| Simulation bei 1.000 Maschinen und 10.000 Waren | unter 6 ms je Schritt |
| Arbeitsspeicher nach 60 min | kein stetiger Anstieg |
| Grafikspeicher Stufe Hoch | unter 1,5 GB, messen |

Beim Test ohne Grafikkarte ging der Browser auf den Stufen Mittel und Hoch wegen Speichermangels aus. Das kann an der Testumgebung liegen; prüfe trotzdem Texturen, Schatten und freigegebene Geometrien beim Wechsel der Stufe und beim schnellen Reisen.

---

## 13. Phasen

1. **Fehler zuerst:** B1, B11, B12, B13, B19 und passende Tests
2. **Stilprobe:** Qualitätsprobe aus Abschnitt 3, dazu Presse, Kiste, Turm 1 und Maschinenfenster komplett im neuen Stil. Bilder bei Tag, Nacht und Sturm prüfen, dann erst weiter.
3. **Alle Maschinen** mit Animation und LOD
4. **Landschaft,** Regionen, Türme, Pflanzen, Wasser, Wetter, Licht
5. **Figur, Werkzeuge, Tiere**
6. **Bauen und Logistik**
7. **Oberfläche**
8. **Inhalt, Balance, Story**
9. **Klang**
10. **Leistung und vollständiger Testlauf**
11. **Mehrspieler**

Jede Phase endet spielbar und veröffentlichungsreif.

---

## 14. Abnahme

**Automatisch**
- [ ] Bestehende 89 Tests und alle neuen Tests grün, Typprüfung sauber
- [ ] Alte Spielstände laden, Fabriken laufen gleich weiter
- [ ] Kein Baubefehl hinterlässt eine Pflanze in einem Gebäude; Rückgängig stellt sie her
- [ ] Bauplan-Anschluss, Logik, Tankwagen und Tiden-Fahrplan getestet
- [ ] Alle Rezepte erreichbar, Balance-Ziele auf ±20 % getroffen
- [ ] Offline-Datei startet ohne Netz und bleibt unter 60 MB

**Mit eigenen Augen**
- [ ] Qualitätsprobe bestanden: Materialien, Licht und Details wirken aus 2 m, 10 m und 80 m realistisch
- [ ] Silhouetten-Bogen aller Maschinen: jede eindeutig
- [ ] Jede Maschine in allen sechs Zuständen angesehen
- [ ] Alle 7 Regionen auf Bildern ohne Text unterscheidbar
- [ ] Alle 7 Wetterarten, Tag, Nacht, Ebbe, Flut, Springtide angesehen
- [ ] Fünf verschiedene Türme, außen und innen
- [ ] Alle Tiere aus der Nähe angesehen
- [ ] Jedes Fenster bei 1920 × 1080, 1366 × 768 und 844 × 390 geprüft
- [ ] Erste Stunde mit echten Eingaben durchgespielt, ohne Skripthilfe
- [ ] Ganze Kampagne mindestens per Skript, alle Szenen von Hand angesehen
- [ ] Alle Klänge angehört oder per Pegel und Spektrum geprüft; ehrlich angeben, was davon
- [ ] Kein Entwurf wirkt wie eine Nachbildung eines anderen Spiels

**Abgabe:** aktualisierte Projektdateien, Vorher-Nachher-Bilder, Messwerte, neue Version samt Änderungsprotokoll und eine ehrliche Liste verbleibender Schwächen.
