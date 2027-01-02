// Rings when Nexus is closed (web/src/lib/ring.ts). A worker of its own, because a browser keeps one push address per worker and the main one may
// already belong to the PC. Only friends from the list on this device are named; a message text from anybody else is not shown.
const db = () => new Promise((ok, no) => { const r = indexedDB.open("pgl-ring", 1); r.onupgradeneeded = () => { r.result.createObjectStore("kv"); r.result.createObjectStore("box", { autoIncrement: true }); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const ask = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => e.waitUntil((async () => {
  let m = {}; try { m = e.data.json(); } catch { /* not ours */ }
  let friend = null; const d = await db().catch(() => null);
  if (d) try { friend = (await ask(d.transaction("kv").objectStore("kv").get("friends")) ?? []).find((f) => f.c === m.c) ?? null; if (friend && (m.k === "chat" || m.k === "voice")) { const s = d.transaction("box", "readwrite").objectStore("box"); if (await ask(s.count()) < 200) await ask(s.add(m)); } } catch { /* shown anyway */ }
  const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  const base = new URL("../", self.registration.scope).href, mine = wins.filter((w) => w.url.startsWith(base)); for (const w of mine) w.postMessage({ ring: 1 });
  if (friend && mine.some((w) => w.visibilityState === "visible")) return;                       // the page shows it itself
  const n = friend?.n, call = m.k === "call";
  const [title, body] = !friend ? ["Nexus", "Jemand versucht, dich zu erreichen."] : call ? [`${n} ruft dich an`, "Tippen, um Nexus zu öffnen und abzuheben."] : m.k === "miss" ? [`Verpasster Anruf von ${n}`, ""]
    : m.k === "voice" ? [`${n} holt dich in den Sprachkanal`, "Tippen, um beizutreten."] : [String(n), String(m.x ?? "").slice(0, 300)];
  await self.registration.showNotification(title, { body, tag: (m.k === "miss" ? "call" : m.k) + ":" + (friend ? m.c : "?"), renotify: true, requireInteraction: call, silent: m.k === "miss" ? true : undefined, vibrate: call ? [500, 300, 500, 300, 500, 300, 500] : undefined, icon: "../icons/icon-192.png", badge: "../icons/favicon-64.png", data: { chat: m.k === "chat" && friend ? m.c : "" } });
})()));
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const c = /^[A-HJ-NP-Z2-9]{6}$/.test(e.notification.data?.chat ?? "") ? e.notification.data.chat : "", base = new URL("../", self.registration.scope).href, to = base + "#/friends?tab=live" + (c ? "&chat=" + c : "");
  e.waitUntil((async () => { const w = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).find((x) => x.url.startsWith(base)); if (w) { try { await w.focus(); } catch { /* not allowed */ } w.postMessage({ ring: 1, go: to.slice(base.length + 1) }); return; } await self.clients.openWindow(to); })());
});
