# Wissen des Nexus-Assistenten

Format: Jeder Abschnitt beginnt mit „## Titel“. Eine Zeile „Seite: /pfad“ verknüpft ihn mit einer Seite der App, „Stichworte:“ hilft der Suche. Diese Datei ist die Quelle für den lokalen Assistenten und für Claude. Stand: Version 2.18.

## Was ist der Nexus Gaming Hub?
Stichworte: überblick app was kann programm begleiter companion webseite
Der Nexus Gaming Hub besteht aus drei Teilen:
- **Begleiter (Companion)** auf dem Windows-PC: eine EXE ohne Installation. Er startet Spiele und Programme, spielt Sounds ab, misst den PC, führt Automatisierungen aus und liefert die Web-App aus.
- **Web-App** für Handy, Tablet und PC: dieselbe Oberfläche überall, als Seite vom PC (im WLAN `http://<PC-IP>:8787`) oder als feste Webseite `https://nilshenke-ops.github.io/pc-game-launcher-ultimate`.
- **Relay** (optional): ein eigener Server für den Zugriff von unterwegs.
Alle Daten liegen auf dem PC. Keine Telemetrie, keine Werbung, kein Konto.

## Home / Dashboard
Seite: /
Stichworte: start übersicht widgets layout dashboard startseite home schnellstart notizen uhr erste schritte leiste untere leiste navigation anpassen
Die Startseite zeigt Widgets: laufendes Spiel, Favoriten, Quick Actions, PC-Werte, Soundboard, eigene Widgets und Plugin-Widgets, außerdem Schnellstart (große Kacheln zu Deck, Backlog, Assistent …; im „Anpassen“-Modus wählbar), Uhr & Datum, Notizen (nur auf dem Gerät), „Als Nächstes spielen“ (aus dem Backlog), „Mein Status“, „Termine“ (aus dem Kalender) und „Erste Schritte“. Ohne PC-Verbindung zeigt Home nur, was ohne PC funktioniert, und darunter, wie viele Widgets mit dem PC dazukommen. „Anpassen“ oben rechts: Widgets verschieben, Größe ändern, aus- und einblenden – geht auch ohne PC. Weitere Layouts (Handy und Desktop getrennt): Einstellungen → Design & Layout. Ein Profil kann ein Layout mitbringen. Untere Leiste am Handy: bis zu 4 eigene Bereiche plus „Mehr“; ändern durch langes Drücken auf die Leiste oder „Mehr“ → „Leiste anpassen“. „Verbinden“ steht nur in der Leiste, solange kein PC gekoppelt ist – danach zeigt der Punkt oben den Verbindungsstatus. Ohne PC zeigt eine schmale Leiste oben „Offline – kein PC verbunden“ und wie viele Änderungen auf den PC warten („Anzeigen“ öffnet die Liste); antippen klappt Details auf.

## Kalender
Seite: /calendar
Stichworte: kalender termin termine raid turnier lan party release erinnerung datum wiederholen ics google apple outlook
Gaming-Kalender: Raids, Turniere, LAN-Partys, Releases. „Neuer Termin“: Titel, ganztägig oder mit Uhrzeit und Dauer, Wiederholen (täglich, wöchentlich, monatlich, optional bis zu einem Datum), Erinnerung (zum Beginn bis 1 Tag vorher), Spiel (dann hat der Termin einen Start-Knopf), Farbe, Notiz. Monatsansicht, Tagesliste und „Demnächst“. Funktioniert ohne PC: Termine werden auf dem Gerät gespeichert und beim Verbinden übertragen; gespeichert auf dem PC, also auf allen Geräten gleich. Erinnerungen: der PC meldet sie als Benachrichtigung (auch in der App); auf dem Handy erscheinen sie, solange die App offen ist – auch ohne PC („Hinweise erlauben“ unter „Mehr“). Export/Import als .ics für Google-, Apple- oder Outlook-Kalender. Wöchentliche Termine bleiben über die Zeitumstellung zur selben Uhrzeit. Ändern braucht das Recht „Verwalten“.

## Dateien
Seite: /files
Stichworte: datei dateien übertragen senden schicken teilen upload download handy pc austausch ordner bild clip config offline behalten
Dateien zwischen Handy und PC über einen Austausch-Ordner am PC (Windows: Downloads\Nexus Gaming Hub). „An den PC senden“ (mehrere Dateien, höchstens 200 MB pro Datei); ohne PC heißt der Knopf „Zum Senden vormerken“ – die Datei wartet auf dem Gerät (höchstens 500 MB zusammen) und wird beim Verbinden automatisch gesendet. „Auf dem PC“ zeigt den Ordner: Pfeil = aufs Gerät holen (am Handy über „Teilen“), Stecknadel = auf dem Gerät behalten (öffnet dann auch ohne PC), Papierkorb = am PC löschen. „Ordner am PC öffnen“ öffnet ihn im Explorer. Der PC öffnet oder startet empfangene Dateien nie selbst; unter Windows sind sie als „aus dem Internet“ markiert. Braucht das Recht „Verwalten“.

## Aufnahmen (Screenshots und Clips)
Seite: /captures
Stichworte: aufnahmen screenshot screenshots clip clips video replay galerie bilder obs nvidia game bar steam favorit schlagwort papierkorb
Alle Screenshots und Clips vom PC an einem Ort: Windows-Bildschirmfotos, Xbox Game Bar (Videos\Captures), Steam-Screenshots, NVIDIA (Videos\<Spiel>, nur Dateien erkannter Spiele – private Videos bleiben verborgen) und OBS (der Ordner kommt automatisch dazu, sobald OBS etwas speichert). Eigene Ordner am PC unter „Ordner“ hinzufügen. Filter Screenshots/Clips/Favoriten, Gruppen nach Spiel, Tag oder Ordner, Suche nach Name, Spiel und Schlagwort. Antippen öffnet das Bild bzw. lädt den Clip (bis 300 MB), „Aufs Gerät“ speichert ihn am Handy, „Papierkorb“ verschiebt ihn am PC in den Papierkorb (wiederherstellbar). Ohne PC: Liste und bereits gesehene Vorschaubilder bleiben auf dem Gerät; Favoriten und Schlagwörter werden vorgemerkt. Vorschaubilder liefert Windows selbst.

## Speicher & Updates
Seite: /storage
Stichworte: speicher speicherplatz festplatte ssd laufwerk voll größe spiel groß update updates patch ausstehend steam reparieren
Laufwerke mit freiem Platz, Größe jedes Spiels und Update-Stand. Steam meldet Größe und Update-Stand selbst (Aktuell, Update ausstehend mit Download-Größe, Wird aktualisiert, Pausiert, Dateien fehlen/beschädigt). Epic, EA und andere geben keinen lesbaren Update-Stand preis – dort steht ehrlich „Update-Stand unbekannt“. „Spielgrößen berechnen“ zählt die übrigen Ordner. Aktualisieren und Deinstallieren im jeweiligen Launcher. Ohne PC siehst du den letzten Stand.

## Läuft das auf meinem PC? (Kompatibilität)
Seite: /games
Stichworte: kompatibel kompatibilität läuft systemanforderungen mindestanforderungen empfohlen anforderungen hardware reicht mein pc kaufen
Bei Steam-Spielen (Spiel bearbeiten → „Läuft das auf meinem PC?“) und auf der Wunschliste im Deal Radar: Der PC fragt einmal den Steam-Shop nach den Systemanforderungen (Mindestens/Empfohlen) und vergleicht sie mit deinem PC. Automatisch bewertet werden nur Zahlen: Arbeitsspeicher, freier Speicherplatz und Grafikspeicher. Prozessor und Grafikkarte stehen daneben zum selbst Vergleichen – Namen lassen sich nicht zuverlässig einstufen. Das Ergebnis bleibt auf dem Gerät (auch ohne PC sichtbar) und am PC 7 Tage gespeichert.

## Installieren und Deinstallieren (Windows)
Seite: /settings
Stichworte: installieren installation setup startmenü desktop symbol deinstallieren entfernen apps features programme autostart smartscreen
Am PC: Einstellungen → Installation & Autostart → „Installieren“. Das Programm kommt nach %LOCALAPPDATA%\Programs\Nexus Gaming Hub, bekommt einen Startmenü-Eintrag (optional Desktop-Symbol), startet auf Wunsch mit Windows und erscheint in „Apps & Features“ – ohne Administrator. Danach startet es aus dem neuen Ordner neu; die heruntergeladene Datei kann gelöscht werden. Deinstallieren: dort oder in Windows unter „Apps & Features“ → Nexus Gaming Hub → Deinstallieren; Einstellungen und Daten bleiben, außer man wählt „auch Daten löschen“. Updates funktionieren wie vorher. Ohne Code-Signatur zeigt Windows beim ersten Start evtl. „Der Computer wurde durch Windows geschützt“ → „Weitere Informationen“ → „Trotzdem ausführen“.

## Spielstart-Animation, bewegter Hintergrund, Übergänge, Atmosphären
Seite: /settings?s=design
Stichworte: ladebildschirm loading screen startanimation animation spielstart kino cinematic vorlage neon portal cyberpunk hologramm galaxie glitch hintergrund bewegt animiert partikel sterne raster übergang übergänge atmosphäre theme fire ice space glass
Einstellungen → Design & Layout. „Spielstart-Animation“: Ladebildschirm beim Spielstart an/aus, 8 Vorlagen, Dauer 1–8 s oder Schnellmodus (1,2 s), eigener Text, Bild des Spiels, „Vorschau“ (startet nichts). Der Startbefehl geht sofort an den PC; Antippen oder Esc überspringt. „Läuft auf dem PC“ steht erst da, wenn der PC das Spiel erkennt. „Bewegter Hintergrund“ (Partikel, Sternenflug, Neon-Raster, Wellen, Funken, Eiskristalle) mit Tempo, Menge, Deckkraft; „Seitenübergänge“ mit Dauer. Atmosphären (Cyberpunk, Neon, Space, Ice, Fire, Fantasy, Retro Arcade, Minimal Dark, Glass, Mono) stehen bei den Themes und setzen Farben, Hintergrund und Ladebildschirm zusammen. Bei „Animationen reduzieren“ oder leichter Darstellung: Standbild. Funktioniert ohne PC.

## Spiele automatisch in der Bibliothek (Steam, Epic, EA, Xbox)
Seite: /games
Stichworte: bibliothek leer keine spiele automatisch hinzufügen installiert erkannt einlesen abgleichen steam epic ea xbox game pass microsoft store xboxgames verknüpfen
Installierte Spiele kommen von selbst in die Bibliothek: Steam, Epic Games, EA app und die Xbox-App (Ordner „XboxGames“ auf allen Laufwerken, auch eigene Ordner aus der Xbox-App). Der PC gleicht kurz nach dem Start und danach alle 10 Minuten ab; deinstallierte Spiele, die so hinzugekommen sind, verschwinden wieder. Ein selbst entferntes Spiel kommt nicht wieder. „Jetzt abgleichen“ (bei leerer Bibliothek) gleicht sofort ab. Die Verknüpfungen sind einmal automatisch eingeschaltet und lassen sich unter Spiele → Steam / Epic / EA / Xbox einzeln ausschalten. Gestartet wird über den jeweiligen Launcher bzw. Windows. Nicht erkannt: ältere Microsoft-Store-Spiele ohne „XboxGames“-Ordner, Spiele anderer Launcher (z. B. Ubisoft, GOG) – die fügst du unter „Hinzufügen“ hinzu („Auf dem PC gefunden“ oder „Datei freigeben“).

## Bibliothek: Raster, Liste, Holo
Seite: /games
Stichworte: ansicht holo hologramm karussell liste raster kacheln bibliothek spiele ansicht wechseln viele spiele
Oben bei den Spielen: „Raster“, „Liste“ oder „Holo“. Holo zeigt das gewählte Spiel groß in der Mitte mit Spielzeit und letztem Start (nur was der PC erfasst hat); weiter mit Pfeiltasten, Wischen, Mausrad, Schieberegler oder Tipp auf ein Nachbarspiel; Tipp auf die Mitte oder „Spielen“ startet. Die Ansicht bleibt gespeichert. Bei sehr vielen Spielen lädt Raster/Liste beim Scrollen nach.

## Meine Spiele
Seite: /meine-spiele
Stichworte: meine spiele absaufen gezeitenwerk nullpegel minispiele aim trainer kahoot browserspiele
Alle Spiele, die direkt hier laufen, auf einer Seite: ABSAUFEN!, Gezeitenwerk, Nullpegel, die Minispiele, der Aim-Trainer und Kahoot.

## Spiel deinstallieren
Seite: /games
Stichworte: deinstallieren entfernen löschen spiel uninstall platz
Bibliothek → beim Spiel auf „Bearbeiten“ → „Deinstallieren“. Am PC öffnet sich Steam oder das Deinstallationsprogramm und fragt dort noch einmal nach. „Nur aus der Liste nehmen“ entfernt den Eintrag und lässt das Spiel installiert.

## Dashboard
Seite: /dashboard
Stichworte: dashboard startseite widgets übersicht
Das Dashboard mit allen Widgets ist die Startseite.

## Musik-Visualizer und HUD-Layouts
Seite: /overlay-settings
Stichworte: musik visualizer equalizer spektrum balken welle kreis ton audio hud layout overlay anordnung speichern ranked streaming wechseln
Musik-Visualizer: als Widget auf dem Home-Bildschirm („Anpassen“) oder im Overlay hinzufügen. Er bewegt sich nur zu echtem Ton – Quelle wählen: „PC-Ton teilen“ (am PC in Chrome/Edge „Gesamter Bildschirm“ und „Systemaudio teilen“ ankreuzen), „Mikrofon“ oder „Audiodatei“. Nichts wird aufgenommen oder gesendet. HUD-Layouts: Overlay & Aufnahme → Overlay-Inhalt → „HUD-Layouts“: aktuelle Anordnung unter einem Namen speichern (bis 10) und später mit „Anwenden“ wechseln.

## Icon-Werkstatt
Seite: /games
Stichworte: icon werkstatt eigenes icon logo cover gestalten erstellen bild symbol emoji rahmen form kreis sechseck deck taste gamer-pass bild
Eigene Icons (1:1) und Cover (2:3) gestalten: bei einem Spiel oder Programm „Bearbeiten“ → Zauberstab-Knopf neben dem Cover; beim Deck unter „Bild“ → „In der Icon-Werkstatt gestalten“; im Gamer-Pass „Bild gestalten“. Vorlagen (Neon, Retro, Minimal, Gold, Ice, Fire), Symbol (bis 3 Zeichen oder Emoji) oder eigenes Bild mit Zoom, Form, Farben, Verlauf, Rand, Muster, Leuchten. „Übernehmen“ oder „Als Bild speichern“. Eigene Bilder werden im Browser neu gezeichnet (keine Metadaten, kein SVG). Ein eigenes Icon hat Vorrang vor dem Marken-Logo.

## Private Lobby (noch nicht verfügbar)
Seite: /help
Stichworte: lobby party freunde einladen gemeinsam spielen gruppe chat mehrspieler private lobby
Eine private Lobby mit Freunden gibt es noch nicht – dafür braucht es einen eigenen Server im Internet, der Räume und Einladungen zwischen verschiedenen Personen verwaltet. Nexus hat bewusst keinen fremden Server: alles läuft auf deinem PC und deinen Geräten. Zum gemeinsamen Spielen nutze vorerst Discord oder die Party-Funktion von Steam/Xbox.

## PC sperren, Energiesparen, Neustart, Herunterfahren
Seite: /monitor
Stichworte: herunterfahren ausschalten neustart neu starten sperren energiesparen ruhezustand standby pc aus shutdown restart lock sleep handy fernbedienung abbrechen
Vom Handy: Home → „Anpassen“ → Widget „PC-Energie“, oder PC Monitor → „Energie“, oder eine Deck-Taste („PC sperren / ausschalten“). „Sperren“ geht sofort für jedes Gerät, das Spiele starten darf. Energiesparen, Neustart und Herunterfahren fragen vorher; Neustart/Herunterfahren wahlweise sofort oder in 30 s bis 10 min – bis dahin auf jedem Gerät mit „Abbrechen“ zu stoppen. Gekoppelte Handys dürfen das von selbst; wegnehmen kann man es am PC → Geräte → dein Handy → „PC ausschalten“. Geht nur, wenn der PC verbunden ist (wird nie für später gespeichert). Nur mit dem Windows-Begleiter.

## Hardware-Inventar
Seite: /inventory
Stichworte: hardware inventar geräte treiber treiberversion grafikkarte gpu cpu prozessor ram arbeitsspeicher monitor bildschirm laufwerk festplatte headset mikrofon controller maus tastatur netzwerk adapter usb
System → Hardware-Inventar. Zeigt, was der PC selbst auslesen kann: Prozessor, Arbeitsspeicher, Grafikkarte mit Treiberversion und -datum, Audio-Ausgänge und Mikrofone (Headsets am Namen erkannt), Controller mit Akku, Tastaturen und Mäuse (Hersteller, VID/PID), Monitore, Laufwerke mit freiem Platz und Netzwerkadapter. Was nicht lesbar ist, steht mit Grund da (z. B. sonstige USB-Geräte werden noch nicht erfasst). „Neu einlesen“ fragt den PC erneut; ohne PC wird der letzte Stand mit Datum gezeigt. Testton/Mikrofon-Test im Audio Center, Controller-Test unter Controller & RGB. Ist der Grafiktreiber älter als etwa 6 Monate, steht unter der Grafikkarte ein Hinweis mit Link zur Download-Seite des Herstellers (NVIDIA, AMD, Intel); ob es wirklich einen neueren gibt, kann der PC nicht auslesen. Es wird kein Treiber installiert und nichts geändert.

## Fehlerberichte pro Spiel
Seite: /crashes
Stichworte: absturz abstürze crash crashes fehler fehlerbericht absturzbericht spiel stürzt ab hängt reagiert nicht ausnahmecode modul treiber exportieren vergleichen
System → Fehlerberichte. Nach einem Spiel prüft der PC, ob Windows einen Absturzbericht (Windows-Fehlerberichterstattung) für das Programm des Spiels geschrieben hat, oder ob das Spiel weniger als 2 Minuten lief – dann legt er einen Bericht an und schickt eine Benachrichtigung. Inhalt: Windows-Bericht (Fehlerbaustein, Ausnahmecode, Version), Spielversion, letzter Start, Gaming-Profil, System (Prozessor, Grafiktreiber), Änderungen kurz davor (Mods, Tresor, Profilwechsel). „Mögliche Ursachen“ sind immer Vermutungen mit Begründung. „Bericht erstellen“ macht einen Bericht zur letzten Sitzung eines Spiels; zwei Berichte ankreuzen → „Vergleichen“; „Als Text exportieren“ wahlweise ohne Benutzername, PC-Name und E-Mail. Nichts wird hochgeladen.

## Spiele auf ein anderes Laufwerk verschieben
Seite: /move
Stichworte: verschieben umziehen laufwerk festplatte ssd wechseln platz frei machen steam bibliothek kopieren anderes laufwerk installationsordner
System → Spiele verschieben → Spiel wählen. Zuerst steht der offizielle Weg des Launchers (Steam: Eigenschaften → Installierte Dateien → „Installationsordner verschieben“; Xbox-App: Verwalten → Dateien → Verschieben; Epic: neu installieren oder Ordner kopieren und „Überprüfen“). Für Steam-Spiele gibt es zusätzlich den Assistenten: Ziel = Steam-Bibliothek auf einem anderen Laufwerk (in Steam: Einstellungen → Speicher → „Laufwerk hinzufügen“), Prüfungen (vollständig installiert, Spiel läuft nicht, genug Platz + 1 GB Reserve, keine Verknüpfungen) → „Umzug vorbereiten“ → „Kopieren starten“ (jede Datei mit SHA-256 geprüft, anhalten/fortsetzen möglich) → Steam ganz schließen → „Umstellen“ → Spiel in Steam starten → „Funktioniert – Original löschen“. Bis dahin „Rückgängig“/„Abbrechen“ (Original bleibt immer). Ändert sich das Spiel nach dem Kopieren (Update), muss erst „Fortsetzen“ abgleichen. Ohne PC lässt sich ein Umzug nur vorbereiten.

## Kahoot beitreten
Seite: /kahoot
Stichworte: kahoot quiz pin spiel pin beitreten join schule klasse
Spielbegleiter → Kahoot beitreten. Spiel-PIN eingeben und „Beitreten“ antippen: Kahoot öffnet sich direkt in der Seite (Vollbild, oben „Schließen“), dort nur noch den Namen eingeben; „Lieber in neuem Tab öffnen“ geht auch. Gespielt wird ganz normal auf kahoot.it, Lösungen gibt es nicht. Direkt darunter auf derselben Seite (und als eigene Seite /kahoot/bots) gibt es Kahoot-Bots: Spiel-PIN eingeben, Namensart wählen (nummeriert mit Anzahl oder eigene Namen), Antworten einstellen – „Automatisch“: jeder Bot wählt bei jeder Quizfrage schnell zufällig eine Farbe; „Manuell“: alle Bots nehmen die gewählte Farbe Rot, Blau, Gelb oder Grün, änderbar auch während des Spiels ab der nächsten Frage –, dann treten die Bots dem Spiel bei und beantworten Quizfragen mit Farben (auch Richtig/Falsch). Andere Fragetypen (Texteingabe, Puzzle, Multiple-Choice mit mehreren Antworten …) beantworten sie nicht, und bei aktivem 2-Schritt-Beitritt können sie nicht beitreten.

## Spiele-Journal (Wo war ich?, Zielpfade, Sammlung, Story)
Seite: /journal
Stichworte: wo war ich noch mal erinnerung notizen tagebuch fortschritt zielpfad ziele etappen meilensteine belohnung vorlage archiv quest sammlung fund funde gegenstand geheimnis ort tags favoriten story kapitel figuren offene fragen spoiler spoilerfrei zusammenfassung
Spielbegleiter → Spiele-Journal. Funktioniert ohne PC: alles wird im Browser dieses Geräts gespeichert; ist der PC verbunden, wird mit seiner Kopie abgeglichen (andere Geräte sehen dasselbe, alles ist im PC-Backup). Oben zeigt ein Hinweis den Stand („Auf diesem Gerät gespeichert“, „Mit dem PC abgeglichen“, „… Änderungen nur hier“); antippen zeigt Details und Konflikt-Kopien (wurde ein Eintrag auf zwei Geräten geändert, gilt die neuere Änderung, die andere bleibt als Kopie auf dem PC und lässt sich wiederherstellen). Bereiche: „Wo war ich?“ – nach dem Spielen kurz notieren, was du gemacht hast, wo du bist und was als Nächstes kommt; beim nächsten Spielstart erscheint genau diese Notiz unten rechts (nur selbst Notiertes, nichts wird erraten), auch im Bearbeiten-Fenster des Spiels unter Spiele. „Zielpfade“ – eigene Etappen mit Belohnungen und Meilensteinen, Fortschritt aus den abgehakten Etappen, Vorlagen (Story, 100 %, Besser werden, Bauprojekt) und eigene Vorlagen, Archiv; ohne Druck (keine täglichen Pflichten, keine Fristen). „Sammlung“ – Quests, Gegenstände, Geheimnisse, Orte mit Status offen/gefunden/erledigt (Status antippen schaltet weiter), Tags, Bildern, Favoriten, Suche, Filter und Sortierung. „Story“ – eigene Zusammenfassung mit Kapiteln, Figuren und offenen Fragen; „Dein Stand“ wählen, die spoilerfreie Ansicht verdeckt alles danach und alles als Spoiler Markierte (antippen zum Zeigen). Jeder Eintrag kann mit anderen verknüpft werden (Wiki-Seite, Fund, Erinnerung …). Export/Import als JSON-Datei geht ohne PC. Bilder werden auf höchstens 1600 px verkleinert.

## Gaming-Wiki
Seite: /wiki
Stichworte: wiki seiten nachschlagen links verlinken rückverweise backlinks rezepte strategie boss notizen wissen versionen versionsgeschichte zusammenführen doppelt markdown
Spielbegleiter → Gaming-Wiki. Eigene Seiten, gespeichert auf diesem Gerät (ohne PC nutzbar) und mit dem PC abgeglichen. „Neue Seite“ → Titel und Text; [[Seitenname]] verlinkt eine andere Seite, [[Seitenname|Text]] mit eigenem Linktext. Gibt es die Seite noch nicht, ist der Link gestrichelt – antippen legt sie an. Unter jeder Seite stehen die Rückverweise (Seiten und Einträge, die hierher verlinken). Beim Bearbeiten wird automatisch gespeichert; der Text davor bleibt als Version (höchstens eine je 5 Minuten, die letzten 20) – „Versionen“ zeigt und stellt sie wieder her. Doppelte Titel erscheinen in der Übersicht mit „Zusammenführen“ (Texte werden angehängt, der alte Titel bleibt als „Auch bekannt als“, Links funktionieren weiter). Umbenennen hält Links heil: der alte Titel wird automatisch zu „Auch bekannt als“. Die Übersicht zeigt „Links ohne Ziel“ mit „Anlegen“. Export/Import aller Seiten als JSON, einzelne Seite „Als Markdown“.

## Welten & Bauen (Minecraft-Welten, Bauprojekte, Karten-Marker)
Seite: /worlds
Stichworte: minecraft welt welten koordinaten seed nether oberwelt umrechnen portal basis farm bauprojekt bauen material aufgaben fortschritt karte marker kartenmarker gebiet
Spielbegleiter → Welten & Bauen. Funktioniert ohne PC (im Browser gespeichert, mit dem PC abgeglichen). „Minecraft-Welten“: Name, Edition (Java/Bedrock/unbekannt), Version, Modus, Seed (nur wenn bekannt), Orte mit Dimension und X/Y/Z, Gruppen und Notizen; in der Detailansicht Nether ↔ Oberwelt umrechnen (Faktor 8 bei X und Z, Y bleibt), Abstand zwischen zwei Orten, Bauprojekte dieser Welt; Orte als CSV. Nexus liest keine Spielstände und zeichnet keine Karte. „Bauprojekte“: Welt verknüpfen, Status, Aufgaben (abhaken direkt in der Ansicht), Material (benötigt/vorhanden, was noch fehlt); der Fortschritt kommt nur aus den Aufgaben. Vorlagen Haus und Farm. „Karten-Marker“: Marker mit Gruppe, X/Y, erledigt; als Liste/Tabelle; auf einer Karte nur mit eigenem Kartenbild (Screenshot) – Stelle antippen setzt den Marker. Überall: Suche, Filter, Tabelle/Karten, Archiv, Duplizieren, Verknüpfen, Export/Import (JSON) und CSV.

