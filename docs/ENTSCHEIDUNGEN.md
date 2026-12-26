# Entscheidungen zu „ABSAUFEN!“

Kleine Entscheidungen, die ohne Rückfrage getroffen wurden, jeweils mit Grund.

## Technik
- **Kein Colyseus.** Die Website läuft auf einem Cloudflare-Worker. Dort kann Colyseus nicht laufen, ein zweiter Server hätte Geld gekostet. Der Spielkern (`web/src/absaufen/server/room.ts`) kennt deshalb kein Netzwerk und läuft in einem Durable Object (Website) und in einem kleinen Node-Server (lokal, Docker).
- **Verbindungsabbruch.** Statt `onDrop`/`allowReconnection` von Colyseus gibt es dasselbe selbst gebaut: 60 Sekunden Platz halten, Figur schläft, offene Einsätze werden normal abgerechnet.
- **Zufall.** `crypto.randomInt` gibt es im Worker nicht. Verwendet wird Web Crypto mit Verwerfen ungleich verteilter Werte. Künftige Ergebnisse stehen nie im gesendeten Zustand.
- **Neustart des Servers.** Jede Veröffentlichung startet die Spielräume neu. Der Raum sichert sich höchstens alle zehn Sekunden (und nur einmal je Minute, solange sich an Kasse, Runde und Crew nichts ändert), danach geht die Fahrt weiter. In der Lobby schreibt er nichts. Das schont die kostenlose Stufe. Einsätze auf offenen Tischen werden dabei zurückgezahlt.
- **Keine Physik-Bibliothek.** Laufen, Springen und Schwimmen rechnen Browser und Server mit demselben Code. Das spart Ladezeit und hält beide Seiten gleich.
- **Keine Nachbearbeitung des Bildes.** Leuchten entsteht aus Lichtflecken, der dunkle Rand aus CSS. So bleiben schwache Geräte flüssig.
- **Sprachchat** läuft direkt zwischen den Geräten. In strengen Netzen (manche Firmen, manche Mobilfunkanbieter) kommt ohne TURN-Server keine Sprachverbindung zustande. Ein eigener lässt sich über `VITE_TURN_URL`, `VITE_TURN_USER` und `VITE_TURN_PASS` eintragen.

## Spiel
- **Schlafen.** Wer 20 Sekunden nichts sendet oder den Tab länger als 10 Sekunden versteckt, schläft. Der Kapitän wechselt dann, und niemand muss auf die Person warten. Schläft die ganze Crew, steht die Uhr.
- **Uhr.** Die Zeit zeigt der Schiffsquerschnitt. Die Zahl darunter lässt sich mit „Zeit anzeigen“ abschalten, anfangs ist sie an.
- **Alle Mann!** zahlt im Schnitt 110 % zurück, geht aber nur einmal pro Runde und nur gemeinsam.
- **Bedienfelder als Schilder über dem Bild** (Hebel, Laden, Finale), damit sie auf dem Handy gut zu treffen sind.

## Ausbau zum Koop-Kasino (Version 3.230)
Vorgaben und Stand stehen in `ABSAUFEN-AUSBAU.md`.
- **Balance.** Alle Ziele und Messwerte stehen in `ABSAUFEN-BALANCE.md`, die Gründe unten unter „Balance“. Die drei Spielweisen sind Annahmen, echte Gruppen können abweichen.
- **Kanonenrad:** Perle zahlt ×11,8, damit alle drei Farben über 95 % zurückzahlen.
- **Münzwurf nur einstimmig.** Eine einzelne Person kann das Geld aller nicht verspielen. Wer die Münze verliert, ist trotzdem gerettet, nur mit leerer Kasse.
- **Hafenfenster gehen von überall auf.** So bleibt der Hafen mit Handy, Controller und eingeschränkter Beweglichkeit bedienbar. In 3D geht alles auch direkt am Ort.
- **Gelagerte Fahrten.** Der Server hebt Crew-Fahrten 30 Tage auf, dann werden sie gelöscht.
- **Kleidung, Medaillen, Album und Bestwerte** liegen auf dem Gerät. Ein Konto ist dafür nicht nötig.
- **Musik je Abschnitt** entsteht aus denselben Spuren mit anderem Tempo und anderer Mischung. Das hält den Download klein.
- **Verpfändete Teile** sind Teile des Taucheranzugs. „Milde Nachteile“ ersetzt das verdeckte Bild und das Rollen.

