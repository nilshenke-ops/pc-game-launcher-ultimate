// "Freunde finden": who has an account here, and friend requests between them.
//
//   POST /api/sync/people      { q? }                  -> { me: { name, hidden }, list: [{ user, name }] }
//   POST /api/sync/peopleme    { name?, hidden? }      -> { name, hidden }        (own shown name – unique – and "nicht in der Suche zeigen")
//   POST /api/sync/friendask   { to, code }            -> { ok }
//   POST /api/sync/friendbox   {}                      -> { in: [{ user, name, at }], done: [{ user, name, code }] }
//   POST /api/sync/friendreply { who, ok, code? }     -> { code? , name? }
//
// Shown are only the user name and the name the person chose. "code" is the friend code the two sites already use to find each other; it lies here only
// inside an open request and is deleted as soon as the other side has it.
const USER_RX = /^[a-z0-9._-]{3,24}$/, CODE_RX = /^[A-HJ-NP-Z2-9]{6}$/, KEEP_MS = 30 * 86_400_000, MAX_OPEN = 30;
let ready = null;
const ensure = (env) => (ready ??= env.DB.batch([
  env.DB.prepare("CREATE TABLE IF NOT EXISTS people (user TEXT PRIMARY KEY, name TEXT, hidden INTEGER NOT NULL DEFAULT 0)"),
  env.DB.prepare("CREATE TABLE IF NOT EXISTS friend_asks (sender TEXT NOT NULL, target TEXT NOT NULL, code TEXT NOT NULL, state TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (sender, target))"),
]).catch((e) => { ready = null; throw e; }));
const clean = (v) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
export async function deletePeopleData(env, user) { await ensure(env); await env.DB.batch([env.DB.prepare("DELETE FROM people WHERE user = ?1").bind(user), env.DB.prepare("DELETE FROM friend_asks WHERE sender = ?1 OR target = ?1").bind(user)]); }
/** The account got a new user name: its shown name and requests go along. */
export async function movePeopleData(env, user, to) { await ensure(env); await env.DB.batch([env.DB.prepare("UPDATE people SET user = ?2 WHERE user = ?1").bind(user, to), env.DB.prepare("UPDATE friend_asks SET sender = ?2 WHERE sender = ?1").bind(user, to), env.DB.prepare("UPDATE friend_asks SET target = ?2 WHERE target = ?1").bind(user, to)]); }

