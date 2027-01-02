import { Calculator, CloudSun, Joystick, PenLine, Mail as MailNavIcon, Brain, Send, Activity, Images, Info, BarChart3, Archive, ArchiveRestore, BookMarked, Bug, Dices, Globe2, NotebookPen, Users, UserRound, Wrench, Cpu, Camera, FolderUp, Gamepad, LayoutTemplate, Package, AudioLines, Bell, Bot, CalendarDays, Command, Crosshair, Download, Gamepad2, Gauge, Globe, Grid3x3, HardDrive, Headphones, Heart, HelpCircle, History, Home, Keyboard, LayoutGrid, Link2, ListTodo, Mic, Monitor, MonitorSmartphone, Moon, Music, Palette, Play, Puzzle, Radio, Rocket, Settings, Shapes, ShieldCheck, Smartphone, Sparkles, Star, Stethoscope, Swords, Tag, Timer, Trophy, Tv, Video, Volume2, Wand2, Wifi, Zap, type LucideIcon , Power } from "lucide-react";
import { t } from "./i18n";
import { MENU_DIRECT } from "./prefs-core";

export interface NavItem { /** Reached from a hub page (Werkzeuge): only in the search, not in the menu. */ sub?: boolean; path: string; label: string; short?: string; icon: LucideIcon; group: string; keywords?: string; /** Stable id of the category (for "eingeklappt", independent of the language). */ gid?: string }

/** Sections that cannot be hidden – otherwise the app could lock itself out of its own settings or the PC connection. */
export const NAV_FIXED = new Set(["/", "/settings", "/verbindungen"]);
/** Default shortcuts in the phone bar (besides "Verbinden" and "Mehr", which are always there). */
export const DEFAULT_BOTTOM = ["/", "/deck", "/games", "/soundboard"];

/** The big groups: each is one page with tiles; what is inside stays out of the menu and is still found by the search. */
export const HUBS: Record<string, string[]> = {
  "/rund-ums-spielen": ["/play", "/backlog", "/calendar", "/friends", "/gruppen", "/journal", "/media", "/captures", "/studio", "/deals", "/infos", "/wiki", "/worlds", "/builds", "/mods", "/vault", "/gamestate", "/history", "/insights"],
  "/pc": ["/control", "/wake", "/remote", "/monitor", "/programs", "/quick", "/profiles", "/automations", "/hotkeys", "/input", "/layouts", "/overlay-settings", "/widgets", "/peripherals", "/storage", "/move", "/network", "/start-times", "/inventory", "/crashes"],
  "/ton": ["/soundboard", "/audio", "/voice-changer", "/streaming", "/radio"],
  "/verbindungen": ["/connect", "/devices", "/pair", "/files", "/inbox"],
  "/mehr": ["/profile", "/notifications", "/updates", "/plugins", "/diagnostics", "/help", "/einrichtung"],
};
/** Tools that open from the "Werkzeuge" page, and the small games that lie in "Meine Spiele". */
export const NAV_SUB = new Set(["/notizen", "/aufgaben", "/timer", "/rechner", "/helfer", "/kuerzel", "/wuerfel", "/wetter", "/fussball", "/weltuhr", "/skizze", "/mail", "/memory", "/minispiele", "/kahoot", "/aim", ...Object.values(HUBS).flat()]);

/** Inside a group page, but used so often that they are in the menu as well. */
export const NAV_DIRECT = new Set(MENU_DIRECT);