## Teil 2: Kasino zum Anfassen
- **Hallen übereinander, 14 m Abstand.** So bleiben Wasserstand, Aufzug und Wegeprüfung eine einzige Höhenrechnung, und es wird immer nur eine Halle gezeichnet.
- **Die Promenade sinkt zuerst.** Sie liegt unten und kostet am wenigsten Einsatz; die Crew startet in der neuesten Halle, damit jeder Abschnitt mit etwas Neuem beginnt.
- **Einsatzgrenze je Halle** 100, 70, 50 und 40 % der höchsten, je weiter unten. Untere Hallen sind ruhiger, aber nicht der bessere Weg zur Rechnung. „Alle Mann!“ steht nur in der neuesten Halle, weil dort die Crew zusammenkommt.
- **Eine Nachricht je Druck** (`tap`: Tisch, Knopf, Zähler). Der Server kennt für jeden Tisch dieselbe Liste von Knöpfen wie der Browser (`shared/spots.ts`), deshalb gibt es keine Bedienung, die nur im Bild existiert.
- **Einsätze zählen erst beim Start.** Bis dahin darf jede Person sie ändern. Gebucht wird genau einmal, wenn das Spiel beginnt.
- **Erster Vorschlag** am Bedienpult ist ein Zehntel der Rechnung, höchstens ein Viertel der Kasse. Danach gilt der letzte Betrag. „ALLES“ springt nach jedem Start zurück, damit niemand zweimal aus Versehen alles setzt.
- **Ziffern am Tisch tippen den Einsatz.** Die Taschen liegen dort auf Umschalt+1 und Umschalt+2.
- **Einfache Bedienung** steht auf „Automatisch“: an bei Touch, sonst aus.
- **Bewegungseffekte** sind der vorhandene Schalter „Weniger Wackeln“. Zwei Schalter für dasselbe hätten verwirrt.
- **Gäste kosten keine Leitung.** Wo ein unberührter Gast steht, rechnen alle Geräte aus Auslosung und Serveruhr aus. Erst wer angefasst wird, wird übertragen.
- **Personal lässt sich nicht tragen.** Sonst fehlte der Kartengeber am Tisch. Sechs Streiche in 25 Sekunden rufen die Türsteher.
- **Schlenkerkörper rechnet jedes Gerät selbst,** festgehalten an der Position vom Server. Das spart Datenverkehr und sieht überall ungefähr gleich aus.
- **Tragen höchstens 5 Sekunden,** vier Sprünge befreien, danach 2 Sekunden Schutz. So bleibt es ein Spaß und niemand kommt vom Spielen ab.
- **Musik wird weiter auf dem Gerät gerechnet,** jetzt in Stereo mit Flächenklang, größerem Hall und einer gemeinsamen Melodie für alle vier Hallen. Aufnahmen hätten mehrere MB Ladezeit gekostet.
- **Blubberstimmen** haben eine Silbe je Silbe im Text und eine eigene Tonhöhe je Person. Eine gelesene Stimme hätte einen fremden Dienst gebraucht.
- **Rückblick** sind kleine Bilder, die während der Runde nebenbei gezeichnet werden. Sie bleiben im Arbeitsspeicher der Seite und verschwinden mit ihr.
- **Bordkameraden** sind echte Figuren auf dem Server, zählen aber bei Rechnung, Lohn, Abstimmungen und Spielständen nicht mit. Sie setzen höchstens 2 % der Rechnung und nur an Tischen, die von allein zu Ende laufen. Sobald eine zweite Person kommt, gehen sie.
- **Spielwiese** ist eine Hausregel und kein eigener Spielmodus. So gibt es sie allein und für Crews, und alles darin ist derselbe Spielkern. Sie vergibt keine Erfolge, zählt keine Chips und speichert nichts.
- **BigInt nur für die Kasse.** Rechnungen enden bei 10^15, Einsätze sind durch die Kasse begrenzt. Nur das Ersparte einer langen Endlosfahrt kann darüber hinauswachsen.
- **Titelbild aus dem Spiel.** Der kurze Film in „Meine Spiele“ ist eine echte Szene, Bild für Bild aufgenommen. Er läuft nur, solange er zu sehen ist, und nicht bei „Weniger Bewegung“ oder Datensparmodus.

