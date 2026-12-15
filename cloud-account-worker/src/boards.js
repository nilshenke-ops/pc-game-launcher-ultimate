// Community soundboards: signed-in people publish a board (a title and a list of sound LINKS – never audio files) and everybody signed in can browse and
// add them. The worker stores only text: board title/description and https links to MyInstants sounds (or direct .mp3/.wav/.ogg files on MyInstants).
// The sounds themselves stay at their source; the PC (or the browser for the preview) loads them from there when someone adds a board.
//
//   POST /api/sync/boardlist    { category? }             -> { ok, boards: [{ id, title, desc, category, sounds, by, mine, at }] }
//   POST /api/sync/boardpublish { title, desc, category, sounds: [{ name, url }] } -> { ok, id }
//   POST /api/sync/boarddelete  { id }                     (own boards only)
//   POST /api/sync/boardreport  { id }                     (3 different reports hide a board)
// Limits: 5 boards per account, 40 sounds per board, one publication per 20 s, links only to the allowed host, no links in texts.

export const CATEGORIES = ["schach", "minecraft", "freunde", "beliebt", "sonstiges"];
const MAX_BOARDS = 5, MAX_SOUNDS = 40, HIDE_AT = 3, GAP_MS = 20_000;
const HOSTS = new Set(["www.myinstants.com", "myinstants.com"]);
const clean = (v, n) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const hasLink = (s) => /https?:|www\.|\.(com|de|net|org|io|gg)\b/i.test(s);

let schemaReady = null;
export function ensureBoardSchema(env) {
  schemaReady ??= env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS boards (id TEXT PRIMARY KEY, user TEXT NOT NULL, title TEXT NOT NULL, descr TEXT NOT NULL, category TEXT NOT NULL, sounds TEXT NOT NULL, created_at TEXT NOT NULL, reports INTEGER NOT NULL DEFAULT 0)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS board_reports (board_id TEXT NOT NULL, user TEXT NOT NULL, PRIMARY KEY (board_id, user))"),
  ]).catch((e) => { schemaReady = null; throw e; });
  return schemaReady;
}

/** A sound link that may be published: https, MyInstants, a sound file or a sound page. Null = not allowed. */
export function cleanSoundUrl(raw) {
  let u;
  try { u = new URL(String(raw ?? "").trim()); } catch { return null; }
  if (u.protocol !== "https:" || !HOSTS.has(u.hostname) || u.username || u.password || u.port) return null;
  if (/^\/media\/sounds\/[\w%.\-+()]+\.(mp3|wav|ogg)$/i.test(u.pathname) || /^\/(?:[a-z]{2}\/)?instant\/[\w\-]+\/?$/i.test(u.pathname)) { u.search = ""; u.hash = ""; return u.toString(); }
  return null;
}

export function cleanBoard(body) {
  const title = clean(body?.title, 40), desc = clean(body?.desc, 120);
  const category = CATEGORIES.includes(body?.category) ? body.category : "sonstiges";
  if (title.length < 3) return { error: "Der Name des Boards braucht mindestens 3 Zeichen." };
  if (hasLink(title) || hasLink(desc)) return { error: "In Name und Beschreibung sind keine Links erlaubt." };
  const list = Array.isArray(body?.sounds) ? body.sounds : [];
  const seen = new Set(), sounds = [];
  for (const s of list.slice(0, MAX_SOUNDS * 2)) {
    const url = cleanSoundUrl(s?.url), name = clean(s?.name, 60);
    if (!url || name.length < 1 || hasLink(name) || seen.has(url)) continue;
    seen.add(url); sounds.push({ name, url });
    if (sounds.length >= MAX_SOUNDS) break;
  }
  if (!sounds.length) return { error: "Es sind keine gültigen Sounds dabei – erlaubt sind nur Links zu MyInstants." };
  return { title, desc, category, sounds };
}