## Builds & Technik (Builds, Mod-Sammlungen, Grafikvergleich, Steuerung)
Seite: /builds
Stichworte: build builds loadout ausrüstung klasse vergleichen mods modpack modliste versionen grafik grafikvergleich einstellungen screenshot schieber steuerung tastenbelegung controller lexikon offiziell
Spielbegleiter → Builds & Technik. „Builds“: frei wählbare Eigenschaften (Waffe, Talent …), Rolle, Modus, Notizen, Quelle, Favorit; Vorlagen (Waffen-Loadout, Charakter-Build, Fahrzeug-Setup); „Duplizieren“; „Mit anderem Build vergleichen“ zeigt Unterschiede (gelb) und nur bei einem vorhandene Werte. „Mod-Sammlungen“: Mods mit Version, Seite, Notiz und Status, den nur du setzt („Installiert (selbst markiert)“) – Nexus prüft nichts und lädt nichts herunter; Mods im Ordner am PC schalten: Seite Mods. „Grafikvergleich“: zwei eigene Screenshots mit Einstellungen, Schieber zum Vergleichen; FPS werden aus Bildern nie abgeleitet. „Steuerung“: Belegung je Gerät; „Offiziell“ nur mit Quelle, sonst „Eigene Angabe“.

## Freunde & Gruppe (Spieler-Karten, Was spielen wir?, Abstimmungen, Spieleabende, Teams, Turnier, Server)
Seite: /friends
Stichworte: freunde gruppe freundescode chat schreiben anrufen telefonieren sprachanruf stummschalten ohne cloud direkt verbinden online zuschauen einladen schach live spieler karte profil avatar plattform zusammen spielen crossplay abstimmung umfrage link antwort gamingabend spieleabend termin einladung zusage absage zeitzone team rollen aufstellung turnier bracket ko doppel gruppenphase jeder gegen jeden freilos server status minecraft steam
Spielbegleiter → Freunde & Gruppe. „Freunde online“: eigener Freundescode (6 Zeichen) und „Link teilen“; Freunde per Code oder Link hinzufügen (höchstens 20); grüner Punkt = online, dazu „Spielt Schach: … · Zug …“ mit „Zuschauen“ (live, als Zuschauer im Raum) und „Zu Schach einladen“ – beim Freund erscheint überall in der App eine Karte mit „Annehmen/Ablehnen“. Die Freundesliste steht auch in Schach (Start und Spielen › Online). Läuft über die Nexus-Cloud, die nur weiterleitet und nichts speichert; „Online sichtbar“ schaltet den eigenen Status ab. Freunde kann man zu allen Online-Spielen einladen, anschreiben und anrufen (Stummschalten, Ton aus, Auflegen). Ohne Cloud: „Ohne Cloud verbinden“ → „Einladung erstellen“, Link oder QR-Code schicken, der Freund schickt den Antwort-Code zurück, einfügen und „Verbinden“; dann laufen Chat, Anruf und Spiele direkt, solange beide Seiten offen sind (am sichersten im selben WLAN). „Automatisch direkt verbinden“ macht das ohne Codes, wenn beide es einschalten und die Cloud beim Verbinden erreichbar ist. Sonst alles privat und ohne PC nutzbar (Ausnahmen: Serverstatus und Kalender-Erinnerung brauchen den PC). „Spieler-Karten“: Name, Avatar, Plattformen, Spiele (von Hand – Nexus kennt die Bibliotheken der Freunde nicht), Genres, Modi, Rollen, Verfügbarkeit (freiwillig), Zeitzone; „Darf geteilt werden“ nur mit Zustimmung der Person; „Das bin ich“ für die eigene Karte. „Was spielen wir?“: Personen antippen → Spiele, die alle haben; gleiche Plattform zuerst; bei verschiedenen Plattformen gilt Crossplay nur mit Quelle (Reiter „Spiel-Fakten“), sonst „unbekannt“; fehlt das Spiel jemandem, wird das gesagt. „Abstimmungen“: Optionen, ein oder mehrere Antworten, Frist; „Einladungs-Link“ teilen, Freunde stimmen ab und schicken einen Antwort-Link zurück, den du öffnest oder einfügst (keine Live-Ansicht); „Schließen“ beendet, „Link zurückziehen“ macht alte Links ungültig. „Gaming-Abende“: Datum/Uhrzeit mit Zeitzone (Freunde sehen ihre Ortszeit), Spiele und Alternativen, Eingeladene mit Zusage/Vielleicht/Absage (per Antwort-Link oder selbst eintragen), Notizen, Regeln, Absage; „In den Gaming-Kalender“ (Erinnerung über den PC, ohne PC vorgemerkt), Kalenderdatei .ics; vergangene Abende unter „Vergangen“. „Teams“: frei definierbare Rollen, Spieler/Platzhalter, mehrere Aufstellungen, Vorlagen (Shooter, MMO, Survival, Rennen). „Turniere“: K.-o., Doppel-K.-o. (mit Verliererrunde und ggf. zweitem Finale), Gruppen + Finalrunde, Jeder gegen jeden; Teilnehmer, „Auslosen“, Spiel antippen → Ergebnis eintragen (kein Unentschieden im K.-o., außer mit gewähltem Sieger); Freilose laufen automatisch weiter; ändert sich ein früheres Ergebnis, werden spätere Ergebnisse, bei denen jetzt andere spielen, gemeldet und nicht gezählt; Export CSV/Datei, Drucken/PDF, Historie. Ohne Geld, ohne Wetten. „Server“: Adresse, Port, Spiel, Region, Tags; „Aktualisieren“ fragt den Status über den PC ab – nur Minecraft Java (Server List Ping) und Steam/Source (A2S); sonst „Unbekannt“.

## Medien (Fotomuseum, Erinnerungsbuch, Screenshots sortieren, Clip-Momente, Soundtracks)
Seite: /media
Stichworte: medien fotomuseum galerie screenshot screenshots bilder fotos vollbild sammlung album erinnerungsbuch zeitleiste timeline momente sortieren doppelte duplikate prüfsumme format dateigröße clip clips zeitstempel videolink youtube twitch soundtrack soundtracks musik komponist cover spotify
Spielbegleiter → Medien. Ohne PC nutzbar; nur Aufnahmen vom PC brauchen den PC. „Fotomuseum“: „Bilder importieren“ (vom Gerät; gespeichert wird eine Kopie mit höchstens 1600 px plus kleines Vorschaubild, das Original bleibt); Aufnahmedatum aus den Bilddaten (EXIF) oder dem Dateidatum, änderbar; Spiel, Kategorie, Tags, Favorit, Beschreibung, Aufnahmeeinstellungen; Ansichten Raster, Galerie, Vollbild (Pfeile, Wischen, Tasten ← →); Filter und Sortierung; „Sammlungen verwalten“ (eigene Alben, auch mit PC-Aufnahmen); das gleiche Bild zweimal wird erkannt und nachgefragt; „Ins Erinnerungsbuch“; verknüpfen mit Grafikvergleich, Erinnerungen und Clip-Momenten über „Bearbeiten“ → „Verknüpft mit“. „Erinnerungsbuch“: Einträge mit Titel, Datum, Spiel, Geschichte, Bildern, Medienlinks, Tags, Kategorie, Favorit, Archiv; Zeitleiste nach Jahr und Monat; „Aus „Wo war ich?““ übernimmt eine Notiz aus dem Spiele-Journal. „Sortieren“: Aufnahmen vom PC (nur aus den bekannten Aufnahme-Ordnern) und Bilder des Museums in einer Liste; sortieren nach Datum, Dateiname, Spiel, Größe; filtern nach Quelle, Art, Format, Dateigröße, Spiel, Kategorie, Sammlung, Tag, Favorit; Mehrfachauswahl → Favorit, Tag, Kategorie, Zur Sammlung, Ins Fotomuseum (PC nötig), Ins Erinnerungsbuch, Löschen (nur nach Bestätigung; PC-Dateien in den Papierkorb); „Doppelte finden“ vergleicht den Inhalt (SHA-256, für PC-Dateien am PC berechnet) – „Alle Kopien auswählen (älteste bleibt)“ wählt nur aus, gelöscht wird erst nach Bestätigung; Export als CSV oder JSON. „Clip-Momente“: Videolink oder Aufnahme vom PC, Zeitstempel (1:23, 1:02:03 oder Sekunden) mit Beschreibung, Tag und Favorit; bei YouTube, Twitch-Videos und direkten Videodateien öffnet der Link an der Stelle, andere Seiten am Anfang; PC-Aufnahmen spielen mit verbundenem PC hier ab und springen zur Stelle; Nexus nimmt nichts auf und schneidet nichts. „Soundtracks“: Titel, Spiel, Künstler, Komponist, Album, Cover, Stimmung, Tags, eigene Sammlungen, Links zu offiziellen Diensten (Spotify, Apple Music, YouTube, Bandcamp, Steam …); kein eingebauter Player, nichts wird heruntergeladen.

## Remote Desktop (PC-Bildschirm live steuern)
Seite: /remote
Stichworte: remote desktop fernsteuerung fernsteuern bildschirm übertragen live sehen handy ipad iphone touch maus touchpad tastatur pc steuern spiegeln vollbild
Steuerung → Remote Desktop. Einmal am PC einschalten: Begleiter → Remote Desktop → „Remote Desktop erlauben“ (geht nur direkt am PC), dann unter Geräte → Handy → „Bildschirm ansehen“ (nur sehen) oder „Fernsteuern“ (sehen und steuern) ankreuzen → Speichern. Auf dem Handy/iPad: Remote Desktop → „Verbinden“. Gesten (Touch-Maus): tippen = Klick, zweimal tippen = Doppelklick, halten = Rechtsklick, halten und ziehen = Fenster ziehen, wischen = scrollen, zwei Finger tippen = Rechtsklick. Touchpad-Modus: Finger bewegt den Zeiger. Leiste: Tastatur (mit Strg/Alt/Umschalt/Win und Tastenkombinationen wie Strg+C, Alt+Tab, Task-Manager), Rechtsklick, Loslassen, Zoom 1–3×, Pause, Qualität (gemessene Bildrate, Datenrate, Antwortzeit; Automatisch/Wenig Daten/Ausgewogen/Hohe Qualität), Vollbild, Trennen. Am PC erscheint oben eine Leiste „… steuert diesen PC – Beenden“ und eine Benachrichtigung. Endet automatisch nach der eingestellten Höchstdauer, ohne Eingabe nach der eingestellten Zeit, wenn das Gerät nicht mehr antwortet, im Datenschutzmodus oder mit „Beenden“ am PC. Immer nur ein Gerät gleichzeitig. Ton: in der Leiste „Ton“ antippen (überträgt, was der PC abspielt; Standardgeräte und Mikrofon bleiben unverändert; etwa 0,3 s Verzögerung). Grenzen: Sperrbildschirm/UAC werden nicht übertragen, Programme mit Administratorrechten nehmen keine Fern-Eingaben, Strg+Alt+Entf nur am PC, exklusives Vollbild in Spielen kann schwarz sein (randloses Fenster wählen), Anti-Cheat wird nicht umgangen. Im WLAN direkt; von unterwegs nur über den eingerichteten Tunnel (Tailscale/Cloudflare) oder ein eigenes Relay.

## Spielzustand (Momentaufnahmen)
Seite: /gamestate
Stichworte: momentaufnahme snapshot spielzustand wiederherstellen zurückholen rückgängig vorher einstellungen konfiguration startargumente mods version vergleichen
Spiele → Spielzustand. „Momentaufnahme“ → Spiel wählen: der PC speichert Spielversion (Steam-Build), Startargumente, Arbeitsordner, verknüpftes Gaming-Profil, eine Kopie der Konfigurationsdateien, die im Savegame-Tresor für das Spiel eingetragen sind, Mods an/aus, Plugin-Versionen und Systemdaten. Automatisch vor Mod-Installationen, Mod-Wiederherstellungen und dem Zurückholen von Konfigurationsdateien (höchstens alle 10 Minuten). „Mit jetzt vergleichen“ oder zwei ankreuzen → „Vergleichen“. „Zurückholen …“ zeigt vorher, was sich ändert und was nicht enthalten ist (Spieldateien, Spielstände, gelöschte Mods, Windows); der jetzige Zustand wird vorher als eigene Momentaufnahme gespeichert, solange das Spiel läuft passiert nichts. Das Ergebnis jedes Schritts wird angezeigt und gespeichert. 20 je Spiel werden behalten.

## Datenschutz- und Notfalltaste
Seite: /
Stichworte: datenschutz notfall notfalltaste privat privacy verstecken verdecken mikrofon stumm mute sounds stoppen geräte trennen pausieren benachrichtigungen leise streamer
Schild oben in der Leiste (oder Deck-Taste „Datenschutzmodus an/aus“). „Schritte einstellen“: Soundboard stoppen, Mikrofon-Durchleitung ins virtuelle Kabel aus, Windows-Standard-Mikrofon stummschalten (nur Windows-Begleiter), Benachrichtigungen leise (keine Windows-Hinweise/Push, wahlweise nur bestimmte Kategorien), andere Geräte pausieren (abgemeldet bis zum Ausschalten, Kopplung bleibt), Inhalte verdecken (Benachrichtigungen, Dashboard-Widgets, Chats, Dateien, Aufnahmen; Antippen zeigt kurz). „Jetzt einschalten“ zeigt für jeden Schritt „Wirkt“, „Erledigt“, „Nicht möglich“ oder „Fehlgeschlagen“. „Ausschalten“ stellt nur zurück, was die Taste geändert hat. Discord, Spiele und andere Programme werden nicht stummgeschaltet. Ohne PC lassen sich nur die Inhalte auf dem eigenen Gerät verdecken; nichts wird für später vorgemerkt.

## Savegame-Tresor und Konfigurations-Versionen
Seite: /vault
Stichworte: savegame spielstand spielstände sichern sicherung backup wiederherstellen zurückholen tresor konfiguration config ini cfg json vergleichen version verlauf steam cloud prüfen integrität
Spiele → Savegame-Tresor. „Ort hinzufügen“ → Spiel wählen: der PC schlägt nur sichere Orte vor (Steam-Cloud-Ordner des Spiels, Ordner mit genau dem Namen des Spiels in Gespeicherte Spiele, Dokumente\My Games oder AppData) – nichts wird automatisch eingetragen; eigene Ordner und Konfigurationsdateien nur direkt am PC. Regeln: automatisch nach dem Spielen oder täglich (nur wenn sich etwas geändert hat), wie viele Sicherungen behalten. „Jetzt sichern“, „Prüfen“ (SHA-256 aller Dateien), „Zurückholen …“ zeigt vorher, was ersetzt, zurückkommt oder entfernt wird; der jetzige Stand wird vorher gesichert, solange das Spiel läuft passiert nichts. Konfigurationsdateien: „Mit jetzt vergleichen“ zeigt geänderte, neue und entfernte Einstellungen. Ohne PC lassen sich nur die Regeln ändern.

## JARVIS MEMORY (Langzeitgedächtnis)
Seite: /memory
Stichworte: gedächtnis memory merken merk dir erinnern erinnerung obsidian vault notizen markdown langzeitgedächtnis projekt stehen geblieben wo war ich vergessen löschen ordner
Assistent → JARVIS MEMORY. Das Gedächtnis ist ein Ordner mit Markdown-Notizen auf dem PC (ein Obsidian-Vault; Obsidian muss nicht laufen). Ordner und Regeln gehören zum Konto: du stellst sie in der Karte „Gedächtnis im Konto“ ein – auch ohne PC – und der PC übernimmt sie beim Verbinden von selbst. „Merk dir, dass mein Minecraft-Projekt noch nicht fertig ist“ legt die Notiz an oder aktualisiert sie, „Wo war ich bei meinem Minecraft-Projekt stehen geblieben?“ antwortet aus den Notizen und sagt ehrlich, wenn nichts dazu steht. Die Seite zeigt Verbindung, Projekte, zuletzt Gemerktes, Suche und Pflege-Hinweise; Notizen lassen sich anlegen und bearbeiten. Löschen ist standardmäßig aus, geht nur in den Papierkorb des Vaults und nie von selbst. Ist der Ordner nicht erreichbar, arbeitet JARVIS normal weiter. Ohne PC-Verbindung ist das Gedächtnis nicht erreichbar.

## An PC senden (Links und Text vom Handy)
Seite: /inbox
Stichworte: senden an pc link text handy tablet teilen zwischenablage kopieren öffnen browser eingang schicken weiterleiten
Verbindung → An PC senden. Link oder Text einfügen und „An PC senden“: Ein Link öffnet sich auf Wunsch gleich im Standard-Browser des PCs (nur http und https – nie Dateien, Programme oder andere Adressen), Text bleibt in der Liste „Vom Handy gesendet“ und lässt sich dort kopieren. Die Einträge bleiben 30 Tage (höchstens 50) auf dem PC und sind auf allen Geräten sichtbar. Der PC zeigt beim Eintreffen einen Hinweis. Senden braucht den verbundenen PC und das Recht „Starten“. Auf Android lässt sich die installierte App auch im Teilen-Menü wählen; auf iPhone und iPad gibt es dieses Teilen-Ziel nicht – dort „Einfügen“ benutzen.

## Mods
Seite: /mods
Stichworte: mod mods modding bepinex plugins zip installieren aktivieren deaktivieren entfernen sicherung backup zurück
Mods pro Spiel (für Spiele mit bekanntem Installationsordner): einmal den Mod-Ordner einstellen (Vorschläge wie „Mods“, „BepInEx/plugins“, „Content/Paks/~mods“). Dann Mods mit dem Schalter an/aus (ausgeschaltete liegen im Ordner „<Mods>.nexus-aus“ daneben), entfernen oder eine ZIP aus dem Austausch-Ordner (Bereich „Dateien“) installieren – vorher zeigt die App, was überschrieben würde. Vor jedem Installieren, Entfernen und Zurückholen sichert der PC den ganzen Mod-Ordner als ZIP (die letzten 5); „Zurückholen“ setzt ihn auf diesen Stand. Während das Spiel läuft, ist nichts änderbar. Nichts wird ausgeführt; eine ZIP, die außerhalb des Mod-Ordners schreiben will, wird ganz abgelehnt. Ohne PC siehst du den letzten Stand.

## Fenster-Layouts
Seite: /layouts
Stichworte: fenster layout monitor zweiter bildschirm anordnen position discord obs spotify maximiert
Am PC Fenster anordnen und „Aus offenen Fenstern“ tippen: die Position der gewählten Programme wird gespeichert (je Monitor). „Anwenden“ bringt alle offenen Fenster dorthin zurück – auch als Baustein „Fenster-Layout anwenden“ in Quick Actions und Automatisierungen (z. B. beim Spielstart). Programme werden nicht gestartet; fehlt ein Monitor, kommt das Fenster auf den Hauptmonitor. Ohne PC: „Neues Layout“ – je Programm einen Platz wählen (maximiert, linke/rechte/obere/untere Hälfte, Viertel, Mitte) und den Monitor (Hauptmonitor, Monitor 2 …); wird beim Verbinden übertragen und beim Anwenden für die Größe des Monitors berechnet. Bearbeiten und Löschen geht auch ohne PC. Programme mit Administratorrechten lassen sich von Windows aus nicht verschieben.

## Controller & RGB
Seite: /peripherals
Stichworte: controller gamepad xbox test tasten stick drift vibration akku rgb beleuchtung openrgb farbe profil led
Controller: Xbox- und XInput-kompatible Controller mit Akku-Stand, Live-Test (Tasten, Sticks, Trigger – zeigt Stick-Drift) und Vibrationstest. PlayStation/Switch nur über Steam Input oder DS4Windows. RGB: über das kostenlose OpenRGB (dort „SDK Server“ → „Start Server“). Eine Farbe für alle Geräte oder einzeln, OpenRGB-Profile laden – auch als Bausteine „RGB-Farbe setzen“ und „RGB-Profil laden“ in Quick Actions. Verbindung nur zu diesem PC oder einem Gerät im Heimnetz.

## Stimmenwechsler für Discord
Seite: /voice-changer
Stichworte: stimmenwechsler voice changer stimme stimmen discord roboter monster alien megafon chipmunk kabel cable vb-audio
Audio → Stimmenwechsler: Dein Mikrofon läuft in Echtzeit durch diese Seite, die Stimme wird verändert und geht an ein virtuelles Audiokabel; in Discord wählst du als Eingabegerät „CABLE Output“ – dann hören deine Freunde die neue Stimme. Zur Auswahl stehen über 30 Stimmen, u. a. Original, Tiefe Stimme, Monster, Dämon, Riese, Duell-Ansager, Dunkler Herrscher, Zombie, Geist, Helium, Fee, Roboter, Cyborg, Alien, Funkgerät, Telefon, Megafon, Stadion-Sprecher, Höhle und Echo, dazu „Zufällige Stimme“ und eine Feinabstimmung der Tonhöhe in Halbtönen. Gewechselt wird live während du sprichst. Nötig: ein virtuelles Kabel (z. B. das kostenlose VB-Audio Virtual Cable – selbst installieren) und Chrome oder Edge am PC (andere Browser können den Ton nicht an ein Gerät schicken). Als Ausgabe „CABLE Input“ wählen, „Stimmenwechsler starten“ tippen. „Mich selbst hören“ geht nur mit Kopfhörern. Zweiter Reiter „Echte Stimmen (ElevenLabs)“: Ein Satz wird aufgenommen (Taste „Sprechen“ halten oder automatisch bei Sprechpausen), an ElevenLabs geschickt und kommt in einer Stimme aus deinem ElevenLabs-Konto zurück – mit etwa ein bis drei Sekunden Verzögerung, nicht live; die gesendete Sprechzeit zählt gegen dein ElevenLabs-Guthaben. Dafür den ElevenLabs-Schlüssel einmal in der KI-Verwaltung eintragen. Andere Voice-Changer (Voicemod, Voicemeeter, RVC) lassen sich hintereinanderschalten, indem man ihre virtuellen Geräte als Mikrofon oder Ausgabe wählt. Läuft weiter, wenn du eine andere Seite öffnest, und stoppt beim Schließen des Fensters. Was in Discord eingestellt ist, kann keine App von außen prüfen.

## Ein JARVIS (Insel und Assistent)
Seite: /assistant
Stichworte: insel jarvis assistent derselbe gleich schlüssel einmal chat
Die JARVIS-Insel und die Assistent-Seite sind dasselbe JARVIS: gleiche Erkennung der Fragen (Spiele, PC, Bingo, Recherche, Sport), gleiche KIs und Schlüssel, derselbe Chatverlauf. Was du in der Insel fragst, steht auch im Chat der Assistent-Seite. Fragen wie „Wie viel hat Bayern gespielt?“ sind Sportfragen und werden mit echten Ergebnissen beantwortet, nicht mit deiner Spielzeit.

## JARVIS: Sofort-Antworten ohne PC
Seite: /assistant
Stichworte: jarvis sofort antwort wetter währung dollar umrechnen meilen elo wertung lichess chess.com uhrzeit datum weihnachten rechnen prozent wikipedia wer war was ist
JARVIS beantwortet ohne PC, ohne Schlüssel und ohne KI sofort: deine Schach-Wertungen (Lichess und Chess.com – der Name steht im Schach unter „Konto“), Uhrzeit, Datum und Tage bis Weihnachten, Ostern oder Silvester, das Wetter („Wetter in Berlin“), Währungen mit EZB-Kursen („50 Euro in Dollar“), Einheiten („10 km in Meilen“), einfache Rechnungen („15 % von 80“, „12 × 7 + 3“) und kurze Erklärungen aus der deutschen Wikipedia („Wer war Albert Einstein?“). Mit „Mein GitHub ist …“, „Mein Chess.com ist …“ oder „Mein Discord-Server ist discord.gg/…“ merkt sich JARVIS deine Namen (nur auf dem Gerät) und liest danach öffentliche Daten: GitHub-Repos, Sterne und letzte Änderungen, letzte Chess.com-Partie und Bilanz, Mitgliederzahl des Discord-Servers. Optional kannst du unter JARVIS → KI → „Meine Konten“ ein GitHub-Token (nur Lese-Rechte) hinterlegen – es wird mit dem Geräteschlüssel verschlüsselt, und JARVIS nennt dann private Repos, offene Pull Requests und ungelesene Benachrichtigungen. Auch „Hacker News“ liest er vor. Private Discord-Nachrichten oder Konten liest er nicht. Bei allgemeinen Fragen ohne PC sucht JARVIS vor der Antwort Textauszüge in Wikipedia (Deutsch/Englisch) und DuckDuckGo und nennt die Quellen; er weiß nicht „alles im Internet“ und sagt es ehrlich, wenn er nichts Passendes findet. Live und kurzfristig ohne PC: Kryptokurse (Bitcoin, Ethereum …), Uhrzeit in anderen Städten, nächste Feiertage, wo die ISS gerade ist, Erdbeben der letzten 24 Stunden und die Schlagzeilen des Tages. Spielepreise ohne PC: „Preisvergleich für Elden Ring“ zeigt die günstigsten Preise bei offiziellen Shops (CheapShark: Steam, GOG, Humble, Fanatical, Green Man Gaming u. a.); Eneba, Instant Gaming, Gamivo, Kinguin und Xbox haben keine offene Preisschnittstelle – dafür öffnet JARVIS die Suche dort. „Welche Spiele sind gerade kostenlos?“ nennt Aktionen von Epic, Steam und GOG (GamerPower). Fragen zu Spielen (Speicherorte, Fehler, Einstellungen) belegt er zusätzlich mit PCGamingWiki. Stockfish steckt im Chat: eine Stellung als FEN oder eine Partie als PGN einfügen – JARVIS nennt die besten Züge bzw. die größten Patzer (rechnet auf dem Gerät). Mit der Büroklammer lassen sich Bilder und Videos anhängen; JARVIS sieht sie sich an (ein Video als ~6 Einzelbilder) und beantwortet Fragen dazu – das geht über den freien Dienst Pollinations und nur mit Ja. Auf der Freunde-Seite lassen sich Lichess-Freunde abgleichen: wer auf Lichess befreundet ist und hier ein Konto hat, wird automatisch Freund; Namen können von hier aus auf Lichess hinzugefügt werden. Erinnerungen auf dem Sperrbildschirm (ohne PC): Sag JARVIS zum Beispiel „Erinner mich jeden Morgen um 8 Uhr ans Wetter“, „Pin mir den Spielstand von Bayern“ oder „Erinner mich um 18 Uhr an Training“. Der Cloud-Dienst schickt dann zur Zeit eine Benachrichtigung aufs Handy – auch bei ausgeschaltetem PC und geschlossener App. Beim Spielstand kommen Anpfiff, jedes Tor und der Endstand (angepinnt, einige Minuten verzögert, Bundesliga/2./3. Liga/Champions League). „Welche Erinnerungen habe ich?“ und „Lösch die Wetter-Erinnerung“ gehen auch. Voraussetzung: auf der Website mit dem Cloud-Konto angemeldet und die Benachrichtigungen erlaubt (Benachrichtigungen → Erinnerungen auf dem Sperrbildschirm → Einschalten; auf dem iPhone muss die Website zum Home-Bildschirm hinzugefügt sein). Realistische Stimme: Unter KI-Verwaltung → Sprache sprechen gibt es „Realistisch (TTSForFree)“ – eine Gemini-Stimme von ttsforfree.com mit deinem eigenen API-Schlüssel. Sie spricht höchstens 300 Zeichen und 10 Antworten pro Tag (das Guthaben ist deins), danach die Browser-Stimme; du musst auf der Website angemeldet sein. Die Chat-Ansicht von JARVIS ist jetzt ein reines Chat-Fenster, Status und Einstellungen liegen im Tab „KI & Einstellungen“. Kostenlose realistische Stimme: Unter KI-Verwaltung → Sprache sprechen gibt es „Lokal realistisch (kostenlos)“ – eine neuronale deutsche Stimme (Piper: Thorsten, Kerstin, Ramona), die auf dem Gerät läuft. Einmal herunterladen (63–110 MB), danach spricht JARVIS damit, ohne Konto, ohne Schlüssel und auch offline; beim Sprechen wird nichts gesendet. „Automatisch“ nimmt sie, sobald sie geladen ist. Dazu kommt Einkaufshilfe (Empfehlungen für Tastatur, Monitor, Maus, Headset, Controller mit Preisvergleich-Links zu Geizhals, idealo, Amazon, eBay; kein Temu). Dazu kommen Übersetzungen, ein Passwort-Generator, Datumsrechnen, Witze und Fun Facts im Chat. Dazu kommen Listen (Einkaufsliste, To-do), Timer und Pomodoro per Chat, Würfel, Münze, Entscheidungshilfe, Sonnenauf- und -untergang sowie das Tagesbriefing („Guten Morgen“), alles direkt auf dem Gerät. Dazu kommen Steam-Preise, Twitch-Live-Status und neue YouTube-Videos.