## App
- **Zugangscode.** Nur Einladungslinks mit gültigem Raumcode öffnen das Spiel ohne den vierstelligen Code der App. Alles andere bleibt geschützt.
- Das Spiel wird erst beim Öffnen geladen und gehört nicht zum Offline-Paket der App.
- **Meine Spiele.** Das Spiel steht dort ganz oben und ist auch ohne verbundenen PC da. `/games?filter=own` öffnet die Kategorie direkt.
- **Herunterladen ist freiwillig.** „Auf dem Gerät speichern“ legt die Spieldateien (etwa 9 MB) in einen eigenen Browser-Speicher, „Als eigenes Symbol“ nutzt das Installieren des Browsers. Eine EXE gibt es bewusst nicht.
- **Allein spielen** läuft mit demselben Spielkern direkt im Browser, ohne Server. Darum geht es nach dem Speichern auch ohne Internet. Bei Crews entscheidet weiterhin nur der Server.
- **Nur Querformat auf Handy und iPad.** Im Hochformat verdeckt ein Schild das Spiel. Android dreht nach einem Tipp selbst, Apple erlaubt das Webseiten nicht. Die Runde läuft hinter dem Schild weiter.
- **Controller** geht am Computer, Handy und iPad, auch in allen Menüs. Die Tastenhinweise passen sich an (Xbox oder PlayStation). Tastatur und Maus bleiben die Standardsteuerung.
- **Bild bricht ab.** Beendet der Browser die 3D-Grafik (meist auf Handys), baut das Spiel das Bild selbst neu auf: beim ersten Mal einfacher, beim zweiten Mal in einer Notstufe. Platz, Kasse und Runde bleiben. Das Gerät merkt sich die Stufe 7 Tage oder bis jemand die Grafik selbst wählt.
- **Android startet mit „Einfach“.** Die Grafiktreiber dort sind zu unterschiedlich. „Mittel“ und „Schön“ lassen sich in den Einstellungen wählen.
- **Grafik einzeln einstellbar (3.231).** Jeder Regler steht auf „Automatisch“ und folgt damit der Qualität; wer eine Qualität wählt, setzt Auflösung, Schatten, Effekte und Kanten darauf zurück, damit die Wahl immer sichtbar wirkt. Die Notstufe nach zwei Abstürzen bleibt sparsam, egal was eingestellt ist. Selbst senkt das Spiel die Auflösung nur, wenn Qualität und Auflösung auf „Automatisch“ stehen.
- **Website folgt `main`.** Jede Änderung wird nach bestandenen Tests veröffentlicht. Dabei starten die Spielräume kurz neu; laufende Fahrten gehen danach weiter.

### Aufträge und Erfolge
- **Angepasste Aufträge.** Eine Simulation mit den echten Tischen (`tests/quests.test.ts`, drei Personen, 5 Minuten) misst, wie oft jeder Auftrag gelingt. Was über 80 oder unter 10 % lag, wurde geändert: Rote Flut 2-mal statt einmal, Großzügig 150/170/180/200 %, Dicker Fisch 2 × 55 %, 3 × 30 %, 3 × 35 %, 3 × 40 %, Auf den Punkt 2-mal, Dauerdreher 60 %, Krake blank 50 %, Ohne Zögern 60 %, Rückenwind IV fünfmal mit je 5 %, Pechsträhne und Luft raus je 4 Verluste.
- **„Gewinn“ in Prozent** zählt alle Gewinne zusammen, ohne Verluste abzuziehen. So geht der Fortschritt nie zurück.
- **Zu kleine Einsätze** zählen bei Serien nicht und unterbrechen sie auch nicht. Niemand macht einer anderen Person die Serie mit 10 Chips kaputt.
- **Die Möwe** bringt die Hüte nach 40 Sekunden zurück und kommt manchmal ein zweites Mal. Nur so ist der geheime Erfolg möglich.
- **Gewonnene Chips** meldet das Gerät einmal beim Betreten, danach zählt der Server weiter.
- **Erfolge der App.** GameQuest wird auf dem PC aus echten Spielzeiten berechnet und lässt sich vom Browser aus nicht ergänzen. Der Trophäenraum zeigt die Erfolge aus ABSAUFEN! deshalb auf einer eigenen Karte, ohne XP.

