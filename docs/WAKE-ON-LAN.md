# PC einschalten (Wake-on-LAN über die FRITZ!Box)

Mit „PC einschalten“ in der PC-Steuerung startest du deinen Windows-PC vom Handy, iPad oder einem anderen PC – zu Hause und unterwegs.

**Wichtig vorab:** Ob dein Laptop sich aus dem *ausgeschalteten* Zustand wecken lässt, entscheidet seine Hardware und sein BIOS. Das lässt sich
nur am Gerät selbst prüfen (Abschnitt 2 und 5). Die Software sendet das Signal zuverlässig – ob der Laptop darauf hört, zeigt erst der Test.

---

## 0. Der einfachste Weg: zu Hause ohne Cloud

Mit der **Nexus-App für Android** (ab 1.1.0) sendet das Handy das Wecksignal selbst ins WLAN. Kein Konto, keine Cloud, keine FRITZ!Box-Einrichtung:

1. Nexus-App laden (Seite „Geräte wecken“ → „Nexus-App laden“) und einmal mit dem laufenden PC verbinden. Der PC trägt sich dabei selbst ein.
   Ohne Verbindung geht es auch: **+ Gerät**, Name und MAC-Adresse eintragen.
2. PC ausschalten, **Steuerung → Geräte wecken → Einschaltknopf** tippen.

Dort gibt es auch Gruppen („Alle wecken“), an/aus je Gerät und Symbole für den Startbildschirm. Die Liste liegt nur auf dem Handy, getrennt je Konto. Das Handy muss im selben WLAN sein.
Wer im selben WLAN ist, könnte den PC technisch auch mit einer anderen Weck-App starten – das ist bei Wake-on-LAN immer so. Die Freigaben aus Abschnitt 1 gelten für das Einschalten von unterwegs.

**Widgets (Nexus-App ab 1.2.0):** Gerät antippen → „Widget auf den Startbildschirm“, oder Einstellungen (Zahnrad) → „Widget mit allen Geräten hinzufügen“. Der Status wird nach einem Tipp mehrmals und sonst etwa alle 30 Minuten geprüft; die Uhrzeit der letzten Prüfung steht dabei.

**Browser und iPhone:** Webseiten dürfen keine Wecksignale senden, und fürs iPhone gibt es keine Nexus-App. Dort hilft der Weg über die FRITZ!Box (Abschnitt 1).

Am PC müssen in jedem Fall die Einstellungen aus Abschnitt 3 stimmen.

---

## 1. Von unterwegs: So funktioniert es

```
Handy/iPad ──(HTTPS, dein Konto)──▶ Cloud-Dienst ──(HTTPS, MyFRITZ!)──▶ FRITZ!Box ──(LAN-Kabel, Magic Packet)──▶ Laptop
                                                                                                    │
Handy/iPad ◀──────────── „PC verbunden“ ◀──── Begleiter startet mit Windows und meldet sich ◀───────┘
```

- Ein Handy-Browser kann kein Wake-on-LAN-Signal senden (Browser dürfen kein UDP), und der PC ist aus. Die FRITZ!Box ist immer an und
  hat die Funktion eingebaut („Computer starten“). Sie wird über die offizielle AVM-Schnittstelle TR-064 angesprochen
  (Dienst *Hosts*, Aktion `X_AVM-DE_WakeOnLANByMACAddress`).
- Ausgelöst wird das über den Cloud-Dienst des Projekts, höchstens einmal alle 20 Sekunden und 20-mal pro Stunde, und nur an eine MyFRITZ!-Adresse.
- **Es wird kein Port zum PC geöffnet und kein UDP-Port freigegeben.** Genutzt wird nur der HTTPS-Internetzugriff der FRITZ!Box selbst.

### Wer den PC einschalten darf

Angemeldet zu sein reicht nicht. Der Cloud-Dienst prüft bei **jedem** Startsignal, ob genau dieses Gerät oder Konto erlaubt ist:

- **Deine Geräte:** Das Gerät, mit dem du einrichtest, ist erlaubt. Jedes weitere fragt an, und du tippst auf einem erlaubten Gerät (oder direkt am PC) auf „Erlauben“. Bis dahin sieht es nichts.
- **Andere Konten:** PC-Steuerung → PC einschalten → **Zugriff** → Kontoname eintragen → „Einladen“ → Link schicken. Der Link gilt 7 Tage und nur für dieses Konto. Es kann den PC
  einschalten und sieht an/aus – keine Spiele, Daten, Adressen oder die FRITZ!Box.