## Profil und Cloud-Konto (anmelden ohne PC)
Seite: /profile
Stichworte: profil n avatar ki-schlüssel cloud konto account anmelden registrieren benutzername passwort mehrere konten wechseln synchronisieren sync offline handy ipad iphone ohne pc verschlüsselt dienst server backup löschen abmelden
Verbindung → Profil (Tipp auf das „N“ oben rechts zeigt die verbundenen Konten zum Wechseln, „Profil, Cloud & KI-Schlüssel öffnen“ führt auf die Seite). Das Konto liegt in der Cloud, nicht auf dem PC: Anmelden, Registrieren und Synchronisieren gehen bei ausgeschaltetem PC – auf Handy, iPad und im PC-Browser. „Registrieren“ mit Benutzername und Passwort (mindestens 8 Zeichen, Name 3–24 Zeichen aus a–z, 0–9, Punkt, Strich, Unterstrich); jeder Benutzername ist nur einmal vergeben, ein zweiter Versuch mit demselben Namen wird abgelehnt („Diesen Benutzernamen gibt es schon“). Anmelden, Abmelden und „Konto löschen“ stehen auf derselben Seite, dazu die Adresse des Dienstes und der Status samt wartender Änderung. Ohne Netz bleibt eine Änderung auf dem Gerät vorgemerkt und geht beim nächsten Kontakt raus. „Konten auf diesem Gerät“ merkt sich bis zu sechs Konten; „Wechseln“ braucht kein Passwort mehr, weil die Schlüssel verschlüsselt auf dem Gerät liegen – die Daten des Zielkontos werden vorher geladen, sonst bleibt alles beim alten. Mit dem Konto reisen Design, Startseite und Leiste, Sprache, Gamer-Pass, Zähler, Pausen-Erinnerung, Raum-Einstellung, Wetter-Ort sowie Ordner und Regeln des Gedächtnisses. Gedächtnis-Ordner samt Regeln und KI-Schlüssel stellst du nur einmal pro Konto ein, auf irgendeinem Gerät: Sie gehen verschlüsselt über das Konto an den PC, und der PC übernimmt sie selbst, sobald er an ist – nichts muss am PC noch einmal eingegeben werden. Auch den Wetter-Ort setzt der PC von selbst. Auch die KI-Schlüssel gehören zum Konto: Sie sind auf jedem Gerät da, auf dem du angemeldet bist, werden schon im Browser verschlüsselt, sind für andere Konten auf demselben Gerät unsichtbar und stehen nicht in der Backup-Datei; Schlüssel, die du direkt in der KI-Verwaltung am PC einträgst, landen ebenfalls im Konto und sind dann auf allen deinen Geräten da. Die Android-App (APK) steht unter Updates & Versionen. Was den PC braucht (Spiele, Programme, Kalender, Dateien, PC-Steuerung), bleibt am PC – die Cloud-Anmeldung gibt keine Rechte am PC. Bestehende Konten vom PC wandern nicht automatisch in die Cloud: einmal in der Cloud registrieren oder anmelden und das Design neu speichern. Passwort vergessen heißt: Daten sind nicht wiederherstellbar, weil nur der Schlüssel auf dem Gerät sie öffnet.

## Konto (Daten in einen anderen Browser mitnehmen)
Seite: /settings?s=design
Stichworte: profil konto benutzername passwort anmelden registrieren design übertragen neuer browser anderes handy sync design-code ohne email
Optional, ohne E-Mail. Personen-Symbol oben rechts neben der Glocke (oder Einstellungen → Design & Layout → „Konto“): „Registrieren“ mit Benutzername und Passwort, im anderen Browser „Anmelden“. Mit kommen Design, Startseite, Leiste, Sprache, Gamer-Pass, Zähler und Pausen-Erinnerung. Früher hieß das „Design-Profil“: „Neues Profil“ mit Benutzername und Passwort anlegen (PC muss verbunden sein); im neuen Browser nach dem Verbinden mit dem PC „Anmelden und Design laden“. Danach wird jede Design-Änderung automatisch ins Profil gespeichert. Verschlüsselt im Browser – der PC speichert nur verschlüsselte Daten, das Passwort verlässt das Gerät nie; Passwort vergessen = Design nicht wiederherstellbar (am PC unter Einstellungen löschbar). Ohne Konto und ohne PC: „Design-Code kopieren“ und im anderen Browser einfügen.

## Neue Widgets
Seite: /
Stichworte: widgets zähler tode pausen erinnerung spielzeit heute ping ziele level xp deals controller akku zufallsspiel overlay
Für Startseite und Game-Overlay: Zähler (z. B. Tode/Versuche, nur auf dem Gerät), Pausen-Erinnerung (vibriert nach 30/45/60/90 min Spiel), Spielzeit heute/diese Woche, Ping (misst der PC), Aktive Ziele, Level & XP, Deals (Zielpreis erreicht zuerst), Controller-Akku, Zufallsspiel (würfeln, Start nach Bestätigung). Hinzufügen: Startseite → Bearbeiten, oder im Overlay über „Widgets“.

## Weitere eingebaute Widgets
Seite: /
Stichworte: widgets würfel münze foto speicherplatz meistgespielt aufnahmen abstimmung bauprojekte soundtrack challenges plugin fest eingebaut
Fest eingebaut (kein Plugin), über „Anpassen“ einblendbar: „Wo war ich?“ (letzte Notiz zu einem Spiel), „Nächster Gaming-Abend“, „Offene Abstimmung“, „Foto des Tages“ (aus dem Foto-Museum), „Bauprojekte“, „Soundtrack-Tipp“, „Offene Challenges“, „Würfel & Münze“ (W6, W20, Münze – echter Zufall im Browser), „Letzte Aufnahmen“ (Screenshots vom PC), „Speicherplatz“ (freier Platz der PC-Laufwerke) und „Meistgespielt (7 Tage)“. Die ersten acht gehen auch ohne PC.

## Kreativ-Studio
Seite: /studio
Stichworte: kreativ studio sammelkarte karten poster cover banner profilbild header kanalbanner youtube twitch steam ausstellung museum raum abzeichen badges gestalten editor
Fünf Bereiche, alles im Browser gespeichert (auch ohne PC, mit dem PC abgeglichen): „Sammelkarten“ – eigene Karten mit Bild, Name, Beschreibung, Spiel, bis zu 6 eigenen Werten, Farben, Hintergrund und Seltenheit (nur Optik, nichts zu kaufen, kein Zufall); duplizieren, als Bild speichern, teilen (System-Teilen, falls das Gerät es kann). „Poster & Cover“ und „Banner & Profilbild“ – Format wählen (z. B. Steam-Cover 600 × 900, YouTube-Banner 2560 × 1440 mit sichtbarem Bereich, Twitch 1200 × 480, Profilbild mit Kreis) oder eigenes Format, Vorlage nehmen, Text, Formen und eigene Bilder hinzufügen, ziehen und an der Ecke vergrößern, Rückgängig/Wiederholen (auch Strg+Z/Strg+Y), als PNG/JPG speichern. Nexus lädt nichts auf YouTube/Twitch hoch. „Ausstellung“ – Räume mit Stil (Galerie, Museum, Neon, Holz, Raumstation), Karten/Poster/Fotos aufhängen, verschieben, Größe, Rahmen, Beschriftung, Vollbild-Rundgang, Raum als Bild. „Abzeichen“ – werden aus deinen gespeicherten Einträgen gezählt (z. B. erste Sammelkarte, erstes Bauprojekt, zehn Notizen, erstes Bingo); eigene Abzeichen mit Zähler und Ziel.

## Spiele-Infos
Seite: /infos
Stichworte: release releases erscheint erscheinungstermin dlc kalender saison event battle pass patchnotes patch update erklärer faktencheck fakten crossplay koop offline controller cloud ultrawide mods barrierefreiheit untertitel farbenblind kontrast edition editionen deluxe doppelt empfehlung empfehlungen ähnlich gefällt
Sieben Bereiche, alles im Browser gespeichert (auch ohne PC, mit dem PC abgeglichen). „Releases“: Spiele, DLCs, Updates mit Termin „Bestätigt“ (nur mit Quelle), „Unbestätigt“ oder „Nur Zeitraum“; Monatsansicht, Erschienenes getrennt, „In den Kalender“ mit Erinnerung, „Auf die Wunschliste“. „Saisons & Events“: Beginn/Ende mit der Zeitzone der Ankündigung, gezeigt in Ortszeit und laut Ankündigung; ohne Ende steht „Begonnen (Ende unbekannt)“. „Update-Erklärer“: offizielle Steam-Patchnotes laden (braucht den PC, Steam erlaubt die Abfrage nicht direkt aus dem Browser) oder einfügen; Sortierung nach Gameplay/Neue Inhalte/Fehlerbehebungen/Technik nach Stichwörtern und Überschriften – jede Zeile wörtlich, Original bleibt; als gelesen markieren. „Faktencheck“ und „Barrierefreiheit“: je Spiel Ja/Teilweise/Nein/Unbekannt mit Quelle und Stand, Vergleich bis zu 4 Spielen, „Muss haben“-Filter (Unbekannt zählt nie). „Editionen & DLCs“: Inhalte nebeneinander, „Habe ich“ markieren, Doppelkauf-Warnung, Preise nur mit Quelle. „Empfehlungen“: regelbasiert aus eigenen Daten (Genre & Spielgefühl aus dem Faktencheck, Bibliotheks-Kategorien, Spielweise), mit Gründen, keine KI.

## Auswertungen
Seite: /insights
Stichworte: jahresrückblick rückblick jahr statistik spielstil auswertung leistungsarchiv fps messung benchmark
Drei Bereiche, nur aus echten Daten des PCs (Spielverlauf) oder deinen eigenen Einträgen – ohne PC wird nichts geschätzt. „Jahresrückblick“: Spielzeit, Sitzungen, aktive Tage, längste Serie, Spielzeit je Monat, meistgespielte Spiele, längste Sitzung, Lieblingstag, neue Spiele (nur wenn davor schon aufgezeichnet wurde) und Vergleich mit dem Vorjahr; als Bild teilen (Spielnamen und Spielzeit abschaltbar) oder drucken/als PDF speichern. Der PC behält die letzten 1000 Sitzungen. „Spielstil“: Tageszeit und Wochentag, Sitzungslänge, Lieblings-Kategorien, Bewertungen, Favoriten, Backlog – Merkmale erst ab 10 Sitzungen, jede Aussage mit der Zahl dahinter. „Leistungsarchiv“: CPU/GPU/RAM-Last aus Sitzungen übernehmen oder Messungen selbst eintragen (FPS, 1 % Low, Frametime, Temperaturen z. B. aus CapFrameX – der PC misst FPS nicht); zwei Messungen vergleichen.

## Startseiten
Stichworte: startseite seiten dashboard teilen layout home mehrere
Home → „Anpassen“: mehrere eigene Startseiten (bis 20) anlegen, umbenennen, löschen und oben per Tipp wechseln – für Handy und großen Bildschirm getrennt merkbar. „Seite als Link teilen“ oder „Als Datei“ gibt nur die Anordnung der Widgets weiter (keine Einstellungen, Schlüssel oder eigenen Widgets); wer den Link öffnet, sieht zuerst eine Vorschau und fügt die Seite als neue Seite hinzu.

## Datenzentrum
Seite: /settings?s=backup
Stichworte: export import datenzentrum csv pdf json sichern übertragen konflikt
Einstellungen → Backup & Wiederherstellung → Datenzentrum: Sammlungen (nach Bereichen wählbar) und Design/Startseiten dieses Geräts als JSON-Datei, als Tabelle (CSV je Art) oder gedruckt/PDF sichern – ohne PC. Import zeigt vorher, was neu, gleich oder anders ist; bei Unterschieden wählst du: neuere behalten, meine behalten, aus der Datei übernehmen oder beide behalten (als Kopie). Design kann ersetzt oder die Startseiten als neue Seiten hinzugefügt werden.