### Räume und Spielstände
- **Versiegelt statt nur signiert.** Der Server verschlüsselt jeden Spielstand (AES-GCM). So lässt er sich nicht ändern, und niemand liest daraus kommende Ereignisse. Den Schlüssel legt der Dienst beim ersten Mal selbst an. Wer lieber einen eigenen will, setzt `ABSAUFEN_SAVE_KEY`.
- **Der Spielstand gehört der Person, die die Fahrt startet.** Auch wenn sie den Kapitänshut abgibt. Alle anderen merken sich nur ihren Platz und kommen zurück, sobald sie weiterfährt.
- **Gespeichert wird im Hafen und im Kapitänssaal.** Zusätzlich hebt der Server die laufende Fahrt 30 Tage auf. Ist sie dort noch da, gilt immer sie und nicht die ältere Datei.
- **Allein gespielte Fahrten** versiegelt das Gerät mit einem eigenen Schlüssel. Er reist im verschlüsselten Konto mit. Ein Online-Raum nimmt solche Fahrten nicht an, denn dort hat kein Server mitgerechnet.
- **Schwer und Extrem.** Nur die Rechnung steigt schneller. Tischlimits, Löhne und Vorschuss richten sich nach der Rechnung ohne diesen Aufschlag. Sonst wüchse alles gleich mit und nichts würde schwerer.
- **Ohne Uhr.** Das Wasser steigt mit jedem Einsatz. Zu zweit ist das Schiff nach etwa 32 Einsätzen voll, zu sechst nach etwa 68. Beendet wird die Runde mit der Schlussglocke.
- **Entfernte Personen** erkennt der Raum am Platz-Ausweis und an einer Zufallsnummer des Browsers. Wer den Browser wechselt, kommt mit dem Link wieder herein. Dagegen hilft „Raum abschließen“.
- **Seiten mit altem Stand** lehnt der Server ab und bittet um Neuladen. So spielen nie zwei Fassungen miteinander.
- **Fahrten aus der ersten Fassung** (vor dem Ausbau) haben noch keine Abschnitte und passen nicht zu den neuen Regeln. Sie enden mit einem klaren Hinweis, Kleidung und Einstellungen bleiben.

### Figuren und Gesten
- **Gesicht, Hände und Füße** sind eigene Fächer in der Kleiderkiste. So lässt sich eine Brille mit jedem Hut tragen.
- **Gekaufte Kleidung gehört dem Profil,** nicht dem Raum. Sie bleibt auch nach einer verlorenen Fahrt und in anderen Räumen. Weil sie nur gut aussieht, prüft der Server beim Anziehen nur, ob es das Teil gibt. Marken zieht er beim Kauf selbst ab.
- **Die neuen Teile werden nachgeladen.** Beim Start fehlen sie für einen Augenblick, dafür lädt das Spiel schneller.
- **Gesten zu zweit** klappen, wenn beide innerhalb weniger Sekunden dieselbe wählen und höchstens 2,2 m auseinanderstehen. Schere, Stein, Papier lost der Server aus, damit niemand schummeln kann.
- **Hinfallen** dauert höchstens 3,5 Sekunden. Nach 0,7 Sekunden hilft Springen oder Benutzen beim Aufstehen.
- **Gestenfeld statt Rad.** 21 Felder in einem Kreis wären auf dem Handy zu klein.