export async function handlePeople(env, action, user, body, cors, { json, fail }, now = Date.now()) {
  await ensure(env);
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a), nameOf = async (u) => (await q("SELECT name FROM people WHERE user = ?1", u).first())?.name || u;
  const mine = async () => { const r = await q("SELECT name, hidden FROM people WHERE user = ?1", user).first(); return { name: r?.name || user, hidden: !!r?.hidden }; };
  if (action === "people") {
    const s = clean(body?.q).toLowerCase(), like = "%" + s.replace(/[%_\\]/g, (c) => "\\" + c) + "%";
    const r = await q("SELECT a.user, COALESCE(p.name, a.user) AS name FROM accounts a LEFT JOIN people p ON p.user = a.user WHERE a.user <> ?1 AND COALESCE(p.hidden, 0) = 0 AND (a.user LIKE ?2 ESCAPE '\\' OR LOWER(COALESCE(p.name, '')) LIKE ?2 ESCAPE '\\') ORDER BY LOWER(COALESCE(p.name, a.user)) LIMIT 100", user, like).all();
    return json({ ok: true, me: await mine(), list: r.results ?? [] }, 200, cors);
  }
  if (action === "peopleme") {
    const cur = await mine(); let name = cur.name; const hidden = typeof body?.hidden === "boolean" ? body.hidden : cur.hidden;
    if (body?.name !== undefined) {
      name = clean(body.name) || user; if (name.length < 2) return fail("invalid-params", "Der Name braucht mindestens 2 Zeichen.", 400, cors);
      // No name twice: neither another person's shown name nor somebody's user name.
      const taken = await q("SELECT user FROM accounts WHERE user = ?1 AND user <> ?2 UNION SELECT user FROM people WHERE LOWER(name) = ?1 AND user <> ?2", name.toLowerCase(), user).first();
      if (taken) return fail("name-taken", "Diesen Namen benutzt schon jemand.", 409, cors);
    }
    await q("INSERT INTO people (user, name, hidden) VALUES (?1, ?2, ?3) ON CONFLICT (user) DO UPDATE SET name = ?2, hidden = ?3", user, name === user ? null : name, hidden ? 1 : 0).run();
    return json({ ok: true, name, hidden }, 200, cors);
  }
  const code = String(body?.code ?? "");
  if (action === "friendask") {
    const to = String(body?.to ?? "").trim().toLowerCase();
    if (!USER_RX.test(to) || to === user || !CODE_RX.test(code)) return fail("invalid-params", "Ungültige Anfrage.", 400, cors);
    if (!(await q("SELECT user FROM accounts WHERE user = ?1", to).first())) return fail("not-found", "Dieses Konto gibt es nicht.", 404, cors);
    if (((await q("SELECT COUNT(*) AS n FROM friend_asks WHERE sender = ?1 AND state = 'open'", user).first())?.n ?? 0) >= MAX_OPEN) return fail("limit", "Zu viele offene Anfragen – warte, bis jemand antwortet.", 429, cors);
    // Refused before: the other person is not asked again for a while (the row stays), and the sender is not told.
    await q("INSERT INTO friend_asks (sender, target, code, state, at) VALUES (?1, ?2, ?3, 'open', ?4) ON CONFLICT (sender, target) DO UPDATE SET code = ?3, at = CASE state WHEN 'no' THEN at ELSE ?4 END", user, to, code, now).run();
    return json({ ok: true }, 200, cors);
  }
  if (action === "friendbox") {
    await q("DELETE FROM friend_asks WHERE at < ?1", now - KEEP_MS).run();
    const inn = (await q("SELECT f.sender AS user, COALESCE(p.name, f.sender) AS name, f.at FROM friend_asks f LEFT JOIN people p ON p.user = f.sender WHERE f.target = ?1 AND f.state = 'open' ORDER BY f.at DESC LIMIT 50", user).all()).results ?? [];
    const done = (await q("SELECT f.target AS user, COALESCE(p.name, f.target) AS name, f.code FROM friend_asks f LEFT JOIN people p ON p.user = f.target WHERE f.sender = ?1 AND f.state = 'yes' LIMIT 50", user).all()).results ?? [];
    const got = Array.isArray(body?.got) ? body.got.filter((u) => USER_RX.test(String(u))).slice(0, 50) : [];
    for (const u of got) await q("DELETE FROM friend_asks WHERE sender = ?1 AND target = ?2 AND state = 'yes'", user, u).run();
    return json({ ok: true, in: inn, done: done.filter((d) => !got.includes(d.user)) }, 200, cors);
  }
  if (action === "friendreply") {
    const from = String(body?.who ?? "").trim().toLowerCase(), row = USER_RX.test(from) ? await q("SELECT code FROM friend_asks WHERE sender = ?1 AND target = ?2 AND state = 'open'", from, user).first() : null;
    if (!row) return fail("not-found", "Diese Anfrage gibt es nicht mehr.", 404, cors);
    if (body?.ok !== true) { await q("UPDATE friend_asks SET state = 'no', code = '' WHERE sender = ?1 AND target = ?2", from, user).run(); return json({ ok: true }, 200, cors); }
    if (!CODE_RX.test(code)) return fail("invalid-params", "Ungültige Anfrage.", 400, cors);
    await q("UPDATE friend_asks SET state = 'yes', code = ?3 WHERE sender = ?1 AND target = ?2", from, user, code).run();
    await q("DELETE FROM friend_asks WHERE sender = ?1 AND target = ?2", user, from).run();                       // both had asked each other
    return json({ ok: true, code: row.code, name: await nameOf(from) }, 200, cors);
  }
  return fail("not-found", "Unbekannte Aktion.", 404, cors);
}