- **Entziehen** wirkt sofort. Abmelden nimmt dem Gerät das Recht ebenfalls. Nach einem neuen Passwort müssen die anderen Geräte neu erlaubt werden.
- „Zuletzt eingeschaltet“ zeigt, wer den PC wann gestartet hat. Sind Benachrichtigungen an, melden sich Anfragen und Starts auch auf deinen erlaubten Geräten.

**Wo der FRITZ!Box-Zugang liegt:** verschlüsselt in der Cloud. Den Schlüssel dafür kennt der Dienst nicht; er liegt dort nur mit deinem Konto-Schlüssel verschlossen und wird nur an
erlaubte Geräte gegeben. Im Moment des Startsignals schickt das Gerät ihn mit, der Dienst öffnet den Zugang, sendet den einen Befehl und vergisst beides. Eingeladene bekommen den
FRITZ!Box-Zugang nie zu sehen.

### Die Anzeigen

| Anzeige | Bedeutung |
|---|---|
| PC verbunden | Der Begleiter am PC antwortet. |
| PC ausgeschaltet | Keine Verbindung, und die FRITZ!Box sieht den PC nicht im Heimnetz. |
| PC wird gestartet | Die FRITZ!Box hat das Wecksignal gesendet. **Das heißt noch nicht, dass Windows startet.** |
| PC startet gerade | Die FRITZ!Box sieht den PC wieder im Heimnetz. |
| Verbindung wird hergestellt | Der PC hat sich bei der Cloud gemeldet, die Verbindung wird aufgebaut. |
| PC nicht erreichbar | Nach 4 Minuten keine Verbindung – oder der PC ist im Netz, aber der Begleiter antwortet nicht. |
| Noch nicht eingerichtet / Nicht angemeldet | Einrichtung fehlt, oder kein Cloud-Konto angemeldet. |
| Dieses Gerät ist nicht freigegeben / Wartet auf Freigabe | Auf einem erlaubten Gerät oder am PC „Erlauben“ tippen. |

---

## 2. Was der HP Victus 15 kann – und was offen ist

Ich habe dazu keine offizielle HP-Angabe für dein Modell gefunden, nur Beiträge im HP-Forum. Deshalb hier getrennt nach „sicher“ und „offen“:

**Sicher (gilt für praktisch jeden Laptop):**
- Wecken aus dem ausgeschalteten Zustand geht **nur über das LAN-Kabel**, nicht über WLAN. Der Laptop muss per Kabel an der FRITZ!Box hängen.
- Es geht in aller Regel **nur mit angeschlossenem Netzteil**. Im Akkubetrieb schaltet der Laptop die Netzwerkkarte ab.
- Die Grafikkarte (RTX 5060) spielt keine Rolle.

**Offen (muss an deinem Gerät geprüft werden):**
- Ob das BIOS deines Victus eine Wake-on-LAN-Option hat. Bei HP-Consumer-Laptops (Victus, Pavilion) fehlt sie laut Forenbeiträgen
  oft oder ist je nach BIOS-Version unterschiedlich benannt („Wake on LAN“, „Wake on LAN from S4/S5“).
- Ob der Laptop aus **„Herunterfahren“ (S5)** aufwacht. Viele Laptops dieser Klasse wachen nur aus dem **Ruhezustand (S4)** auf.
- Aus **„Energie sparen“** wachen Geräte mit „Modern Standby“ (S0) laut Forenbeiträgen meist nicht per Magic Packet auf.

Der Begleiter prüft, was Windows selbst meldet (PC-Steuerung → PC einschalten → Einrichten → „Was der PC selbst meldet“):
LAN-Kabel verbunden, „Magic Packet“ am Adapter eingeschaltet, Netzwerkadapter darf wecken, Schnellstart aus, Ruhezustand verfügbar, Netzteil.
Diese Prüfung liest nur Windows-Einstellungen. Das BIOS kann sie nicht lesen.

---

## 3. Einstellungen am Laptop

### 3.1 BIOS/UEFI
1. Laptop ausschalten, einschalten und sofort mehrmals **Esc** drücken, dann **F10** (BIOS Setup).
2. Unter *Advanced*, *System Configuration* oder *Power Management* nach **„Wake on LAN“** suchen
   (auch „Wake on LAN from S4/S5“ oder „S5 Wake on LAN“) und einschalten.
3. Mit F10 speichern.
4. Gibt es die Option nicht: BIOS über *HP Support Assistant* aktualisieren und noch einmal nachsehen. Fehlt sie weiterhin, kann das Wecken
   trotzdem funktionieren (manche Geräte haben es fest eingeschaltet) – das zeigt der Test in Abschnitt 5.