### Ton, Stimmen und Tagesbericht
- **Eine Bordband statt Aufnahmen.** Das Spiel spielt seine zehn Themen selbst, Ton für Ton. So kann die Musik in der letzten Minute dichter werden, und der Start braucht 2 MB weniger.
- **Das Bordblatt** zählt nur, was am Tisch und bei Jobs wirklich gebucht wurde. Ohne Kamera macht das Gerät beim größten Gewinn selbst ein Bild. Es bleibt im Arbeitsspeicher und verschwindet mit der nächsten Runde.
- **Der Raum wird still,** wenn jemand „ALLES“ setzt und das mindestens 15 % der Rechnung sind. Bei kleineren Beträgen wäre der Effekt nach drei Runden lästig.
- **Zuschauen** kann, wer im Boot sitzt, an der Glocke wartet, schläft oder das Kassenbuch öffnet. Wer losläuft, ist sofort wieder bei sich.
- **Offenes Mikrofon** sendet nur, solange wirklich jemand spricht. Es ist aus, bis man es selbst einschaltet.
- **Immer dieselbe Person ruft an.** Wählten beide gleichzeitig, blieb die Verbindung manchmal hängen. Kommt sie nicht zustande, versucht es das Spiel nach 6 Sekunden neu.

### Jobs, Ereignisse und Schiff
- **Beide Arten bringen gleich viel.** Gedrückthalten dauert 8 Sekunden, mit geübten Handgriffen geht es etwas schneller. So lohnt sich Geschick, und „Jobs einfach“ bleibt ein fairer Ersatz.
- **Der Server beurteilt jeden Handgriff.** Das Gerät schickt nur Taste und Zeitpunkt. Der Zeitpunkt zählt nur so weit zurück, wie eine langsame Leitung es erklärt.
- **Der Aufzug fährt immer weiter.** Steht jemand in der Tür, schiebt sie die Person sanft hinein oder hinaus. Dinge landen in der Kabine. Wer die Verbindung verliert, fährt mit und wacht am richtigen Deck auf.
- **Der Geheimraum liegt immer auf einer Galerie,** jede Runde woanders. Eine Kleinigkeit an der Wand verrät ihn. Die Wand bleibt nach dem ersten Drücken offen, deshalb kann niemand eingeschlossen werden. In der Truhe liegt eine Marke, ein Gegenstand oder der Lohn von zwei Jobs.
- **Das Wasser** kündigt sich 30 Sekunden vorher an und lässt immer mindestens vier Tische trocken.
- **Frau Muräne** kommt nur an trockene Tische, an denen einer allein gewinnen kann. Sie ändert keine Quote, sondern legt für einen guten Gewinn eine Marke dazu.
- **1.000 Schiffe je Abschnitt** prüft ein eigener Test auf Überschneidungen und Wege. Er fand Kisten, die eine Treppe neben dem Geheimraum versperrten.

### Oberfläche und Hilfen
- **Der Rundgang läuft allein auf dem eigenen Gerät,** mit kleiner Rechnung und gut gefüllter Kasse. Er zählt nicht für Spielstände und Erfolge, damit ihn niemand zum Sammeln nutzt.
- **Schritte überspringt man mit der Rücktaste** oder im Menü, weil die Maus beim Laufen im Bild gefangen ist.
- **Die Karte verrät nur Gesehenes.** Tische erscheinen, sobald jemand aus der Crew in ihrer Nähe war, der Geheimraum erst nach dem Fund.
- **Große Schrift wächst nur, soweit der Bildschirm Platz hat.** Die Knöpfe für Finger behalten ihre Größe, sonst würden sie sich überdecken.
- **Doppelt belegte Tasten tauschen,** statt eine Aktion ohne Taste zu lassen.
- **ABSAUFEN!, Schriften:** Lateinische Sonderbuchstaben und Kyrillisch lädt der Browser erst, wenn ein Text sie braucht; Japanisch, Koreanisch und Chinesisch nur in der gewählten Sprache, weil sich ihre Zeichen überschneiden. So bleibt das Startpaket klein. Seltene Zeichen in Namen zeigt die Schrift des Geräts.
- **ABSAUFEN!, Sprache beim ersten Start:** Spricht der Browser eine der zwölf Sprachen, die nur das Spiel hat, startet das Spiel darin; sonst gilt die Sprache der Website. In den Einstellungen lässt sie sich immer ändern.