## Ultimate Gaming Bingo
Seite: /play?tab=bingo
Stichworte: bingo gaming bingo 3x3 4x4 5x5 aufgaben abhaken reihe spalte diagonale schwierigkeit leicht mittel schwer sehr schwer gemischt speed survival boss koop wettbewerb eigene aufgaben deepseek widget overlay internet steam erfolge wikipedia immer erlauben
Unter „Was spiele ich?“ → Bingo. Erstellen per Satz („Erstelle ein 4×4-Bingo für Minecraft auf mittel“) oder Einstellungen: Größe, Schwierigkeit, Spieler, Spielmodus, Aufgabenarten, Anfänger/Erfahrene, Spoiler, freie Mitte, Zeitlimit, eigene Regeln. Geht auch im KI-Assistenten direkt im Chat. Aufgaben kommen ohne KI aus dem eingebauten Katalog (eigene Aufgaben für Minecraft, Elden Ring, PEAK, Terraria, Stardew Valley, Rocket League, CS2, Valorant, Fortnite, Lethal Company, Phasmophobia, Subnautica, Sea of Thieves, Baldur's Gate 3, Forza Horizon, EA SPORTS FC; sonst allgemeine Aufgaben nach Spielart), mit KI am PC spielspezifisch (DeepSeek, Claude oder Ollama – unter KI-Assistent → Einrichten → Bingo-KI; den DeepSeek-Schlüssel gibt man nur am PC ein). Felder antippen = erledigt, nochmal = zurück; Reihen, Spalten und Diagonalen werden erkannt. Mehrspieler als gemeinsame Karte oder Wettbewerb. „Meine Bingos“ speichert Fortschritt, Bewertung und Favoriten. Eigene Aufgaben unter „Eigene Aufgaben“. Als Home-Widget „Bingo“ und im PC-Overlay abhakbar. Für Spiele ohne eigene Aufgaben (z. B. Make Way) fragt der Chat, ob im Internet nachgesehen werden darf („Ja“, „Ja, immer erlauben“, „Nein“): Das geht für jedes Spiel, auch für Spiele mit eigenen Aufgaben (dann für mehr Abwechslung). Der PC sucht das Spiel bei Steam (Erfolge mit Freischaltquote, Genre, Mehrspieler, Beschreibung), sonst im Microsoft Store (Xbox), sonst bei Wikipedia; mit einer Bingo-KI schreibt die KI aus diesen Infos passende Aufgaben. Echte Erfolge, KI-Aufgaben und Aufgaben zur Spielart werden gemischt, Zahlen wechseln (z. B. 3, 5 oder 10 Gegner), und die letzte Karte wird nicht wiederholt – so ist jedes Bingo anders. Ohne PC-Verbindung fragt JARVIS genauso und sieht dann vom Gerät selbst im Microsoft Store und bei Wikipedia nach (Steam-Erfolge nur über den PC); erkannt werden bis zu drei Spielarten (z. B. Schleichen, Horror, Rätsel). Google wird nicht abgefragt. Klappt etwas nicht, entsteht die Karte trotzdem mit allgemeinen Aufgaben, und der Grund steht dabei.

## Startzeit-Analyse
Seite: /start-times
Stichworte: startzeit ladezeit dauer start langsam schnell analyse messen spiel startet warum lädt lange
Zeigt je Spiel, wie lange es vom Start in der App dauert, bis das Programm des Spiels am PC läuft: zuletzt, üblich (Median), am schnellsten, am langsamsten und den Verlauf der letzten 20 Starts. Hinweis, wenn die letzten Starts deutlich langsamer oder schneller wurden. Nach einem Start sucht der PC 3 Minuten lang jede Sekunde nach dem Spiel (auf etwa ±1 s genau; dadurch erscheint „läuft“ auch schneller). Gemessen wird bis der Prozess läuft, nicht bis zum Hauptmenü; nur Starts aus der App zählen.

## Tastatur & Maus belegen
Seite: /input
Stichworte: tastenbelegung tasten umbelegen umlegen remap tastatur maus royal kludge rk attack shark seitentaste maustaste caps lock windows-taste sperren profil spiel push-to-talk notaus
Tasten und Maustasten am PC umlegen (Windows-Begleiter): „Neues Profil“ → Name, „Gilt für“ (Überall oder bestimmte Spiele/Programme), dann eine Taste auf der Tastatur-Ansicht antippen (oder „Am PC drücken“ und die Taste an der echten Tastatur/Maus drücken) und festlegen, was sie wird: eine andere Taste, eine Tastenkombination (mit Strg/Shift/Alt/Win), eine Maustaste oder „Aus (sperren)“. Maus: rechte, mittlere und die beiden Seitentasten; die linke Maustaste ist nicht umlegbar. Spiel-Profile gelten nur, solange das Spiel im Vordergrund ist, und ergänzen das Profil „Überall“. Notaus: Strg+Alt+F12 am PC schaltet alles aus und wieder an. Gilt für alle Tastaturen und Mäuse gleichzeitig (auch Royal Kludge und Attack Shark – die werden am Namen erkannt); was die Hersteller-Software im Gerät speichert, bleibt. Keine Makros. Controller umlegen: über Steam Input. Profile lassen sich ohne PC vorbereiten (werden übertragen).

## Push-Benachrichtigungen
Seite: /notifications
Stichworte: push benachrichtigung handy geschlossen app zu erinnerung hintergrund iphone home bildschirm
Unter Benachrichtigungen → „Push auf diesem Gerät“: wichtige Meldungen vom PC kommen auch bei geschlossener App – z. B. Termin-Erinnerungen, fertige Abläufe, Aufnahmen, Updates. Kategorien wählbar, „Test senden“ prüft es. Geht nur über die Website mit https; auf iPhone/iPad nur, wenn die App auf dem Home-Bildschirm liegt (Teilen → „Zum Home-Bildschirm“, ab iOS 16.4). Der PC verschlüsselt jede Nachricht selbst; der Push-Dienst von Google, Apple, Mozilla oder Microsoft leitet nur weiter. Einschalten braucht einmal die Verbindung zum PC. Ein am PC entferntes Gerät bekommt keine Meldungen mehr.

## Mein Status (Aktivität)
Seite: /
Stichworte: status aktivität verfügbar beschäftigt abwesend nicht stören unsichtbar spielt gerade online freigabe
Widget „Mein Status“ auf Home: Verfügbar, Beschäftigt, Abwesend, Nicht stören oder Unsichtbar, dazu ein kurzer Text („Im Raid bis 22 Uhr“) und eine Dauer (danach wieder „Verfügbar“). Das laufende Spiel erkennt der PC selbst („Spielt Rocket League“, abschaltbar). Der Status bleibt bei deinen gekoppelten Geräten – nichts geht ins Internet oder an Discord. Standard: nur Geräte mit dem Recht „Verwalten“ sehen ihn; „Für Geräte mit Leserechten sichtbar“ zeigt ihn auch z. B. einem Familien-Tablet. „Unsichtbar“ verbirgt auch das Spiel. Ohne PC änderbar (die letzte Änderung wird übertragen).

## Deck
Seite: /deck
Stichworte: deck stream deck elgato tasten knöpfe raster fernbedienung buttons vollbild ordner tablet logo logos ohne pc
Raster großer Tasten wie ein Stream Deck auf dem Handy oder Tablet. „Deck aus meinen Sachen erstellen“ legt ein erstes Deck aus Favoriten, Programmen, Quick Actions, Sounds und Profilen an (mit Ordnern „Sounds“ und „Profile“). Jede Taste: Spiel/Programm starten, Quick Action, Sound abspielen, alle Sounds stoppen, Profil aktivieren oder zurück, Medientasten (Play/Pause, Lauter, Leiser, Ton aus), Overlay ein/aus, Aufnahme, Replay speichern, Ordner öffnen, Zurück oder eine Seite der App öffnen. Aussehen je Taste: Symbol, Emoji, Bild des Spiels oder eigenes Bild (wird verkleinert), Farbe, Schriftfarbe, Beschriftung. Bleistift = bearbeiten (Taste antippen zum Ändern, leeren Platz für neue Taste, „Verschieben“ und Zielplatz antippen). Zahnrad: Name, Raster (2–8 Spalten, 2–10 Zeilen; im Querformat getauscht), Hintergrund, Seiten, „Automatisch zeigen bei Profil“ (z. B. eigenes Deck, wenn ein Spiel läuft). Vollbild-Knopf, Sonne = Bildschirm anlassen (wenn der Browser das kann). Laufende Spiele, spielende Sounds und das aktive Profil leuchten auf der Taste. Gespeichert auf dem PC, also auf allen Geräten gleich; bearbeiten braucht das Recht „Verwalten“, Tasten nutzen die Rechte des Geräts. Ohne PC lässt sich ein Deck erstellen und gestalten (wird beim Verbinden übertragen), aber keine Taste ausführen. Logos: im Tasten-Editor unter „Logo“ 106 Logos mit Suche – Programme (Discord, OBS, Spotify, Steam, Epic, Twitch …) und Spiele (Minecraft, Apex Legends, Call of Duty, Rocket League, Valorant, Fortnite, Genshin Impact, Terraria …); die Taste bekommt die passende Farbe. Wählst du als Aktion ein Spiel, bekommt die Taste automatisch dessen Logo oder Cover. Für Spiele ohne Logo das Cover nehmen. Steam- und Epic-Spiele bekommen zusätzlich das Original-Symbol aus ihrer Spieldatei vom PC (Reiter „Cover“ bzw. automatisch beim Wählen des Spiels).

## Spiele (Bibliothek)
Seite: /games
Stichworte: spiele bibliothek starten steam epic ea xbox game pass hinzufügen cover favorit kategorie
Spiele von Steam, Epic, EA, Xbox/Microsoft Store und eigene EXE-Dateien. Hinzufügen: „Hinzufügen“ → erkannte Spiele übernehmen. Eine EXE kann nur **direkt am PC** freigegeben werden (Sicherheit: ein Handy darf keine beliebigen Programme freigeben). Pro Spiel: Favorit, Kategorien, Bewertung, Notiz, Startparameter, Prozessnamen zur Erkennung, Cover. Filter-Chips: Alle, Favoriten, Läuft, Steam, Epic, EA, Game Pass.
Starten: Cover antippen – das Spiel startet sofort am PC (kurzes Drehsymbol, dann „… wird gestartet“). Stift bzw. Stern auf dem Cover = bearbeiten bzw. Favorit. Spiele mit Administratorrechten zeigen die Windows-Abfrage am PC.


## Backlog
Seite: /backlog
Stichworte: backlog noch spielen als nächstes gerade aktiv pausiert durchgespielt nicht mehr interessant priorität zufall zufallsauswahl spielplanung liste ziel
Persönliche Spielplanung für Spiele aus der Bibliothek: Status (Noch spielen, Als Nächstes, Gerade aktiv, Pausiert, Durchgespielt, Nicht mehr interessant), Priorität (keine/niedrig/mittel/hoch), eigenes Ziel in Stunden mit Fortschritt aus dem Gaming-Verlauf. Filter nach Status, Plattform, Kategorie und Spielzeit; Sortierung nach Priorität, Name, zuletzt gespielt, Spielzeit. „Zufallsauswahl“ zieht ein Spiel aus gewählten Status (höhere Priorität optional öfter). Den Status setzt nur der Nutzer – nichts wird automatisch als durchgespielt markiert; läuft ein Spiel, wird „auf Gerade aktiv setzen“ nur angeboten. Gespeichert auf dem PC (alle Geräte sehen dasselbe, im Backup enthalten). Export als JSON und CSV, Import (JSON) mit Vorschau – Spiele, die es in der Bibliothek nicht gibt, werden übersprungen. Spiele, die man noch nicht besitzt: Wunschliste im Deal Radar. Stift-Knopf je Spiel: Bewertung (1–5 Sterne), Tags, eigene Zeitschätzung gesamt (als Schätzung angezeigt) und „Eine Sitzung dauert etwa … Minuten“ (für den Zeit-Finder), Notizen. „Archivieren“ (im Status-Menü) behält Status und Daten, nimmt das Spiel aber aus der Liste – Chip „Archiv“ zeigt sie, dort „zurückholen“ oder ganz entfernen. „Auswählen“ → mehrere Spiele ankreuzen → Status, Priorität oder Archiv für alle setzen. Steht dasselbe Spiel doppelt in der Bibliothek (z. B. Steam und Xbox), erscheint „Vielleicht doppelt“ mit „Zusammenführen“: Status, Priorität, Bewertung, Tags, Notizen und Schätzungen kommen zum gewählten Eintrag, der andere bleibt zum Starten in der Bibliothek, aber nicht mehr im Backlog. Änderungen ohne PC werden vorgemerkt und beim Verbinden übertragen.

## Weihnachtswunschliste
Seite: /wunschliste
Stichworte: weihnachten wunschliste wünsche geschenk geschenke link preis summe teilen weiterschicken verschenken wunsch hinzufügen
Menü Mehr → Dashboard → Weihnachtswunschliste. Links zu Wünschen hinzufügen (nur http und https), optional mit Titel, Preis und Notiz; ohne Titel wird er aus dem Link gemacht. Der Preis wird von dir eingetragen oder – bei verbundenem PC über „Preis vom Shop lesen“ (auch später je Wunsch über das Lupen-Symbol) – aus den Produktdaten der Shop-Seite gelesen. Der PC lädt dafür nur die eine Seite (nur öffentliche Internetadressen, nie das Heimnetz) und nimmt nur Preise, die die Seite selbst als Produktdaten angibt; gibt es keine oder blockt der Shop, sagt die App das und rät nichts, ein Preis in einer anderen Währung wird nicht als Euro eingetragen. Im Shop kann der Preis abweichen. Die Summe zählt nur Wünsche mit Preis und nennt, wie viele ohne Preis nicht mitgerechnet sind. Je Wunsch: Link kopieren, bearbeiten, entfernen. „Link kopieren“ bei „Liste weiterschicken“ legt einen Link zur ganzen Liste in die Zwischenablage (auf Handy und Tablet auch „Teilen …“). Wer ihn öffnet, sieht die Liste mit Preisen und Summe – ohne Konto, ohne Zugangscode, ohne PC. Die Wünsche stecken im Link selbst (nach dem „#“), nichts wird hochgeladen und es gibt keine öffentliche Seite; der Link zeigt die Liste, wie sie beim Kopieren war, nach Änderungen einen neuen Link schicken. Die Liste gehört zum Konto und erscheint auf deinen anderen Geräten. Funktioniert ohne PC.

## Werkzeuge (Übersicht)
Seite: /tools
Stichworte: werkzeuge tools übersicht notizen aufgaben timer rechner tastenkürzel würfel radio musik video minispiele
Menü Mehr → Dashboard → Werkzeuge. Übersicht aller kleinen Helfer; jeder hat eine eigene Seite im Menü: Notizen, Aufgaben, Timer, Rechner, Tastenkürzel, Würfel & Teams, Radio und Musik & Video. Darunter stehen die Apps: Wetter, Aim-Trainer, Weltuhr, Skizzenblock, Gewohnheiten und Farbstudio, und die Minispiele (siehe /minispiele). Alles läuft im Browser, ohne PC, und bleibt nur auf diesem Gerät.

## Notizen (Werkzeug)
Seite: /notizen
Stichworte: notizen notiz memo schreiben suchen werkzeuge
Menü Mehr → Dashboard → Notizen. Schnelle Notizen mit Suche; laufen im Browser, funktionieren ohne PC und bleiben nur auf diesem Gerät.

## Aufgaben (Werkzeug)
Seite: /aufgaben
Stichworte: aufgaben todo to-do liste abhaken werkzeuge
Menü Mehr → Dashboard → Aufgaben. Einfache Aufgabenliste zum Abhaken; nur auf diesem Gerät, ohne PC.

## Timer (Werkzeug)
Seite: /timer
Stichworte: timer pomodoro stoppuhr countdown runden wecker werkzeuge
Menü Mehr → Dashboard → Timer. Pomodoro mit Arbeits- und Pausenzeit, Countdown und Stoppuhr mit Runden; am Ende piept es kurz, solange die Seite offen ist.

## Rechner (Werkzeug)
Seite: /rechner
Stichworte: rechner taschenrechner umrechner einheiten länge gewicht datenmenge tempo temperatur download zeit prozent
Menü Mehr → Dashboard → Rechner. Taschenrechner im Stil des Handy-Rechners (dunkel, runde Tasten, AC, Klammern, %, ÷ × − +, Verlauf über das Uhr-Symbol; auch mit der Tastatur bedienbar), dazu Umrechner (Länge, Gewicht, Datenmenge, Tempo, Temperatur) und „Wie lange dauert der Download?“ aus Spielgröße und Leitung.

## Tastenkürzel (Werkzeug)
Seite: /kuerzel
Stichworte: tastenkürzel shortcuts windows tasten hotkeys game bar aufnahme fenster task-manager
Menü Mehr → Dashboard → Tastenkürzel. Durchsuchbare Liste mit Windows-Tastenkürzeln (Game Bar, Aufnahme, Fenster, Task-Manager …).

## Würfel & Teams (Werkzeug)
Seite: /wuerfel
Stichworte: würfel münze teams auslosen passwort generator zufall
Menü Mehr → Dashboard → Würfel & Teams. Würfel, Münze, Teams auslosen und ein Passwort-Generator (im Browser erzeugt, nirgends gespeichert oder gesendet).

## Radio (Werkzeug)
Seite: /radio
Stichworte: radio stream internetradio musik sender link
Menü Mehr → Dashboard → Radio. Eigene Internetradio-Streams oder Musik-Links (https) eintragen und abspielen; Nexus liefert keine Sender mit.

## Musik & Video (Spotify, YouTube, Twitch)
Seite: /streaming
Stichworte: spotify youtube twitch musik video player playlist kanal chat whatsapp instagram
Menü Mehr → Dashboard → Musik & Video. Spotify (Playlist, Album, Titel, Künstler, Podcast), YouTube (Video oder Playlist) und Twitch (Kanal mit Chat) direkt in der Seite abspielen, indem man den Link einfügt – die offiziellen Einbettungen der Dienste, geladen wird erst nach dem Auswählen; Spotify spielt ganze Titel nur, wenn man im Browser bei Spotify angemeldet ist. Gemerkte Einträge bleiben auf dem Gerät. WhatsApp- und Instagram-Chats lassen sich nicht einbauen (kein Zugriff auf private Chats, Einbetten verboten); dort gibt es nur Knöpfe, die den Dienst in einem neuen Tab öffnen.

## E-Mail-Posteingang
Seite: /mail
Stichworte: mail email e-mail posteingang postfach gmx web.de gmail icloud yahoo outlook imap app-passwort anwendungspasswort verknüpfen konto nachrichten lesen
Menü Mehr → Dashboard → E-Mail. Ein Postfach nur zum Lesen: Der PC meldet sich per IMAP (verschlüsselt, Port 993) mit einem App-Passwort an und zeigt die neuesten Mails; ein Tipp öffnet die Mail. Es wird nichts gesendet, gelöscht, verschoben oder als gelesen markiert; HTML-Mails erscheinen als reiner Text, Bilder und Links aus dem Internet werden nicht geladen, Anhänge nur namentlich gelistet. Verknüpfen und Entfernen geht nur direkt am PC (bis zu 5 Postfächer); Knöpfe für GMX, web.de, Gmail, iCloud, Yahoo und Outlook füllen den Server aus und nennen, was beim Anbieter nötig ist (IMAP freigeben, App-/Anwendungspasswort erzeugen). Das Passwort wird nur auf dem PC geschützt gespeichert (nicht im Backup, nie an andere Geräte). Der Server muss eine öffentliche Internetadresse sein, nie der eigene PC oder das Heimnetz. Das Lesen der Mails ist nur Geräten erlaubt, die die Berechtigung „Admin“ haben, weil Mails privat sind. Ohne PC geht der Posteingang nicht. „Mit Google/Microsoft anmelden“ (OAuth) gibt es nicht – bei Gmail ist ein App-Passwort nötig, private Outlook.com-Konten erlauben die Passwort-Anmeldung meist nicht mehr.

## Wetter
Seite: /wetter
Stichworte: wetter vorhersage temperatur regen wind sonne schnee gewitter ort stadt standort stunden 7 tage sonnenaufgang sonnenuntergang
Menü Mehr → Dashboard → Wetter. Ort suchen oder „Mein Standort“ nehmen (bis zu 8 Orte als Chips); zeigt aktuelles Wetter (gefühlte Temperatur, Feuchte, Wind, Sonnenauf- und -untergang), die nächsten 24 Stunden mit Temperaturkurve und Regenwahrscheinlichkeit und 7 Tage mit Tiefst-/Höchstwert. Die Daten kommen direkt vom Browser kostenlos von Open-Meteo (ohne Konto, ohne Schlüssel); gesendet werden nur der gesuchte Ortsname bzw. die Koordinaten. Ohne Internet erscheint der zuletzt geladene Stand. Läuft ohne PC.

## Minispiele
Seite: /minispiele
Stichworte: minispiele spiele zwischendurch online zu zweit freunde raum raumcode einladen link mitspieler
Menü Spielbegleiter → Minispiele (auch unter Werkzeuge). Viele kleine Spiele; im Menü steht nur der Punkt „Minispiele“, jedes Spiel hat aber eine eigene Seite (Link): Schach, Tic-Tac-Toe, Vier gewinnt, Reversi, Dame, Mühle, Käsekästchen, Würfelblock, Poker, Blackjack, Solitär, Wortraten, Schiffe versenken, Flaggen-Quiz, Welt-Raten, Air-Hockey, Ziegelbrecher, Snake, 2048, Sudoku, Minesweeper, Kopfrechnen, Memory, Schere-Stein-Papier, Geografie, Blockfall, Wörtle, Fünf in Reihe, Sternenwächter, Flatterflug, Merkmuster, Lichter aus, Schiebepuzzle, Tippmeister, Reaktionstest. Oben filtern: Alle, Online, Zu zweit, Allein, Denken, Arcade. Soundeffekte (im Browser erzeugt, nichts wird geladen) lassen sich mit „Ton an/aus“ abschalten; bei Siegen gibt es Konfetti (nicht bei „Bewegung reduzieren“). Online spielen: „Online“ bzw. „Online spielen“ wählen, Namen eingeben, „Raum erstellen“ – es erscheint ein 6-stelliger Raumcode; den Code oder den kopierten Einladungslink an Freunde schicken, die „Beitreten“ drücken. Der Raum läuft über die Nexus-Cloud und leitet nur die Spielzüge weiter, gespeichert wird nichts; wer den Code kennt, kann beitreten (bis zu 8, ab dem dritten schaut man zu). Ohne Internet bzw. ohne Nexus-Cloud gehen nur die lokalen Modi. Alle Spiele gehen auf PC, iPad (hoch und quer, größere Bretter) und Handy: tippen und wischen, Snake und 2048 zusätzlich mit Steuerkreuz; auf dem Handy öffnet „Einladen“ das Teilen-Menü (z. B. WhatsApp). Android-Handys vibrieren kurz bei Zügen und am Spielende. Jedes Spiel liegt auf einer eigenen Spielfläche mit Symbol, Ton-Knopf und „Vollbild“: Vollbild nutzt den ganzen Bildschirm (im Browser echtes Vollbild, auf dem iPhone füllt das Spiel das Fenster), „Vollbild beenden“ oder Esc beendet es. Bestwerte bleiben auf diesem Gerät. Läuft ohne PC. Online spielen gehen alle Minispiele; Freunde lassen sich auch direkt aus „Freunde & Gruppe“ in jedes dieser Spiele einladen.

## Tic-Tac-Toe
Seite: /tictactoe
Stichworte: tic tac toe drei gewinnt kreuz kreis x o umsetzen verschieben verschwinden 5x5 computer ki schwierigkeit online zu zweit
Menü Spielbegleiter → Minispiele → Tic-Tac-Toe. Gegner: Computer (Leicht, Mittel, Schwer – auf Schwer ist der klassische Modus nicht zu schlagen), zu zweit an einem Gerät oder online. Modi: „Klassisch“ (3×3, drei in einer Reihe), „Umsetzen“ (jeder hat nur 3 Steine; liegen alle, wird ein eigener Stein umgesetzt – erst den Stein antippen, dann das neue Feld), „Verschwinden“ (nur 3 Steine; mit dem vierten verschwindet der älteste, der blasse Stein ist als Nächstes weg) und „5×5“ (vier in einer Reihe). Wer anfängt, wechselt jede Runde; der Punktestand zählt mit. Online ist der Raumersteller X.

## Flaggen-Quiz
Seite: /flaggen
Stichworte: flaggen quiz fahnen länder erdkunde kontinente europa asien afrika amerika ozeanien zeitrennen duell bestwert
Menü Spielbegleiter → Minispiele → Flaggen-Quiz. 196 Länder, wählbar nach Kontinent. Modi: „Flagge → Land“ und „Land → Flagge“ (je 10 Fragen, schnelle Antworten und Serien geben mehr Punkte), „Zeitrennen“ (60 Sekunden, falsch kostet 50 Punkte) und „Online-Duell“ (der Raumersteller startet, alle bekommen dieselben 10 Flaggen, am Ende die Rangliste). Tasten 1–4 antworten. Am Ende stehen die verpassten Flaggen unter „Zum Merken“. Bestwert pro Modus und Region. Flaggen: flag-icons (MIT-Lizenz), Ländernamen kommen vom Browser in der eingestellten Sprache.

## Vier gewinnt
Seite: /vier-gewinnt
Stichworte: vier gewinnt connect four steine spalte reihe computer ki online zu zweit
Menü Spielbegleiter → Minispiele → Vier gewinnt. 7×6-Feld, Spalte anklicken lässt einen Stein fallen; vier in einer Reihe (waagerecht, senkrecht, diagonal) gewinnt. Gegner: Computer (Leicht, Mittel, Schwer), zu zweit an einem Gerät oder online über einen Raumcode. Punktestand und wechselnder Anfang wie bei Tic-Tac-Toe.

## Memory
Seite: /paare
Stichworte: memory paare karten aufdecken gedächtnis merken bestzeit zu zweit
Menü Spielbegleiter → Minispiele → Memory. Größen 4×4, 5×4 und 6×6. Allein: Züge und Zeit zählen, Bestzeit pro Größe. Zu zweit an einem Gerät: wer ein Paar findet, darf weiter; am Ende gewinnt, wer mehr Paare hat. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle bekommen dieselben Karten, die wenigsten Züge gewinnen.

## Snake
Seite: /snake
Stichworte: snake schlange arcade retro wände bestwert
Menü Spielbegleiter → Minispiele → Snake. Pfeiltasten, WASD, Wischen oder das Steuerkreuz (Handy); Leertaste pausiert. Tempo Gemütlich, Normal oder Schnell; „Mit Wänden“ oder „Durch die Wand“. Bestwert pro Einstellung. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle bekommen dieselbe Reihenfolge der Äpfel, wer mehr frisst, gewinnt.

## 2048
Seite: /kacheln
Stichworte: 2048 kacheln schieben verdoppeln puzzle zahlen rückgängig
Menü Spielbegleiter → Minispiele → 2048. Pfeiltasten, WASD oder wischen schieben alle Kacheln; gleiche verschmelzen. Ein Zug lässt sich rückgängig machen. Das laufende Spiel und der Bestwert werden auf diesem Gerät gemerkt. Nach 2048 kann man weiterspielen. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). 3 Minuten mit demselben Feld, die meisten Punkte gewinnen; das eigene Spiel bleibt gemerkt.

## Minesweeper
Seite: /minen
Stichworte: minesweeper minen minensucher felder flaggen puzzle bestzeit
Menü Spielbegleiter → Minispiele → Minesweeper. Leicht 9×9 (10 Minen), Mittel 16×16 (40), Schwer 24×16 (70). Linksklick deckt auf, Rechtsklick oder lange drücken setzt eine Flagge (auf dem Handy auch per Schalter „Flaggen setzen“); eine Zahl antippen, deren Flaggen stimmen, deckt den Rest drumherum auf. Der erste Klick ist immer sicher. Bestzeit pro Stufe. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Gleich viele Minen für alle, wer zuerst fertig ist, gewinnt.

## Schere, Stein, Papier
Seite: /schnick-schnack
Stichworte: schere stein papier schnick schnack schnuck echse spock computer online best of
Menü Spielbegleiter → Minispiele → Schere, Stein, Papier. Gegen den Computer oder online; Klassisch oder „+ Echse & Spock“; Best of 1, 3 oder 5. Online ist es fair: die Wahl wird erst als Fingerabdruck (Hash) geschickt und aufgedeckt, wenn beide gewählt haben – passt die Antwort nicht dazu, ist die Runde ungültig.

## Reversi
Seite: /reversi
Stichworte: reversi othello steine umdrehen einklemmen brettspiel 8x8 computer zu zweit online zughilfe
Menü Spielbegleiter → Minispiele → Reversi. 8×8-Brett: Setze so, dass gegnerische Steine zwischen zwei eigenen eingeschlossen werden – sie werden umgedreht; wer am Ende mehr Steine hat, gewinnt. Wer nicht ziehen kann, setzt automatisch aus. Gegen den Computer (Leicht, Mittel, Schwer), zu zweit an einem Gerät oder online über einen Raumcode. „Zughilfe“ zeigt die erlaubten Felder.

## Schach zu viert
Seite: /schach-zu-viert
Stichworte: schach zu viert vier spieler 4 spieler kreuzbrett rot blau gelb grün online freunde
Menü Spielbegleiter → Minispiele → Schach zu viert. Kreuzförmiges 14×14-Brett mit vier Farben (Rot, Blau, Gelb, Grün), die im Uhrzeigersinn ziehen. Vereinfachte Regeln: keine Rochade, kein en passant, kein Schachmatt – wer einen König schlägt, wirft den Spieler raus (dessen Figuren bleiben grau stehen); der Bauer wird auf der 8. Reihe zur Dame; der letzte übrige Spieler gewinnt. Gegen drei Computer (Leicht, Mittel, Schwer), zu viert an einem Gerät oder online mit Raumcode (bis zu vier Personen, freie Plätze spielt der Computer des Gastgebers). Läuft ohne PC.

## Kartenwirbel
Seite: /kartenwirbel
Stichworte: kartenwirbel uno kartenspiel farben zahlen aussetzen richtungswechsel zieh zwei farbwahl zieh vier letzte karte
Menü Spielbegleiter → Minispiele → Kartenwirbel. Ablegespiel mit 108 eigenen Karten: gleiche Farbe oder gleiches Symbol legen, Aktionskarten (Aussetzen, Richtungswechsel, +2) und Farbwahl/+4. Wer zuletzt zwei Karten hat, tippt „Letzte Karte!“, sonst zwei Strafkarten. 2 bis 6 Spieler gegen Computer, an einem Gerät (Karten verdeckt beim Weitergeben) oder online mit Raumcode. Läuft ohne PC.

## Rommé
Seite: /romme
Stichworte: rommé romme rummy kartenspiel auslegen anlegen satz folge joker 30 punkte minuspunkte
Menü Spielbegleiter → Minispiele → Rommé. Zwei Kartenspiele mit sechs Jokern, 13 Karten pro Spieler. Ziehen (Stapel oder abgelegte Karte), Sätze und Folgen auslegen (erstes Auslegen mindestens 30 Punkte), an Kombinationen anlegen, eine Karte ablegen. Wer zuerst alle Karten los ist, gewinnt; Restkarten zählen als Minuspunkte. 2 bis 6 Spieler gegen Computer, an einem Gerät oder online. Läuft ohne PC.

## Schlangen & Leitern
Seite: /schlangen-leitern
Stichworte: schlangen leitern rutsche leiterspiel würfel brettspiel karten maps dschungel weltall unterwasser vulkan süßigkeiten
Menü Spielbegleiter → Minispiele → Schlangen & Leitern. Würfelspiel auf einem 10×10-Brett mit sechs Karten (Klassisch, Dschungel, Weltall, Unterwasser, Vulkan, Süßigkeiten). Leitern bringen nach oben, Schlangen nach unten; Optionen „Genau auf 100“ und „Sechs darf nochmal“. 2 bis 6 Spieler gegen Computer, an einem Gerät oder online. Läuft ohne PC.

## Schach
Seite: /schach
Stichworte: schach chess brettspiel figuren könig dame turm läufer springer bauer matt patt rochade en passant umwandlung computer zu zweit online lichess chess.com ziehen analyse partieanalyse auswertung genauigkeit patzer fehler ungenauigkeit pgn stockfish aufgabe puzzle taktik vollbild
Menü Spielbegleiter → Minispiele → Schach. Aufgebaut wie Lichess, mit sechs Reitern: „Spielen“, „Lichess“, „Chess.com“, „Analyse“, „Aufgabe“ und „Konto“. Unter „Spielen“ gibt es Zeitlimits (1+0 bis 15+10, wer die Zeit überschreitet, verliert) und Premoves (während der Gegner dran ist, einen Zug vormerken; auch bei Lichess). „Chess.com“: Profil, Wertungen, laufende Fernpartien und die Tagesaufgabe – selbst gespielt wird im Chess.com-Fenster, weil Chess.com keine Spiel-Schnittstelle für andere Seiten hat. „Konto“: Zahlen, Spielzeit und Elo von Lichess und Chess.com mit Abmelden bzw. Verbindung trennen. In der „Analyse“ erklärt ein Kasten „Warum?“, weshalb ein Zug gut oder schwach ist, und der „Probier-Modus“ lässt dich im Replay selbst ziehen und vergleichen. Alle Regeln: Rochade, en passant, Bauernumwandlung (Dame, Turm, Läufer, Springer), Schach, Schachmatt, Patt sowie Remis durch dreifache Stellungswiederholung, 50-Züge-Regel und zu wenig Material. Bedienung wie auf Lichess: Figur antippen und dann ein markiertes Feld – oder die Figur auf das Zielfeld ziehen; der letzte Zug ist grün, ein König im Schach rot. Figuren: die Lichess-2D-Figuren „cburnett“ von Colin M.L. Burnett (BSD-Lizenz). Über und unter dem Brett stehen Spielerleisten mit geschlagenen Figuren und Materialvorsprung (+N), daneben eine Zugtabelle in zwei Spalten. Fertig gespielte Partien werden automatisch unter Analyse → „Gespeichert“ abgelegt (suchen, nach Ergebnis filtern, umbenennen, löschen, als PGN kopieren; bleibt nach einem Neustart erhalten). Nach der Analyse zeigt „Wichtigste Momente“ die fünf größten Wendepunkte zum Anklicken, und deine Fehler und groben Fehler landen unter Aufgabe → „Eigene Fehler“ als Übungsaufgaben, bei denen du den Stockfish-Zug finden musst. Die Schach-Seite hat sechs Tabs: Start (großer „Jetzt spielen“-Button, Schnellauswahl Bullet/Blitz/Schnellschach/Klassisch/Freunde/Computer, deine Statistik und letzte Partien), Spielen, Online (Lichess und Chess.com), Lernen (sieben Eröffnungen mit Brett, Grundidee, Plänen und Fehlern; Taktikaufgaben wie Matt in 1/2 und Gabel; Tagesaufgabe; Eigene Fehler), Analyse und Konto. Am Ende einer Partie erscheint eine Ergebnis-Karte über dem Brett (bei Sieg mit Konfetti) mit „Revanche“ (gegen den Computer und zu zweit sofort mit getauschten Farben, online wird der Gegner gefragt und die Farben tauschen auf beiden Geräten), „Analysieren“ und „Neues Spiel“. Auf dem Handy ist die Partieanalyse mit waagerechter Bewertungsleiste und festgehaltenem Brett oben gebaut, und das Brett scrollt die Seite nicht mehr mit. Unter Lernen gibt es 21 Eröffnungen mit Grundidee, Plänen und typischen Fehlern, Taktik- und Mittelspiel-Aufgaben (Gabel, Fesselung, Spieß, Abzugsangriff, Grundreihe, Erstickungsmatt) und ein Endspiel-Training gegen Stockfish (Dame/Turm/zwei Türme gegen König matt setzen, Bauer zur Dame, Randbauer Remis halten).
„Spielen“: gegen den Computer (Leicht, Mittel, Schwer oder „Stockfish“ mit Stufe 1–8 von Anfänger bis volle Stärke; Farbe wählbar), zu zweit an einem Gerät („Drehen“) oder online über einen Nexus-Raumcode. Stockfish 17 läuft direkt im Browser (keine Verbindung nötig, beim ersten Mal werden etwa 7 MB geladen). Knöpfe: Zurück, Aufgeben (zweimal tippen), Analysieren, Neu. Alles bleibt auf der Seite, es gibt keine Links nach außen.
„Lichess“: echte Online-Partien auf diesem Brett über die offizielle Board-Schnittstelle von Lichess. „Mit Lichess anmelden“ öffnet ein kleines Lichess-Fenster (Anmeldung dort, das Passwort sieht Nexus nie), das sich danach von selbst schließt; man bleibt auf der Seite. Die Anmeldung bleibt etwa ein Jahr in diesem Browser gespeichert und wird nicht synchronisiert, „Abmelden“ widerruft sie bei Lichess. Danach: „Gegner suchen“ (10+0, 15+10, 30+0, 30+20, mit oder ohne Wertung – Lichess erlaubt über diese Schnittstelle nur Schnellschach und langsamer) oder „Gegen Stockfish spielen“ (Stufe 1–8, 5+3, 10+5 oder 15+10). Uhren laufen mit, Remis anbieten/annehmen, Abbrechen in den ersten Zügen, Aufgeben. Während einer Lichess-Partie sind Bewertung, Analyse und Aufgabe gesperrt (Fair-Play-Regeln von Lichess); nach der Partie „Partie analysieren“.
„Live zuschauen“ (unter Online): Lichess TV zeigt live die gerade beste Partie auf Lichess auf unserem Brett, mit Uhren und Kanälen (Top-Partie, Bullet, Blitz, Schnellschach, Klassisch, Chess960, Bots); endet sie, kommt die nächste. „Turniere live“ listet echte Turniere, die Lichess gerade überträgt – Runde antippen, Partie wählen, Züge erscheinen alle 15 Sekunden, mit Eröffnung und Zugliste zum Zurückblättern. World Chess, Chess24 und FIDE haben keine öffentliche Schnittstelle und lassen sich deshalb nicht so einbauen.
Chess.com: Auf Chess.com kann man nicht innerhalb von Nexus spielen – Chess.com hat keine Spiel-Schnittstelle, lässt sich nicht einbetten und erlaubt keine Anmeldung mit dem Chess.com-Passwort auf anderen Seiten. Stattdessen „Chess.com-Konto verbinden“ unter „Analyse“: einmal den Benutzernamen eingeben, er bleibt auf diesem Gerät gespeichert (nicht synchronisiert). Dann zeigt Nexus Profilbild, Titel, Wertungen (Rapid, Blitz, Bullet, Daily, Aufgaben) und die neuesten öffentlichen Partien – antippen analysiert sie sofort. „Aktualisieren“ lädt neu, „Trennen“ vergisst den Namen.
„Analyse“: Partie aus Chess.com oder Lichess (Konto verbinden wie oben, bei Lichess wird der angemeldete Name vorgeschlagen), „Diese Partie“ (die zuletzt gespielte) oder „PGN“ (einfügen). Bewertung: Hat Lichess die Partie schon analysiert, wird diese Analyse genommen; sonst rechnet Stockfish 17 im Browser jede Stellung durch (Fortschrittsbalken, „Stockfish 17 im Browser“). Startet Stockfish auf dem Gerät nicht, gibt es eine grobe Schnellanalyse. Angezeigt werden Bewertungsbalken, Verlaufsgrafik (antippen zum Springen), Genauigkeit in Prozent je Seite und die Zahl der Ungenauigkeiten (?!), Fehler (?) und Patzer (??) wie bei Lichess; bei jedem schlechten Zug steht „besser war …“ mit grünem Pfeil, ein blauer Pfeil zeigt den besten Zug der Stellung. Für die gerade gezeigte Stellung rechnet Stockfish danach tiefer weiter (Zeile mit Tiefe und Hauptvariante). „PGN kopieren“; Züge mit Pfeiltasten, Pos1/Ende oder den Knöpfen unter dem Brett durchgehen. Nichts wird zu Lichess hochgeladen.
„Aufgabe“: die tägliche Aufgabe von Lichess (frei nutzbar, CC0) direkt auf dem Brett lösen – „Tipp“ markiert die Figur, beim zweiten Mal zeigt ein Pfeil den Zug; falscher Zug → „Nochmal“.
Vollbild: siehe Minispiele (Knopf „Vollbild“ oben rechts in der Spielfläche).

## Dame
Seite: /dame
Stichworte: dame checkers draughts brettspiel schlagzwang springen mehrfach schlagen damestein krone computer zu zweit online
Menü Spielbegleiter → Minispiele → Dame. 8×8-Brett, gespielt wird auf den dunklen Feldern, Weiß beginnt unten. Steine ziehen schräg nach vorn; Schlagen ist Pflicht (die Steine, die schlagen können, leuchten, oben steht „Schlagzwang!“), auch rückwärts und mehrfach hintereinander. Mehrfachsprünge tippt man Sprung für Sprung, sobald der Weg eindeutig ist, läuft der Rest von selbst. Wer die letzte Reihe erreicht, wird Dame (Krone) und darf beliebig weit schräg ziehen und schlagen. Wer keinen Zug mehr hat, verliert; 15 Damenzüge je Seite ohne Schlagen ergeben Unentschieden. Gegen den Computer (Leicht, Mittel, Schwer), zu zweit an einem Gerät oder online. „Zurück“ nimmt Züge zurück (nicht online).

## Mühle
Seite: /muehle
Stichworte: mühle nine mens morris brettspiel steine setzen ziehen springen mühle schließen stein nehmen computer zu zweit online
Menü Spielbegleiter → Minispiele → Mühle. Jeder hat neun Steine. Erst werden sie abwechselnd auf freie Punkte gesetzt, danach entlang der Linien zum Nachbarpunkt gezogen (Stein antippen, dann Ziel); wer nur noch drei Steine hat, darf springen. Drei eigene Steine in einer Linie sind eine Mühle – dann blinken die gegnerischen Steine rot, die man nehmen darf (Steine in einer Mühle nur, wenn alle in Mühlen stehen). Wer weniger als drei Steine hat oder nicht mehr ziehen kann, verliert; 30 Züge je Seite ohne Mühle ergeben Unentschieden. Seitlich zeigen Punkte, wie viele Steine jeder noch in der Hand hat. Gegen den Computer (Leicht, Mittel, Schwer), zu zweit an einem Gerät oder online.

## Käsekästchen
Seite: /kaesekaestchen
Stichworte: käsekästchen kaesekaestchen kästchen linien punkte verbinden dots and boxes computer zu zweit online
Menü Spielbegleiter → Minispiele → Käsekästchen. Abwechselnd eine Linie zwischen zwei benachbarten Punkten ziehen (antippen); wer die vierte Seite eines Kästchens zieht, bekommt es (mit seinem Anfangsbuchstaben gefärbt) und ist gleich nochmal dran. Wer am Ende mehr Kästchen hat, gewinnt. Größen 3×3, 4×4, 5×5. Gegen den Computer: Leicht schließt Kästchen nur manchmal und zieht sonst zufällig, Mittel nimmt jedes Kästchen und gibt keine dritte Seite her, solange es geht, Schwer gibt außerdem am Ende immer die kürzeste Kette ab. Zu zweit an einem Gerät oder online über einen Raumcode.

## Würfelblock
Seite: /wuerfelblock
Stichworte: würfelblock würfel würfeln fünf würfel full house straße pasch bonus punkte block computer zu zweit online
Menü Spielbegleiter → Minispiele → Würfelblock. Fünf Würfel, pro Runde bis zu dreimal würfeln; Würfel antippen, um sie zu behalten (Schloss). Danach ein Feld im Block eintragen – die möglichen Punkte stehen im Block –, jedes Feld nur einmal: Einser bis Sechser (Summe dieser Augen; ab 63 Punkten oben 35 Bonus), Dreierpasch und Viererpasch (Summe aller Augen), Full House 25, kleine Straße (4 in Folge) 30, große Straße (5 in Folge) 40, fünf gleiche 50, Chance (Summe). Nach 13 Runden gewinnt die höchste Summe. Spielarten: Allein (Bestwert bleibt auf dem Gerät), gegen den Computer (Leicht, Mittel, Schwer – Schwer rechnet die Wahrscheinlichkeiten der nächsten Würfe aus), zu zweit mit 2–4 Leuten an einem Gerät oder online zu zweit.

## Solitär
Seite: /solitaer
Stichworte: solitär solitaer patience klondike karten kartenspiel ablegen stapel ass könig
Menü Spielbegleiter → Minispiele → Solitär. Klondike: Alle Karten nach Farbe von Ass bis König auf die vier Ablagen oben rechts legen. Unten abwärts in abwechselnden Farben (rot/schwarz) bauen, auf leere Spalten nur einen König. Oben links den Stapel antippen, um eine oder drei Karten zu ziehen (umschaltbar); ist er leer, wird der Ablagestapel wieder umgedreht. Eine Karte antippen legt sie automatisch an eine passende Stelle (Ablage zuerst); man kann Karten und ganze Reihen auch mit Maus oder Finger ziehen. „Zurück“ nimmt Züge zurück, „Automatisch ablegen“ erscheint, sobald alle Karten offen sind, „Neu geben“ mischt neu. Zeit, Züge und Bestzeit stehen oben; wenn kein Zug mehr möglich ist, gibt es einen Hinweis. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle bekommen dieselben Karten, wer sie zuerst abräumt, gewinnt.

## Wortraten
Seite: /wortraten
Stichworte: wortraten wort raten buchstaben galgenraten hangman ballons tiere essen gaming sport natur berufe zu zweit
Menü Spielbegleiter → Minispiele → Wortraten. Ein Wort Buchstabe für Buchstabe erraten (Bildschirmtastatur mit Ä, Ö, Ü oder die echte Tastatur). Jeder falsche Buchstabe lässt einen von acht Ballons platzen; sind alle weg, ist die Runde verloren und das Wort wird gezeigt. Allein: Themen Tiere, Essen, Gaming, Sport, Natur, Berufe oder Alle, mit Siegesserie und bester Serie. Zu zweit: Spieler 1 tippt ein Geheimwort (3–24 Buchstaben, auch mit Leerzeichen oder Bindestrich, optional mit Tipp) verdeckt ein, Spieler 2 rät; gezählt wird, wer öfter gewinnt.

## Schiffe versenken
Seite: /schiffe
Stichworte: schiffe versenken seeschlacht flotte schießen treffer wasser computer online fair
Menü Spielbegleiter → Minispiele → Schiffe versenken. Flotte aus 5 Schiffen auf 10×10 (Koordinaten A–J, 1–10): Flugzeugträger (5), Schlachtschiff (4), Kreuzer (3), U-Boot (3), Schnellboot (2) – als Bilder, die mit Blender gerendert wurden; Schiffe berühren sich nicht. Aufstellen: Schiffe mit Maus oder Finger an ihren Platz ziehen (grün = passt, rot = geht nicht), antippen dreht ein Schiff; „Selbst aufstellen“ legt alle Schiffe in den Hafen unter dem Meer, von dort zieht man sie ins Meer; aus dem Meer herausgezogen kommt ein Schiff zurück in den Hafen; „Zufällig“ stellt die Flotte zufällig auf. Losgehen geht erst, wenn alle Schiffe stehen. Jeder Schuss ist eine Bombe, die aufs Feld fällt: bei einem Treffer gibt es einen Feuerball (danach brennt das Feld), daneben eine Wasserfontäne; Bombe, Explosion, Fontäne und Feuer sind mit Blender gerendert. Während eine Bombe fällt, kann niemand schießen. Wer trifft, darf nochmal; um ein versenktes Schiff wird automatisch Wasser markiert, versenkte gegnerische Schiffe erscheinen als Wrack. Gegen den Computer: Leicht schießt nur zufällig, Mittel verfolgt Treffer, Schwer verfolgt Treffer und sucht im Schachbrettmuster dort, wo noch die meisten Schiffe passen. Online: Die Flotte wird zu Beginn nur als Fingerabdruck (Hash) geschickt und am Ende aufgedeckt – passt sie nicht zu den Antworten, warnt das Spiel, sonst steht „Fair geprüft“.

## Sudoku
Seite: /sudoku
Stichworte: sudoku rätsel zahlen 9x9 notizen tipp fehler bestzeit leicht mittel schwer
Menü Spielbegleiter → Minispiele → Sudoku. Jedes Rätsel wird neu erzeugt und hat genau eine Lösung (Leicht, Mittel, Schwer). Feld antippen, Zahl wählen; „Notizen“ für kleine Merkzahlen, „Tipp“ füllt ein Feld, „Zurück“ macht rückgängig. „Fehler zeigen“ markiert falsche Zahlen sofort. Bestzeiten je Stufe zählen nur ohne Tipps. Am PC: Ziffern, Pfeiltasten, Entf, N für Notizen. Das laufende Rätsel bleibt auf dem Gerät gespeichert. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle bekommen dasselbe Rätsel, wer es zuerst löst, gewinnt.

## Kopfrechnen
Seite: /kopfrechnen
Stichworte: kopfrechnen mathe rechnen plus minus mal geteilt 60 sekunden rekord tempo
Menü Spielbegleiter → Minispiele → Kopfrechnen. 60 Sekunden so viele Aufgaben wie möglich: Leicht (Plus/Minus), Mittel (auch Mal/Geteilt), Schwer (größere Zahlen, gemischte Aufgaben). Richtig gibt einen Punkt, falsch kostet 3 Sekunden; ab Mittel bringt jede 5er-Serie 3 Sekunden extra. Auf Handy/iPad gibt es ein Ziffernfeld, am PC einfach tippen und Enter. Rekord je Stufe bleibt auf dem Gerät. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle bekommen dieselben Aufgaben.

## Poker
Seite: /poker
Stichworte: poker texas holdem hold em karten chips blinds flop turn river all-in computer zu zweit online freunde spielgeld
Menü Spielbegleiter → Minispiele → Poker. Texas Hold'em mit Spielgeld (kein echtes Geld, keine Käufe): jeder bekommt zwei Karten, fünf liegen offen in der Mitte (Flop, Turn, River); die beste Hand aus fünf Karten gewinnt. Gegen 1 bis 5 Computer (Leicht spielt locker und ungenau, Mittel nach Gewinnchance und Pot-Größe, Schwer setzt für Wert, blufft ab und zu und wählt die Einsatzhöhe) oder mit 2 bis 6 Leuten an einem Gerät: reihum weitergeben, die eigenen Karten erst mit „Karten ansehen“ aufdecken. Online spielen 2 bis 6 Leute, jeder an seinem Gerät: „Online“ wählen, Raum erstellen und den Link verschicken; jeder in der Runde kann starten, auf Wunsch sitzen bis zu 4 Computer mit am Tisch (mit Roboter-Symbol). Ein Gerät teilt aus und schickt jedem nur die eigenen Karten; pro Zug sind 40 Sekunden Zeit, danach wird geschoben oder gepasst; die nächste Hand kommt von selbst. Wer die Seite neu lädt, behält seinen Platz; geht das austeilende Gerät weg, macht ein anderes weiter und die offene Hand wird neu ausgeteilt. Jeder startet mit 1000 Chips, die Blinds (10/20) verdoppeln sich alle 10 Hände; Aktionen: Passen, Schieben, Mitgehen, Setzen/Erhöhen (Schieberegler, ½ Pot, Pot, All-in). Nebentöpfe bei All-in werden richtig aufgeteilt. Unten steht die eigene beste Hand. Wer alle Chips hat, gewinnt das Turnier.

## Blackjack
Seite: /blackjack
Stichworte: blackjack 21 karten chips geber dealer verdoppeln teilen split versicherung spielgeld
Menü Spielbegleiter → Minispiele → Blackjack. Gegen den Geber mit Spielgeld (Start 1000 Chips, bleibt auf diesem Gerät gespeichert). Einsatz mit den Chips 5, 10, 25, 100, 500 zusammenklicken, „Austeilen“ (oder „Wieder N“ für den letzten Einsatz). Regeln: 6 Kartenspiele, der Geber zieht bis 17 und bleibt bei weicher 17 stehen, Blackjack zahlt 3:2; Karte, Halten, Verdoppeln (eine Karte), Teilen bis zu 4 Hände (geteilte Asse bekommen nur eine Karte), Versicherung (zahlt 2:1), wenn der Geber ein Ass zeigt. „Tipp“ zeigt für jede Hand den Zug der Grundstrategie. Bei 0 Chips: „Neu anfangen“. Anzeige: Chips, höchster Stand, gewonnene Hände. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle beginnen mit 1000 Chips, nach 3 Minuten gewinnt, wer die meisten hat; das eigene Guthaben bleibt unberührt.

## Air-Hockey
Seite: /air-hockey
Stichworte: air hockey airhockey puck schläger tor zu zweit computer tischspiel
Menü Spielbegleiter → Minispiele → Air-Hockey. Wer zuerst 5, 7 oder 10 Tore schießt (einstellbar), gewinnt. Gegen den Computer (drei Stufen) oder zu zweit an einem Gerät: Jeder steuert mit dem Finger seinen Schläger in seiner Hälfte (Multi-Touch). „Großer Tisch“ zeigt das Spielfeld über den ganzen Bildschirm; im Querformat liegt der Tisch quer (links gegen rechts) – iPad oder Handy flach hinlegen. Nach jedem Tor gibt es eine kurze Pause mit „TOR!“, der Puck zieht eine Spur, Treffer sprühen Funken. Escape oder das X schließt den großen Tisch. Am PC steuert die Maus. Online verbinden sich die Geräte wenn möglich direkt; reißt die Verbindung ab, geht das Spiel nach dem Wiederverbinden von selbst weiter.

## Ziegelbrecher
Seite: /ziegel
Stichworte: ziegelbrecher ziegel ball schläger mauer arcade level leben rekord
Menü Spielbegleiter → Minispiele → Ziegelbrecher. Ball mit dem Schläger abprallen lassen und alle Ziegel abräumen; stärkere Ziegel brauchen mehrere Treffer. Wo der Ball auf den Schläger trifft, bestimmt den Winkel. 3 Leben, jedes geschaffte Level gibt ein Leben dazu (bis 5) und wird schneller. Steuerung mit Maus, Finger oder Pfeiltasten; Tippen bzw. Leertaste schießt den Ball ab. Rekord bleibt auf dem Gerät. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). 5 Minuten, die meisten Punkte gewinnen.

