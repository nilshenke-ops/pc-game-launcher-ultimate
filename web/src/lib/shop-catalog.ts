// A small hand-made shortlist of well-reviewed gaming hardware for JARVIS' shopping help. The prices are ROUGH street-price ranges in euros (orientation only,
// early 2026 – they move all the time); the real, current price always comes from the price-comparison links JARVIS gives next to each pick.
// Only trusted shops and comparison sites are ever linked (see SHOPS) – never Temu, AliExpress, Wish or similar.

export type Cat = "tastatur" | "monitor" | "maus" | "headset" | "controller";
export interface Pick { name: string; min: number; max: number; tier: "spar" | "preis-leistung" | "profi" | "high-end"; why: string; con: string; q: string }

export const CAT_LABEL: Record<Cat, string> = { tastatur: "Gaming-Tastatur", monitor: "Gaming-Monitor", maus: "Gaming-Maus", headset: "Gaming-Headset", controller: "Controller" };
export const TIER_LABEL: Record<Pick["tier"], string> = { spar: "Spar-Tipp", "preis-leistung": "Preis-Leistung", profi: "Für Profis", "high-end": "High-End" };

export const CATALOG: Record<Cat, Pick[]> = {
  tastatur: [
    { name: "Redragon K552 Kumara", min: 35, max: 50, tier: "spar", why: "Kompakte mechanische Tastatur ohne Ziffernblock – robust und sehr günstig.", con: "Einfache Software, laute Schalter.", q: "Redragon K552 Kumara" },
    { name: "Logitech G413 SE", min: 50, max: 75, tier: "spar", why: "Mechanisch, stabiles Gehäuse und gute Verarbeitung zum kleinen Preis.", con: "Wenig Extras, nur weiße Beleuchtung.", q: "Logitech G413 SE" },
    { name: "Corsair K70 Core RGB", min: 85, max: 130, tier: "preis-leistung", why: "Starker Allrounder: gute Schalter, RGB, Handballenauflage, solide Software.", con: "Normale mechanische Schalter ohne Rapid Trigger.", q: "Corsair K70 Core RGB" },
    { name: "Wooting 60HE", min: 170, max: 210, tier: "profi", why: "Hall-Effect-Schalter mit Rapid Trigger, kompaktes 60-%-Layout, bei E-Sportlern beliebt.", con: "Oft nur direkt beim Hersteller, kein Ziffernblock.", q: "Wooting 60HE" },
    { name: "Razer Huntsman V3 Pro TKL", min: 190, max: 250, tier: "high-end", why: "Analoge optische Schalter mit Rapid Trigger – sehr schnell, ideal für Shooter.", con: "Teuer, Software nötig für alle Funktionen.", q: "Razer Huntsman V3 Pro TKL" },
  ],
  monitor: [
    { name: "AOC 24G2U", min: 110, max: 150, tier: "spar", why: "24 Zoll, Full HD, IPS mit 144 Hz – der Klassiker für wenig Geld.", con: "Nur Full HD, mäßiger Kontrast.", q: "AOC 24G2U" },
    { name: "Gigabyte M27Q", min: 220, max: 290, tier: "preis-leistung", why: "27 Zoll WQHD (1440p) IPS mit 170 Hz – scharfes Bild und flüssig.", con: "Schlichter Standfuß, HDR kaum der Rede wert.", q: "Gigabyte M27Q" },
    { name: "LG UltraGear 27GR83Q-B", min: 300, max: 400, tier: "profi", why: "27 Zoll WQHD Nano-IPS mit 240 Hz, sehr schnelle Reaktionszeit.", con: "Braucht eine kräftige Grafikkarte für hohe FPS.", q: "LG UltraGear 27GR83Q-B" },
    { name: "Alienware AW2725DF", min: 550, max: 750, tier: "high-end", why: "27 Zoll QD-OLED, WQHD mit bis zu 360 Hz – tiefes Schwarz und kaum Verzögerung.", con: "Teuer, OLED-Einbrennen bei statischen Bildern beachten.", q: "Alienware AW2725DF" },
  ],
  maus: [
    { name: "Logitech G305 Lightspeed", min: 35, max: 55, tier: "spar", why: "Kabellos, zuverlässig, gute Sensorik – der Dauerbrenner.", con: "Mit Batterie, eher einfache Form.", q: "Logitech G305 Lightspeed" },
    { name: "Razer DeathAdder V3", min: 55, max: 85, tier: "preis-leistung", why: "Leicht (um 60 g), sehr guter Sensor, ergonomische Form für Rechtshänder.", con: "Kabelgebunden, Form nicht für jede Hand.", q: "Razer DeathAdder V3" },
    { name: "Logitech G Pro X Superlight 2", min: 130, max: 170, tier: "profi", why: "Unter 60 g, kabellos und sehr präzise – Standard bei vielen Profis.", con: "Teuer, nur eine Größe.", q: "Logitech G Pro X Superlight 2" },
    { name: "Razer Viper V3 Pro", min: 140, max: 170, tier: "high-end", why: "Extrem leicht und kabellos mit sehr hoher Abtastrate.", con: "Hoher Preis.", q: "Razer Viper V3 Pro" },
  ],
  headset: [
    { name: "Razer BlackShark V2 X", min: 45, max: 65, tier: "spar", why: "Guter Klang und Mikrofon für sehr wenig Geld.", con: "Kabelgebunden, wenig Extras.", q: "Razer BlackShark V2 X" },
    { name: "HyperX Cloud III", min: 80, max: 110, tier: "preis-leistung", why: "Bequem, robust und klarer Klang – beliebter Allrounder.", con: "Kabelgebunden.", q: "HyperX Cloud III" },
    { name: "SteelSeries Arctis Nova 7", min: 130, max: 180, tier: "profi", why: "Kabellos, lange Akkulaufzeit, sehr guter Tragekomfort.", con: "Teurer als kabelgebundene Modelle.", q: "SteelSeries Arctis Nova 7" },
    { name: "Logitech G Pro X 2 Lightspeed", min: 170, max: 230, tier: "high-end", why: "Hochwertiger Klang, gutes Mikrofon, kabellos.", con: "Hoher Preis.", q: "Logitech G Pro X 2 Lightspeed" },
  ],
  controller: [
    { name: "Xbox Wireless Controller", min: 50, max: 65, tier: "spar", why: "Passt am PC ohne Treiber, sehr gute Ergonomie.", con: "Ohne Zusatztasten, Batterien oder Akku extra.", q: "Xbox Wireless Controller" },
    { name: "8BitDo Ultimate", min: 50, max: 75, tier: "preis-leistung", why: "Gute Verarbeitung, Hall-Effect-Sticks ohne Drift, mit Ladedock.", con: "Weniger bekannt, Software nur am PC.", q: "8BitDo Ultimate" },
    { name: "Sony DualSense", min: 55, max: 75, tier: "preis-leistung", why: "Adaptive Trigger und Vibration, am PC über Steam gut nutzbar.", con: "Akku hält nur ein paar Stunden.", q: "Sony DualSense" },
    { name: "Xbox Elite Series 2", min: 130, max: 180, tier: "high-end", why: "Wechselbare Sticks und Paddles, einstellbare Abzüge.", con: "Teuer.", q: "Xbox Elite Series 2" },
  ],
};

