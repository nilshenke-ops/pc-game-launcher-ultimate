# NULLPEGEL

Taktischer 5-gegen-5-Shooter im Browser, auf der Website unter **Spiele → Nullpegel** (Route `#/nullpegel`).
Deichwacht (Verteidigung) gegen Brandung (Angriff) auf zwei Karten:
- **Siel** – Schleuse am Abend: Pumpenhalle A, Trockendock B, dazwischen der Spülkanal.
- **Werft** – Trockendock am Morgen: Schiffbauhalle A, Kranhof B, Helling, Segelhaus und Flutrinne.

In den letzten 45 Sekunden einer Runde läuft der Kanal bzw. die Rinne voll.

## Spielen
| Aktion | Taste | Touch |
|---|---|---|
| Laufen / Umsehen | WASD / Maus | linke / rechte Bildschirmhälfte |
| Schießen / Zielen | linke / rechte Maustaste | roter Knopf / ◎ |
| Springen, Ducken, leise gehen | Leertaste, C, Umschalt | ⤒, ⤓, – |
| Nachladen, Benutzen/Anbringen | R, E | R, E |
| Kaufmenü, Punktetabelle, Pause | B, Tab, Esc | Kauf, Tab, ❚❚ |
| Waffen | 1–5, Q | ⇄ |

Alle Tasten lassen sich in den Einstellungen ändern. Modi: Match (bis 13), kurzes Match (bis 7), Jeder gegen jeden, Training. Vier Bot-Stufen.

## Aufbau
- `sim/` – reine Spiellogik ohne Browser (64 Ticks/s): Karte, Bewegung, Waffen, Runden, Geld, Bots.
- `client/` – Three.js-Darstellung, synthetischer Ton, Eingabe, Waffen in Ich-Ansicht, Figuren mit Arm-IK, Oberflächen-Shader.
- `Nullpegel.tsx`, `nullpegel.css` – Menüs, HUD, Kaufmenü, Inventar, Einstellungen.

Alle Modelle, Texturen, Klänge und Namen sind selbst gemacht. Das Kachelbild kommt aus Blender (`tools/ninja/make_covers.py`).

## Prüfen
```
cd web
npx vitest run src/games/nullpegel                                    # Regeln, Waffen, Karte
AUTOTEST=1 npx vitest run src/games/nullpegel/sim/autotest.test.ts    # 10 Bot-Matches im Zeitraffer (AUTOTEST_MAP=siel|werft, AUTOTEST_N, AUTOTEST_OUT)
```
`autotest.json` enthält die letzte Messung mit 40 Matches je Karte.
Im Browser spielt `#/nullpegel?autotest=1&mode=short&speed=6` ein Match selbst (`map=siel|werft`, `mode=dm|train|short`, `level`, `side`, `seed`).

Was fehlt oder ungeprüft ist, steht in `OFFEN.md`, der Verlauf in `FORTSCHRITT.md`, Bilder in `screenshots/`.