## Aim-Trainer und Reaktionstest
Seite: /aim
Stichworte: aim trainer zielen reaktion reaktionstest training fps shooter ziele klicken bestwert genauigkeit millisekunden
Menü Mehr → Dashboard → Aim-Trainer. Aim-Trainer: 30 Sekunden Ziele treffen, Modus „Tempo“ (große Ziele) oder „Präzision“ (kleine, schneller weg); Punkte aus Treffern, Genauigkeit und mittlerer Reaktionszeit, Bestwert pro Modus. Reaktionstest: 5 Versuche, klicken sobald die Fläche grün wird, Durchschnitt und Bestwert. Die gemessene Zeit enthält auch die Verzögerung von Bildschirm und Maus. Alles bleibt auf diesem Gerät, läuft ohne PC.

## Weltuhr und Session-Planer
Seite: /weltuhr
Stichworte: weltuhr uhrzeit zeitzone zeitverschiebung städte planer session freunde ausland new york tokio london
Menü Mehr → Dashboard → Weltuhr. Analoge und digitale Uhren für die eigene Zeitzone und ausgewählte Städte (mit Zeitunterschied und Tageszeit). Der Session-Planer zeigt für eine gewählte Uhrzeit bei dir, wie spät es in den anderen Städten ist – praktisch, um mit Freunden im Ausland eine Spielzeit zu finden. Läuft ohne PC.

## Skizzenblock
Seite: /skizze
Stichworte: skizze zeichnen malen whiteboard strategie stift marker radierer bild speichern png
Menü Mehr → Dashboard → Skizzenblock. Zeichenfläche mit Stift (mit Druckstärke bei Grafiktablett-Stiften), Marker und Radierer, Farben, Stärke, Raster, helles oder dunkles Papier, Rückgängig/Wiederholen (Strg+Z / Strg+Umschalt+Z) und „Als Bild speichern“ (PNG). Die Skizze bleibt im Browser auf diesem Gerät gespeichert. Läuft ohne PC.

## Was spiele ich? (Zeit-Finder, Challenges, Bingo)
Seite: /play
Stichworte: zeit finder wie viel zeit habe ich minuten was soll ich spielen vorschlag zufall challenge herausforderung generator bingo karte reihe spalte diagonale teilen link bild ki ai automatisch aufgaben vorschlagen generieren
Spielbegleiter → Was spiele ich?. „Zeit-Finder“: verfügbare Zeit wählen (10–15, 30, 45, 60, 90, 120+ Minuten oder eigene), Filter (Backlog-Status, Kategorie, zuletzt gespielt, nur installierte). Vorgeschlagen werden nur Spiele, deren Sitzungsdauer bekannt ist – aus deiner Angabe im Backlog oder dem Median der echten Sitzungen im Gaming-Verlauf (ab 3 Sitzungen von mindestens 5 Minuten); jede Karte nennt die Gründe (z. B. „Als Nächstes“, „Priorität hoch“, „Du hast notiert, wo du warst“). Spiele ohne bekannte Dauer stehen getrennt unter „Dauer unbekannt“. „Zufällig eins davon“ zieht eins (höhere Priorität öfter). „Challenges“: „Vorschläge erzeugen“/„Neu würfeln“ – allgemeine Vorschläge (als solche markiert, „falls das Spiel es erlaubt“) und, wenn gewünscht, Vorschläge aus deinen Daten (lange nicht gespielt, „Als Nächstes“ noch nie gespielt, nächste Etappe eines Zielpfads, offene Funde). Spielspezifische Challenges legst du selbst an („Eigene Challenge“) – Nexus erfindet keine. Speichern, bearbeiten, abhaken. „Bingo“: Neue Karte (3×3, 4×4, 5×5, Mitte frei bei ungerader Größe), Vorlage „Allgemein“ oder „Koop-Abend“ und/oder eigene Aufgaben (eine pro Zeile); „Aufgaben von der KI“: Spiel wählen, Größe (3×3, 4×4 oder 5×5) festlegen, „Aufgaben vorschlagen“ – die KI (Lokale KI/Ollama, 0 €, oder Claude) schreibt so viele Aufgaben zu genau diesem Spiel, wie die Größe braucht; doppelte, zu lange und Überschriften werden aussortiert, die Aufgaben landen bei den eigenen Aufgaben und lassen sich noch ändern (die KI ersetzt dabei die Vorlage). Dafür muss unter KI-Assistent → Einrichten „Lokale KI“ oder „Claude“ gewählt sein, sonst erscheint ein Hinweis; die Karte geht immer auch ohne KI. Felder antippen; volle Reihen, Spalten und Diagonalen werden grün und gemeldet. „Als Bild“ (PNG), „Als Datei“ (JSON), „Link teilen“ (die Karte steckt nur im Link, nichts liegt online – Empfänger kann sie als eigene Karte speichern), „Neu mischen“, „Häkchen zurücksetzen“. Alles funktioniert ohne PC; die Spieleliste ist der zuletzt vom PC bekannte Stand.

## Steam verknüpfen
Seite: /games
Stichworte: steam api schlüssel key steam id bibliothek importieren spielzeit
Unter Spiele → Chip „Steam“: eigenen Steam-Web-API-Schlüssel und Steam-ID eintragen. Dann zeigt die App alle gekauften Spiele mit Spielzeit. Eine Karte antippen: installiert = das Spiel startet sofort (noch nicht in der Bibliothek → wird dabei hinzugefügt), nicht installiert = Steam öffnet die Installation. Der Schlüssel wird nur verschlüsselt (Windows-DPAPI) auf dem PC gespeichert und nie angezeigt oder ins Backup geschrieben.

## Game Pass
Seite: /games
Stichworte: xbox game pass katalog abo
Chip „Game Pass“ zeigt den öffentlichen Katalog (Markt einstellbar). Muss in den Einstellungen eingeschaltet sein. Ob du ein Abo hast, kann die App nicht prüfen. Karte antippen: installiert = starten, sonst öffnet die Xbox-App die Installationsseite.

## Programme
Seite: /programs
Stichworte: programme apps discord browser obs starten freigeben
Wie Spiele, aber für Programme (Discord, Browser, OBS …), angezeigt als App-Symbole wie auf dem Handy: Symbol antippen startet das Programm am PC; lange drücken (oder „Bearbeiten“ oben und dann antippen) öffnet die Einstellungen. Ein grüner Punkt heißt: läuft gerade. Bekannte Programme (Discord, OBS, Spotify, Steam, Browser …) zeigen ihr echtes Logo, auch ohne PC; andere bekommen das Programmsymbol vom PC (auch Startmenü- und Store-Apps wie der Minecraft Launcher, ab Version 2.9 auch für schon vorhandene Einträge). Freigabe einer EXE nur am PC.

## Quick Actions
Seite: /quick
Stichworte: quick action schnellaktion mehrere schritte ein tipp makro ablauf
Eigene Ein-Tipp-Aktionen aus mehreren Schritten, z. B. „Discord öffnen + Profil Streaming + Sound“. Bausteine: Programm/Spiel starten, Profil aktivieren, Sound abspielen, Medientaste, Overlay, Aufnahme/Replay, Benachrichtigung, Warten (Sekunden), „nur wenn läuft / nur wenn nicht läuft“. Optional „Vor dem Ausführen nachfragen“, Favorit, auf dem Dashboard zeigen. Einer Quick Action kann ein Hotkey zugewiesen werden. Abläufe (Szenen): Oben auf der Seite „Abläufe“ siehst du jeden Schritt einer laufenden Quick Action (erledigt, läuft, Fehler, übersprungen) auf allen Geräten; „Abbrechen“ stoppt vor dem nächsten Schritt und unterbricht auch eine Wartezeit sofort. Schon erledigte Schritte bleiben erledigt; hat der Ablauf das Profil gewechselt, bringt „Profil zurücksetzen“ das vorherige zurück. Dieselbe Quick Action läuft nicht zweimal gleichzeitig.

## Widget-Baukasten
Seite: /widgets
Stichworte: eigene widgets baukasten editor desktop widget uhr knopf gestalten
Eigene Widgets frei gestalten: Texte, Uhr, Werte (CPU, RAM …), Knöpfe für Aktionen (auch Medientasten und „Seite öffnen“), Symbole, Stoppuhr oder Countdown, Bilder, Formen. Gestalten geht auch ohne PC – gespeichert wird, sobald der PC wieder verbunden ist. Verwendbar auf dem Dashboard, im Overlay und als Fenster auf dem Windows-Desktop. Auf dem Windows-Start- oder Sperrbildschirm geht das nicht – Windows erlaubt dort keine fremden Widgets.

## Gaming-Profile
Seite: /profiles
Stichworte: profil competitive streaming wechsel automatisch audio layout theme farben je spiel design
Ein Profil bündelt Audio-Ausgabe, Soundboard-Lautstärke und -Sammlung, Programme, Quick Actions, Hotkeys und Dashboard-Layout. „Automatischer Wechsel“: Startet ein Spiel, das einem Profil zugeordnet ist, wird das Profil aktiv; endet es, kehrt die App zum vorherigen zurück. Eigenes Theme je Profil (Profil bearbeiten → „Eigenes Theme für dieses Profil“: Modus, Haupt-, Akzent-, Hintergrundfarbe, optional Hintergrundbild): Solange das Profil aktiv ist, zeigen PC, Handy und iPad diese Farben – so bekommt jedes Spiel sein Theme, wenn es einem Profil zugeordnet ist. Danach kommt das eigene Design zurück. Auf jedem Gerät abschaltbar: Einstellungen → Design → „Themes der Gaming-Profile anzeigen“.


## Spielmodus: Programme beim Spielen schließen
Seite: /profiles
Stichworte: spielmodus programme schließen beenden chrome discord browser hintergrund ressourcen wieder öffnen gaming modus
Unter Profile → „Spielmodus: Programme schließen“ trägst du Programme ein (z. B. chrome, Discord). Startet ein Spiel, werden sie gebeten, sich zu schließen – wie ein Klick auf ihr X, nie hart beendet. Fragt ein Programm nach dem Speichern oder hat es kein Fenster (nur im Infobereich), bleibt es offen und es kommt eine Benachrichtigung. Wenn das letzte Spiel endet, werden die geschlossenen Programme wieder gestartet (abschaltbar; offene Tabs stellt nur das Programm selbst wieder her). Nicht eintragbar: Windows-Prozesse, Spiele-Launcher (Steam, Epic, EA, Battle.net …), Anti-Cheat und der Begleiter. Das laufende Spiel wird nie geschlossen. Die Vorschau zeigt, was gerade laufen würde. Einstellen nur mit Admin-Recht. Nur im Windows-Begleiter.
## Automatisierungen
Seite: /automations
Stichworte: automatisierung wenn dann regel auslöser trigger spielstart
Wenn-Dann-Regeln, die der Begleiter selbst ausführt. Auslöser: Spiel startet/endet, Profil gewechselt, Audiogerät fehlt, Begleiter gestartet, Update fehlgeschlagen u. a. Schutz vor Endlosschleifen, Drosselung und Erkennung widersprüchlicher Regeln sind eingebaut. Die letzten 10 Ausführungen stehen bei jeder Regel.

## Hotkeys & Makros
Seite: /hotkeys
Stichworte: hotkey tastenkürzel tastenkombination global medientasten makro belegt
Globale Tastenkombinationen am PC, funktionieren auch im Spiel. Aktion: eine Quick Action, ein Sound, ein Profil, eine Medientaste u. a. Status „bereits belegt“ heißt: ein anderes Programm nutzt die Kombination. Von Windows reservierte Kombinationen werden abgelehnt. Makros, die Spiel-Eingaben automatisieren (Tasten spammen, Auto-Bauen, Waffenwechsel), gibt es bewusst nicht – das verstößt gegen die Regeln der meisten Spiele und kann zum Bann führen.

## Soundboard
Seite: /soundboard
Stichworte: soundboard sound abspielen myinstants import sammlung lautstärke wiederholen discord
Sounds werden auf dem PC abgespielt. Import: Datei hochladen (MP3, WAV; OGG braucht unter Windows einen Codec) oder Link (z. B. MyInstants mit öffentlichem MP3). Pro Sound: Name, Lautstärke, Farbe, Wiederholen, Hotkey. Sammlungen gruppieren Sounds; ein Profil kann eine Sammlung aktivieren. „Alle stoppen“ beendet alles. Abspielmodus: überlagern oder ersetzen, maximale Anzahl gleichzeitig.

