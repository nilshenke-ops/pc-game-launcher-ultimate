// Every visible text of ABSAUFEN! in one place.
import type { ChoreId, EmoteId, EventId, GameId, ItemId, TaskId } from "../../shared/balance";
import type { Ending } from "../../shared/protocol";

export const de = {
  title: "ABSAUFEN!",
  subtitle: "Ein Kasinodampfer sinkt. Ihr spielt weiter.",
  chipsOnly: "Nur wertlose Spielchips. Kein echtes Geld, keine Käufe.",
  menu: {
    name: "Dein Name", namePh: "Name eingeben", create: "Neue Crew gründen", join: "An Bord gehen", code: "Raumcode", codePh: "5 Zeichen",
    or: "oder mit Code beitreten", alone: "Allein spielen", download: "Herunterladen", back: "Zurück zu Meine Spiele", loading: "Schiff wird geflutet …", connecting: "Verbinde …", howto: "So geht's",
    steps: [
      "Ihr teilt euch eine Kasse. Jeder darf daraus setzen, auch ohne zu fragen.",
      "Solange das Wasser steigt, spielt ihr an den Tischen Geld zusammen.",
      "Steht das Schiff voll, kommt die Rechnung. Reicht die Kasse, geht es weiter.",
      "Einmal rettet euch der Rettungsring. Beim zweiten Mal geht ihr unter.",
    ],
    solo: "Am besten am Computer mit Tastatur und Maus. Handy und iPad: im Querformat, mit den Fingern oder einem Controller.",
    invited: "Du bist eingeladen: Crew {code}",
  },
  errors: {
    full: "Diese Crew ist schon zu sechst.", notfound: "Diesen Raum gibt es nicht. Prüfe den Code oder gründe eine neue Crew.",
    exists: "Der Raum war gerade vergeben. Versuch es noch einmal.", bad: "Der Code hat 5 Zeichen, ohne 0, O, 1, I und L.",
    flood: "Zu viele Versuche. Warte eine Minute.", offline: "Der Spielserver antwortet nicht. Prüfe deine Internetverbindung.",
    nogl: "Dein Browser kann kein 3D (WebGL 2) anzeigen. Aktualisiere den Browser oder schalte die Grafikbeschleunigung ein.",
    assets: "Das Spiel konnte nicht geladen werden. Prüfe die Verbindung und lade neu.", reload: "Neu laden",
  },
  gfx: {
    title: "Das Bild startet neu", text: "Dein Browser hat das 3D-Bild abgebrochen. Gleich geht es weiter, dein Platz bleibt.",
    failed: "Das 3D-Bild startet nicht", help: "Schließe andere Tabs und Apps und versuch es noch einmal. Hilft das nicht, lade die Seite neu.", retry: "Noch einmal versuchen",
    chip: "Grafikchip: {chip}", simpler: "Das Bild ist jetzt einfacher, damit es stabil läuft.", voice: "Der Sprachchat ist jetzt aus. Schalte ihn in den Einstellungen wieder ein.",
  },
  turn: { title: "Dreh dein Gerät", text: "Dieses Schiff fährt nur quer. Im Querformat siehst du genug vom Deck.", go: "Quer spielen", lock: "Tut sich nichts? Dann schalte die Drehsperre im Kontrollzentrum aus." },
  download: {
    title: "Herunterladen, wenn du magst", free: "Musst du nicht: Das Spiel läuft komplett im Browser.",
    store: "Auf dem Gerät speichern", size: "Etwa 7 MB. Danach startet es schneller, und allein spielst du auch ohne Internet. Mit Freunden brauchst du weiterhin eine Verbindung.",
    busy: "Wird gespeichert … {n} %", stored: "Gespeichert. Allein spielen geht jetzt auch ohne Internet.", remove: "Wieder löschen", failed: "Das hat nicht geklappt. Prüfe die Verbindung und den freien Speicher.",
    never: "Dieser Browser kann das Spiel nicht speichern. Spielen geht trotzdem.",
    app: "Als eigenes Symbol", install: "Als App hinzufügen", installed: "Läuft schon als App.",
    apple: "Tippe im Browser auf Teilen und dann auf „Zum Home-Bildschirm“.", android: "Öffne das Menü des Browsers und wähle „App installieren“ oder „Zum Startbildschirm“.",
    desktop: "In Chrome oder Edge: rechts in der Adresszeile auf das Installieren-Symbol klicken.",
    close: "Fertig",
  },
  lobby: {
    crew: "Eure Crew", code: "Raumcode", copy: "Einladungslink kopieren", copied: "Link kopiert", qr: "QR-Code zeigen", qrHint: "Mit dem Handy scannen und mitspielen",
    ready: "Bereit", notReady: "Nicht bereit", start: "Ablegen", startWait: "Warte, bis alle bereit sind", waitHost: "{name} legt ab, sobald alle bereit sind",
    look: "Figur ändern", explore: "Umkleide erkunden", host: "Kapitän", you: "du", ready1: "bereit", waiting: "zieht sich um", asleep: "Verbindung weg",
    color: "Farbe", helmet: "Helm", back: "Rücken", pattern: "Muster", next: "Weiter", prev: "Zurück", done: "Fertig",
    empty: "freier Platz",
    helmets: ["Kupferkugel", "Streifenglocke", "Weitblick", "Goldfischglas", "Teekessel", "Laterne", "Leuchtturm", "Papagei"],
    backs: ["Doppelflasche", "Fass", "Koffer", "Ananas", "Rettungsring", "Schildkröte", "Flossen", "Schornstein"],
    patterns: ["Uni", "Ringel", "Punkte", "Karo", "Wellen", "Längsstreifen"],
    colors: ["Koralle", "Messing", "Meergrün", "Creme", "Himmelblau", "Beere", "Alge", "Tinte"],
  },
  hud: {
    box: "Kasse", bill: "Rechnung", round: "Runde {n} von 8", roundShort: "Runde {n}/8", marks: "Messingmarken", happy: "Happy Hour: {game}", locked: "Kassenschloss",
    settings: "Einstellungen", talk: "Du sprichst", use: "Benutzen", asleep: "schläft",
    water: "Wasserstand", timeText: "Noch {t}", lastSeconds: "Schott dicht in {n}",
  },
  phases: {
    briefingTitle: "Runde {n}", briefingBill: "Die Rechnung heute: {bill}", advance: "Vorschuss in der Kasse: {money}", tasks: "Nebenbei",
    taskReward: "je 1 Messingmarke", go: "Gleich geht's los",
    paydayTitle: "Zahltag", paydayHint: "Alle ziehen am Hebel, dann wird abgerechnet.", lever: "Hebel ziehen", leverDone: "Gezogen. Jetzt zittern.",
    pulled: "{a} von {b} haben gezogen", enough: "Es reicht. {rest} bleiben übrig.", missing: "Es fehlen {missing}.",
    buoyLeft: "Der Rettungsring ist noch da: Ihr überlebt, aber die Kasse ist leer.", buoyGone: "Der Rettungsring ist weg. Ohne Geld sinkt das Schiff.",
    shopTitle: "Bordladen", shopPaid: "Bezahlt. Ihr habt {marks} Messingmarken.", shopBuoy: "Der Rettungsring hat euch gerettet. Die Kasse ist leer, der Vorschuss kommt.",
    buy: "Kaufen", tooExpensive: "Zu teuer", pocketFull: "Taschen voll", shopDone: "Weiter", shopWait: "Warte auf die anderen", nextIn: "Nächste Runde in {n} s", yours: "In deinen Taschen",
    pocketHint: "Jeder trägt höchstens zwei Gegenstände.",
    finaleTitle: "Das letzte Glas Luft", finaleText: "Alle Rechnungen sind bezahlt. Ihr habt {money}. Ein letztes Mal alles setzen?",
    finaleAll: "Alles setzen", finaleHint: "Es zählt nur, wenn alle mitmachen. Wer wartet, geht mit dem Geld ins Rettungsboot.", finaleWait: "Rettungsboot in {n} s", finaleYou: "Du setzt alles. Fehlen noch: {n}",
  },
  endings: {
    saved: ["Gerettet", "Acht Rechnungen, ein Rettungsboot, nasse Socken. Ihr seid davongekommen."],
    rich: ["Stinkreich", "Das Rettungsboot liegt tief im Wasser. Das ist das Geld."],
    sunk: ["Abgesoffen", "Die Kapelle hat bis zuletzt gespielt. Vor allem euer Geld."],
    secret: ["Die Untiefe gehört euch", "Alle haben alles gesetzt und gewonnen. Das Schiff taucht wieder auf, mit euch als Reederei."],
  } as Record<Ending, [string, string]>,
  result: { rounds: "Geschaffte Rechnungen", wagered: "Gesetzt", won: "Gewonnen", chores: "Jobs erledigt", left: "In der Kasse", again: "Noch eine Fahrt", waitHost: "{name} kann neu starten", leave: "Von Bord gehen" },
  table: {
    bet: "Einsatz", quarter: "25 %", all: "ALLES", place: "Setzen", confirmAll: "Wirklich alles? Noch mal tippen", odds: "Chancen", close: "Weg vom Tisch", running: "Läuft …",
    betting: "Einsätze noch {n} s", flooded: "Dieser Tisch steht unter Wasser.", yourBet: "Dein Einsatz: {amount}", bets: "Am Tisch", closed: "Keine neuen Einsätze mehr.",
    lockHint: "Kassenschloss: höchstens 10 %", noMoney: "Die Kasse ist leer. Mach einen Job, dann geht es weiter.", won: "Gewonnen: {amount}", lost: "Verloren: {amount}", chooseFirst: "Wähle zuerst aus",
    cashout: "Aussteigen bei ×{m}", out: "Raus bei ×{m}", hit: "Karte angeln", stand: "Reicht", you: "Du", dealer: "Krake", handValue: "{n} Punkte",
    open: "Truhe öffnen", pass: "Weitergeben", leave: "Mit ×{m} gehen", turn: "{name} ist dran", yourTurn: "Du bist dran", feed: "Futter werfen", press: "DRÜCKEN!", pressed: "{a} von {b} drücken",
    prepare: "Gleich alle zusammen drücken … {n}", usedUp: "Der Hebel klemmt bis zur nächsten Runde.", volunteer: "{name} wird abgeschossen", sum: "Summe {n}", nextChest: "Nächste Truhe: ×{m}", spectate: "Zuschauen kostet nichts.",
  },
  games: {
    boiler: { name: "Druckkessel", rule: "Steig aus, bevor der Kessel platzt. Je später, desto mehr.", odds: ["Wert ×2 erreicht der Kessel in etwa 48 von 100 Runden.", "Bei ×50 ist Schluss.", "Im Schnitt kommen 97 % der Einsätze zurück."], picks: [] },
    cannon: { name: "Kanonenrad", rule: "Wähle eine Farbe, dann fliegt jemand aus der Kanone aufs Rad.", odds: ["Koralle 11 von 24 Feldern, zahlt ×2,1", "Petrol 11 von 24 Feldern, zahlt ×2,1", "Perle 2 von 24 Feldern, zahlt ×12"], picks: ["Koralle", "Petrol", "Perle"] },
    slots: { name: "Muschel-Automat", rule: "Zieh am Hebel. Drei gleiche Zeichen gewinnen.", odds: ["Drei Muscheln: 20 %, zahlt ×1,5", "Drei Krabben: 9 %, zahlt ×3", "Drei Anker: 2,5 %, zahlt ×8", "Drei Perlen: 0,5 %, zahlt ×40", "Sonst nichts: 68 %"], picks: [] },
    crabs: { name: "Krabbenrennen", rule: "Setz auf eine Krabbe. Nur die schnellste zahlt.", odds: ["Rosi 35 %, zahlt ×2,8", "Kalle 25 %, zahlt ×3,9", "Perle 18 %, zahlt ×5,4", "Schere 13 %, zahlt ×7,5", "Opa Heinz 9 %, zahlt ×10,8"], picks: ["Rosi", "Kalle", "Perle", "Schere", "Opa Heinz"] },
    allin: { name: "Alle Mann!", rule: "Drückt alle in derselben Sekunde auf den Knopf. Hälfte Pech, Hälfte ×2,2.", odds: ["50 % gewinnen, zahlt ×2,2", "Geht nur einmal pro Runde.", "Drückt jemand nicht, gibt es den Einsatz zurück."], picks: [] },
    dice: { name: "Achtarm-Würfeln", rule: "Die Krake wirft acht Würfel. Liegt die Summe unter 28, über 28 oder genau drauf?", odds: ["Unter 28: 46 %, zahlt ×2,1", "Über 28: 46 %, zahlt ×2,1", "Genau 28: 8 %, zahlt ×12"], picks: ["Unter 28", "Über 28", "Genau 28"] },
    chests: { name: "Truhenkette", rule: "Fünf Truhen haben Gold, in einer sitzt der Kugelfisch. Geh rechtzeitig.", odds: ["1 Truhe ×1,16", "2 Truhen ×1,45", "3 Truhen ×1,94", "4 Truhen ×2,91", "5 Truhen ×5,82", "Der Kugelfisch sitzt in einer von sechs Truhen."], picks: [] },
    blackjack: { name: "Angel-Blackjack", rule: "Angle dir Karten bis höchstens 21. Mehr als die Krake gewinnt.", odds: ["Sieg zahlt ×2, 21 mit zwei Karten ×2,5", "Gleichstand: Einsatz zurück", "Die Krake zieht bis 17.", "Mit Verstand kommen etwa 97 % zurück."], picks: [] },
  } as Record<GameId, { name: string; rule: string; odds: string[]; picks: string[] }>,
  items: {
    grate: ["Glücksgräte", "Holt deinen letzten Verlust zurück, bis ein Viertel der Rechnung."],
    pump: ["Notpumpe", "Drückt das Wasser weg: 45 Sekunden mehr Zeit. Einmal pro Runde."],
    police: ["Police", "Verlierst du deine nächste Wette, kommt die Hälfte zurück."],
    hook: ["Doppelhaken", "Dein nächster Gewinn wird um die Hälfte größer."],
    lock: ["Kassenschloss", "30 Sekunden lang darf niemand mehr als 10 % setzen."],
    whistle: ["Trillerpfeife", "Alle sehen und hören sofort, wo du bist."],
    megaphone: ["Megafon", "20 Sekunden hören dich alle, egal wo sie sind."],
    glove: ["Saugnapfhandschuh", "Zieht Leute und Sachen aus neun Metern zu dir."],
    boots: ["Bleischuhe", "Zwei Minuten lang bremst dich kein Wasser."],
    bell: ["Taucherglocke", "Ein gefluteter Tisch läuft 40 Sekunden weiter."],
    bubble: ["Seifenblase", "Lässt jemanden vier Sekunden lang schweben."],
    hat: ["Falscher Kapitänshut", "Alle Durchsagen kommen jetzt von dir. Bringt nichts, sieht gut aus."],
  } as Record<ItemId, [string, string]>,
  chores: { bottles: "Flaschen einräumen", leak: "Leck stopfen", crabfeed: "Krabben füttern", porthole: "Bullauge putzen" } as Record<ChoreId, string>,
  choreHint: "bringt {amount}", choreHold: "Gedrückt halten", choreBusy: "macht schon jemand",
  tasks: {
    tables3: "Gewinnt an drei verschiedenen Tischen", deck2: "Trefft euch alle auf der Promenade", chores3: "Erledigt drei Jobs",
    allinbet: "Gewinnt einen Einsatz mit ALLES", items: "Benutzt zwei Gegenstände", bigwin: "Holt die halbe Rechnung mit einem Gewinn",
  } as Record<TaskId, string>,
  events: { blackout: "Stromausfall", leak: "Neues Leck", seagull: "Möwenüberfall", tilt: "Schräglage", happy: "Happy Hour" } as Record<EventId, string>,
  prompts: {
    table: "{game} spielen", prop: "Aufheben", horn: "Horn drücken", throw: "Werfen", drop: "Rechte Maustaste: werfen", key: "E",
    click: "Klick ins Bild, um dich umzusehen", clickTouch: "Links laufen, rechts wischen",
  },
  notes: {
    "note.back": "{name} ist wieder da", "note.joined": "{name} kommt an Bord", "note.asleep": "{name} ist eingenickt (Verbindung weg)",
    "note.lifebuoy": "Rettungsring! Die Kasse ist leer, aber ihr schwimmt noch.", "note.hook": "Doppelhaken! {name} holt extra viel raus", "note.police": "Die Police zahlt {name} die Hälfte zurück",
    "note.won": "{name} gewinnt {amount} bei {game}", "note.lost": "{name} verliert {amount} bei {game}", "note.bet": "{name} setzt {amount} bei {game}", "note.betPick": "{name} setzt {amount} auf {pick}",
    "note.betAll": "{name} setzt ALLES ({amount}) bei {game}", "note.chore": "{name}: {chore}, plus {amount}", "note.task": "Geschafft: {task}. Plus 1 Marke",
    "note.bought": "{name} kauft {item}", "note.grate": "Glücksgräte: {name} holt {amount} zurück", "note.announce": "Hier spricht Kapitän {name}: Alles bestens. Bitte weiterspielen.",
    "note.used": "{name} benutzt {item}", "note.flood1": "Das Unterdeck läuft voll", "note.flood2": "Unterdeck geflutet. Alle nach oben!", "note.lastGames": "Schluss. Laufende Spiele zählen noch.",
    "note.leakFailed": "Das Leck war schneller: 15 Sekunden weniger", "note.allinMissed": "Nicht alle haben gedrückt. Einsatz zurück.",
    "event.blackout": "Stromausfall! Nur die Tische leuchten noch", "event.leak": "Neues Leck an der Bordwand! Stopft es, das gibt doppelt", "event.seagull": "Möwen! Haltet eure Hüte fest", "event.tilt": "Das Schiff neigt sich",
    "event.happy": "Happy Hour bei {game}: 10 % mehr Gewinn",
    "err.notReady": "Noch sind nicht alle bereit", "err.closed": "Keine neuen Einsätze mehr", "err.flooded": "Der Tisch steht unter Wasser", "err.tooFar": "Geh näher an den Tisch", "err.busy": "Hier läuft gerade eine Runde",
    "err.empty": "Zu spät, die Kasse ist leer", "err.notEnough": "So viel ist nicht in der Kasse", "err.alreadyBet": "Du hast hier schon gesetzt", "err.pick": "Wähle zuerst aus", "err.oncePerRound": "Geht nur einmal pro Runde",
    "err.noLoss": "Du hast noch nichts verloren", "err.active": "Wirkt schon", "err.noTarget": "Niemand in Reichweite", "err.noTable": "Hier steht kein gefluteter Tisch",
  } as Record<string, string>,
  emotes: { wave: "Winken", cheer: "Jubeln", facepalm: "Facepalm", beg: "Betteln", dance: "Tanzen", point: "Zeigen", cry: "Weinen", salute: "Salutieren" } as Record<EmoteId, string>,
  emoteWheel: { title: "Gesten", ping: "Hierher!" },
  settings: {
    title: "Einstellungen", resume: "Weiterspielen", music: "Musik", effects: "Effekte", voices: "Stimmen", mouse: "Umsehen: Empfindlichkeit", fov: "Sichtfeld", quality: "Grafik",
    qualities: { auto: "Automatisch", low: "Einfach", medium: "Mittel", high: "Schön" }, shake: "Weniger Wackeln", colorAid: "Farbhilfe mit Symbolen", invert: "Umsehen: oben/unten tauschen",
    voice: "Sprachchat", voiceOff: "Aus. Dein Mikrofon ist nicht aktiv.", voiceOn: "An. Halte V (oder die Sprechtaste) zum Reden. Andere hören dich bis 14 Meter.", voiceEnable: "Mikrofon einschalten", voiceDisable: "Ausschalten",
    voiceDenied: "Das Mikrofon wurde nicht freigegeben. Erlaube es in den Browser-Einstellungen.", mute: "Stumm", unmute: "Ton an", crew: "Crew", leave: "Spiel verlassen", leaveSure: "Wirklich verlassen?",
    sound: "Ton", view: "Bild", controls: "Steuerung", fps: "Bilder pro Sekunde zeigen",
    pad: "Controller", padHint: "Verbinde ihn mit USB oder Bluetooth und drück eine Taste. Das klappt am Computer, Handy und iPad.",
    padKeys: [["Linker Stick", "Laufen, gedrückt: rennen"], ["Rechter Stick", "Umsehen, gedrückt: ducken"], ["A / Kreuz", "Springen, im Menü: auswählen"], ["X / Quadrat, RT / R2", "Benutzen, spielen, aufheben"], ["B / Kreis", "Schubsen, im Menü: zurück"], ["LT / L2", "Werfen"], ["LB / L1", "Reden"], ["Steuerkreuz", "Gesten, Hierher-Ruf, Gegenstände"], ["Menü / Options", "Einstellungen"]] as [string, string][],
    keys: [["WASD", "Laufen"], ["Maus", "Umsehen"], ["E oder Linksklick", "Benutzen, spielen, aufheben"], ["Rechtsklick", "Werfen"], ["F", "Schubsen"], ["Umschalt", "Rennen"], ["Leertaste", "Springen, auftauchen"], ["Strg oder C", "Ducken, abtauchen"], ["Q oder Mausrad", "Gesten und Hierher-Ruf"], ["1 und 2", "Gegenstand benutzen"], ["V", "Reden"], ["Enter", "Schreiben"], ["Esc", "Menü"]] as [string, string][],
  },
  chat: { placeholder: "Nachricht an die Crew", send: "Senden" },
  net: { lost: "Verbindung weg. Ich verbinde neu …", tries: "Versuch {n}", back: "Wieder verbunden", gone: "Die Verbindung ist zu lange weg.", rejoin: "Noch einmal verbinden", menu: "Zum Hauptmenü" },
  hints: {
    walkPad: "Linker Stick läuft, rechter Stick schaut", tablePad: "Geh zu einem leuchtenden Tisch und drück {key}", walk: "Lauf mit WASD und schau dich mit der Maus um", walkTouch: "Links laufen, rechts wischen zum Umsehen", table: "Geh zu einem leuchtenden Tisch und drück E", tableTouch: "Geh zu einem leuchtenden Tisch und tippe auf den Knopf",
    chore: "Kasse leer? An den korallenroten Stellen gibt es Jobs", water: "Das Wasser steigt. Unten schließen die Tische zuerst.",
  },
  touch: { jump: "Springen", crouch: "Ducken", use: "Benutzen", push: "Schubsen", throw: "Werfen", run: "Rennen", emote: "Gesten", talk: "Reden", chat: "Schreiben" },
};

/** Fills {placeholders}. Values are plain text and rendered by React, so nothing can inject markup. */
export function fmt(text: string, p: Record<string, string | number> = {}): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => (p[k] === undefined ? "" : typeof p[k] === "number" ? money(p[k] as number) : String(p[k])));
}
const nf = new Intl.NumberFormat("de-DE");
export const money = (n: number) => nf.format(n);
export const factor = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