/** Trusted places only: price comparison sites, Amazon, eBay and big German electronics shops. Each builds a SEARCH link for a product. */
export interface Shop { id: string; name: string; url: (q: string) => string; compare?: boolean }
const e = encodeURIComponent;
export const SHOPS: Shop[] = [
  { id: "geizhals", name: "Geizhals", compare: true, url: (q) => `https://geizhals.de/?fs=${e(q)}&sort=p` },
  { id: "idealo", name: "idealo", compare: true, url: (q) => `https://www.idealo.de/preisvergleich/MainSearchProductCategory.html?q=${e(q)}` },
  { id: "amazon", name: "Amazon", url: (q) => `https://www.amazon.de/s?k=${e(q)}` },
  { id: "ebay", name: "eBay", url: (q) => `https://www.ebay.de/sch/i.html?_nkw=${e(q)}&_sop=15` },
  { id: "alternate", name: "Alternate", url: (q) => `https://www.alternate.de/listing.xhtml?q=${e(q)}` },
  { id: "mindfactory", name: "Mindfactory", url: (q) => `https://www.mindfactory.de/search_result.php?search_query=${e(q)}` },
  { id: "caseking", name: "Caseking", url: (q) => `https://www.caseking.de/search?sSearch=${e(q)}` },
  { id: "mediamarkt", name: "MediaMarkt", url: (q) => `https://www.mediamarkt.de/de/search.html?query=${e(q)}` },
  { id: "saturn", name: "Saturn", url: (q) => `https://www.saturn.de/de/search.html?query=${e(q)}` },
];
export const BLOCKED = /\b(temu|aliexpress|ali\s?express|wish|shein|banggood|dhgate|joom)\b/i;