## Audio Center und Discord
Seite: /audio
Stichworte: audio ausgabe gerät mikrofon durchleitung discord virtuelles kabel vb cable mithören testton echo
Ausgabegerät für das Soundboard, Mithören (Monitoring) auf Kopfhörer, Mikrofon-Durchleitung. Damit andere im Discord-Sprachkanal deine Sounds hören: VB-Audio Virtual Cable installieren, Soundboard-Ausgabe = „CABLE Input“, Mikrofon-Durchleitung an (echtes Mikrofon wählen), in Discord Eingabegerät = „CABLE Output“. Hinweis: Dieser Weg wurde nicht in einer echten Discord-Runde getestet. Die App kann nicht feststellen, ob Discord das Kabel wirklich nutzt.

## Discord einrichten: Sounds für andere hörbar machen
Seite: /audio
Stichworte: discord einrichten soundboard sprachkanal andere hören freunde mikrofon kabel
1. VB-Audio Virtual Cable installieren (kostenlos, vb-audio.com), PC neu starten.
2. Audio Center: Soundboard-Ausgabe = „CABLE Input“, „Mithören“ auf deine Kopfhörer.
3. Audio Center: Mikrofon-Durchleitung an und dein echtes Mikrofon wählen – sonst hört man dich nicht mehr.
4. Discord → Einstellungen → Sprache & Video: Eingabegerät = „CABLE Output“. Rauschunterdrückung ggf. aus, sonst werden Sounds weggefiltert.
Prüfen: Discord „Mikrofon testen“. Hinweis: nicht in einer echten Discord-Runde getestet; die App sieht nicht, ob Discord das Kabel nutzt.

## PC Monitor
Seite: /monitor
Stichworte: cpu ram gpu temperatur auslastung speicher festplatte vram leistung monitor fps messwerte ausschalten abschalten
Live-Werte: CPU-Auslastung, RAM, GPU-Auslastung, Laufwerke, Netzwerk, Energie. VRAM und GPU-Temperatur nur mit NVIDIA. CPU-Temperatur meist nicht verfügbar (Windows bietet ohne Treiber keine Quelle). FPS werden nicht gemessen – dafür bräuchte es einen Frame-Capture-Dienst. Werte werden nur abgefragt, solange die Seite oder ein System-Widget sichtbar ist. Unter „Messwerte“ (unten auf der Seite, Recht „Verwalten“) lässt sich jeder Wert einzeln ausschalten: CPU, Arbeitsspeicher, Grafikkarte, Laufwerke. Ausgeschaltet wird er gar nicht erst gemessen – auch nicht für Overlay, Spiel-Statistik und Assistent; bei der Grafikkarte spart das am meisten (kein nvidia-smi).

## Netzwerkdiagnose (Ping Doctor)
Seite: /network
Stichworte: ping jitter paketverlust lag latenz internet server router verbindung qualität
Ping, Jitter und Paketverlust zu Router, Internet (Cloudflare 1.1.1.1, Google 8.8.8.8) und bis zu 3 eigenen Zielen (z. B. Spiel-Server, wenn du die Adresse kennst). Gemessen vom PC, alle 2 Sekunden, nur solange die Seite offen ist. Bewertung: Ausgezeichnet bis Schlecht nach Faustregeln. Viele Router und manche Server beantworten keinen Ping – das erscheint als Verlust, obwohl alles geht.

## Gaming-Verlauf
Seite: /history
Stichworte: verlauf spielzeit statistik sitzungen gespielt startfehler statistik-karte bild teilen zusammenfassung jahresrückblick
Erkannte Spielsitzungen mit Dauer, optional CPU/RAM/GPU-Mittelwerte, Starts und Startfehler. Abschaltbar; „Verlauf löschen“ löscht alles. Bleibt auf dem PC. „Statistik-Karte“: gestaltete Zusammenfassung für 7 Tage, Monat, Jahr oder alles (Spielzeit, Sitzungen, meistgespielte Spiele, längste Sitzung, Auslastung falls gemessen, Vergleich mit dem vorherigen Zeitraum, Level/Erfolge), Hoch- oder Querformat, Inhalte wählbar; speichern als Bild (PNG) oder Daten (CSV/JSON). Wird nur auf dem Gerät erstellt, nie veröffentlicht; fehlende Werte werden weggelassen.

## Deal Radar
Seite: /deals
Stichworte: deal preis angebot sale rabatt wunschliste zielpreis steam günstig xbox microsoft store vergleich hinzufügen name instant gaming eneba keyforsteam gg.deals ggdeals key keys keyshop keyshops tiefstpreis
Ohne PC prüft das Handy die Xbox-Preise selbst beim Microsoft Store („Xbox-Preise prüfen“, auch gleich nach dem Hinzufügen); Steam-Preise ohne PC kommen aus der Steam-Preisliste der Website (rund 3000 beliebte Spiele, alle 6 Stunden erneuert, nur Shop-Land DE) – Steam erlaubt keine Abfrage direkt aus dem Browser; seltene Spiele prüft der PC beim Verbinden. Zuordnung nur zum Spiel selbst oder einer Edition („Minecraft“ wird nicht „Minecraft Legends“). Wunschliste als Kacheln: Originalbild des Spiels, darunter der Preis bei Xbox (Microsoft Store) und bei Steam, der günstigere grün. Kachel antippen = Details mit Preisverlauf, Zielpreis, Links zu den Shops und „Läuft das auf meinem PC?“; dort „Bearbeiten“ für Zielpreis und Notiz. Einstellungen (Preisabfrage, Xbox-Vergleich, Steam-Wunschliste, Shop-Land) sind unten eingeklappt. Zum Hinzufügen reicht der Name des Spiels („Spiel hinzufügen“) – mit PC sucht es der PC im Steam-Shop; ohne PC prüft das Handy den Preis sofort selbst (Xbox im Microsoft Store, Steam in der Preisliste der Website) und merkt den Namen für den PC vor. „Genauer suchen“ zeigt Treffer zur Auswahl. Mit „Steam-Wunschliste automatisch übernehmen“ holt der PC bei jeder Prüfung deine Steam-Wunschliste (sie muss öffentlich sein). „Auch im Microsoft Store (Xbox) vergleichen“ zeigt zusätzlich den Preis aus dem Katalog der Xbox-App und ob er günstiger als Steam ist. Preise werden nur abgefragt, wenn „Preise im Steam-Shop abfragen“ an ist; dann höchstens alle 6 Stunden und nie während eines Spiels. Benachrichtigung, wenn der Zielpreis erreicht ist. Preisverlauf = nur selbst gesehene Preise. Andere Shops (Epic, GOG, Key-Seiten) werden nicht abgefragt. Key-Shops: Mit einem kostenlosen GG.deals-API-Schlüssel (bei gg.deals anmelden → im Konto API-Schlüssel erstellen, gg.deals/api; am PC unter Deal Radar → Einstellungen → „Key-Shop-Preise (GG.deals)“ eintragen, wird geprüft und verschlüsselt gespeichert) zeigt der Deal Radar je Spiel den günstigsten Key-Shop-Preis (Instant Gaming, Eneba und viele mehr), den Tiefstpreis und den günstigsten offiziellen Shop; der Zielpreis-Alarm zählt den Key-Shop-Preis mit. Einzelpreise je Shop zeigt „Alle Angebote bei GG.deals“. Dazu Links „Bei Instant Gaming / Eneba / Keyforsteam ansehen“ (Suche mit Euro-Preisen). Ohne Schlüssel kein Key-Shop-Preis (Instant Gaming, Eneba und Keyforsteam haben keine öffentliche Preisabfrage). Nicht jeder günstigste Key ist ein Steam-Key – Region und Plattform im Shop prüfen.

Preisvergleich (Keyforsteam): Im Deal Radar ein Spiel öffnen → „Preise laden“. Der PC holt die Spieleseite von keyforsteam.de (nur auf Knopfdruck, höchstens alle 5 Sekunden, 6 Stunden gespeichert) und zeigt die Angebote mit Shop, offiziell/Key-Shop, Shop-Bewertung, Edition, Region, Plattform, Preis inklusive günstigster Zahlungsgebühr und Gutschein. Oben: günstigster offizieller Shop und günstigster Key-Shop derselben Edition. Filter: Edition, Region, „Nur offizielle Shops“. Konto-Angebote (fremdes Spielkonto statt Key) sind ausgeblendet und lassen sich einblenden. Findet Keyforsteam das Spiel unter dem Namen nicht, den Link der Spieleseite einfügen. Key-Shops sind Marktplätze – Keys können gesperrt werden; Region und Plattform vor dem Kauf prüfen.

## Overlay & Aufnahme
Seite: /overlay-settings
Stichworte: overlay game bar aufnahme replay clip obs nvidia shadowplay xbox steam discord hud
Overlay im Stil der Xbox Game Bar mit frei verschiebbaren Widgets. Aufnahme und Replay über OBS (WebSocket, Passwort bleibt geschützt auf dem PC) oder per Tastenkürzel an NVIDIA, Xbox Game Bar, Steam oder Discord. Anbieter pro Funktion wählbar. Widgets im Overlay: Spiel, PC-Werte, Sounds, Quick Actions, Mini-Deck (die ersten Tasten deines Decks), Medien (Play/Pause, Lauter, Leiser), Timer, Uhr, Notizen, „Als Nächstes“ und eigene Widgets aus dem Baukasten.