/** Single definition of all sections, used by sidebar, mobile menu and global search. */
export function navItems(): NavItem[] {
  const g = { dash: t("Start & Alltag"), play: t("Spielen"), sys: t("PC & System"), admin: t("Geräte & Konto"), ctrl: "", audio: t("Ton & Musik"), conn: "", ext: "" };
  g.ctrl = g.sys; g.conn = g.admin; g.ext = g.play;
  const gid = new Map(Object.entries(g).reverse().map(([k, v]) => [v, k]));
  const list: NavItem[] = [
    { path: "/", label: t("Home"), icon: Home, group: g.dash, keywords: "dashboard übersicht" },
    { path: "/deck", label: t("Deck"), icon: Grid3x3, group: g.dash, keywords: "stream deck tasten knöpfe raster tablet fernbedienung buttons elgato streamdeck" },
    { path: "/games", label: t("Spiele am PC"), short: t("Spiele"), icon: Gamepad2, group: g.play, keywords: "steam epic xbox launcher bibliothek game center" },
    { path: "/meine-spiele", label: t("Meine Spiele"), icon: Joystick, group: g.play, keywords: "meine spiele browserspiele absaufen gezeitenwerk nullpegel höhenrausch klettern minispiele aim trainer kahoot spielen online koop shooter fabrik kasino 3d" },
    { path: "/mods", label: t("Mods"), icon: Package, group: g.play, keywords: "mod mods modding bepinex nexus mods aktivieren deaktivieren zip installieren sicherung" },
    { path: "/vault", label: t("Savegame-Tresor"), short: t("Tresor"), icon: Archive, group: g.play, keywords: "savegame spielstand spielstände sichern sicherung backup wiederherstellen tresor konfiguration config ini vergleichen version steam cloud" },
    { path: "/gamestate", label: t("Spielzustand"), icon: ArchiveRestore, group: g.play, keywords: "momentaufnahme snapshot spielzustand zustand wiederherstellen zurück vorher einstellungen konfiguration startargumente mods version vergleichen rückgängig" },
    { path: "/calendar", label: t("Kalender"), icon: CalendarDays, group: g.play, keywords: "termine raid turnier lan party release erinnerung datum woche monat ics" },
    { path: "/play", label: t("Was spiele ich?"), short: t("Spielen"), icon: Dices, group: g.play, keywords: "zeit finder wie viel zeit minuten was spielen vorschlag zufall challenge herausforderung bingo gaming bingo ultimate bingo karte teilen 3x3 4x4 5x5 aufgaben" },
    { path: "/kahoot", label: t("Kahoot beitreten"), short: t("Kahoot"), icon: Gamepad, group: g.play, keywords: "kahoot quiz pin spiel pin beitreten join schule klasse" },
    { path: "/journal", label: t("Spiele-Journal"), short: t("Journal"), icon: NotebookPen, group: g.play, keywords: "wo war ich erinnerung notizen tagebuch fortschritt zielpfad ziele etappen meilensteine belohnung quest sammlung fund funde gegenstand geheimnis ort story kapitel figuren spoiler zusammenfassung" },
    { path: "/wiki", label: t("Gaming-Wiki"), short: t("Wiki"), icon: BookMarked, group: g.play, keywords: "wiki seiten nachschlagen links rückverweise rezepte strategie boss notizen wissen" },
    { path: "/worlds", label: t("Welten & Bauen"), short: t("Welten"), icon: Globe2, group: g.play, keywords: "minecraft welt welten koordinaten seed nether oberwelt portal basis bauprojekt bauen material aufgaben karte marker kartenmarker" },
    { path: "/builds", label: t("Builds & Technik"), short: t("Builds"), icon: Wrench, group: g.play, keywords: "build builds loadout ausrüstung klasse vergleichen mods modpack modliste version grafik grafikvergleich einstellungen screenshot schieber steuerung tastenbelegung controller lexikon" },
    { path: "/friends", label: t("Freunde & Gruppe"), short: t("Freunde"), icon: Users, group: g.play, keywords: "freunde gruppe spieler karte profil zusammen spielen crossplay abstimmung umfrage gaming abend termin einladung zusage team rollen aufstellung turnier bracket k.o. gruppenphase server status minecraft" },
    { path: "/media", label: t("Medien"), short: t("Medien"), icon: Images, group: g.play, keywords: "fotomuseum galerie screenshot screenshots bilder fotos erinnerungsbuch erinnerungen momente timeline sortieren duplikate doppelte clip clips moment zeitstempel video soundtrack musik lied komponist album" },
    { path: "/studio", label: t("Kreativ-Studio"), short: t("Studio"), icon: Palette, group: g.play, keywords: "kreativ studio sammelkarten karten poster cover banner profilbild header kanalbanner youtube twitch steam ausstellung galerie museum abzeichen badges editor gestalten zeichnen" },
    { path: "/infos", label: t("Spiele-Infos"), short: t("Infos"), icon: Info, group: g.play, keywords: "release releases dlc kalender erscheint erscheinungstermin saison event battle pass patch patchnotes update erklärer fakten faktencheck crossplay koop offline controller cloud ultrawide mods barrierefreiheit untertitel farbenblind kontrast edition editionen deluxe season pass doppelt empfehlung empfehlungen ähnlich wenn dir gefällt" },
    { path: "/minispiele", label: t("Minispiele"), short: t("Minispiele"), icon: Joystick, group: g.play, keywords: "minispiele spiele spielen zwischendurch online zu zweit freunde raum code tic tac toe flaggen quiz vier gewinnt memory snake 2048 minesweeper schere stein papier reversi schiffe versenken sudoku kopfrechnen air hockey ziegelbrecher schach dame mühle muehle brettspiele solitär solitaer karten patience käsekästchen kaesekaestchen würfel würfelblock wortraten wörter galgenraten poker texas holdem blackjack 21 kartenspiele casino spielgeld geografie länder umrisse karte hauptstädte geoguessr geotravia geoquiz blockfall tetris wörtle wordle fünf in reihe gomoku sternenwächter space invaders flatterflug flappy merkmuster simon lichter aus schiebepuzzle tippmeister tippen schreibtempo reaktionstest reaktion" },
    { path: "/insights", label: t("Auswertungen"), short: t("Auswertung"), icon: BarChart3, group: g.play, keywords: "jahresrückblick rückblick jahr wrapped statistik auswertung spielstil spielertyp tageszeit wochentag bewertungen favoriten leistung leistungsarchiv fps frametime gpu cpu temperatur messung benchmark vergleich" },
    { path: "/backlog", label: t("Backlog"), icon: ListTodo, group: g.play, keywords: "noch spielen als nächstes durchgespielt pausiert priorität zufall spielplanung liste" },
    { path: "/tools", label: t("Werkzeuge"), icon: Calculator, group: g.dash, keywords: "werkzeuge tools notizen aufgaben todo timer pomodoro stoppuhr rechner umrechner download zeit tastenkürzel shortcuts windows würfel teams passwort radio musik spotify" },
    { path: "/streaming", label: t("Musik & Video"), short: t("Musik"), icon: Music, group: g.audio, keywords: "spotify youtube twitch musik video stream player playlist kanal" },
    { path: "/notizen", label: t("Notizen"), icon: NotebookPen, group: g.dash, keywords: "notizen notiz memo schreiben" },
    { path: "/aufgaben", label: t("Aufgaben"), icon: ListTodo, group: g.dash, keywords: "aufgaben todo to-do liste abhaken" },
    { path: "/timer", label: t("Timer"), icon: Timer, group: g.dash, keywords: "timer pomodoro stoppuhr countdown wecker" },
    { path: "/rechner", label: t("Rechner"), icon: Calculator, group: g.dash, keywords: "rechner taschenrechner umrechner einheiten download zeit" },
    { path: "/helfer", label: t("Helfer"), icon: Calculator, group: g.dash, keywords: "helfer werkzeuge rechner prozent bmi trinkgeld mwst sprit zins noten fps ppi empfindlichkeit sensitivity cps klicktest tastatur morse base64 römisch turnier gamertag würfel passwort json schlaf" },
    { path: "/kuerzel", label: t("Tastenkürzel"), icon: Keyboard, group: g.dash, keywords: "tastenkürzel shortcuts windows tasten hotkeys" },
    { path: "/wuerfel", label: t("Würfel & Teams"), icon: Dices, group: g.dash, keywords: "würfel münze teams auslosen passwort generator zufall" },
    { path: "/radio", label: t("Radio"), icon: Radio, group: g.dash, keywords: "radio stream internetradio musik sender" },
    { path: "/mail", label: t("E-Mail"), icon: MailNavIcon, group: g.dash, keywords: "mail email e-mail posteingang postfach gmx web.de gmail outlook imap nachrichten" },
    { path: "/gruppen", label: t("Gruppen"), icon: Users, group: g.play, keywords: "gruppe chat discord server freunde bilder clips sprachkanal" },
    { path: "/einrichtung", label: t("Einrichtung"), icon: Wrench, group: g.admin, keywords: "einrichten start erste schritte anmelden verbinden klingeln" },
    { path: "/fussball", label: t("Fußball"), icon: Trophy, group: g.dash, keywords: "fussball bundesliga verein tabelle spielstand ergebnis bayern bvb champions league" },
    { path: "/wetter", label: t("Wetter"), icon: CloudSun, group: g.dash, keywords: "wetter vorhersage temperatur regen wind sonne schnee ort stadt" },
    { path: "/aim", label: t("Aim-Trainer"), icon: Crosshair, group: g.play, keywords: "aim trainer zielen reaktion reaktionstest training fps shooter ziele klicken" },
    { path: "/weltuhr", label: t("Weltuhr"), icon: Globe2, group: g.dash, keywords: "weltuhr uhrzeit zeitzone zeitverschiebung städte planer session freunde ausland" },
    { path: "/skizze", label: t("Skizzenblock"), icon: PenLine, group: g.dash, keywords: "skizze zeichnen malen whiteboard strategie stift bild" },
    { path: "/programs", label: t("Programme"), icon: LayoutGrid, group: g.dash, keywords: "apps discord browser" },
    { path: "/quick", label: t("Quick Actions"), short: t("Aktionen"), icon: Zap, group: g.dash, keywords: "schnellstart makro" },
    { path: "/assistant", label: t("JARVIS"), short: t("JARVIS"), icon: Sparkles, group: g.dash, keywords: "jarvis ki ai claude chat frage hilfe sprache befehl assistent fragen auftrag" },
    { path: "/memory", label: t("JARVIS MEMORY"), short: t("Gedächtnis"), icon: Brain, group: g.dash, keywords: "jarvis memory gedächtnis erinnerung obsidian vault notizen merken langzeitgedächtnis wissen projekte" },
    { path: "/widgets", label: t("Widget-Baukasten"), short: t("Widgets"), icon: Shapes, group: g.dash, keywords: "widgets eigene editor desktop baukasten design uhr knopf setup designer" },
    { path: "/control", label: t("PC-Steuerung"), short: t("Steuerung"), icon: Gauge, group: g.ctrl, keywords: "pc steuern steuerzentrale fernsteuerung programme beenden schließen laufend favoriten status verbindung ram cpu gpu leistung performance sitzung vergleichen" },
    { path: "/wake", label: t("Geräte wecken"), short: t("Wecken"), icon: Power, group: g.ctrl, keywords: "wake on lan wol einschalten aufwecken starten pc laptop nas fernseher mac adresse heimnetz ohne cloud" },
    { path: "/remote", label: t("Remote Desktop"), short: t("Remote"), icon: MonitorSmartphone, group: g.ctrl, keywords: "remote desktop fernsteuerung fernsteuern bildschirm übertragen live handy ipad touch maus tastatur pc steuern spiegeln screen" },
    { path: "/profiles", label: t("Gaming-Profile"), short: t("Profile"), icon: Swords, group: g.ctrl, keywords: "competitive streaming" },
    { path: "/automations", label: t("Automatisierungen"), short: t("Abläufe"), icon: Bot, group: g.ctrl, keywords: "regeln wenn dann automation hub ablauf" },
    { path: "/layouts", label: t("Fenster-Layouts"), short: t("Layouts"), icon: LayoutTemplate, group: g.ctrl, keywords: "fenster monitor bildschirm anordnen layout zweiter monitor position discord obs" },
    { path: "/hotkeys", label: t("Hotkeys & Makros"), short: t("Hotkeys"), icon: Keyboard, group: g.ctrl, keywords: "tastenkürzel tasten macro studio makro medientasten" },
    { path: "/soundboard", label: t("Soundboard"), short: t("Sounds"), icon: Music, group: g.audio, keywords: "sounds myinstants soundlab discord" },
    { path: "/voice-changer", label: t("Stimmenwechsler"), short: t("Stimme"), icon: Mic, group: g.audio, keywords: "stimme stimmen voice changer discord verändern roboter monster tief hoch alien echo megafon mikrofon kabel cable vb-audio sprechen" },
    { path: "/audio", label: t("Audio Center"), short: t("Audio"), icon: Headphones, group: g.audio, keywords: "mikrofon discord kabel ausgabe" },
    { path: "/monitor", label: t("PC Monitor"), short: t("Monitor"), icon: Activity, group: g.sys, keywords: "cpu ram gpu temperatur vram performance center" },
    { path: "/captures", label: t("Aufnahmen"), icon: Camera, group: g.sys, keywords: "screenshot screenshots clip clips video aufnahme replay bilder galerie obs nvidia game bar steam" },
    { path: "/input", label: t("Tastatur & Maus belegen"), short: t("Tasten"), icon: Keyboard, group: g.sys, keywords: "tastenbelegung tasten umbelegen remap keyboard tastatur maus mouse royal kludge rk attack shark seitentaste profil spiel caps lock windows-taste sperren" },
    { path: "/peripherals", label: t("Controller & RGB"), short: t("Controller"), icon: Gamepad, group: g.sys, keywords: "controller gamepad xbox xinput vibration akku stick drift rgb beleuchtung openrgb farbe led tastatur maus" },
    { path: "/storage", label: t("Speicher & Updates"), short: t("Speicher"), icon: HardDrive, group: g.sys, keywords: "speicherplatz festplatte ssd laufwerk größe update updates steam patch download frei" },
    { path: "/move", label: t("Spiele verschieben"), short: t("Verschieben"), icon: HardDrive, group: g.sys, keywords: "verschieben umziehen laufwerk festplatte ssd wechseln platz frei steam bibliothek kopieren anderes laufwerk move" },
    { path: "/network", label: t("Netzwerkdiagnose"), short: t("Netzwerk"), icon: Wifi, group: g.sys, keywords: "ping jitter paketverlust latenz ping doctor lag server" },
    { path: "/start-times", label: t("Startzeit-Analyse"), short: t("Startzeit"), icon: Timer, group: g.sys, keywords: "startzeit ladezeit dauer start langsam schnell analyse messen spiel startet" },
    { path: "/inventory", label: t("Hardware-Inventar"), short: t("Hardware"), icon: Cpu, group: g.sys, keywords: "hardware inventar geräte treiber grafikkarte gpu cpu prozessor ram arbeitsspeicher monitor laufwerk headset mikrofon controller maus tastatur netzwerk adapter" },
    { path: "/crashes", label: t("Fehlerberichte"), short: t("Fehler"), icon: Bug, group: g.sys, keywords: "absturz abstürze crash crashes fehler fehlerbericht bericht absturzbericht spiel stürzt ab hängt wer ausnahmecode modul" },
    { path: "/history", label: t("Gaming-Verlauf"), short: t("Verlauf"), icon: History, group: g.sys, keywords: "statistik spielzeit" },
    { path: "/overlay-settings", label: t("Overlay & Aufnahme"), short: t("Overlay"), icon: Video, group: g.sys, keywords: "overlay game bar aufnahme video replay clip obs fps hud" },
    { path: "/files", label: t("Dateien"), icon: FolderUp, group: g.conn, keywords: "datei dateien übertragen senden teilen upload download bilder clips config austausch handy pc" },
    { path: "/inbox", label: t("An PC senden"), short: t("Senden"), icon: Send, group: g.conn, keywords: "senden link text handy pc teilen zwischenablage kopieren öffnen browser eingang an pc schicken" },
    { path: "/connect", label: t("PC verbinden"), short: t("Verbinden"), icon: MonitorSmartphone, group: g.conn, keywords: "verbinden koppeln qr code adresse anmelden" },
    { path: "/profile", label: t("Profil"), icon: UserRound, group: g.conn, keywords: "profil cloud konto wechseln ki schlüssel backup anmelden registrieren abmelden sync synchronisierung abgleich daten design gamer-pass zähler pausen-erinnerung konto löschen speicherort dienst ohne pc" },
    { path: "/devices", label: t("Geräte"), icon: Smartphone, group: g.conn, keywords: "verbindungen gekoppelt" },
    { path: "/pair", label: t("Gerät koppeln"), short: t("Koppeln"), icon: Link2, group: g.conn, keywords: "qr code kopplung" },
    { path: "/plugins", label: t("Plugin Center"), short: t("Plugins"), icon: Puzzle, group: g.ext, keywords: "plugins erweiterungen store widgets themes addons module" },
    { path: "/deals", label: t("Deal Radar"), short: t("Deals"), icon: Tag, group: g.ext, keywords: "wunschliste preis angebot sale rabatt steam zielpreis deal" },
    { path: "/notifications", label: t("Benachrichtigungen"), short: t("Hinweise"), icon: Bell, group: g.admin },
    { path: "/diagnostics", label: t("Diagnose"), icon: Stethoscope, group: g.admin, keywords: "netzwerk fehler logs" },
    { path: "/updates", label: t("Updates & Versionen"), short: t("Updates"), icon: Download, group: g.admin, keywords: "update version download herunterladen neueste windows exe änderungen" },
    { path: "/help", label: t("Hilfe"), icon: HelpCircle, group: g.admin, keywords: "anleitung download begleiter" },
    // the big groups last: everything else that belongs to them
    { path: "/rund-ums-spielen", label: t("Rund ums Spielen"), icon: BookMarked, group: g.play, keywords: "journal backlog freunde medien aufnahmen kalender mods wiki" },
    { path: "/pc", label: t("PC & System"), icon: Monitor, group: g.sys, keywords: "pc steuern system monitor automatisierung speicher" },
    { path: "/ton", label: t("Ton & Musik"), icon: Headphones, group: g.sys, keywords: "ton sound musik mikrofon stimme" },
    { path: "/verbindungen", label: t("Geräte & Dateien"), icon: Smartphone, group: g.admin, keywords: "geräte verbinden koppeln dateien handy" },
    { path: "/mehr", label: t("Konto & Hilfe"), icon: HelpCircle, group: g.admin, keywords: "konto profil hilfe updates plugins diagnose" },
    { path: "/settings", label: t("Einstellungen"), short: t("Einstell."), icon: Settings, group: g.admin, keywords: "design sprache backup update navigation" },
  ];
  return list.map((i) => ({ ...i, gid: gid.get(i.group), sub: (NAV_SUB.has(i.path) && !NAV_DIRECT.has(i.path)) || i.path in HUBS || undefined }));
}

