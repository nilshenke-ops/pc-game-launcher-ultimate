// Slim start for the small windows of the Windows companion: the JARVIS island (#/island), the in-game overlay (#/overlay) and the
// desktop widgets (#/desktop-widget/<id>). They used to load the whole app (every page, the navigation, the moving background, the cloud
// sync polling every 10 s …) – once per window. Here only the connection to the PC, the settings and texts, and the one page the window
// shows are loaded. Cloud sync, account hand-over and design saving run in the main window only (main.tsx).
import { StrictMode, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Route, Routes } from "react-router-dom";
import "./styles.css";
import "./styles-refresh.css";
import "./motion-pack.css";
import "./overlay-modern.css";
import "./polish.css";
import { lazyRetry, watchPreloadErrors } from "./lib/lazy-retry";
import { loadRemotePrefs, usePrefs } from "./lib/prefs";
import "./lib/state";
import { captureAdminToken, client } from "./lib/rpc";
import { startLocalAiIfKeys } from "./lib/local-ai";
import { languageReady, useLanguageVersion } from "./lib/i18n";
import { ConfirmHost, Toasts } from "./components/ui";

const Overlay = lazyRetry(() => import("./pages/Overlay"));
const IslandPage = lazyRetry(() => import("./pages/IslandPage"));
const DesktopWidget = lazyRetry(() => import("./pages/DesktopWidget"));

captureAdminToken();
client.start();
// The island's voice input may use this device's own AI keys: opened only where keys are kept (see local-ai.ts).
startLocalAiIfKeys();
watchPreloadErrors();

/** The island's eyes live through short moments (one timer), as in the main app. */
function Island() {
  useEffect(() => { let off: (() => void) | undefined; void import("./lib/eye-life").then((m) => { off = m.startEyeLife(); }); return () => off?.(); }, []);
  return <IslandPage />;
}

function WidgetApp() {
  usePrefs(); // re-render on language/theme change
  useLanguageVersion(); // … and when the English texts have been loaded
  useEffect(() => { if (client.status.auth === "ok") void loadRemotePrefs(); return client.on("authenticated", () => { loadRemotePrefs(); }); }, []);
  return (
    <HashRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/overlay" element={<Overlay />} />
          <Route path="/island" element={<Island />} />
          <Route path="/desktop-widget/:id" element={<DesktopWidget />} />
          <Route path="*" element={null} />
        </Routes>
      </Suspense>
      <Toasts />
      <ConfirmHost />
    </HashRouter>
  );
}

void languageReady().finally(() => createRoot(document.getElementById("root")!).render(<StrictMode><WidgetApp /></StrictMode>));
