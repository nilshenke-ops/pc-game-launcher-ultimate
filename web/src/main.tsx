import { keepShared } from "./lib/shared-link";
import { watchFilePicks } from "./lib/nexus-app";
import { toast } from "./lib/hooks";
import { t } from "./lib/i18n";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import "./styles-refresh.css";
import "./motion-pack.css";
import "./overlay-modern.css";
import "./polish.css";
import "./clarity.css";
import { initTilt } from "./lib/pointer-tilt";
import { watchPreloadErrors } from "./lib/lazy-retry";
import "./lib/prefs";
import "./lib/state";
import { captureAdminToken, captureHandoff, client, demoRequested } from "./lib/rpc";
import { startCloudSync } from "./lib/cloud-sync";
import { startDeviceReports } from "./lib/account-devices";
import { startTapTracking } from "./lib/last-tap";
import { startReport } from "./lib/report";
import { firstStart } from "./lib/setup";
import { startTapFx } from "./lib/tap-fx";
import { startAccountToPc } from "./lib/account-to-pc";
import { startLocalAiIfKeys } from "./lib/local-ai";
import { DEMO_BUILD } from "./lib/demo-flag";
import { languageReady } from "./lib/i18n";
import App from "./App";
import { trackVisibleHeight } from "./lib/visible-height";

// "Teilen → Nexus" from the system share sheet (Android/Chrome installed app): the shared title/text/link goes to "An PC senden".
try {
  const sq = new URLSearchParams(location.search);
  // A picture shared to the Nexus app: JARVIS gets it (the app hands it over when the chat asks for it).
  if (sq.get("share") === "image") { sessionStorage.setItem("pgl.sharePic", "1"); history.replaceState(null, "", location.pathname + "#/assistant"); }
  if (sq.get("share") === "1") {
    const shared = [sq.get("title"), sq.get("text"), sq.get("url")].filter((x, i, a) => x && a.indexOf(x) === i).join(" ").trim();
    history.replaceState(null, "", location.pathname + (shared ? keepShared(shared) : "#/inbox"));
  }
} catch { /* no storage: the page just opens empty */ }

declare const __BUILD_ID__: string;

trackVisibleHeight();
firstStart();
watchFilePicks(() => toast(t("Zum Auswählen von Bildern braucht die Nexus-App das neue Update – tippe oben auf „Installieren“."), "error"));
captureAdminToken();
captureHandoff();
if (DEMO_BUILD || demoRequested()) client.startDemo();
else client.start();

// The service worker needs a secure context (https or localhost). On http://<LAN-IP> browsers do not allow it;
// the app still works, only without offline caching. Not used inside the companion window.
const embedded = (window as unknown as { __PGL_EMBEDDED__?: boolean }).__PGL_EMBEDDED__;
if ("serviceWorker" in navigator && window.isSecureContext && !embedded && !DEMO_BUILD && import.meta.env.PROD) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register(`sw.js?v=${__BUILD_ID__}`).catch(() => { /* optional feature */ });
  // A new version of the app was installed in the background: offer a reload instead of switching silently.
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController) window.dispatchEvent(new Event("pgl-app-updated")); });
}

// English users wait for their texts (one small request) instead of seeing German first.
void import("./lib/free-ai").then((m) => m.warmUpFreeAi());
// The small windows of the Windows companion (island, overlay, desktop widgets) normally start from widget.html; should one still open
// the full app, it does not poll the cloud too – that is the main window's job, once.
const w = window as unknown as { __PGL_ISLAND__?: boolean; __PGL_OVERLAY__?: boolean; __PGL_DESKTOP_WIDGET__?: boolean };
if (!w.__PGL_ISLAND__ && !w.__PGL_OVERLAY__ && !w.__PGL_DESKTOP_WIDGET__) { startDeviceReports(); startCloudSync(); startAccountToPc(); }
startTapTracking();
startReport();
void import("./lib/reminders").then((m) => m.refreshAppNotices());
startTapFx();
startLocalAiIfKeys();
// Back from signing in on lichess.org (?code=…&state=…): finish that first, then the app opens on the chess page.
const lichessBack = /[?&]state=/.test(location.search) ? import("./lib/lichess-play").then((m) => m.lichessFinishLogin()).catch(() => {}) : Promise.resolve();
void Promise.all([languageReady(), lichessBack]).finally(() => createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>));
initTilt();
watchPreloadErrors();