### Balance
- **Der Joblohn sinkt mit jedem Job einer Runde um 27 %.** Vorher konnten drei Personen jede Rechnung allein mit Arbeit bezahlen, das wäre ein sicherer Sieg gewesen. Zu Beginn der nächsten Runde gilt wieder der volle Lohn, und das Schild am Job nennt immer den Betrag, der wirklich gebucht wird.
- **Wer fast pleite ist, bekommt mindestens ein Fünftel des vollen Lohns,** damit in höchstens einer Minute wieder ein sinnvoller Einsatz in der Kasse liegt.
- **Belohnungen aus Ereignissen und dem Geheimraum** haben einen eigenen festen Satz und ermüden nicht, sonst wären sie am Ende einer Runde wertlos.
- **Anzugteile decken je nach Größe der Crew unterschiedlich viel.** Sechs Personen haben achtzehn Teile; mit festen Werten hätten sie damit mehrere Rechnungen geschenkt bekommen.
- **„Rote Flut“ verlangt 12 statt 10 % der Rechnung je Gewinn,** weil der Auftrag sonst in über 80 % der Runden gelang. „Dicker Fisch IV“ (45 statt 40 % je Einsatz) und „Großzügig IV“ (185 statt 200 %) passen mit den neuen Löhnen wieder zu ihrer Stufe.
- **Schwer und Extrem treffen vorsichtige Crews härter** als „halb so oft“ und „ein Viertel“, große Crews etwas weniger. Die Steigerung der Rechnungen gibt der Auftrag vor (×1,15 und ×1,3), und eigene Sonderwerte je Spielweise wären nicht ehrlich.
- **Die Frage bei der Harpune nennt genau den Betrag, der danach gebucht wird.** Vorher rechneten Anzeige und Server getrennt.

### Laden, Speichern, Schutz
- **Modelle liegen gepackt vor** (`pack.mjs`, gzip), und die Räume der Abschnitte 2 bis 4 kommen nach dem Start im Hintergrund. So sinkt der Start von 10,5 auf 5,8 MB. Kommt ein Raum nicht an, ist das Schiff trotzdem begehbar und ergänzt sich beim nächsten Versuch.
- **Unsichtbare Zeichen in Namen und Chat werden entfernt,** weil sich damit fremde Namen nachahmen oder Texte umdrehen ließen.
- **Eine Rechnung, die nur der Rettungsring gedeckt hat, zählt nicht als geschafft.**
- **Controller:** Steht in der nächsten Zeile nichts genau darunter, springt die Auswahl zum nächstgelegenen Knopf dieser Zeile. Vorher war der Laden so nicht zu bedienen.

### Film, Hafen und Musik (3.252)
- **Der Film ist mit dem Spiel selbst aufgenommen** (`absaufen-assets/film/`), Bild für Bild mit angehaltener Uhr. So zeigt er genau das, was man danach spielt, und kostet nichts.
- **Im Video stehen keine Erklärtexte,** nur die Aufschriften der Tische. Texte, Beispielkasse und Knöpfe liegen darüber. So reicht eine Datei für alle 14 Sprachen, und jede Vorlesehilfe kommt an die Texte.
- **Der Film kommt vor dem ersten Spiel von selbst, danach nur über „Worum geht es?“.** Überspringen geht jederzeit.
- **Der Film wird als Ganzes geladen und aus dem Speicher gespielt,** schon während im Menü der Name getippt wird. Der Server der Website schickt keine Teilstücke von Dateien, und ohne die spielen iPhone und iPad kein Video. Kommt er in 12 Sekunden nicht, erscheinen die Texte über einem Standbild.
- **Vorgelesen wird nur mit Stimmen, die auf dem Gerät liegen.** Andere Browserstimmen schicken den Text an fremde Server.
- **Der Film fehlt im Paket „Auf dem Gerät speichern“** (6,4 MB für einmal Ansehen). Ohne Netz erscheinen seine Texte über einem Standbild.
- **Der Hafen hat drei nummerierte Schritte:** Auftrag, Einkaufen, Einsteigen. Alles Freiwillige steht darunter, und „Einsteigen“ ist in jedem Fenster sichtbar.
- **Die Musik spielt jetzt mit aufgenommenen Einzeltönen** (1,6 MB, FluidR3, MIT-Lizenz). Das ersetzt die beiden früheren Entscheidungen zur rein gerechneten Musik: Der Klang war zu dünn. Die Stücke bleiben eigene und werden weiter im Spiel gespielt, deshalb werden sie in der letzten Minute dichter. Bis die Töne geladen sind, springt der gerechnete Klang ein.
- **Kantenglättung auf Handys und Tablets auch bei niedriger Stufe,** weil gerade das große Boot sonst zackig aussah.

