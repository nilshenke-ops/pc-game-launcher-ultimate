# Lizenzen von Fremdinhalten

## Logos auf Kacheln und Deck-Tasten

Die App zeigt Logos bekannter Programme, Launcher und Spiele, damit du sie auf einen Blick erkennst. Die Logos
kennzeichnen nur das Programm oder Spiel, das du selbst installiert hast; alle Marken und Logos gehören ihren
jeweiligen Inhabern. Es besteht keine Verbindung zu diesen Unternehmen.

| Quelle | Lizenz | Verwendet für |
|---|---|---|
| [simple-icons](https://github.com/simple-icons/simple-icons) 16.35.0 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Programme, Launcher und einige Spiele (z. B. Discord, OBS, Steam, Valorant) |
| [Arcticons](https://github.com/Arcticons-Team/Arcticons) 1.2.58 (über `@iconify-json/arcticons`), © Donnnno und die Arcticons-Mitwirkenden | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Spiele ohne Logo in simple-icons (z. B. Minecraft, Apex Legends, Call of Duty) |
| [selfh.st/icons](https://github.com/selfhst/icons) (Microsoft-Store-Tasche, Xbox-Game-Pass-Symbol), über iconify | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Originale Logos von Microsoft Store und Xbox Game Pass |
| Xbox-Logo (Wikimedia Commons „Xbox Logo“, einfache geometrische Formen) | gemeinfrei (nur Formen) – Marke von Microsoft | Xbox-Kachel und Programm „Xbox“ |

Die Arcticons-Symbole werden unverändert übernommen (nur Farbe und Strichstärke werden beim Anzeigen per CSS gesetzt).
Logos, die simple-icons auf Wunsch der Markeninhaber entfernt hat, werden nicht verwendet. Erzeugt wird die Liste mit
`scripts/gen-brand-icons.mjs`.

Für Spiele ohne Logo zeigt die App das Cover bzw. das Programmsymbol, das der PC selbst liefert.

## Welt-Raten (`/welt-raten`)

| Quelle | Lizenz | Verwendet für |
|---|---|---|
| [WorldGuessr](https://github.com/codergautam/worldguessr) – **Required Notice: Copyright Gautam Anand (https://worldguessr.com)** | [PolyForm Noncommercial 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0) – **nur nichtkommerziell** | Auswahl der Orte (`web/src/lib/welt-data.json`, erzeugt mit `scripts/make-welt-data.py`) und die Punkteformel |
| [Leaflet](https://leafletjs.com) 1.9.4 | [BSD-2-Clause](https://github.com/Leaflet/Leaflet/blob/v1.9.4/LICENSE) | Karte zum Antippen |
| [OpenStreetMap](https://www.openstreetmap.org/copyright), Kacheln von openstreetmap.de/.org | [ODbL](https://opendatacommons.org/licenses/odbl/) | Kartenbilder, direkt geladen |
| Google Street View | Googles Nutzungsbedingungen | Straßenansicht über Googles eigene Einbettung, direkt geladen |

Solange die WorldGuessr-Daten enthalten sind, darf dieses Projekt damit kein Geld verdienen. worldguessr.com selbst ist
nicht eingebettet (dessen Bedingungen verbieten das ohne schriftliche Erlaubnis); Server, Konten und Schlüssel von dort
werden nicht benutzt.

OpenGuessr (© PaulPlay GmbH) wird nur auf Klick unverändert von openguessr.com in einem Rahmen geladen; Code oder Daten von
dort sind hier nicht enthalten. Dessen Bedingungen (Stand 22.12.2026) erlauben das Einbinden nicht ausdrücklich, verbieten es
aber auch nicht. Wünscht der Anbieter es nicht, wird `web/src/pages/minigames/WorldSites.tsx` entfernt.

## Ortsnamen (Angemeldete Geräte)

`web/public/geo/places-dach.txt`: Orte in Deutschland, Österreich und der Schweiz aus [GeoNames](https://www.geonames.org/), Lizenz CC BY 4.0. Gekürzt auf Name, gerundete Lage und Einwohnerzahl; einzelne englische Namen durch die deutschen ersetzt.
