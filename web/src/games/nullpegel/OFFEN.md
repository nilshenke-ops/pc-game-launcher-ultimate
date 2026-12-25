# Offen

Der große Ausbau läuft, Stand und offene Punkte stehen in `AUSBAU.md`. Hier stehen Entscheidungen und Dinge, die nur echte Geräte zeigen können.

## So entschieden
- **Zielhilfe:** Sie wirkt nur mit Touch-Gerät, im Training oder wenn Bots mitspielen, damit Personen mit Maus nie dagegen spielen müssen.
- **Geräusche um das Fadenkreuz** zeigen nur, was man auch hören würde. So ist die Hilfe kein Vorteil.
- **Zuschauer online:** zwei je Raum, sie zählen zu den 8 Plätzen des Raums. Wer den Raum führt, spielt immer mit, weil sein Gerät das Match rechnet.
- **Aufnahmen** bleiben im Browser (die letzten 15, mit Stern dauerhaft) statt auf einem Server: keine Kosten, keine fremden Daten.
- **Noch nicht auf echten Geräten geprüft:** Zielen durch Neigen, Controller mit Vibration. Beides ist nur mit Tests abgesichert.
- **Weiterspielen als Bot:** Abschüsse zählen für die Person. Die Ausrüstung gehört nach der Runde wieder dem Bot, damit niemand beim Kaufen im Nachteil ist.
- **Three.js statt Godot:** Die Vorgabe war ein Browser-Spiel.
- **Wandvorsprünge, Rohre und Kästen** sind nur Optik: keine Deckung, keine Kollision. So bleibt man nirgends hängen.
- **Online rechnet das Gerät des Gastgebers.** Es gibt keinen eigenen Spielserver. Verlässt der Gastgeber den Raum (nach 2,5 s) oder verstummt sein Gerät (nach 7 s), rechnet das nächste Gerät vom letzten empfangenen Stand weiter. Was in diesem Augenblick in der Luft war (Anbringen, Entschärfen, Granaten der Bots), geht dabei verloren.
- **Ton ist synthetisch**, gesprochen wird mit einer Stimme, die auf dem Gerät schon vorhanden ist. Ohne passende Stimme bleibt der Text.
- **Bewegung in Metern statt in fremden Einheiten:** Reibung 5,2/s, Schub 35 m/s², Schwerkraft 20,3 m/s², Sprung 1,45 m (geduckt 1,75 m). Das Verhältnis von Loslassen zu Gegensteuern entspricht dem Vorbild.
- **Nachladen:** Der Rest des Magazins ist weg, sobald es heraus ist. Wer dann abbricht, macht beim nächsten Mal dort weiter. Loslassen oder Antippen schaltet von leise auf schnell, ohne von vorn zu beginnen.
- **Durchschüsse:** Jede Mauer hat ein Material mit einer Tiefe je Meter. Durch ganze Häuser kommt keine Kugel, Kanten, Bretter, Blech und dünne Wände lassen je nach Waffe etwas durch.
- **Krabbe mit Feuerstoß, Möwe mit abnehmbarem Dämpfer:** Das sind die Zweitfunktionen der vorhandenen Waffen.
- **Neue Waffen laden nach:** Zum Start kommen die 11 bisherigen, die übrigen 25 im Hintergrund. So bleibt der Einstieg schnell.
- **Eigene Auswahl** gilt nur für Menschen. Geschenkte und aufgehobene Waffen dürfen außerhalb liegen. Bots erfüllen Wünsche, wenn sie genug Geld übrig haben.
- **Trefferzonen:** 16 Kapseln aus denselben Gelenkwinkeln, die auch die Figur bewegen. Ausrüstung und Waffe zählen nicht als Körper.
- **Zurückgeben** geht, solange man kaufen darf und mit der Waffe noch nicht geschossen hat.
- **Druckwelle:** Sie nimmt den Weg durchs Freie. Wer hinter einer Mauer steht, wird später und schwächer getroffen, ab 24 m Weg gar nicht.
- **Resonator:** Die Verteidigung erfährt den Ort durch Sehen. Bots dürfen ihn auch am Piepen erkennen (unter 26 m) und sagen ihn dann an. Sonst laufen sie erst zur näheren Station.
- **Kaufen für andere:** Alles ist übertragbar, bezahlt wird vom eigenen Geld. Eine abgegebene Waffe kommt bei der Rückgabe nicht zurück, wenn sie inzwischen jemand aufgehoben hat.
- **Namen von Mitspielern** stehen nur nahe am Fadenkreuz oder unter 6 m, das Dreieck darüber bleibt immer.
- **Karten aus Körpern:** Wand, Boden, Treppe und Dach sind dieselben Körper, die Spieler, Kugeln, Rauch und Bots aufhalten. Das Bild wird daraus gezeichnet. Nur Rahmen, Rinnen und Simse kommen als Zierde dazu.
- **Rückeroberung:** Verteidiger sammeln sich an einem verdeckten Platz und gehen zusammen hinein, solange die Zeit reicht. Einzeln starben sie im Test 28-mal so oft wie die Angreifer.
- **Zu zweit:** Auf Siel wird um Station B gespielt, in der Werft um A. Um A auf Siel gewann der Angriff nur jede vierte Runde.
- **Modus Rückeroberung:** Die vier kommen meist aus einer Richtung, jedes vierte Mal aus zweien. Immer aus zweien ließ den Haltenden in der Werft nur 11 % der Runden, jetzt 45 % (Siel 48 %, je rund 95 Runden).
- **Aufgeben** braucht alle Menschen des Teams, **Entfernen** mehr als die Hälfte. Bots stimmen nicht mit.
- **Einspielen** ist abschaltbar und zu Beginn aus, damit das schnelle Spiel schnell bleibt.
- **Werft:** Der Rumpf ist kein eigenes Schiff im Wasser, sondern liegt trocken im Dock und verbindet Kai und Kesselgasse. So bleibt er ein Weg und keine Falle.
- **Speicher:** Das Fleet liegt quer statt längs und bei Ebbe trocken genug zum Laufen. So verbindet es beide Ziele, und die Flut macht genau diesen Weg am Rundenende laut und langsam.
- **Plattform:** keine Flut, das Meer bleibt unten. Der Druck kommt vom Wechsel zwischen den Decks. Regen und Blitze sind reine Zierde: Sie verdecken nichts, und bei „weniger Bewegung“ blitzt es nicht.
- **Plattform ohne Ausgleich:** Über alle Stufen gewinnt der Angriff 50,9 % (204 Matches, 2332 Runden). Je Stufe schwankt es noch zwischen 42 % (leicht) und 59 % (normal). Das bleibt sichtbar statt versteckt nachgeholfen, bis die Bots überarbeitet werden.
- **Leuchtfeuer:** Der Hof am Turm liegt anderthalb Meter über dem Strand und ist ummauert, der Bunker ist innen gegeneinander versetzt geöffnet. Beides nimmt dem Angriff die langen Sichtlinien, ohne Zugänge zu streichen. Die Sonne steht zum Spielen höher als am Himmelsbild, sonst lägen alle Wege im Schatten.
- **Leuchtfeuer ohne Ausgleich:** Über alle Stufen gewinnt der Angriff 52,5 % (204 Matches, 2461 Runden), je Stufe zwischen 46 % (Experte) und 64 % (normal).
- **Zeche:** Die Bandbrücke ist der dritte Weg: Sie führt von der Sieberei über die Gleise auf die Galerie am Ofenhof. Wagen auf den Gleisen brechen die langen Sichtlinien. Dampf und Glut sind reine Zierde und verdecken niemanden. Keine Flut, die Karte liegt im Binnenland.
- **Zeche ohne Ausgleich:** Über alle Stufen gewinnt der Angriff 51,1 % (204 Matches, 2336 Runden). Je Stufe ist die Spanne groß: 64 % (leicht), 59 % (normal), 42 % (schwer), 39 % (Experte). Starke Bots halten Winkel besser, als starke Bots sie öffnen; das gehört in die Überarbeitung der Bots.
- **Winterhafen:** Die Mitte liegt unter Kaihöhe auf dem Eis und ist begehbar, das Eis bricht nicht und macht nicht rutschig, damit Schüsse und Wege berechenbar bleiben. Schneefall ist reine Zierde und fällt nicht unter Dächer. Keine Flut, das Becken ist zugefroren.
- **Winterhafen ohne Ausgleich:** Über alle Stufen gewinnt der Angriff 52,5 % (204 Matches, 2332 Runden), je Stufe 58 % (leicht), 61 % (normal), 48 % (schwer), 43 % (Experte). A ist für den Angriff leichter als B.
- **Training auf jeder Karte:** Man startet am Startplatz des Angriffs, bis zu 14 Ziele stehen dort, wo Bots gern stehen, und schauen zum Start. So übt man echte Winkel. Sprungabstände im Parcours sind gebaut, aber nicht von Hand mit Tastatur durchgespielt.
- **Kleine Karten nur im passenden Modus:** Seilerhof und Containerhof stehen nur bei „Zu zweit“ zur Wahl, Eismarkt und Maschinenraum nur in den Modi ohne Resonator. Fünf gegen fünf wäre dort zu eng.
- **Balance der kleinen Karten:** Je 208 Matches „Zu zweit“: Seilerhof 48,5 %, Containerhof 48,1 % für den Angriff, mit einem kleinen Ausgleich (`MODE_EDGE`). Je Stufe schwankt es noch stark (Seilerhof 36 bis 68 %, Containerhof 38 bis 60 %).
- **Geiselrettung:** Die Brandung bewacht je eine Geisel in zwei Räumen, die Deichwacht holt eine heraus. Es geht bis 8 Runden wie bei „Locker“. Geiseln nehmen keinen Schaden, damit niemand für einen Querschläger bestraft wird. Eine gerettete Geisel genügt, und die Zeit arbeitet für die Brandung.
- **Geiselkarten:** Kurhaus und Fähre stehen nur bei Geiselrettung und in den Modi ohne Runden zur Wahl.
- **Sturmlauf, Arenen:** 15 Arenen sind 12 offene, je eine Festung pro Seite und eine für die letzte Runde. Eine Reihe besteht aus 7 ausgelosten offenen Arenen und den beiden Festungen, das Match beginnt in der Mitte. Alle liegen auf einer Karte, damit zwischen zwei Runden nichts lädt.
- **Sturmlauf, Turm:** 2,5 Sekunden allein auf dem Turm nehmen ihn ein; steht ein Gegner daneben, hält die Zeit an. In einer Festung gehört er zu Beginn ihrer Seite. Gehört er bei Zeitablauf niemandem, zählen lebende Leute, dann Leben, dann gewinnt die Seite mit weniger Gelände.
- **Sturmlauf, Ausrüstung:** Statt zu kaufen wählt jede Person eins von drei ausgelosten Sets; Runden von 40 Sekunden lassen keine Zeit für Geld.
- **Geiselkarten, Ausgewogenheit:** Je 96 Bot-Matches (rund 1200 Runden): Die Retter gewannen auf Kurhaus 53 %, auf Fähre 54 %. Dafür brauchen beide Karten noch einen kleinen Ausgleich bei der Reaktionszeit der Bots.
- **Arenen:** Im Teamkampf gewann jede Seite etwa gleich oft (Eismarkt 8:8, Maschinenraum 9:7 bei je 16 Bot-Matches, vor kleinen Umstellungen der Deckung).
- **Zollmauer auf Speicher:** Ohne sie sahen rund 140 Felder des Angriffs in die Mitte und der Angriff gewann 70 % der Runden. Mit Mauer, Tor und versetztem Waaghaus sind es ohne jeden Ausgleich 53 %.
- **Türen:** [Benutzen] öffnet leise, Hineinlaufen stößt sie laut auf. Ein offener Flügel hält niemanden auf, damit niemand hängen bleibt. Beim Rundenstart ist alles wieder heil.
- **Glas** hält Körper auf, aber keine Blicke. Kugeln gehen ohne Verlust hindurch, Bojen brechen es und werden langsamer.
- **Brandöl:** „Glutflasche“ (Angriff, 400) und „Brandboje“ (Verteidigung, 500), gleiche Wirkung.
- **Sprungwurf:** Wer bis 0,3 s nach dem Absprung loslässt, wirft immer vom selben Punkt des Sprungs.
- **Geblendete Figuren** halten die Hand vors Gesicht. Der Arm schützt den Kopf aber nicht vor Treffern.
- **Bild der eigenen Boje** ist ab Werk nur im Training an, weil es im Match ablenkt und ein zweites Mal zeichnet.
- **`SIDE_EDGE` bleibt vorerst**, bis alle Karten neu gebaut und mit 200 Matches gemessen sind.
- **Premier-Farben** wechseln alle 4.000 Punkte (7 Stufen), Start bei 4.000. Bot-Gegner haben je Spielstärke eine feste Zahl (3.000 bis 24.000), deshalb bringt ein Sieg gegen „Experte“ mehr als einer gegen „Leicht“.
- **Bots und Menschen getrennt:** Sitzt im anderen Team mindestens eine Person, zählt das Match zur Wertung gegen Menschen.
- **Verlassen eines gewerteten Matches** gilt ab der zweiten Runde als Niederlage. Schummelbefehle der Konsole gehen nur im Training und im eigenen Spiel.
- **Auszeichnung des Jahres** nach XP im Kalenderjahr (10.000, 30.000, 60.000) statt Zurücksetzen der Stufe: Freigeschaltetes bleibt.
- **Wertungszahl je Runde:** 1,00 ist der Schnitt „normaler“ Bots, gemessen über 1.480 Spielerrunden.
- **Wertungen liegen auf dem eigenen Gerät und im eigenen Konto.** Es gibt keinen Server, der sie prüft, und darum keine öffentliche Rangliste.
- **Abnutzung und Muster** stellt man frei ein, statt sie auszulosen: kein Glücksspiel, und jede Lackierung passt auf jede Waffe.
- **Aufkleber** werden auf die Waffe projiziert, darum lassen sie sich überall hinschieben. Fünf je Waffe und auf dem Bildschirm des Resonators.
- **Aufkleber, Aufnäher und Sprühbilder** teilen sich dieselben 32 eigenen Motive.
- **Sterne:** 1 bis 4 fürs Spielen, 2 für den Sieg, 1 für die beste Leistung im Team. Das Regal wechselt um Mitternacht, die Auswahl 2 aus 4 jede Woche. Kein Geld, kein Zufall beim Nehmen.
- **Sprühbilder** halten nur auf flachen Wänden, eins je Person, alle 15 Sekunden.

## Hier nicht prüfbar
- **Bildrate auf echter Grafikkarte:** In der Entwicklungsumgebung gibt es keine. Bei „Extra hoch“ sind es je Bild mit Schatten 460 bis 490 Zeichenaufrufe,
  auf Siel 0,4 und in der Werft 1,6 Millionen Dreiecke (je ein Standort gemessen). Ruckelt es, senkt das Spiel die Grafik in sechs Stufen von selbst.
- **Echte Handys und iPads:** nur mit nachgestellten Bildschirmgrößen geprüft.
- **Klang:** Pegel, Übersteuerung und Knacken sind gemessen, angehört hat ihn niemand.
- **Online über weite Strecken:** mit zwei Browsern auf einem Rechner geprüft, nicht zwischen echten Anschlüssen.
- **Spielgefühl mit Menschen:** Waffenwerte sind über Bot-Matches abgestimmt.
