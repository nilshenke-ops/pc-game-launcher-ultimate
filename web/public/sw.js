// Service worker: keeps the app shell on the device so the page opens even while the PC is off
// (design and layout stay usable; the app connects by itself once the PC is reachable).
// Live data always goes over the WebSocket and is never cached. Works only over https (e.g. a tunnel) or localhost.
const CACHE = "pgl-shell-v6";
const NAV_TIMEOUT_MS = 9000;
// The 3D games, only when the player stored them on purpose (src/absaufen/client/download.ts, src/games/nullpegel/client/store.ts).
const GAMES = { "pgl-absaufen": "./absaufen-files.json", "pgl-nullpegel": "./nullpegel-files.json", "pgl-hoehenrausch": "./hoehenrausch-files.json" };
async function updateGame(name) {
  if (!(await caches.has(name))) return;
  const c = await caches.open(name), have = (await c.keys()).map((r) => r.url), at = (f) => new URL("./" + f, self.registration.scope).href;
  let list = await (await fetch(GAMES[name], { cache: "no-store" })).json();
  // Nullpegel has a small set for phones (nullpegel/s/) and a large one: only the set this device stored is refreshed
  if (name === "pgl-nullpegel") { const small = have.some((u) => u.includes("/nullpegel/s/")); list = list.filter((f) => !f.startsWith("nullpegel/") || f.startsWith("nullpegel/icon") || f.startsWith("nullpegel/s/") === small); }
  const files = list.map(at);
  // files with a build number in the name never change; models, sounds and fonts are asked again
  for (const f of files) if (!f.includes("/assets/") || !have.includes(f)) await c.add(new Request(f, { cache: "no-cache" }));
  for (const u of have) if (u.includes("/assets/") && !files.includes(u)) await c.delete(u);
}

self.addEventListener("install", (e) => {
  // Store the whole app (all pages), not only what was visited, so every area opens while the PC is off.
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/favicon-64.png"]);
    try {
      const files = await (await fetch("./offline-files.json", { cache: "no-store" })).json();
      // one by one in small groups: a single missing file must not cost the whole offline app
      const queue = files.map((f) => "./" + f);
      await Promise.all(Array.from({ length: 6 }, async () => { for (let f = queue.pop(); f; f = queue.pop()) try { const r = await fetch(f); if (r.ok && !(f.includes("/assets/") && (r.headers.get("content-type") || "").includes("text/html"))) await c.put(f, r); } catch { /* fetched again when it is needed */ } }));
    } catch { /* partial cache still works for visited pages */ }
    for (const g of Object.keys(GAMES)) try { await updateGame(g); } catch { /* the stored game is refreshed with the next update */ }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter((k) => k !== CACHE && !(k in GAMES)).map((k) => caches.delete(k)));
    // Files of older builds are removed – otherwise every update would leave a few hundred KB behind on the device.
    try {
      const files = new Set((await (await fetch("./offline-files.json", { cache: "no-store" })).json()).map((f) => new URL("./" + f, self.registration.scope).href));
      const c = await caches.open(CACHE);
      for (const req of await c.keys()) if (new URL(req.url).pathname.includes("/assets/") && !files.has(req.url)) await c.delete(req);
    } catch { /* offline: tidy up next time */ }
    await self.clients.claim();
  })());
});

function put(req, res) {
  const copy = res.clone();
  caches.open(CACHE).then((c) => c.put(req, copy));
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.endsWith("/ws") || url.pathname.includes("/download/") || url.pathname.endsWith("/healthz")) return;

  // Hashed build assets never change: cache first.
  if (url.pathname.includes("/assets/")) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      // The web server answers a file that no longer exists with the start page: never keep that under the name of a script, and say plainly that it is gone.
      if ((res.headers.get("content-type") || "").includes("text/html")) return new Response("", { status: 404 });
      if (res.ok) put(e.request, res); return res;
    })));
    return;
  }

  // Pages and other files: network first, but fall back to the cached app when the PC is off.
  // A tunnel answers with an error page (e.g. 502) or not at all when the PC is off – both count as "offline".
  e.respondWith((async () => {
    const isNav = e.request.mode === "navigate";
    let late = false;
    try {
      // The app page is always asked from the server itself, never from the browser's own copy (which can be minutes old and point to files that no longer exist).
      const net = isNav ? fetch(e.request.url, { cache: "no-store", credentials: "same-origin" }) : fetch(e.request);
      // A slow connection must not leave an old app on the device: when the wait is over the cached page opens, but the answer is still stored for the next start.
      if (isNav) net.then((r) => { if (late && r.ok) put(new Request("./index.html"), r); }).catch(() => {});
      const res = await Promise.race([
        net,
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), isNav ? NAV_TIMEOUT_MS : 15000)),
      ]);
      // Only the app page itself is kept, not every file that was ever requested.
      if (res.ok) { if (isNav || url.pathname.endsWith("/index.html") || url.pathname.endsWith(".webmanifest")) put(isNav ? new Request("./index.html") : e.request, res); return res; }
      throw new Error("HTTP " + res.status);
    } catch {
      late = true;
      const hit = isNav ? await caches.match("./index.html") : await caches.match(e.request);
      return hit || Response.error();
    }
  })());
});

// Push messages from the PC (also while the app is closed). The PC encrypts them end to end; the browser decrypts
// before this event. Only title, text and the page to open are shown – nothing is executed.
self.addEventListener("push", (e) => {
  let m = { title: "Nexus Gaming Hub", body: "", link: "/notifications", tag: undefined };
  try { m = { ...m, ...e.data.json() }; } catch { /* plain or empty message */ }
  const link = typeof m.link === "string" && m.link.startsWith("/") && !m.link.startsWith("//") ? m.link : "/notifications";
  e.waitUntil(self.registration.showNotification(String(m.title).slice(0, 120), {
    body: String(m.body ?? "").slice(0, 300), tag: m.tag ? String(m.tag).slice(0, 80) : undefined,
    // "Pinned" live scores: one notification per match that stays until swiped away and is replaced (with a sound) at every goal.
    renotify: !!(m.tag && m.renotify), requireInteraction: m.pin === true,
    icon: "./icons/icon-192.png", badge: "./icons/favicon-64.png", data: { link },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const target = new URL("./#" + (e.notification.data?.link ?? "/notifications"), self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const open = wins.find((w) => w.url.startsWith(self.registration.scope));
    if (open) { await open.focus(); open.navigate?.(target); return; }
    await self.clients.openWindow(target);
  })());
});
