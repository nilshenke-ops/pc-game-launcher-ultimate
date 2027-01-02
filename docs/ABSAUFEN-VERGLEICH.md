# ABSAUFEN! im Vergleich mit „Gamble With Your Friends“

Stand 30.12.2026, verglichen mit Version 1.0.30 des Vorbilds (Juli 2026, die letzte mit Änderungsliste). Über das Vorbild weiß ich nur, was auf der Steam-Seite, in Änderungslisten, Testberichten und Fan-Seiten und auf den Bildern des Auftrags zu sehen ist, gespielt habe ich es nicht. Was daran witzig und schnell ist, steht in `ABSAUFEN-GEFUEHL.md`. Übernommen sind Spielideen, keine Namen, Figuren, Texte, Bilder, Modelle, Musik oder Geräusche.

| Spielidee des Vorbilds | in ABSAUFEN! |
|---|---|
| 1 bis 6 Leute, eine gemeinsame Kasse | gleich |
| 5 Minuten je Tag, dann muss die Quote stimmen | Rechnung je Runde, das steigende Wasser ist die Uhr; 3 bis 10 Minuten oder ohne Uhr |
| 4 Etagen mit eigenem Thema | 4 hohe Hallen (Promenade, Maschinenhalle, Ballsaal, Tiefsee-Tresor), je Abschnitt kommt eine dazu, alle per Aufzug verbunden, jede Runde neu ausgelost |
| Große Knöpfe am Gerät, mit den eigenen Händen gedrückt | gleich an allen 19 Tischen, dazu Hebel, Räder, Würfel und Chips; auch mit Tastatur, Controller und Finger |
| Gäste an Bar und Tischen | 12 bis 20 Gäste je Halle und Personal, die spielen, jubeln, fliehen und sich ärgern lassen |
| Freunde umhauen und werfen | Schlenkerkörper, tragen, werfen, stapeln, an die Hand nehmen, höchstens 5 Sekunden am Stück |
| Spielzeug in den Hallen | Popcornwagen, Trampolin, Rutsche, Kanone, Kronleuchter, Klettergerüst, Korbwurf |
| – | Spielwiese mit Werkzeugkasten, 0 bis 5 Computer-Mitspieler im Alleinspiel, die selbst spielen |
| 17 Spiele | 19 Tische |
| Roulette, Glücksrad, Blackjack, Slots, Baccarat, Poker | Strudel-Roulette, Steuerrad des Glücks, Angel-Blackjack (bis vier), Muschel-Automat, Muschel-Baccarat, Kapitänspoker |
| Entenrennen, Pinguin-Überquerung, Drachenturm, Minenfeld | Krabbenrennen, Hafenquerung, Krakenturm, Seeminen |
| Crash, Plinko, Keno, HiLo, Geldrad, Straßenwürfeln | Druckkessel, Blasenbrett, Perlen-Keno, Tiefenlot, Kanonenrad, Hafenwürfel |
| | zusätzlich Truhenkette, Achtarm-Würfeln und „Alle Mann!“ für die ganze Crew |
| rund 15 Gegenstände | 25 Gegenstände und 4 dauerhafte Verbesserungen |
| Körperteile gegen Geld | Teile des Taucheranzugs, mit komischen Nachteilen und auslösbar |
| Tickets aus Quote, Aufgaben und Verpfändetem | Marken, jede Quelle einzeln gezeigt |
| Aufgaben | 42 Aufträge, dazu Aufgaben und 8 Jobs an Bord |
| Kleidung, Gesten, Sprache in der Nähe | über 100 Stücke, 20 Gesten (drei zu zweit), Sprache in der Nähe, Mimik |
| Fahrt zwischen den Etagen | Hafen mit Laden, Büro, Pfandpresse, Spielecke und Beiboot |
| 3 Enden, 55 Erfolge, Endlosmodus | 4 Enden, 75 Erfolge mit festen Kleidungs-Belohnungen, Endlosfahrt |
| 3 Spielstände, Regeln beim Anlegen, freie Tasten | gleich, aber 5 Plätze, die Spielstände auf Wunsch im Konto |

## Beim Vergleich am 30.12.2026 gefundene Lücken, alle geschlossen
| Idee des Vorbilds | jetzt in ABSAUFEN! |
|---|---|
| Mindesteinsatz steigt mit jeder Etage | 0, 2, 4 und 6 % des Tischlimits (`HALL_STAKES.least`), am Goldtisch 10 %; wer weniger hat, darf alles setzen |
| Mitspielende durch den Korb werfen zählt | Wer geworfen durch den Ring fällt, zählt als Korb |
| Knopf zum Fehlermelden | Bordmappe, „Fehler melden“: Bericht zum Kopieren oder Speichern, ohne Namen, Raumcode und Adresse, nichts wird verschickt |
| Eigene Zahlen über mehrere Spiele | Bordmappe, „Statistik“, auf dem Gerät und im eigenen Konto |
| Quietschendes Spielzeug | Gummi-Kugelfisch am Hafen, in der Promenade und im Ballsaal |
| Verstärker wirkt auf Gratis-Einsatz, Limit und Verdreifachen | gleich, vorher fehlten Auster, Zahn und Handschuh |

## Eigene Ideen gegen die Wiederholung (3.317.0)
- **Verrückte Regeln** je Runde (Karten, Abstimmung), mit 260 gespielten Fahrten je Karte gegen Ausreißer geprüft (`tests/spice.test.ts`).
- **Letzte Chance:** ein Dreh mit gezeigter Chance, einmal je Fahrt. Sie hängt davon ab, wie viel in der Kasse ist.
- **Geheimaufträge, Wettbüro, Duell-Stube:** laufen über eigene Perlen je Person, nie über das Geld der Crew. Alle Zahlen stehen in `shared/spice.ts`.
- **Pokale** nur am Ende der Fahrt.

## Was Spielende am Vorbild bemängeln und wie es hier ist
- **Doppelte Karten beim Poker:** Hier wird aus einem echten Blatt mit 52 Karten gezogen, eine Karte kann nicht zweimal kommen.
- **Zurückspulen bricht den Ablauf:** Das Stundenglas geht nur in der laufenden Runde und einmal je Runde. Kasse, Uhr und Tische springen gemeinsam zurück (Test vorhanden).
- **Verlorene Spielstände und Abbrüche:** Speichern und Laden ist in jeder Phase getestet, die Figur bleibt nach einem Abbruch 60 Sekunden stehen, danach kommt man bis zum Ende der Fahrt auf demselben Platz zurück.

## Bewusst anders
- Das Lied-Mikrofon wird mit einer Taste im Takt gespielt, nicht mit der echten Stimme: So geht es auch ohne Mikrofon, und niemand muss es freigeben.
- Kein Blut, kein Alkohol, keine Körperteile, kein echtes Geld.
- Jeder Tisch zeigt seine echte Chance vor dem Einsatz.
- Kein Steam nötig: ein Link genügt, auch auf Handy und iPad.
- Freunde treten mit Code oder Link bei, eine öffentliche Liste gibt es nicht.