/** The removed sections ("Weitere Funktionen"), in the usual order. Fixed sections are never in it. */
export function hiddenNav(items: NavItem[], nav: { hidden: string[] }): NavItem[] {
  return items.filter((i) => !NAV_FIXED.has(i.path) && nav.hidden.includes(i.path));
}

/** The user's own order and hidden sections (Einstellungen → Design → Navigation). Order is kept inside each category. */
export function arrangeNav(items: NavItem[], nav: { order: string[]; hidden: string[] }): NavItem[] {
  const pos = (p: string) => { const i = nav.order.indexOf(p); return i < 0 ? 1000 + items.findIndex((x) => x.path === p) : i; };
  const groups = [...new Set(items.map((i) => i.group))];
  return groups.flatMap((g) => items.filter((i) => i.group === g && (NAV_FIXED.has(i.path) || !nav.hidden.includes(i.path))).sort((a, b) => pos(a.path) - pos(b.path)));
}

export const ICONS: Record<string, LucideIcon> = {
  zap: Zap, "gamepad-2": Gamepad2, monitor: Monitor, crosshair: Crosshair, radio: Radio, moon: Moon, music: Music, mic: Mic, headphones: Headphones,
  rocket: Rocket, star: Star, heart: Heart, trophy: Trophy, timer: Timer, tv: Tv, globe: Globe, play: Play, sparkles: Sparkles, wand: Wand2,
  swords: Swords, volume: Volume2, command: Command, gauge: Gauge, shield: ShieldCheck, palette: Palette, download: Download, drive: HardDrive, audio: AudioLines,
};