/** The sounds on a MyInstants search page: [{ name, url }] (only allowed links, at most `max`). */
export function parseSearch(html, max = 12) {
  const paths = [...String(html).matchAll(/play\('(\/media\/sounds\/[^']+)'/g)].map((m) => m[1]);
  const names = [...String(html).matchAll(/instant-link[^>]*>([^<]*)</g)].map((m) => m[1].replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
  const out = [], seen = new Set();
  for (let i = 0; i < paths.length && out.length < max; i++) {
    const url = cleanSoundUrl("https://www.myinstants.com" + paths[i]), name = clean(names[i], 60);
    if (!url || !name || hasLink(name) || seen.has(url)) continue;
    seen.add(url); out.push({ name, url });
  }
  return out;
}

export async function handleBoards(env, action, user, body, cors, { json, fail }, now = Date.now(), fetcher = fetch) {
  if (action === "soundsearch") {
    const q = clean(body?.q, 40).replace(/[^\p{L}\p{N} .'-]/gu, "").trim();
    if (q.length < 2) return fail("invalid-params", "Wonach soll ich suchen?", 400, cors);
    try {
      const r = await fetcher(`https://www.myinstants.com/en/search/?name=${encodeURIComponent(q)}`, { headers: { "User-Agent": "Mozilla/5.0 (compatible; PGL-Soundboard/1.0)", Accept: "text/html" } });
      if (!r.ok) return fail("search-failed", "Die Soundsuche ist gerade nicht erreichbar.", 502, cors);
      const html = (await r.text()).slice(0, 700_000);
      return json({ ok: true, sounds: parseSearch(html, Math.min(24, Math.max(1, +body?.max || 12))) }, 200, cors);
    } catch { return fail("search-failed", "Die Soundsuche ist gerade nicht erreichbar.", 502, cors); }
  }
  await ensureBoardSchema(env);
  if (action === "boardlist") {
    const cat = CATEGORIES.includes(body?.category) ? body.category : null;
    const rs = await env.DB.prepare(`SELECT id, user, title, descr, category, sounds, created_at FROM boards WHERE reports < ?1 ${cat ? "AND category = ?2" : ""} ORDER BY created_at DESC LIMIT 60`).bind(...(cat ? [HIDE_AT, cat] : [HIDE_AT])).all();
    const boards = (rs.results ?? []).map((r) => ({ id: r.id, title: r.title, desc: r.descr, category: r.category, sounds: JSON.parse(r.sounds), by: r.user, mine: r.user === user, at: r.created_at }));
    return json({ ok: true, boards }, 200, cors);
  }
  if (action === "boardpublish") {
    const b = cleanBoard(body);
    if (b.error) return fail("invalid-params", b.error, 400, cors);
    const mine = await env.DB.prepare("SELECT COUNT(*) AS n, MAX(created_at) AS last FROM boards WHERE user = ?1").bind(user).first();
    if ((mine?.n ?? 0) >= MAX_BOARDS) return fail("limit", `Du kannst höchstens ${MAX_BOARDS} Boards veröffentlichen – lösche zuerst eins.`, 429, cors);
    if (mine?.last && now - Date.parse(mine.last) < GAP_MS) return fail("limit", "Bitte einen Moment warten, bevor du das nächste Board veröffentlichst.", 429, cors);
    const id = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
    await env.DB.prepare("INSERT INTO boards (id, user, title, descr, category, sounds, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)").bind(id, user, b.title, b.desc, b.category, JSON.stringify(b.sounds), new Date(now).toISOString()).run();
    return json({ ok: true, id }, 200, cors);
  }
  const id = String(body?.id ?? "");
  if (!/^[0-9a-f]{16}$/.test(id)) return fail("invalid-params", "Unbekanntes Board.", 400, cors);
  if (action === "boarddelete") { await env.DB.prepare("DELETE FROM boards WHERE id = ?1 AND user = ?2").bind(id, user).run(); return json({ ok: true }, 200, cors); }
  if (action === "boardreport") {
    const own = await env.DB.prepare("SELECT user FROM boards WHERE id = ?1").bind(id).first();
    if (!own) return json({ ok: true }, 200, cors);
    if (own.user === user) return fail("invalid-params", "Eigene Boards kannst du löschen statt melden.", 400, cors);
    const ins = await env.DB.prepare("INSERT OR IGNORE INTO board_reports (board_id, user) VALUES (?1, ?2)").bind(id, user).run();
    if (ins.meta?.changes) await env.DB.prepare("UPDATE boards SET reports = reports + 1 WHERE id = ?1").bind(id).run();
    return json({ ok: true }, 200, cors);
  }
  return fail("invalid-params", "Unbekannte Aktion.", 400, cors);
}

export async function deleteBoardData(env, user) {
  await ensureBoardSchema(env);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM boards WHERE user = ?1").bind(user),
    env.DB.prepare("DELETE FROM board_reports WHERE user = ?1").bind(user),
  ]);
}