### 3.2 Windows 11
**Schnell:** PC-Steuerung → PC einschalten → Einrichten → **„Windows einstellen“**, dann am PC die Windows-Rückfrage bestätigen. Das erledigt Punkt 1 bis 3. Von Hand geht es so:

1. **Geräte-Manager → Netzwerkadapter →** den LAN-Adapter (meist „Realtek … GbE“) doppelklicken.
   - Reiter **Energieverwaltung:** „Gerät kann den Computer aus dem Ruhezustand aktivieren“ **an**, „Nur Magic Packet kann Computer aus dem Ruhezustand aktivieren“ **an**.
   - Reiter **Erweitert:** „Wake on Magic Packet“ → **Aktiviert**, „Shutdown Wake-On-Lan“ → **Aktiviert**,
     „Energy Efficient Ethernet“ und „Green Ethernet“ → **Deaktiviert**.
   - Fehlt der Reiter „Energieverwaltung“: den LAN-Treiber von der HP-Supportseite für dein Modell neu installieren.
2. **Schnellstart ausschalten:** Systemsteuerung → Energieoptionen → „Auswählen, was beim Drücken von Netzschaltern geschehen soll“ →
   „Einige Einstellungen sind momentan nicht verfügbar“ → **„Schnellstart aktivieren“ abwählen**.
3. **Ruhezustand einschalten** (als Reserve, falls „Herunterfahren“ nicht weckbar ist): Eingabeaufforderung als Administrator → `powercfg /hibernate on`.
4. **Begleiter mit Windows starten:** in der Website am PC unter Einstellungen → „Installation & Autostart“ den Autostart einschalten.
5. **Automatische Windows-Anmeldung:** Der Begleiter startet erst, wenn Windows angemeldet ist. Fragt Windows nach dem Start nach PIN oder
   Kennwort, bleibt die Website bei „PC startet gerade“ stehen. Für das Einschalten aus der Ferne brauchst du deshalb die automatische Anmeldung
   (z. B. mit dem Microsoft-Werkzeug *Autologon* aus den Sysinternals). **Abwägung:** Wer den Laptop einschaltet, ist dann ohne Kennwort angemeldet.

---

## 4. FRITZ!Box: automatisch oder von Hand

**Automatisch (empfohlen):** Der PC ist an und per LAN-Kabel an der FRITZ!Box. PC-Steuerung → PC einschalten → „Jetzt einrichten“ → FRITZ!Box-Kennwort eingeben → **„Automatisch
einrichten“**. Der PC findet die FRITZ!Box, legt dort die App „Nexus – PC einschalten“ mit eigenem, eingeschränktem Zugang an, schaltet den Internetzugriff über HTTPS und das
Zertifikat ein und probiert alles aus. Dein eigenes Kennwort geht nur verschlüsselt an die FRITZ!Box und wird nicht gespeichert. Entfernen: FRITZ!Box → System → FRITZ!Box-Benutzer → Apps.

Ist MyFRITZ! noch aus, fragt die Einrichtung nach deiner E-Mail-Adresse. Nach dem Klick in der E-Mail einmal wiederholen.

**Von Hand** (wenn die FRITZ!Box eine zusätzliche Bestätigung verlangt oder der PC gerade aus ist):

1. **Laptop per LAN-Kabel** an die FRITZ!Box anschließen und einmal einschalten, damit die FRITZ!Box ihn kennt.
2. **Test direkt in der FRITZ!Box:** Heimnetz → Netzwerk → beim Laptop auf den Stift → Schaltfläche **„Computer starten“**.
   Funktioniert das bei ausgeschaltetem Laptop, funktioniert auch die Website. Funktioniert es nicht, liegt es am Laptop (Abschnitt 3), nicht an der Website.
3. **MyFRITZ!-Konto:** Internet → MyFRITZ!-Konto → einrichten. Dort steht deine Adresse (`…​.myfritz.net`).
   „Zertifikat von letsencrypt.org verwenden“ einschalten.
4. **Internetzugriff über HTTPS:** Internet → Freigaben → FRITZ!Box-Dienste → „Internetzugriff auf die FRITZ!Box über HTTPS aktiviert“ einschalten.
   Den „TCP-Port für HTTPS“ notieren.
5. **Eigener Benutzer:** System → FRITZ!Box-Benutzer → Benutzer hinzufügen, z. B. `jarvis`, mit langem Kennwort.
   Rechte: **„Zugang auch aus dem Internet erlaubt“** und **„FRITZ!Box Einstellungen“**. Alle anderen Rechte aus.
6. **Zugriff für Anwendungen:** Heimnetz → Netzwerk → Netzwerkeinstellungen → „Zugriff für Anwendungen zulassen“ einschalten.