## PC verbinden
Seite: /connect
Stichworte: verbinden koppeln handy tablet adresse qr code pc nicht erreichbar abmelden automatisch wieder verbinden neu koppeln ip geändert feste ip
Verbindung zu deinem PC herstellen oder wechseln. Bei mehreren PCs: hier umschalten. „Abmelden“ löscht die Kopplung auf diesem Gerät. Einmal koppeln reicht: Das Handy bleibt gekoppelt (auch nach Neustart von Handy oder PC) und verbindet sich von selbst, sobald der PC an ist – bei geöffneter App innerhalb weniger Sekunden. Gespeichert ist die Kopplung für die Adresse, unter der die App geöffnet wurde (z. B. http://192.168.178.20:8787) – am besten als Lesezeichen oder „Zum Home-Bildschirm“. Gibt der Router dem PC eine neue IP, meldet der PC das; dann den QR-Code einmal neu scannen und im Router eine feste IP für den PC einstellen.

## Geräte
Seite: /devices
Stichworte: geräte gekoppelt entfernen rechte berechtigungen handy verloren
Alle gekoppelten Geräte mit Rechten (ansehen, starten, Soundboard, verwalten, admin). Entfernen trennt sofort. Ein verlorenes Handy hier entfernen.

## Gerät koppeln
Seite: /pair
Stichworte: koppeln code qr neues gerät iphone ipad android ohne tailscale cloud konto website github.io
Am PC „Neuen Code erzeugen“, QR-Code mit dem Handy scannen oder Code eingeben, am PC „Erlauben“. Codes gelten 5 Minuten und nur einmal. Nach Fehlversuchen wird das ratende Gerät gesperrt.
Ohne Tailscale auf der Website (github.io): Oben auf „PC verbinden“ steht „Ohne Tailscale: über dein Cloud-Konto verbinden“. Auf dem Gerät mit dem Cloud-Konto anmelden, das auch am PC im Nexus Gaming Hub unter „Cloud“ angemeldet ist (und dort die Cloud-Verbindung an), dann „Über mein Konto verbinden“: Die Seite findet den PC über die Cloud – in jedem Netz, ohne Adresse, ohne Code. Ein nur lokal angemeldetes Konto (Konto am PC) reicht dafür nicht. Ganz ohne Konto: Ein Gerät, das einmal mit dem PC gekoppelt ist (z. B. über Tailscale oder im WLAN per QR-Code), bekommt vom PC dessen eigene Cloud-Verbindung und findet ihn danach in jedem Netz von selbst – ohne Tailscale, ohne Anmeldung. Abschalten: am PC unter Einstellungen → Verbindung „Unterwegs über die Cloud erreichbar“ ausschalten. Ein am PC entferntes Gerät kann sich darüber nicht mehr anmelden.
Der QR-Code nutzt zuerst einen festen Namen des PCs (Router-Name wie gaming-pc.fritz.box oder Tailscale-Name), dann die WLAN-IP – mit festem Namen bleibt die Kopplung, auch wenn der Router dem PC eine neue IP gibt.

## iPhone/iPad dauerhaft verbunden
Seite: /devices
Stichworte: hilfe tailscale unterwegs mobilfunk feste adresse local bonjour verbindung weg wieder koppeln home-bildschirm app symbol safari andere adresse übertragen zugang website github offline kein pc verbunden ip geändert tailscale fritzbox
Der Browser merkt sich die Kopplung je Adresse getrennt, und auf iPhone/iPad hat die App vom Home-Bildschirm einen eigenen Speicher. Deshalb: Geräte & Verbindungen → „Dauerhaft auf diesem Gerät“. „Als App auf den Home-Bildschirm“ legt einen einmaligen Link (10 Minuten) in die Adresszeile – dann Teilen → „Zum Home-Bildschirm“; die App meldet sich selbst an und steht als eigenes Gerät in der Liste. „Andere Adresse nutzen“ überträgt den Zugang auf eine feste Adresse des PCs. Die Website (https://…github.io) kann den PC im WLAN nicht direkt erreichen (der Browser verbietet https → http); sie bietet dann „Zur PC-App (WLAN)“. Fester Name: Der PC meldet sich im WLAN selbst als nexus-<PC-Name>.local an (Bonjour/mDNS); der QR-Code nutzt diesen Namen, eine neue IP vom Router stört nicht – am Router ist nichts einzustellen. Von unterwegs: Tailscale auf PC und iPhone/iPad (gleiches Konto), einmalig in der Tailscale-Verwaltung MagicDNS + „Enable HTTPS“, dann am PC Einstellungen → Verbindung → „Tailscale-HTTPS einschalten“ (kein Befehl nötig). Schritt-für-Schritt: Einstellungen → Hilfe (geht auch ohne PC). Diagnose zeigt „Adresse dieser Seite“, „Home-Bildschirm-App“, „Dauerhafter Speicher“ und am PC „Feste Adresse“.
Diagnose → „Verbindungs-Check (10 Prüfungen)“: Website, Backend, Relay, WebSocket, Begleiter, Anmeldung, Gerät autorisiert, PC online, Herzschlag, Programme – jeweils mit Ursache, Uhrzeit, Lösung und sicherem Reparatur-Knopf (z. B. „Neu verbinden“, „Gerät koppeln“). Oben rechts steht immer der echte Zustand: Verbunden, Wiederverbinden …, Nicht angemeldet, Nicht autorisiert, PC offline. Die Kopplung läuft nicht ab; nur die Sitzung wird alle 12 Stunden automatisch erneuert. Höchstens 20 Geräte.

## Plugin Center
Seite: /plugins
Stichworte: plugins erweiterungen installieren katalog widgets themes aktionen pomodoro tageslimit weltzeit zufall clip
Plugins aus einem signierten Katalog oder als Datei: Widgets, Themes, Aktionen. Plugins führen nie Code auf dem PC aus; Widgets laufen abgeschottet. Rechte (z. B. Netzwerk) musst du beim Aktivieren erlauben. Prüflabor: „Alle prüfen“ oder Details → „Prüfen“ zeigt Paket-Unversehrtheit, Manifest und Version, unbekannte Einträge, Berechtigungen, Abhängigkeiten, Konflikte mit anderen Plugins, Fehler der letzten 7 Tage, Update und vorherige Version – ohne Plugin-Code auszuführen. Im Katalog (33 Plugins): Spielzeit heute, Top-Spiele der Woche, Wochenstatistik, Weiterspielen, „Was spiele ich?“ (Zufallsspiel), Tageslimit, Spiel-Serie, Meilensteine, Bibliothek in Zahlen, Favoriten-Start, Sound-Pad, Zufallssound, Profil-Wechsler, CPU & RAM Mini, Leistungs-Verlauf, GPU-Temperatur-Ampel, RAM-Wächter, Speicherplatz, Leistung pro Spiel, PC-Check, Pausen-Erinnerung, Fokus-Timer (Pomodoro), Weltzeit-Uhr, Game-Overlay, Aktionen (Gaming-Abend, Discord-Schnellton, Wettkampf-Modus, Clip-Knöpfe für OBS) und Themes (Neon, Retro, Pastell, E-Sport, OLED-Schwarz).

## Benachrichtigungen
Seite: /notifications
Stichworte: benachrichtigungen hinweise meldungen glocke stumm ruhemodus
Echte Ereignisse vom PC (Startfehler, Updates, erreichte Ziele, Zielpreise, Spielmodus …), nach Wichtigkeit sortiert. „Offen“ zeigt die nicht geschlossenen, „Verlauf“ alle der letzten 30 Tage (höchstens 200). Ungelesene haben einen Punkt; beim Öffnen der Seite gelten sie als gelesen. Filter nach Kategorie (Updates, Starts, Automatisierungen, Spielmodus, Plugins, GameQuest, Deal Radar, Aufnahme, Assistent, System). Einzelne Meldungen lassen sich stummschalten (Fehler kommen immer). Ruhemodus während eines Spiels: Einstellungen → Benachrichtigungen – dann zeigt der PC nur noch Fehler als Windows-Hinweis. Gespeichert auf dem PC (notifications.json), bleiben also nach einem Neustart erhalten.

## Einstellungen
Seite: /settings
Stichworte: einstellungen design farben theme sprache backup verbindung sicherheit autostart datenschutz navigation
Bereiche: Allgemein (Sprache, PC-Name), Design & Layout (Dunkel/Hell, Themes, Farben, Hintergründe inkl. Cartoon-Szenen, Dashboard-Layouts, Navigation sortieren/ausblenden), Verbindung (WLAN, Port, Relay, öffentliche Adresse), Sicherheit (Zugangscode), Benachrichtigungen, Installation & Autostart (Installieren mit Startmenü und „Apps & Features“, Deinstallieren), Updates, Backup (erstellen, prüfen, wiederherstellen, Wiederherstellungspunkte), Datenschutz.

## Navigation anpassen
Seite: /settings?s=design
Stichworte: navigation menü reihenfolge ausblenden leiste handy unten
Einstellungen → Design & Layout → Navigation: Bereiche sortieren, ausblenden (Home, Einstellungen und PC verbinden bleiben immer), Handy-Leiste unten wählen. Ausgeblendete Bereiche findet die Suche weiterhin. Jeder Bereich hat ein eigenes farbiges Symbol; „Farbig/Schlicht“ umschalten unter Einstellungen → Design & Layout → Navigation oder beim Anpassen der unteren Leiste (lange drücken).

## Backup und Wiederherstellung
Seite: /settings?s=backup
Stichworte: backup sichern wiederherstellen export import umzug neuer pc
Backup als ZIP: Bibliothek, Profile, Quick Actions, Automatisierungen, Hotkeys, Sounds, Audio, Verlauf, Widgets, GameQuest, Deal Radar, Design. Geheimnisse (Schlüssel, Passwörter) sind nie enthalten. Vor dem Einspielen wird alles geprüft, einzelne Bereiche wählbar, vorher wird automatisch gesichert. Wöchentliche Wiederherstellungspunkte.

## Updates & Versionen
Seite: /updates
Stichworte: update version neueste herunterladen installieren aktualisieren änderungen zurück rollback absturz wächter
Zeigt installierte und neueste Version mit Änderungen. Download der Windows-EXE auch vom Handy. Updates sind signiert; der Begleiter lehnt unsignierte oder veränderte Dateien ab. Es wird nie automatisch installiert. Prüfung 2 Minuten nach dem Start, dann täglich, nie während eines Spiels. Update-Wächter: Stürzt eine neu installierte Version zweimal ab, bevor sie eine Minute stabil lief, startet der Begleiter beim nächsten Start von selbst wieder die letzte stabile Version und meldet das (Benachrichtigung „Update … automatisch zurückgesetzt“). Normales Beenden oder Herunterfahren zählt nicht als Absturz.

## Diagnose
Seite: /diagnostics
Stichworte: diagnose fehler prüfen problem logs protokoll verbindung test
„Diagnose ausführen“ prüft Begleiter, Netzwerk, Relay, Audio und den Browser und zeigt Lösungen. Protokolle: `%APPDATA%\PCGameLauncherUltimate\logs`.

## Hilfe
Seite: /help
Stichworte: hilfe anleitung erste schritte
Kurzanleitung: Begleiter starten, Firewall „Private Netzwerke“ erlauben, Gerät koppeln, Spiele hinzufügen. iPhone: in Safari „Teilen → Zum Home-Bildschirm“.

## Suche
Stichworte: suche finden strg k
Strg+K (oder die Lupe) durchsucht Bereiche, Spiele, Programme, Sounds, Profile, Quick Actions und deine Startseiten – und auch ohne PC deine Sammlungen (Wiki-Seiten samt Text, Bingos, Notizen, Builds …). Von dort lässt sich auch der Assistent fragen.

## JARVIS Gaming
Seite: /jarvis
Stichworte: jarvis gaming assistent auftrag befehl ausführen direkt sitzung sprache mehrere schritte
JARVIS ist der Gaming-Assistent der App (Menü „JARVIS“). Ist „JARVIS führt Aufträge direkt aus“ an, erledigt er, was du ausdrücklich nennst: Spiele und Programme starten (und prüfen, ob sie laufen), Profile aktivieren, Sounds abspielen oder stoppen, Quick Actions, Ziele und Wunschliste – und Änderungen an der Website: neue Startseite für ein Spiel, Startseite übersichtlich ordnen, Widgets zeigen, Favoriten nach oben, Spieleübersicht sortieren, Kategorie für Lieblingsspiele, Profil für das nächste Spiel, Startseite zum Profil, Leiste, Design, Sprache. Mehrere Schritte gehen in einem Satz („Öffne Discord und starte dann Minecraft“); schlägt ein Schritt fehl, hört er auf und sagt es. „Warum ruckelt mein Spiel?“ misst jetzt Last, Speicher und Temperaturen. „Welche Spiele sind zu zweit spielbar?“ nutzt deine Kategorien und deinen Faktencheck. Nur was du selbst nennst, läuft direkt – alles andere bleibt ein Knopf; Löschen und Energie (Herunterfahren usw.) nie ohne Rückfrage. Die Sitzung gilt nur, solange die Website offen ist und JARVIS an ist (spätestens nach 15 Minuten ohne Auftrag aus); laufende Spiele bleiben beim Schließen offen. JARVIS ist nur für Gaming da, ändert nie den Programmcode und führt keine Shell-Befehle aus. Er spricht seine Antworten (Stimme an/aus im HUD) und merkt sich, was du sagst („Merk dir, dass …“, „Was weißt du über …?“, „Vergiss …“) – als Seite „JARVIS-Gedächtnis“ im Wiki; was er erledigt hat, steht auf „JARVIS-Protokoll“. Bingo für Spiele ohne eigene Aufgaben: Er fragt, ob er die Steam-Erfolge des Spiels laden darf – daraus werden echte Aufgaben, die Schwierigkeit kommt von der weltweiten Freischaltquote. Ein neues Bingo wiederholt die Aufgaben des letzten nur, wenn es keine anderen mehr gibt.

## KI-Assistent
Seite: /assistant
Stichworte: assistent ki claude ollama lokal kostenlos gratis frage chat befehl sprache kosten schlüssel modell einrichten auftrag design leiste
Einrichten per Auftrag (mit und ohne PC, 0 €, auf diesem Gerät): „Mach das Design hell/dunkel“, „Mach die Farben grün“, „Hintergrund Weltall“, „Schrift größer“, „Pack den Backlog in die Leiste“ (ist die Leiste voll, fragt er, welchen Platz er ersetzen soll), „Nimm Sounds aus der Leiste“, „Leiste schlicht wie früher“, „Zeig die Uhr auf Home“, „Blende Deal Radar aus“, „Stell die Sprache auf Englisch“. Jede Änderung erscheint als Knopf, wird erst beim Tippen übernommen und lässt sich mit „Rückgängig“ zurücknehmen.
Ohne PC (Hilfe-Modus, 0 €, läuft komplett im Browser): beantwortet Fragen zur App aus dieser Wissensbasis, öffnet Seiten („Öffne das Deck“), kennt die zuletzt vom PC geladenen Spiele und den Backlog („Was soll ich als Nächstes spielen?“). Starten, Live-Werte und Sounds brauchen den PC – das sagt er ehrlich, statt zu raten.
Mit PC drei Modi (Assistent → Einrichten):
- **Lokal** (Standard, 0 €, ohne Internet): versteht Befehle wie „Starte Rocket League“, „Spiel Sound Airhorn“, „Profil Streaming“, „Wie heiß ist meine GPU?“, „Wie lange habe ich diese Woche gespielt?“, „Welche Spiele habe ich?“ und beantwortet Fragen zur App aus dieser Wissensbasis.
- **Lokale KI** (0 €, ohne Konto, nichts verlässt den PC): zusätzlich ein freies Sprachmodell über Ollama (ollama.com) für freie Fragen. Installation: Ollama installieren, dann z. B. „ollama pull qwen2.5:7b“. Empfohlen mindestens 7B (braucht etwa 8 GB Grafikspeicher); kleinere Modelle machen viele Fehler. Befehle, PC-Werte und App-Fragen beantwortet weiter der genaue lokale Teil. Während eines Spiels antwortet standardmäßig nur der lokale Teil (schont die Grafikkarte).
- **Claude** (kostenpflichtig, optional): beste Antworten. Braucht einen eigenen Anthropic-API-Schlüssel, der nur am PC eingetragen und verschlüsselt gespeichert wird. Kostet pro Anfrage; Monatslimit einstellbar. Dabei gehen deine Frage und die dafür nötigen Daten (z. B. Spielnamen, PC-Werte) an Anthropic.
Der Assistent führt nie selbst etwas aus: Aktionen erscheinen als Knopf und laufen erst, wenn du tippst – mit den Rechten deines Geräts.

## Zugriff von unterwegs
Stichworte: unterwegs mobil daten 4g 5g außerhalb tunnel cloudflare tailscale relay
Ohne Zusatz ist der PC nur im Heimnetz erreichbar (keine Router-Ports). Für unterwegs: Cloudflare Tunnel oder Tailscale Funnel (https-Adresse auf `http://localhost:8787`, als „Öffentliche Adresse“ eintragen) oder ein eigenes Relay. Über ein Relay ist nur die Anmeldung Ende-zu-Ende geschützt, der Inhalt danach nicht – Relay nur selbst oder bei jemandem betreiben, dem du vertraust.

## Sicherheit
Stichworte: sicherheit schutz zugangscode passwort hacker sicher rechte
Kopplung mit Einmal-Code und Bestätigung am PC, Challenge-Response-Anmeldung, Rechte pro Gerät, Schutz gegen DNS-Rebinding und gefälschte Proxy-Header. Programme nur am PC freigeben. Update-Quelle und Plugin-Katalog nur am PC änderbar. Der Zugangscode der Webseite ist nur eine Sichtsperre, kein Schutz des PCs. Im WLAN ist der Inhalt unverschlüsselt (http) – in fremden Netzen nicht verwenden.

## Leistung beim Zocken
Stichworte: leistung fps ruckeln spielmodus ressourcen hintergrund langsam
Während ein Spiel läuft, wartet Hintergrundarbeit (Update-Prüfung, Kataloge, Preisabfragen), Messungen werden seltener, die Oberfläche ruht. Der Begleiter braucht im Leerlauf kaum CPU. Programme beim Spielstart automatisch schließen kann die App noch nicht (geplant).

## Was der Assistent und die App nicht können
Stichworte: kann nicht grenzen geht nicht unmöglich
- Keine Statistiken aus Spielen auslesen (Kills, Rang, Siege) – nur was du einträgst.
- Keine FPS-Messung, keine CPU-Temperatur ohne Treiberquelle.
- Keine Makros, die Spiel-Eingaben automatisieren.
- Keine Widgets auf dem Windows-Start- oder Sperrbildschirm.
- Kein automatisches Installieren von Updates oder Treibern (z. B. VB-Cable).
- Keine Preise außer aus dem Steam-Shop.
- Den PC herunterfahren o. Ä. schlägt der Assistent nicht vor – das geht nur über die Energie-Funktionen der App.

## Handy koppeln, wenn die Seite nicht öffnet
Seite: /pair
Stichworte: qr code öffnet nicht handy verbindet nicht lan kabel wlan firewall öffentliches netzwerk privat gast wlan feste adresse fritz box umziehen
PC am Kabel und Handy im WLAN geht, wenn beide am selben Router hängen. Unter „Gerät koppeln“ steht oben, ob die Windows-Firewall Handys durchlässt; sonst „Für Handys im Heimnetz freigeben“ antippen (Windows fragt einmal; die Regel gilt nur für den Begleiter und seinen Port, ein als „öffentlich“ eingestuftes Heimnetz wird dabei als privat eingestuft). Der QR-Code nutzt zuerst die IP-Adresse – die öffnet jedes Handy ohne extra App. Nach dem Koppeln bietet das Handy „Feste Adresse gefunden – Jetzt umziehen“ an, dann bleibt die Verbindung, auch wenn der Router eine neue IP vergibt. Nicht im Gast-WLAN, nicht über mobile Daten, VPN am Handy aus.

## Seitenleiste ordnen
Seite: /
Stichworte: leiste ordnen bereich entfernen ausblenden hinzufügen weitere funktionen ordner aufräumen kategorien einklappen menü übersichtlich
Am PC oben in der Seitenleiste auf den Stift („Seitenleiste ordnen“), am Handy unter „Mehr“ → „Bearbeiten“. Mit „−“ kommt ein Bereich in den Ordner „Weitere Funktionen“ am Ende der Leiste (dort weiter anklickbar), mit „+“ wieder zurück. Kategorien lassen sich mit einem Klick auf ihre Überschrift einklappen. „Aufräumen (Vorschlag)“ legt selten genutzte Bereiche in den Ordner, „Alle anzeigen“ holt alle zurück. Home, Einstellungen und PC verbinden bleiben immer. Genauso bei den Reitern einer Seite (z. B. Freunde, Medien, Journal): Stift neben den Reitern, „−“ legt einen Reiter unter „Weitere“, „+“ holt ihn zurück.

## Wie lange brauche ich noch? (Spielzeitanalyse)
Seite: /journal
Stichworte: wie lange brauche ich noch spielzeit dauer durchspielen hauptstory 100 prozent fortschritt igdb time to beat howlongtobeat schaffe ich bis freitag minuten täglich
Frag JARVIS z. B. „Wie lange brauche ich noch für Hogwarts Legacy?“, „Wie lange dauert Elden Ring insgesamt?“, „… bei 45 Minuten täglich?“ oder „Schaffe ich die Hauptstory bis Freitag?“. Sag deinen Fortschritt mit „Ich bin bei 40 % in …“. JARVIS nennt immer eine Spanne, keine exakte Zahl, und trennt gemessene Spielzeit (Steam am PC, Steam-Konto, vom Begleiter gemessene Sitzungen), recherchierte Durchschnittsdauern (IGDB „Time to Beat“, Angaben von Spielern) und Schätzung. Fehlt etwas, sagt er, was fehlt – erfunden wird nichts. Alles steht unter Spiele-Journal → Spielzeit: dort Fortschritt, eigene Spielzeit (z. B. Konsole) und eigene Dauer eintragen, „Vom PC aktualisieren“ oder löschen. Für Durchschnittsdauern einmal am PC eine kostenlose Twitch-Anwendung (dev.twitch.tv) anlegen und Client-ID und Geheimnis dort eintragen; das Geheimnis bleibt verschlüsselt auf dem PC. Ohne PC zeigt JARVIS die gespeicherten Werte mit Datum. HowLongToBeat wird nicht abgefragt (die Seite verbietet automatische Abrufe), Google auch nicht; für Xbox gibt es keine öffentliche Spielzeit-Schnittstelle – dort die eigene Spielzeit eintragen.

## JARVIS: Gratis-Spiele, Neuigkeiten, Sensitivität, Gesundheit, Ausgaben
Seite: /assistant
Stichworte: gratis spiele kostenlos epic steam gog giveaway neuigkeiten patch update sensitivität umrechnen cs2 valorant overwatch apex cm 360 dpi augen rücken haltung pause fps limit hz gsync freesync lag controller drift headset mikrofon ausgaben geld
Frag JARVIS z. B. „Welche Spiele gibt es gerade gratis auf Epic?“ (Liste von GamerPower.com, auch ohne PC), „Was ist neu in Hades?“ (offizielle Steam-Ankündigungen, über den PC), „Rechne meine CS2-Sensitivität 1,2 bei 800 DPI in Valorant um“ (CS2, Apex, Valorant, Overwatch 2), „Meine Augen brennen nach dem Zocken“, „Mein Monitor hat 144 Hz, welches FPS-Limit?“, „Warum laggt mein Spiel?“, „Mein Controller hat Stick Drift“ oder „Ich habe 19,99 € für Hades ausgegeben“ / „Wie viel habe ich diesen Monat für Spiele ausgegeben?“. Ratgeber nennen ihre Quelle und ersetzen keinen Arzt. Ausgaben stehen unter Spiele-Journal → Ausgaben (nur deine Angaben, löschbar).

## JARVIS recherchiert: Spiel-Infos, Preis, Spielerzahl, Weltrekorde, Free-to-Play
Seite: /assistant
Stichworte: was ist für ein spiel infos entwickler erscheinungsdatum lohnt sich metacritic preis kostet angebot spielerzahl wie viele spielen läuft auf meinem pc systemanforderungen weltrekord speedrun free to play f2p kostenlos shooter mmorpg
Frag JARVIS z. B. „Was ist Hollow Knight für ein Spiel?“, „Was kostet Hades?“, „Wie viele Leute spielen gerade Counter-Strike 2?“, „Läuft Cyberpunk 2077 auf meinem PC?“, „Was ist der Weltrekord in Celeste?“ oder „Gute Free-to-Play-Shooter?“. Steam-Daten (Infos, Preis, Spielerzahl, Anforderungen) kommen über den PC; Weltrekorde (speedrun.com) und Free-to-Play-Listen (FreeToGame) gehen auch ohne PC. JARVIS sucht nur auf deine Frage und nennt immer die Quelle; Google wird nicht ausgelesen.

## JARVIS: Epic, Xbox, Game Pass, Twitch, YouTube
Seite: /assistant
Stichworte: epic gratis diese woche nächste woche xbox microsoft store preis game pass twitch streams wer streamt youtube video guide trailer tutorial schlüssel
Frag JARVIS z. B. „Was gibt es bei Epic gratis?“ (jetzt und demnächst), „Was kostet Forza Horizon 5 im Microsoft Store?“, „Ist Starfield im Game Pass?“ (Game Pass am PC einschalten), „Wer streamt gerade Elden Ring?“ (mit der kostenlosen Twitch-Anwendung, dieselbe wie für IGDB) oder „Zeig mir einen Guide für Hollow Knight“. Videos zeigt JARVIS ohne eigenen Schlüssel direkt im Chat (offene Invidious-Schnittstelle, ohne Konto); antwortet sie nicht, öffnet er die YouTube-Suche. Ein eigener kostenloser YouTube-API-Schlüssel (Spiele-Journal → Spielzeit) ist nur ein optionales Plus.
Ohne eigene Schlüssel läuft JARVIS auch bei allgemeinen Fragen sofort: die freie KI Pollinations (ohne Konto, ohne Schlüssel) ist von selbst an, und ein schon installiertes Ollama mit heruntergeladenem Modell wird automatisch genutzt. Abschalten in JARVIS → KI-Verwaltung. Live und ohne Schlüssel, auch ohne PC: „Such mir ein Spiel für 10 Euro auf Steam“ (beliebte Spiele mit heutigem Preis) und „Was ist das neueste Video von <Kanal>?“, „Was kostet <Spiel> auf Steam?“ und „Ist <Streamer> live?“ (Twitch).

## JARVIS Quest-Coach: Wo war ich, was als Nächstes, Spoiler
Seite: /journal
Stichworte: wo war ich stehen geblieben was als nächstes quest nebenquest hinweis merken erinnern spoiler keine spoiler lösung story zusammenfassen welches spiel passt minuten
Frag JARVIS z. B. „Wo war ich in Hogwarts Legacy stehen geblieben?“, „Was sollte ich in … als Nächstes machen?“, „Ich bin in … gerade bei …“, „Speichere diesen Hinweis für …: …“, „Erinnere mich daran, dass ich in … noch die Nebenquest … machen will“, „Keine Spoiler für …“ / „Ausführliche Lösung für …“, „Wie komme ich in … weiter bei …?“, „Fasse die Story von … bis zu meinem Stand zusammen“ oder „Ich habe heute 20 Minuten“. JARVIS nutzt nur deine Einträge im Spiele-Journal (ansehen, ändern, löschen dort) und erfindet keinen Fortschritt.

## JARVIS: Stimme und Ton
Seite: /assistant
Stichworte: stimme ändern natürlich menschlich tempo tonhöhe locker lustig sprüche sachlich sprachausgabe
Auf der JARVIS-Seite unter „Stimme & Ton“: Stimme wählen (die natürlichsten stehen oben – am menschlichsten klingen die „Natural“-Stimmen im Browser Microsoft Edge, auf iPhone/iPad „Premium“/„Erweitert“-Stimmen), Tempo, Tonhöhe, „Probe hören“. Ton „Locker“ hängt nach erledigten Aufträgen einen Spruch an; „Sei lockerer“ / „Sprich wieder sachlich“ geht auch im Chat.

## Installierte Apps automatisch (Programme)
Unter Programme erscheinen alle installierten Apps von selbst (Discord, Spotify, Apps aus dem Microsoft Store, Xbox-Apps, alles aus dem Windows-Startmenü) – ohne „Hinzufügen“. Der Begleiter prüft beim Start und alle 10 Minuten; „Jetzt prüfen“ sofort. Abschalten: Schalter „Installierte Apps automatisch anzeigen“ oben unter Programme. Deinstallierte verschwinden, selbst entfernte bleiben ausgeblendet. Deinstaller, Hilfe-/Web-Links und Windows-Systemwerkzeuge werden nicht aufgenommen. Nur mit dem Windows-Begleiter.

## Medal
Medal ist als Aufnahmeprogramm wählbar (Overlay & Aufnahme): Clip/„Replay speichern“ = F8 (Werkseinstellung), Taste für „Aufnahme starten/stoppen“ wie in Medal → Einstellungen → Hotkeys eintragen. Clips und Screenshots aus dem Medal-Ordner erscheinen automatisch unter Aufnahmen, sortiert nach Medals Spielordnern. Ein anderer Medal-Ordner wird aus Medals Einstellungen erkannt; sonst am PC unter Aufnahmen als eigenen Ordner hinzufügen.

## Automatisierungen: Auslöser, Bedingungen, Schließen
Steuerung → Automatisierungen → „Vorlagen“ oder „Neue Regel“. Auslöser: Spiel startet/beendet, Programm startet/beendet (z. B. Discord), Zu einer Uhrzeit (mit Wochentagen), PC startet (Begleiter startet mit Windows), Profil aktiviert, Audiogerät fehlt, Relay getrennt, Update fehlgeschlagen. Schritte: starten, Spiel/Programm schließen, alle anderen Spiele schließen (das auslösende bleibt offen), alle Spiele schließen, Quick Action ausführen, Profil, Sound, Hinweis, Overlay, Aufnahme, Fenster-Layout, RGB, Medientaste, Warten. Bedingungen: läuft/läuft nicht, ein/kein Spiel läuft, Uhrzeit von–bis, Wochentage. Schließen ist sanft wie das X (nie erzwungen). Beispiel „Wenn ich ein Spiel öffne, schließt sich Minecraft“: Vorlage „Spiel startet → Minecraft schließen“.

## JARVIS: Challenges und Gaming-Gedächtnis
Challenges im Chat: „Erstelle fünf mittelschwere Minecraft-Challenges“, „sehr schwere Elden-Ring-Challenge ohne Spoiler“, „nur 20 Minuten“, „mit Freunden“, „schwieriger“, „leichter“, „noch eine“, „Challenge geschafft“, „Bewerte … mit 4 Sternen“. Aufgaben aus dem geprüften Katalog des Gaming-Bingos; gespeichert unter Was spiele ich? → Challenges. Gedächtnis: „Merke dir, dass ich als Nächstes … (Spiel im Satz)“, „Wo war ich zuletzt in X?“, „Was sollte ich heute in X machen?“, „Zeig mir alle offenen Projekte“, „Was weißt du über mich als Gamer?“. Spielstände werden nicht ausgelesen.

## Design und Farben ändern
Seite: /settings
Stichworte: design ändern farbe farben aussehen hell dunkel hintergrund schrift thema theme umstellen
Einstellungen → Personalisierung: ein fertiges Design wählen (z. B. Lavendel, Nacht-Blau, Controller Dunkel, Chrom), hell oder dunkel, Farben, Hintergrund und Schrift. Oder sag es mir einfach: „Mach das Design dunkel“, „Cyberpunk-Stil“ – du siehst zuerst eine Vorschau und tippst dann auf „Übernehmen“ oder „Verwerfen“.

## KI-Design-Editor
JARVIS: „Mach mein Dashboard etwas heller“, „Cyberpunk-Stil“, „Minecraft-Theme mit grünen Akzenten“, „dunkles Design mit lila Neon-Akzenten“, „Schaltflächen größer für mein iPad“, „minimalistischer“, „runder“, „mehr Abstand“, „keine Schatten“. Erst Vorschau, dann „Übernehmen“ oder „Verwerfen“; „Letzte Designänderung rückgängig“, „Ursprüngliches Design wiederherstellen“. Auch unter Einstellungen → Design. Themes: Neon, Minimal Dark, Cyberpunk, Minecraft, Purple Gaming, Blue Gaming, Schwarz-Weiß, Light Mode u. a.

## Geräte wecken ohne Cloud
Seite: /wake
Stichworte: wecken ohne cloud ohne konto wlan heimnetz wake on lan app mac adresse gruppe laptop nas fernseher symbol startbildschirm
Widgets für den Startbildschirm (Nexus-App ab 1.2.0): Gerät antippen → „Widget auf den Startbildschirm“. Steuerung → Geräte wecken: schaltet PC, Laptop, Fernseher oder NAS direkt im WLAN ein, ohne Cloud, Konto oder FRITZ!Box-Einrichtung. Das Signal sendet die Nexus-App für Android (ab 1.1.0), weil Browser das nicht dürfen; im Browser steht dort „Nexus-App laden“. Dein PC trägt sich selbst ein, sobald er einmal verbunden war; andere Geräte über „+ Gerät“ mit Name und MAC-Adresse. Mit IP-Adresse siehst du an/aus, mit Gruppe gibt es „Alle wecken“, im Gerät „Symbol auf den Startbildschirm“. Das Handy muss im selben WLAN sein. Fürs iPhone und für unterwegs: „PC einschalten“ über die FRITZ!Box. Das Startsignal wird bis zu dreimal wiederholt; ein Balken zeigt die übliche Startzeit. Bleibt der PC aus, steht unter „Das hindert den PC am Starten“, was fehlt (LAN-Kabel, Schnellstart, Magic Packet, Netzteil).

## Gerät neu anmelden oder weiteres Gerät anmelden (Code statt Passwort)
Seite: /settings?s=connection
Stichworte: alte anmeldung neu anmelden passwort falsch obwohl richtig code anmelden weiteres gerät handy anmelden ohne passwort anmeldung abgelaufen
Auf einem angemeldeten Gerät (z. B. am PC): Einstellungen → Verbindung & Geräte → „Weiteres Gerät anmelden“ zeigt einen Code für zehn Minuten. Auf dem anderen Gerät „Mit Code anmelden“ tippen und eingeben. Steht dort „alte Anmeldung gespeichert“, ist das Konto in Ordnung, nur dieses Gerät muss einmal neu angemeldet werden.

## Performance und laufende Downloads
Seite: /monitor
Stichworte: performance was verbraucht am meisten cpu gpu ram internet programme download lädt herunter steam epic xbox restzeit wie lange tempo
Startseite → „Performance“ zeigt oben die Programme mit dem größten Verbrauch (CPU, GPU, RAM, Internet geschätzt) und „Lädt gerade herunter“ mit Fortschritt und Restzeit. Läuft ein Download, steht er auch auf jeder Seite oben. Beim Deinstallieren (Spiele → Spiel öffnen) steht vorher, wie viel Platz frei wird.

## Freunde finden und anfragen
Seite: /friends?tab=live
Stichworte: freunde suchen finden anfrage annehmen spitzname eigener name benutzername ändern doppelt unsichtbar suche
Freunde & Gruppe → „Freunde & Suche“: Namen suchen, „Anfragen“ tippen; die andere Person nimmt dort an. Mit dem Stift gibst du einem Freund einen Namen, den nur du siehst. „So heißt du für andere“ ändert deinen Namen (Standard: Benutzername, jeder Name nur einmal). „In der Suche zu finden“ ausschalten macht dich unsichtbar.

## Angemeldete Geräte (wer benutzt mein Konto)
Seite: /settings?s=connection
Stichworte: angemeldete geräte wie viele geräte konto wo ort standort online abmelden aussperren handy verloren gerät entfernen
Einstellungen → Verbindung & Geräte → „Angemeldete Geräte“ zeigt Anzahl, Name, Ort und letzte Nutzung aller Geräte des eigenen Cloud-Kontos. Der Ort ist aus der Internetadresse geschätzt; mit „Genauen Ort anzeigen“ (eigenes Gerät antippen) bestimmt das Gerät den Ortsnamen selbst, die Koordinaten bleiben darauf. Fremdes Gerät: antippen → „Gerät abmelden“ oder „Alle anderen abmelden“. Bei Verlust zusätzlich das Passwort ändern.

## Automatisch verbinden im WLAN ohne Cloud
Seite: /settings?s=connection
Stichworte: automatisch verbinden ohne cloud gleiches konto wlan handy pc direkt nexus app findet pc nicht
PC und Handy mit demselben Konto verbinden sich im selben WLAN von selbst, ohne Cloud, Code oder Portfreigabe. Nötig: Nexus-App für Android ab 1.2.0 und am PC dasselbe Konto mit demselben Passwort angemeldet. Im Browser und auf dem iPhone geht das nicht, weil Webseiten nicht im WLAN suchen dürfen; dort per QR-Code koppeln. Ein- und ausschalten: Einstellungen → Verbindung & Geräte → „Im WLAN ohne Cloud verbinden“.

## PC einschalten (Wake-on-LAN)
Seite: /control
Stichworte: wake on lan wol pc einschalten starten aufwecken hochfahren fritzbox myfritz magic packet freigeben gerät erlauben konto einladen
Steuerung → PC-Steuerung → „PC einschalten“ startet den ausgeschalteten PC von überall über die FRITZ!Box. Einrichten, solange der PC läuft und per LAN-Kabel an der FRITZ!Box hängt: „Jetzt einrichten“ → FRITZ!Box-Kennwort → „Automatisch einrichten“, dann „Windows einstellen“ (am PC mit „Ja“ bestätigen) und am Handy „Herunterfahren und wecken“ testen. Nur erlaubte Geräte dürfen starten, angemeldet sein reicht nicht: Ein neues Gerät tippt „Freigabe anfragen“, du tippst auf einem erlaubten Gerät oder am PC „Erlauben“. Andere Konten: „Zugriff“ → Kontoname → „Einladen“ → Link schicken; sie können nur starten und an/aus sehen. „Entziehen“ wirkt sofort. Den Knopf gibt es auch auf der Startseite, und JARVIS versteht „Mach den PC an“. Es braucht LAN-Kabel und Netzteil; ob der PC aus dem ausgeschalteten Zustand aufwacht, entscheidet sein BIOS – sonst den Ruhezustand nutzen. Auch per JARVIS: „Mach den PC an“, „Weck den Fernseher“ oder „Starte den PC und öffne dann Steam“ (der zweite Teil läuft, sobald der PC verbunden ist).

## PC-Steuerung und Leistungsanalyse
Seite: /control
Stichworte: pc steuerung steuerzentrale programme beenden schließen laufend favoriten zuletzt status verbindung letzter kontakt ram cpu gpu leistung langsam ruckelt fps sitzung vergleichen prozesse speicher
Steuerung → PC-Steuerung: Verbindung (letzter Kontakt), Live-Werte, laufende Programme mit „Beenden“ (Bestätigung, sanft), Favoriten, Zuletzt gestartet, Programme mit dem meisten Speicher („Jetzt messen“), Sitzungen vergleichen, Remote Desktop. JARVIS: „Warum läuft mein Spiel langsam?“, „Welche Programme verbrauchen am meisten RAM?“, „Ist meine GPU ausgelastet?“, „Was könnte meine FPS beeinträchtigen?“ – Messwerte und Vermutungen getrennt. FPS werden nicht gemessen.

## JARVIS schlägt nach
JARVIS beantwortet Wissensfragen („Was ist ein Creeper in Minecraft?“, „Was ist die stärkste Waffe in Skyrim?“, „Wo finde ich Ebenerz in Skyrim?“, „Such im Internet nach …“) aus mehreren Quellen gleichzeitig und nimmt die beste: die Wikis von über 80 Spielen (u. a. Minecraft, Skyrim/UESP, Zelda, Pokémon, League of Legends, Fortnite, Hollow Knight, Witcher, Fallout, Overwatch, Roblox), Wikipedia, Klexikon (einfach erklärt), Wikivoyage (Reisen) und Frage-Antwort-Seiten: Arqade (Spieler-Fragen), Super User (PC-Probleme, z. B. „Was tun, wenn die Grafikkarte zu heiß wird?“), Board & Card Games (Brettspiele) – erst nach „Ja“ oder „Immer erlauben“, mit Quelle. Mit PC kommen YouTube-Videos (eigener Schlüssel) und eine deutsche Zusammenfassung der KI am PC dazu, nur aus den gefundenen Quellen mit [Nummer]. TikTok, Instagram und Reddit öffnet er nur als Suche. Kostenlose KI: Unter KI-Assistent → „Kostenlose KI für JARVIS-Recherche (Gemini)“ trägt man am PC einen kostenlosen Gemini-Schlüssel von aistudio.google.com ein; dann fasst Gemini die Quellen zusammen, und findet JARVIS nichts, gibt es den Knopf „KI fragen (ohne Quelle)“ – die Antwort ist dann als ungeprüft markiert und wird nicht als Wissen gespeichert. ChatGPT kostenlos geht nicht (kein kostenloser App-Zugang). Recherche mit Quellen: Für aktuelle Fragen (Neuigkeiten, Patchnotes, Updates, Release-Termine, Versionen) sucht JARVIS wirklich – mit Claude über die Claude-Websuche (höchstens 3 Suchen, Kosten im Monatslimit), sonst in offiziellen Quellen (Mojang-Patchnotes, Steam-Ankündigungen) und Wikis. Unter der Antwort stehen die Quellen nummeriert mit Link und Datum, oder „Keine Internetsuche durchgeführt“. Im Chat wählt man oben die KI (nur eingerichtete), kann eine laufende Antwort abbrechen, kopieren, neu erzeugen und fortsetzen. Ohne erkennbares Spiel fragt JARVIS bei Quests/Bossen zuerst nach dem Spiel. Unter JARVIS → Stimme & Ton → „Antworten auf Wissensfragen“ wählt man „Aus Quellen“, „Quellen, sonst KI“ oder „Direkt von der KI“. Kennt JARVIS einen Begriff nicht, schlägt er ihn nach statt aufzugeben. Gelerntes steht im Wiki unter „JARVIS-Wissen (nachgeschlagen)“, Fragen ohne Antwort unter „JARVIS: offene Fragen“. Einstellen: JARVIS → Stimme & Ton → Unbekanntes nachschlagen. JARVIS sucht bei jeder Wissensfrage von selbst gleichzeitig im Internet; „Vorher fragen“ oder „Nie“ stellst du unter JARVIS → Stimme & Ton → „Unbekanntes nachschlagen“ ein. KIs ohne Schlüssel hat jeder automatisch: Pollinations, LLM7, die KI im Browser (Chrome/Edge auf starken PCs) und als letzte Reserve die Nexus-KI; zu sehen und abzuschalten in der KI-Verwaltung unter „Ohne Schlüssel – für alle“.

## Meine Spiele (Bibliothek → Spiele → Chip „Meine Spiele“)
Eigene, selbst entwickelte Spiele mit einem Download-Link, der immer gleich bleibt. Pro Spiel: Bild, Beschreibung, „Neueste Infos“ (Tipp auf die Karte). „Herunterladen & spielen“ lädt die ZIP- oder EXE-Datei vom Link auf den PC, entpackt sie in einen eigenen Ordner und startet das Spiel; vor jedem Start prüft der PC, ob es etwas Neueres gibt („Aktualisieren & spielen“). Version und Neuigkeiten kommen aus einer optionalen Info-Datei (JSON) neben dem Spiel oder aus dem neuesten GitHub-Release, sonst vergleicht der PC nur die Datei am Link. Hinzufügen, Ändern und Entfernen geht nur direkt am PC; es sind nur https-Links erlaubt, keine Adressen im Heimnetz. Das Spiel läuft danach wie jedes andere in der Bibliothek (Spielzeit, Overlay).

## Welt-Raten
Seite: /welt-raten
Stichworte: welt raten worldguessr geoguessr openguessr street view straßenansicht karte wo bin ich ort erraten länder serie geoguess tagesaufgabe duell herausforderung andere seiten
Menü Spielbegleiter → Minispiele → Welt-Raten. Du stehst irgendwo auf der Welt in Google Street View, schaust dich um, läufst die Straße entlang und tippst auf der Karte an, wo du bist. Klassisch: fünf Runden, je bis zu 5.000 Punkte. Tagesaufgabe: jeden Tag fünf Orte, für alle gleich, der erste Versuch zählt. Länder-Serie: das richtige Land aus sechs antippen, ein Fehler beendet die Serie. Mit Freunden: live am selben Ort raten (Raumcode oder Einladung), nach Punkten oder als Duell mit 6.000 Leben. Am Ende einer Runde allein gibt es „Freund herausfordern“: ein Link mit denselben Orten und deinen Punkten. Andere Seiten: OpenGuessr läuft auf Klick im Original in der Seite; mit Raumcode (Multiplayer → Host oder „Raum beitreten“) spielst du ohne Konto mit Leuten, die auf openguessr.com sind; gegen Fremde (Duel) verlangt OpenGuessr ein kostenloses Konto. WorldGuessr verbietet das Einbinden, GeoGuessr sperrt es – mit Leuten von dort kann man von hier aus nicht spielen; am besten zu Welt-Raten einladen oder in einem OpenGuessr-Raum treffen. Alles bleibt in der eigenen Seite, auch „Ort ansehen“ nach einer Runde. Einstellbar: Gebiet (Kontinent oder einzelnes Land), Zeit pro Runde, herumlaufen oder nur schauen. Braucht Internet, aber keinen PC und keinen Schlüssel.

## Geografie
Seite: /geografie
Stichworte: geografie länder umrisse zeichnen weltkarte hauptstädte karte quiz erdkunde duell einwohner fläche
Menü Spielbegleiter → Minispiele → Geografie. Fünf Modi: „Umriss“ (Land am Umriss erkennen, vier Antworten), „Zeichnen“ (den Umriss eines Landes selbst malen – bewertet wird die Form, nicht Größe oder Ort; bis zu drei Sterne), „Weltkarte“ (ein genanntes Land auf der Karte antippen, mit Zoomen und Verschieben), „Hauptstädte“ und „Duell“ (hat das Land mehr oder weniger Einwohner bzw. Fläche). Nach Region filterbar, Bestwerte bleiben auf diesem Gerät. Daten: Natural Earth (gemeinfrei) und mledoze/countries (ODbL); sehr kleine Länder fehlen bei den Umrissen. Läuft ohne PC. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle bekommen dieselben Länder.

## Blockfall
Seite: /blockfall
Stichworte: blockfall tetris blöcke steine reihen fallen hold geisterstein arcade
Menü Spielbegleiter → Minispiele → Blockfall. Tetris-Spiel: Teile drehen und lückenlos stapeln, volle Reihen verschwinden. Pfeiltasten bewegen und drehen, Z dreht zurück, Leertaste lässt fallen, C hält ein Teil zurück, P pausiert; am Handy Tasten auf dem Bildschirm. Mit Vorschau der nächsten drei Teile, Geisterstein und Startstufe. Läuft ohne PC. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle bekommen dieselben Blöcke und sehen die Felder der anderen; wer zwei oder mehr Reihen auf einmal löscht, schickt den anderen Reihen.

## Wörtle
Seite: /woertle
Stichworte: wörtle wortle wordle wort raten buchstaben fünf wort des tages
Menü Spielbegleiter → Minispiele → Wörtle. Deutsches Wortraten mit fünf Buchstaben und sechs Versuchen; grün = richtiger Platz, gelb = Buchstabe woanders. „Wort des Tages“ ist für alle gleich, „Zufallswort“ für beliebig viele Runden. Ergebnis lässt sich kopieren und teilen. Wörter: enz/german-wordlist, Häufigkeit: hermitdave/FrequencyWords. Läuft ohne PC. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle suchen dasselbe Wort.

## Fünf in Reihe
Seite: /fuenf-in-reihe
Stichworte: fünf in reihe gomoku 15x15 brett steine strategie computer zu zweit online
Menü Spielbegleiter → Minispiele → Fünf in Reihe (Gomoku). 15×15-Brett: wer zuerst fünf eigene Steine in einer Reihe hat – waagerecht, senkrecht oder schräg –, gewinnt. Gegen den Computer (Leicht, Mittel, Schwer, mit Zug zurück), zu zweit an einem Gerät oder online mit Raumcode. Läuft ohne PC.

## Sternenwächter
Seite: /sternenwaechter
Stichworte: sternenwächter invaders space shooter schießen wellen aliens arcade
Menü Spielbegleiter → Minispiele → Sternenwächter. Weltraum-Ballerspiel in Wellen: Pfeiltasten oder A/D zum Fliegen, Leertaste zum Schießen; am Handy Finger ziehen, geschossen wird automatisch. Läuft ohne PC. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). 5 Minuten, die meisten Punkte gewinnen.

## Blockrätsel
Seite: /blockraetsel
Stichworte: blockrätsel block puzzle 8x8 reihen löschen besen hinweis schwierigkeit
Menü Spielbegleiter → Minispiele → Blockrätsel. Blöcke aufs 8×8-Feld tippen oder ziehen, volle Reihen und Spalten verschwinden. Schwierigkeits-Regler auf dem Startbild (bis Schwerer-Modus), mit Rückgängig, Besen (einmal pro Spiel) und Hinweis; der Allzeit-Rekord bleibt pro Stufe auf dem Gerät.

## Schrauben-Sortierer
Seite: /schrauben
Stichworte: schrauben sortierer muttern nuts bolts farben sortieren level schwierigkeit
Menü Spielbegleiter → Minispiele → Schrauben-Sortierer. Muttern nur auf gleiche Farbe oder eine leere Schraube legen, bis jede Schraube eine Farbe hat. Vier Schwierigkeiten (bis Extra schwer), viele Level, Rückgängig, Hinweis und bis zu zwei zusätzliche Schrauben. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle bekommen dasselbe Rätsel.

## Wandsprung
Seite: /wandsprung
Stichworte: wandsprung wand springen ninja kisten säulen cpu gegner duell punkte zu zweit arcade schwierigkeit
Menü Spielbegleiter → Minispiele → Wandsprung. Tippen springt zur anderen Wand; Kisten und Säulen ausweichen. Allein oder mit bis zu vier Spielern an einem Gerät (Tasten A, L, Z, M), auf Wunsch mit CPU-Gegnern (ohne eigenen Knopf), vier Schwierigkeiten. Im Duell gibt es für jeden Sturz eines Gegners einen Punkt, wer zuerst 5 Punkte hat, gewinnt; allein bleibt der Rekord pro Stufe auf dem Gerät. Online: Modus „Online“, 2 bis 4 Spieler live auf derselben Strecke; jeder im Raum kann starten.

## ABSAUFEN!
Seite: /spiele/absaufen
Stichworte: meine spiele controller querformat herunterladen absaufen koop kasino casino dampfer schiff untergang taucher crew raum code einladung krabbenrennen kanonenrad 3d online freunde zusammen
Spiele → „Meine Spiele“ → ABSAUFEN! → „Jetzt spielen“ (auch im Menü und unter Minispiele). Läuft direkt im Browser, ein Download ist nicht nötig, geht aber freiwillig über „Herunterladen“; danach klappt „Allein spielen“ auch ohne Internet. Am besten am Computer mit Tastatur und Maus; Handy und iPad nur im Querformat, mit den Fingern oder einem Controller (USB oder Bluetooth). 3D-Koop für 1 bis 6 Leute auf einem sinkenden Kasinodampfer mit gemeinsamer Kasse. Eine Person gründet eine Crew und verschickt Link, QR-Code oder den Code mit fünf Zeichen. Acht Runden: an den Tischen Spielchips gewinnen, Aushilfsjobs machen, am Ende jeder Runde die Rechnung zahlen, bevor das Wasser alles überflutet. Steuerung am PC mit WASD und Maus, E benutzen, F schubsen, Q Gesten, Enter Chat; am Handy mit Stick und Tasten. Wer die Verbindung verliert, hat 60 Sekunden Zeit und kommt an dieselbe Stelle zurück. Nur wertlose Spielchips, kein echtes Geld.

## Gezeitenwerk
Seite: /spiele/gezeitenwerk
Stichworte: gezeitenwerk zusammen mehrspieler koop fabrik fabrikspiel factory bauen förderband strom ebbe flut leuchtturm nereth mond satisfactory kampagne freies bauen
Minispiele → Gezeitenwerk → „Jetzt spielen“. 3D-Fabrikspiel direkt im Browser, allein oder online zu viert: Erz bohren, Maschinen mit Bändern und Kabeln verbinden, Aufträge am gestrandeten Schiff abgeben und fünf Leuchttürme reparieren. Bei Flut stehen Maschinen ohne Druckgehäuse unter Wasser still, kaputt geht nichts. Alle Modelle sind selbst gemacht. Baust du auf Pflanzen oder Steine, verschwinden sie und die Ernte kommt in den Rucksack. Größe und Seite der Hand stellst du in den Spieleinstellungen unter „Bild“ ein. Läuft es ruckelig: Mit der Einstellung „Automatisch“ senkt das Spiel Auflösung und Qualität selbst, sonst in den Spieleinstellungen die Qualität senken. Zusammen spielen: im Pausenmenü „Zusammen spielen“ → „Welt öffnen“ und Code oder Link verschicken; bis zu 4 Leute bauen in der Welt des Gastgebers, nur er speichert und legt fest, wer abreißen darf. Modi: Kampagne, Friedlich, Freies Bauen. Tasten: B bauen, X abreißen, R drehen, E benutzen, Tab Rucksack, M Karte, L Logbuch, Esc Pause. Mit Gamepad: linker Stick laufen, rechter Stick schauen, A springen, X benutzen, Y Baumenü; in Fenstern wählt der Stick, A drückt, B geht zurück. Speicherstände liegen im Browser des Geräts und lassen sich als Datei sichern. Klickst du auf eine Maschine, siehst du sie in Bewegung mit Zutaten und Ergebnis; steht sie still, nennt das Fenster Ursache und Lösung. Die Bauvorschau zeigt Maße und wird korallenrot, wenn etwas nicht passt. Alle fünf Leuchttürme sind begehbar, eine Wendeltreppe führt zur Galerie. Es gibt sieben Wetterarten: klar, Nebel, Regen, Sturm, Salzwind, Leuchtschauer und Windstille. An Kanten ziehst du dich hoch, wenn du vorwärts läufst und Springen hältst. Die Farbe des Ölmantels stellst du unter „Bild“ ein. Wattläuferlinge zähmst du mit Leuchtalgen; sie bringen dir Funde. Beim Bauen wechselt Q die Linienform (weich, gerade, rechtwinklig, Rohre auch am Boden entlang), bei Bauplänen schaltet Q die Verbindungen zu Nachbarn. U hält die Vorschau fest, dann schieben die Pfeiltasten sie in kleinen Schritten. Teiler setzt du direkt auf ein Band oder einen Lift. Mit Umschalt wertest du eine ganze Strecke auf einmal auf. Der Pegelmesser zeigt Menge pro Minute, Auslastung und Verlauf an Band, Lift oder Rohr. Der Tankwagen bringt Flüssiges zwischen Wagenstationen, auch Kahn und Zug nehmen Flüssiges mit. Den Weg eines Wagens bearbeitest du direkt in der Welt: Punkte ziehen, einfügen oder mit R löschen; rote Stellen sind versperrt. Je Halt stellst du ein, bei welchem Wasserstand die Abfahrt erlaubt ist, auch Tore und Schleusen folgen auf Wunsch der Tide. Die Schaltglocke schaltet etwas ein oder aus, zum Beispiel: Wenn die Seekiste über 80 % voll ist, dann den Kessel ausschalten. Für Werkhallen gibt es 24 Architekturteile mit Spanten, Glasdächern, Balkonen, Schiebetüren und Lampen. Im Baumenü zeigt eine große drehbare Vorschau das Gebäude, daneben stehen nötige und vorhandene Teile; der Stern legt es zu den Favoriten, darunter liegt „Zuletzt gebaut“. Die Statistik zeigt ein Flussbild der Fabrik über 1 Minute, 10 Minuten oder 1 Stunde, nennt den größten Engpass und führt mit „Zeigen“ in der Welt dorthin. Im Fenster Strom gibst du jedem Netz einen Namen, siehst alle Netze auf einer Netzkarte und wirst vor einer Überlast gewarnt. Ab Stufe 3 gibt es drei weitere Zweige: Segelwerk (Faser, Tau, Segeltuch, Takelage, Öltuch, Drachensegel), Klangwerk (Glockenbronze, Klangschale, Stimmgabel, Nebelglocke, Resonator, Glockenspiel) und Lichtwerk (Klarglas, Spiegel, Lichtfaden, Stufenlinse, Leuchtglas, Turmoptik). Im Algengarten wählst du, ob Leuchtalgen, Seegras oder Kelpholz wachsen. Aufträge verlangen größere Mengen als früher, damit sich größere Fabriken lohnen; ein laufender Abschnitt in einem alten Spielstand behält seine alten Mengen. Ab Stufe 2 kommt nach jedem Drittel eines Auftrags ein Dankpaket. Zwölf kleine Schauplätze erzählen eine eigene Geschichte und haben je ein Rätsel (Ringe, Krüge, Reihenfolge, Paare, Rohre, Spiegel); vier davon am Rand des Grabens liegen nur bei Springebbe frei. Hinweise stehen im Logbuch unter „Funde“ bei „Was man sich erzählt“. Wird ein Leuchtturm repariert, fliegen die Bauteile sichtbar hinauf und der Turm baut sich um. Danach leuchtet er nachts dauerhaft über das Land, Schiffe legen an, Leute ziehen ein, die Musik bekommt eine zweite Stimme, und ein Handelsstand tauscht jeden Tag drei Angebote. Bei einer neuen Welt wählst du „Vorkommen: fest“ oder „gemischt“; der Start bleibt immer gleich. Jorun, Pim und das Echo sprechen ihre Funksprüche auf Deutsch und Englisch; unter Einstellungen → Ton gibt es dafür den Regler „Stimmen“ und den Schalter „Funk wird gesprochen“. Jede Maschine klingt nach ihrem Material und schlägt im sichtbaren Takt; Hallen, Höhlen und Unterwasser hallen verschieden.

## Nullpegel
Seite: /spiele/nullpegel
Stichworte: meine spiele online freunde raum code einladung herunterladen nullpegel shooter ego-shooter fünf gegen fünf taktik bots resonator deichwacht brandung siel werft karte waffen kaufmenü lackierung training
Spiele → „Meine Spiele“ → Nullpegel → „Jetzt spielen“ (auch im Menü und unter Minispiele). Läuft direkt im Browser; freiwillig lässt es sich über „Herunterladen“ speichern, dann klappt das Spiel gegen Bots auch ohne Internet. Taktischer 5-gegen-5-Shooter im Browser gegen Bots in vier Stufen: Die Brandung bringt den Resonator an Station A oder B an, die Deichwacht verhindert das oder schaltet ihn ab. Zwei Karten: Siel (Schleuse am Abend) und Werft (Trockendock am Morgen), wählbar unter „Spiel einrichten“. Modi: kurzes Match (bis 7), Match (bis 13), Jeder gegen jeden, Teamkampf (bis 60), Waffenleiter und Training. Steuerung am PC mit WASD und Maus oder Controller, B öffnet das Kaufmenü (auch für Mitspieler kaufen, in der Kaufzeit zurückgeben), Tab die Punktetabelle, T zeigt dem Team eine Stelle; auf Handy und iPad mit Touch-Knöpfen. Grafik, Tasten, Ton, Fadenkreuz und Sprache stehen in den Einstellungen des Spiels. Erfahrung schaltet Lackierungen, Messer und Handschuhe frei. Online: im Hauptmenü des Spiels „Mit Freunden“ → „Neuen Raum öffnen“ und den Link oder den Code mit sechs Zeichen verschicken; 2 bis 8 Leute, Bots füllen auf 5 gegen 5 auf. Wer den Raum am längsten offen hat, ist Gastgeber, wählt Modus, Karte und Bots und startet. Eingeladene brauchen nur einen Browser. Verlässt der Gastgeber den Raum oder schläft sein Gerät ein, führt das nächste Gerät dasselbe Match nach wenigen Sekunden weiter, ein Bot übernimmt so lange seine Figur; kommt er zurück, bekommt er seinen Platz wieder. Freunde lassen sich auch direkt aus „Freunde & Gruppe“ → „Spiel einladen“ einladen.

## Minigolf
Seite: /minigolf
Stichworte: minigolf golf putten loch bahn hole in one windmühle wasser sand zu zweit punkte
Menü Spielbegleiter → Minispiele → Minigolf. Ein Schlag pro Bahn: vom Ball wegziehen und loslassen, jedes Loch ist mit einem Schlag schaffbar (oft über die Bande). Jeder Treffer bringt einen Punkt, wer zuerst 10 Punkte hat, gewinnt; bei Gleichstand geht es weiter. 1–4 Spieler abwechselnd an einem Gerät; allein zählt, wie viele Löcher du mit 3 Fehlschüssen schaffst. Online: Modus „Online“, 2 bis 4 Spieler abwechselnd, die anderen sehen jeden Schlag; pro Schlag 60 Sekunden.

## Kopfball-Fußball
Seite: /kopfball
Stichworte: kopfball fußball fussball tor ball köpfen zu zweit computer schwierigkeit
Menü Spielbegleiter → Minispiele → Kopfball-Fußball. Laufen, springen und den Ball ins gegnerische Tor köpfen; wer zuerst fünf Tore hat, gewinnt. Gegen den Computer (vier Schwierigkeiten) oder zu zweit an einem Gerät (Blau A, D, W – Rot Pfeiltasten) oder per Knöpfen. Oder online mit Raumcode (Modus „Online“); jeder von beiden kann starten.

## Tauziehen
Seite: /tauziehen
Stichworte: tauziehen tippen knoten ziehen zu zweit computer schwierigkeit
Menü Spielbegleiter → Minispiele → Tauziehen. So schnell wie möglich tippen, der Knoten wandert zur eigenen Seite. Gegen den Computer (vier Schwierigkeiten) oder zu zweit (Blau Taste A, Rot Taste L). Oder online mit Raumcode (Modus „Online“); jeder von beiden kann starten.

## Gravity Run
Seite: /gravity-run
Stichworte: gravity run schwerkraft wechseln rennen blöcke boden decke löcher stacheln kamera vier spieler schwierigkeit
Menü Spielbegleiter → Minispiele → Gravity Run. Tippen wechselt die Schwerkraft zwischen Boden und Decke, die Figur dreht sich mit den Füßen zum Boden. Alle laufen auf derselben Strecke: Blöcke sind fest (man kann darauf landen), Stacheln und Löcher sind tödlich, und wer hinter dem Bildrand hängen bleibt, ist raus. Allein oder mit bis zu vier Spielern (Tasten A, L, Z, M), vier Schwierigkeiten. Online: Modus „Online“, 2 bis 4 Spieler live auf derselben Strecke; jeder im Raum kann starten.

## Flatterflug
Seite: /flatterflug
Stichworte: flatterflug flappy vogel lücken hindernisse arcade
Menü Spielbegleiter → Minispiele → Flatterflug. Tippen, klicken oder Leertaste lässt die Figur flattern; durch die Lücken fliegen, ohne anzustoßen. Bestwert bleibt auf diesem Gerät. Läuft ohne PC. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle fliegen durch dieselben Lücken, die anderen sieht man live mitfliegen.

## Merkmuster
Seite: /merkmuster
Stichworte: merkmuster simon merken lichter töne reihenfolge gedächtnis
Menü Spielbegleiter → Minispiele → Merkmuster. Die Reihenfolge der leuchtenden Felder merken und nachtippen; jede Runde kommt ein Ton dazu. Tasten 1–4 gehen auch. Läuft ohne PC. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle bekommen dieselbe Reihenfolge.

## Lichter aus
Seite: /lichter-aus
Stichworte: lichter aus lights out puzzle lampen logik knobeln
Menü Spielbegleiter → Minispiele → Lichter aus. Ein Tipp auf eine Lampe schaltet sie und ihre vier Nachbarn um; alle ausmachen, mit möglichst wenigen Zügen. „Tipp“ zeigt ein Feld einer kürzesten Lösung. Läuft ohne PC. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle bekommen dasselbe Rätsel, die wenigsten Züge gewinnen.

## Schiebepuzzle
Seite: /schiebepuzzle
Stichworte: schiebepuzzle schieben zahlen puzzle fünfzehn 15 kacheln
Menü Spielbegleiter → Minispiele → Schiebepuzzle. Zahlen in die richtige Reihenfolge schieben, die Lücke ist unten rechts; mehrere Steine in einer Reihe lassen sich auf einmal schieben, Pfeiltasten gehen auch. Läuft ohne PC. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle bekommen dasselbe Puzzle, die wenigsten Züge gewinnen.

## Tippmeister
Seite: /tippen
Stichworte: tippmeister tippen schreiben tastatur wörter pro minute geschwindigkeit
Menü Spielbegleiter → Minispiele → Tippmeister. 60 Sekunden Wörter tippen, Leertaste nach jedem Wort; gezählt werden nur richtig getippte Wörter (fünf Buchstaben = ein Wort). Zeigt Wörter pro Minute und Genauigkeit. Läuft ohne PC. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Alle tippen denselben Text.

## Reaktionstest
Seite: /reaktion
Stichworte: reaktionstest reaktion reflex schnell tippen millisekunden
Menü Spielbegleiter → Minispiele → Reaktionstest. Sobald der Bildschirm grün wird, so schnell wie möglich tippen; fünf Versuche, der Durchschnitt zählt. Zu früh tippen zählt nicht. Läuft ohne PC. Online: „Online spielen“ antippen, Raum erstellen, Code oder Link teilen (2 bis 8 Spieler). Der schnellste Schnitt gewinnt.

## Helfer
Seite: /helfer
Stichworte: helfer, werkzeuge, prozentrechner, bmi, trinkgeld, mehrwertsteuer, spritkosten, zinsen, notendurchschnitt, fps, ppi, maus empfindlichkeit, cps, klicktest, tastatur tester, morse, base64, römische zahlen, turnier, gamertag, passwort stärke, json, schlafrechner
Über 35 kleine Rechner und Werkzeuge mit Suche und Favoriten: Prozent, Datum, Countdown, Alter, BMI, Rechnung teilen, MwSt, Sprit, Zinseszins, Sparziel, Noten, Tempo, Temperatur, FPS, Bildschirm, Maus-Empfindlichkeit zwischen Spielen umrechnen, Klick-Test, Tastatur-Tester, Rundenzeiten, Box-Atmung, Schlafrechner, Zufall, Entscheidungshelfer, Würfel-Notation, Turnierbaum, Punktezähler, Gamertags, Textstatistik, Groß-/Kleinschreibung, Morse, Base64/URL, Zahlensysteme, römische Zahlen, Zahl in Worten, Farbkontrast, SHA-256, JSON und Passwort-Stärke.

## Bildschirm teilen, Kamera und Soundboard im Anruf

Seite: /friends
Freunde & Gruppe → Freunde online → Hörer-Symbol. Sobald ihr sprecht, gibt es unter dem Anruf: „Bildschirm“ (nur am PC im Browser oder Programm), „Kamera“, „Sounds“ (deine Soundboard-Sounds und sechs eingebaute) und „Reaktion“. Die Lautstärke des Freundes stellst du unter „Sounds“ ein. Ein Handy kann zusehen und die Kamera senden, aber seinen Bildschirm nicht teilen.

## Gruppen mit Chat und Sprachkanal

Seite: /gruppen
Gruppen → Namen eingeben → „Erstellen“, dann über das Symbol mit dem Plus Freunde einladen oder den Link teilen. In der Gruppe gibt es Chat, Bilder, Clips, „Wer hat Zeit?“ und einen eigenen Sprachkanal. Wer etwas verpasst hat, bekommt es, sobald jemand aus der Gruppe da ist.

## Freunde fragen, wer Zeit hat

Seite: /friends
Freunde & Gruppe → „Wer hat Zeit?“ → „Freunde fragen“, Spiel und Zeit wählen. Alle antworten mit Ja, Später oder Nein.

## Zusammen ein Video schauen, JARVIS im Sprachkanal

Seite: /friends
Im Sprachkanal auf „Zusammen schauen“ tippen und einen YouTube-Link einfügen. Start und Stopp gelten für alle. „JARVIS fragen“ liest die Antwort bei allen vor.

## Clip vom Spiel aufs Handy oder in die Gruppe

Seite: /captures
Aufnahmen → „Clip“ → „Die letzten Sekunden speichern“. Am PC muss der Mitschnitt laufen (OBS, NVIDIA, Xbox Game Bar). Der Clip lässt sich ansehen, teilen, speichern oder in eine Gruppe schicken.

## Nexus Schritt für Schritt einrichten

Seite: /einrichtung
Die Einrichtung führt durch Konto, PC, Klingeln und den ersten Freund und zeigt am Ende, was klappt. Bei Problemen hilft „Bericht erstellen“: ein Text ohne Passwörter, den du jemandem schicken kannst.

## Menü aufräumen

Seite: /mehr
Auf jeder Sammelseite gibt es „Aufräumen“. Angehakte Seiten verschwinden aus dem Menü, die Suche findet sie weiter.

## Anrufe bekommen, wenn Nexus zu ist

Seite: /friends
Freunde & Gruppe → „Klingeln, wenn Nexus zu ist“ einschalten. Dann kommen Anrufe, Nachrichten und Einladungen in den Sprachkanal auch bei geschlossener Seite oder App an. Am PC muss der Browser laufen. Auf dem iPhone muss die Website auf dem Home-Bildschirm liegen. In der Android-App zeigt Android dafür dauerhaft einen kleinen Hinweis.

## Handy-Bildschirm teilen

Seite: /friends
Im Anruf oder Sprachkanal auf „Bildschirm“ tippen. Am Handy geht das nur in der Nexus-App für Android, Handy-Browser und iPhones erlauben es nicht.

## Meldung „Download fertig“ aufs Handy

Seite: /notifications
Benachrichtigungen → „Push auf diesem Gerät“ → Downloads auswählen und einschalten. Dafür muss der PC einmal verbunden sein. Gemeldet werden Dateien im Downloads-Ordner und Steam-Spiele.

## Sprachkanal für mehrere Freunde

Seite: /friends
Freunde & Gruppe → Sprachkanäle: „Dein Kanal“ → Beitreten, dann „Link teilen“ oder unter „Dazuholen“ einen Freund antippen. Bis zu 8 Leute sprechen direkt miteinander, mit Bildschirm, Kamera, Soundboard und Reaktionen. „Neuer Link“ macht den alten Link ungültig.

## Warum verbindet sich das Handy nicht mit dem PC?

Seite: /settings?s=connection
Einstellungen → Verbindung → „Warum verbindet es nicht?“ zeigt live den Grund: kein Netz, Cloud blockiert, nicht angemeldet, PC aus oder Zugang entfernt, jeweils mit einem Knopf zur Lösung.

## Fußball: mein Verein

Seite: /fussball
Werkzeuge → Fußball: Verein wählen. Danach stehen nächstes Spiel, Live-Stand und letztes Ergebnis auch auf der Startseite. „Nachricht bei Spielen“ erinnert vor dem Anpfiff.

## Schach-Trainer

Seite: /schach
Minispiele → Schach → Lernen → Trainer: prüft die letzten 10 Partien deines Chess.com- oder Lichess-Namens und macht aus Fehlern Übungen unter „Eigene Fehler“.