/** A fixed, vivid colour per area, so symbols are recognisable at a glance (not grey). */
const NAV_COLORS: Record<string, string> = {
  "/": "#38bdf8", "/meine-spiele": "#fb923c", "/rund-ums-spielen": "#a3e635", "/pc": "#4ade80", "/ton": "#22d3ee", "/verbindungen": "#5eead4", "/mehr": "#93c5fd", "/deck": "#a78bfa", "/games": "#34d399", "/programs": "#60a5fa", "/backlog": "#f59e0b", "/wunschliste": "#ef4444", "/tools": "#f472b6", "/mail": "#38bdf8", "/wetter": "#38bdf8", "/aim": "#f43f5e", "/weltuhr": "#a78bfa", "/skizze": "#fbbf24", "/gewohnheiten": "#fb923c", "/farben": "#34d399", "/minispiele": "#a78bfa", "/spiele/absaufen": "#F2694B", "/spiele/gezeitenwerk": "#f28a1e", "/spiele/hoehenrausch": "#f6c800", "/spiele/nullpegel": "#f2c230", "/tictactoe": "#a78bfa", "/flaggen": "#38bdf8", "/vier-gewinnt": "#f43f5e", "/paare": "#34d399", "/snake": "#a3e635", "/kacheln": "#fbbf24", "/minen": "#fb923c", "/schnick-schnack": "#f472b6", "/reversi": "#10b981", "/schiffe": "#0ea5e9", "/sudoku": "#818cf8", "/kopfrechnen": "#facc15", "/air-hockey": "#22d3ee", "/ziegel": "#fb7185", "/schach": "#d4a373", "/schach-zu-viert": "#e5484d", "/kartenwirbel": "#e5394b", "/romme": "#0f766e", "/schlangen-leitern": "#16a34a", "/dame": "#e11d48", "/muehle": "#c2410c", "/solitaer": "#16a34a", "/kaesekaestchen": "#0ea5e9", "/wuerfelblock": "#f59e0b", "/wortraten": "#ec4899", "/poker": "#059669", "/blackjack": "#b45309", "/geografie": "#14b8a6", "/blockfall": "#6366f1", "/woertle": "#22c55e", "/fuenf-in-reihe": "#f97316", "/sternenwaechter": "#38bdf8", "/flatterflug": "#fbbf24", "/merkmuster": "#e879f9", "/lichter-aus": "#facc15", "/schiebepuzzle": "#f472b6", "/tippen": "#60a5fa", "/reaktion": "#f43f5e", "/streaming": "#f472b6", "/notizen": "#facc15", "/aufgaben": "#34d399", "/timer": "#f97316", "/rechner": "#a78bfa", "/kuerzel": "#60a5fa", "/wuerfel": "#fb7185", "/radio": "#22d3ee", "/journal": "#34d399", "/kahoot": "#8b5cf6", "/kahoot/bots": "#a78bfa", "/helfer": "#22d3ee", "/play": "#f97316", "/worlds": "#4ade80", "/builds": "#a78bfa", "/friends": "#fb7185", "/media": "#f472b6", "/studio": "#c084fc", "/infos": "#22d3ee", "/insights": "#a78bfa", "/wiki": "#60a5fa", "/calendar": "#f472b6", "/quick": "#facc15", "/assistant": "#f472b6",
  "/widgets": "#c084fc", "/profiles": "#fb7185", "/automations": "#2dd4bf", "/hotkeys": "#94a3b8", "/soundboard": "#22d3ee", "/audio": "#818cf8",
  "/monitor": "#4ade80", "/storage": "#94a3b8", "/mods": "#a3e635", "/vault": "#fbbf24", "/memory": "#a78bfa", "/inventory": "#60a5fa", "/crashes": "#f87171", "/gamestate": "#a78bfa", "/remote": "#818cf8", "/wake": "#34d399", "/move": "#94a3b8", "/layouts": "#22d3ee", "/peripherals": "#e879f9", "/input": "#f472b6", "/captures": "#fb7185", "/files": "#2dd4bf", "/inbox": "#38bdf8", "/network": "#38bdf8", "/history": "#fbbf24", "/trophies": "#facc15", "/start-times": "#facc15", "/overlay-settings": "#f97316", "/connect": "#60a5fa", "/devices": "#a3e635",
  "/pair": "#5eead4", "/profile": "#7dd3fc", "/plugins": "#e879f9", "/quests": "#fcd34d", "/deals": "#f87171", "/notifications": "#fb923c", "/settings": "#cbd5e1",
  "/diagnostics": "#2dd4bf", "/updates": "#4ade80", "/help": "#93c5fd",
};
export function navColor(path: string) {
  if (NAV_COLORS[path]) return NAV_COLORS[path];
  let h = 0;
  for (const c of path) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h} 80% 65%)`;
}

export function IconByName({ name, size = 20 }: { name?: string; size?: number }) {
  const I = ICONS[name ?? ""] ?? Zap;
  return <I size={size} />;
}