**Abwägung zu Punkt 4:** Der HTTPS-Internetzugriff macht die Anmeldeseite der FRITZ!Box aus dem Internet erreichbar. Das ist die von AVM
vorgesehene, verschlüsselte Fernwartung und keine Portfreigabe zu deinem PC – aber es ist ein Dienst mehr im Internet. Wer das nicht will,
nimmt die Variante in Abschnitt 6.

---

## 5. In der Website einrichten und testen

1. Mit deinem **Cloud-Konto** anmelden (Profil).
2. **PC-Steuerung → PC einschalten → Einrichten** (automatisch oder „Von Hand eintragen“ → „Prüfen und speichern“). Gespeichert wird nur, was die FRITZ!Box angenommen hat.
3. **Der echte Test:** am Handy oder Tablet auf „Herunterfahren und wecken“. Der PC geht aus und wird von selbst geweckt. Klappt das nicht, „Ruhezustand und wecken“ versuchen.
4. **Test im Heimnetz:** Laptop mit Netzteil und LAN-Kabel **herunterfahren**, 30 Sekunden warten, „PC einschalten“ tippen.
   - Startet er nicht: denselben Test aus dem **Ruhezustand** machen (Start → Ein/Aus → Ruhezustand).
   - Startet er aus dem Ruhezustand, aber nicht aus „Herunterfahren“: künftig den Ruhezustand statt Herunterfahren benutzen.
5. **Test von unterwegs:** WLAN am Handy ausschalten (Mobilfunk) und wiederholen.
6. **Wiederverbindung:** Nach dem Start muss in der Website ohne weiteres Zutun „PC verbunden“ erscheinen.

---

## 6. Variante ohne Internetzugriff auf die FRITZ!Box (nur VPN)

1. FRITZ!Box: Internet → Freigaben → VPN (WireGuard) → Verbindung für das Handy einrichten.
2. Unterwegs: WireGuard am Handy einschalten, `http://fritz.box` öffnen, Heimnetz → Netzwerk → Laptop → **„Computer starten“**.

Sicherer, weil nichts außer dem VPN erreichbar ist – dafür zwei Handgriffe mehr und kein Knopf in der Website. Ein Browser kann die FRITZ!Box
auch im VPN nicht direkt ansprechen, deshalb gibt es für diese Variante keinen Ein-Tipp-Start.

---

## 7. Wenn es nicht funktioniert

| Meldung / Verhalten | Ursache und Abhilfe |
|---|---|
| „FRITZ!Box ist über das Internet nicht erreichbar“ | Adresse/Port prüfen; HTTPS-Internetzugriff und Let's-Encrypt-Zertifikat einschalten (4.3, 4.4). |
| „Benutzer oder Kennwort falsch …“ | Benutzer braucht „Zugang auch aus dem Internet“ und „FRITZ!Box Einstellungen“ (4.5). |
| „Die FRITZ!Box hat die Schnittstelle nicht gefunden“ | „Zugriff für Anwendungen zulassen“ einschalten (4.6). |
| „kennt kein Gerät mit dieser MAC-Adresse“ | MAC des **LAN**-Anschlusses eintragen; Laptop einmal per Kabel anschließen. |
| Signal gesendet, PC startet nicht | Netzteil und LAN-Kabel? Schnellstart aus? Adapter-Einstellungen (3.2)? BIOS (3.1)? Test mit „Computer starten“ in der FRITZ!Box (4.2). Aus dem Ruhezustand versuchen. |
| „PC startet gerade“ bleibt stehen | Windows wartet auf die Anmeldung, oder der Begleiter startet nicht automatisch (3.2 Punkt 4 und 5). |
| „hat noch kein gültiges Zertifikat“ | Let's Encrypt ist gerade erst eingeschaltet: ein paar Minuten warten, sonst 4.3 prüfen. |
| „Der PC gehört zu einem anderen Konto“ | Am PC mit dem richtigen Konto anmelden und im Profil „PC mit diesem Konto verbinden“ tippen. |
| „Das Startsignal wurde gerade erst gesendet“ | Schutz vor Mehrfach-Befehlen: 20 Sekunden warten. |

## Mit JARVIS

„Mach den PC an“, „Kannst du meinen Rechner hochfahren?“ oder „Weck den Fernseher“ (Name aus „Geräte wecken“). Mit „Starte den PC und öffne dann Steam“ merkt sich JARVIS den zweiten Teil und erledigt ihn, sobald der PC verbunden ist. Erkannt wird das in `web/src/lib/wake-intent.ts`; gesendet wird auf demselben Weg wie mit dem Knopf.