### Fünf Spielstände (3.252)
- **Jede Fahrt hat einen festen Platz,** statt dass man beim Speichern einen Platz auswählt. So überschreibt niemand aus Versehen eine alte Fahrt.
- **„Jetzt speichern“ geht auch mitten in der Runde:** Der Server legt den Stand sofort ab und bestätigt erst danach. Nur wer die Fahrt gestartet hat, kann das, höchstens alle zwei Sekunden.
- **Zurückladen gibt es nicht:** Eine Fahrt geht dort weiter, wo sie zuletzt war. Sonst ließe sich jeder verlorene Einsatz durch Neuladen ungeschehen machen.
- **Sind alle fünf Plätze belegt,** muss man selbst eine Fahrt löschen. Das Spiel löscht keine von allein.

## Teil 3: Sichtfehler

- **Flache Tische werden geneigt statt tiefergelegt,** weil man sonst bei gleicher Augenhöhe weiter nach unten schauen müsste und die Hände das Feld verdecken würden.
- **Höchstens vier Tischnamen auf einmal,** die angeschauten und nächsten zuerst: Mehr lässt sich nicht ohne Überlappen lesen.
- **Die Hallen behalten ihr Außenmaß** (40 × 30 m); eigene Grundrisse entstehen durch Trennwände, runde Ecken und bewegte Böden. So bleiben Aufzug, Wasser und Speicherstände unverändert.
- **Dampfdüsen blasen beim Drauftreten**, nicht nach Uhr: Das bleibt für alle im Raum gleich und vorhersehbar.
- **Die Grotte ersetzt den Kapitänssaal** an derselben Stelle, so bleiben Münzwurf, Enden und Speicherstände unverändert.
- **Nach dem Hebel vergehen vier Sekunden**, bevor es weitergeht, sonst sieht niemand die Waage kippen.
- **Die Knöpfe am Bildschirm bleiben** neben den Bodenknöpfen, damit Handy und Controller ohne Laufen entscheiden können.
- **Das Viertel wird im Code gebaut** (`client/engine/quarter.ts`) aus denselben Maßen wie die Wände des Servers, damit Bild und Kollision nicht auseinanderlaufen.
- **Die Häuser sind an Farbe und Dachzeichen zu erkennen** (Buch, Beutel, Hut, Zahnrad) und brauchen keine Schilder in 14 Sprachen.
- **Die Möwe würfelt nicht:** Sie kommt in festem Takt, damit sie die Reihenfolge der Zufallszahlen für Karten und Räder nicht verschiebt.
- **Andenken** sind die gekaufte Kleidung und die getragenen Gegenstände; ein eigenes Regal dafür gibt es nicht.
- **Die Regeltafel kommt durch Hinschauen,** nicht erst durch Zielen mit dem Fadenkreuz, damit es auch mit der einfachen Bedienung am Handy klappt.
- **Die große Anzeige ersetzt während des Spiels das Tischschild,** weil beides übereinander unlesbar ist.
- **Die Anzeige zeigt nur Bekanntes** (Einsatz, Faktoren, gebuchte Auszahlung), nie ein noch nicht gezogenes Ergebnis.
- **Auf den Tisch hauen ist der normale Schubser ohne Person davor:** keine neue Taste, geht mit Maus, Handy und Controller. Jubeln und Wegschubsen gab es schon.
