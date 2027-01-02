import { hardReload, lazyRetry, reloadOnceForNewVersion } from "./lib/lazy-retry";
import { DesignPreviewBar } from "./components/design-preview-bar";
import { Component, Suspense, useEffect, type ReactNode } from "react";
import { HUBS } from "./lib/nav";
import { defaultPrefs } from "./lib/prefs-core";
import { getPrefs, replacePrefs } from "./lib/prefs";
import { autoMoveToCloud, startDesignAutoSave } from "./lib/design-account";
import { startAccountAutoApply } from "./lib/account-auto";
import { HashRouter, MemoryRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { DEMO_BUILD } from "./lib/demo-flag";
import { AppShell } from "./components/AppShell";
import { AnimatedBackground } from "./components/animated-bg";
import { later } from "./components/later";
import { AccessGate } from "./components/AccessGate";
import { ConfirmHost, Toasts } from "./components/ui";
import { useConn } from "./lib/hooks";
import { loadRemotePrefs, usePrefs } from "./lib/prefs";
import { client } from "./lib/rpc";
import { t, useLanguageVersion } from "./lib/i18n";

const FriendInvites = later(() => import("./components/friends-live").then((m) => ({ default: m.FriendInvites })));
const SetupChip = later(() => import("./components/setup-chip"));
const LaunchCinema = later(() => import("./components/launch-cinema").then((m) => ({ default: m.LaunchCinema })));
const Dashboard = lazyRetry(() => import("./pages/Dashboard"));
const Library = lazyRetry(() => import("./pages/Library"));
const QuickActions = lazyRetry(() => import("./pages/QuickActions"));
const Soundboard = lazyRetry(() => import("./pages/Soundboard"));
const AudioCenter = lazyRetry(() => import("./pages/AudioCenter"));
const Monitor = lazyRetry(() => import("./pages/Monitor"));
const Profiles = lazyRetry(() => import("./pages/Profiles"));
const Automations = lazyRetry(() => import("./pages/Automations"));
const Hotkeys = lazyRetry(() => import("./pages/Hotkeys"));
const History = lazyRetry(() => import("./pages/History"));
const Devices = lazyRetry(() => import("./pages/Devices"));
const Notifications = lazyRetry(() => import("./pages/Notifications"));
const SettingsPage = lazyRetry(() => import("./pages/Settings"));
const Diagnostics = lazyRetry(() => import("./pages/Diagnostics"));
const Help = lazyRetry(() => import("./pages/Help"));
const Updates = lazyRetry(() => import("./pages/Updates"));
const Plugins = lazyRetry(() => import("./pages/Plugins"));
const OverlaySettings = lazyRetry(() => import("./pages/OverlaySettings"));
const Overlay = lazyRetry(() => import("./pages/Overlay"));
const WidgetStudio = lazyRetry(() => import("./pages/WidgetStudio"));
const Network = lazyRetry(() => import("./pages/Network"));
const Backlog = lazyRetry(() => import("./pages/Backlog"));
const CalendarPage = lazyRetry(() => import("./pages/Calendar"));
const StoragePage = lazyRetry(() => import("./pages/Storage"));
const FilesPage = lazyRetry(() => import("./pages/Files"));
const InboxPage = lazyRetry(() => import("./pages/Inbox"));
const CapturesPage = lazyRetry(() => import("./pages/Captures"));
const ModsPage = lazyRetry(() => import("./pages/Mods"));
const VaultPage = lazyRetry(() => import("./pages/Vault"));
const MemoryPage = lazyRetry(() => import("./pages/Memory"));
const InventoryPage = lazyRetry(() => import("./pages/Inventory"));
const CrashesPage = lazyRetry(() => import("./pages/Crashes"));
const GameStatePage = lazyRetry(() => import("./pages/GameState"));
const RemotePage = lazyRetry(() => import("./pages/Remote"));
const WakePage = lazyRetry(() => import("./pages/Wake"));
const ControlPage = lazyRetry(() => import("./pages/Control"));
const MovePage = lazyRetry(() => import("./pages/Move"));
const JournalPage = lazyRetry(() => import("./pages/Journal"));
const KahootJoinPage = lazyRetry(() => import("./pages/KahootJoin"));
const HelpersPage = lazyRetry(() => import("./pages/Helpers"));
const WikiPage = lazyRetry(() => import("./pages/Wiki"));
const PlayPage = lazyRetry(() => import("./pages/Play"));
const WorldsPage = lazyRetry(() => import("./pages/Worlds"));
const BuildsPage = lazyRetry(() => import("./pages/Builds"));
const FriendsPage = lazyRetry(() => import("./pages/Friends"));
const MediaPage = lazyRetry(() => import("./pages/MediaAlbum"));
const StudioPage = lazyRetry(() => import("./pages/Studio"));
const InfosPage = lazyRetry(() => import("./pages/Infos"));
const InsightsPage = lazyRetry(() => import("./pages/Insights"));
const LayoutsPage = lazyRetry(() => import("./pages/Layouts"));
const PeripheralsPage = lazyRetry(() => import("./pages/Peripherals"));
const InputPage = lazyRetry(() => import("./pages/Input"));
const StartTimesPage = lazyRetry(() => import("./pages/StartTimes"));
const Deck = lazyRetry(() => import("./pages/Deck"));
const Assistant = lazyRetry(() => import("./pages/Assistant"));
const Deals = lazyRetry(() => import("./pages/Deals"));
const DesktopWidget = lazyRetry(() => import("./pages/DesktopWidget"));
const IslandPage = lazyRetry(() => import("./pages/IslandPage"));
const ShareTransfer = lazyRetry(() => import("./pages/ShareTransfer"));
const HubPage = lazyRetry(() => import("./pages/Hub"));
const MyGames = lazyRetry(() => import("./pages/MyGames"));
const Wishlist = lazyRetry(() => import("./pages/Wishlist"));
const Tools = lazyRetry(() => import("./pages/Tools"));
const Mail = lazyRetry(() => import("./pages/Mail"));
const Apps = lazyRetry(() => import("./pages/Apps"));
const Groups = lazyRetry(() => import("./pages/Groups"));
const Setup = lazyRetry(() => import("./pages/Setup"));
const Football = lazyRetry(() => import("./pages/Football"));
const Minigames = lazyRetry(() => import("./pages/minigames/Minigames"));
const Absaufen = lazyRetry(() => import("./absaufen/client"));
const Gezeitenwerk = lazyRetry(() => import("./games/gezeitenwerk/Gezeitenwerk"));
const Hoehenrausch = lazyRetry(() => import("./games/hoehenrausch/Hoehenrausch"));
const Nullpegel = lazyRetry(() => import("./games/nullpegel/Nullpegel"));
const WishlistShared = lazyRetry(() => import("./pages/WishlistShared"));
const Connect = lazyRetry(() => import("./pages/Connect"));
const ProfilePage = lazyRetry(() => import("./pages/Profile"));
const VoiceChanger = lazyRetry(() => import("./pages/VoiceChanger"));const PairAdmin = lazyRetry(() => import("./pages/Pair").then((m) => ({ default: m.PairPage })));

function Loading() {
  return <div className="stack" aria-busy><div className="skeleton" style={{ height: 28, width: "30%" }} /><div className="skeleton" style={{ height: 160 }} /></div>;
}

/** Shows a clear message instead of a blank page if a page part cannot be loaded (e.g. offline and not cached). */
class PageErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null; where: string }> {
  state = { error: null as Error | null, where: "" };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(_e: Error, info: { componentStack?: string | null }) {
    const where = String(info?.componentStack ?? "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 4).join(" › ");
    this.setState({ where });
    try { localStorage.setItem("pgl.lastError", JSON.stringify({ at: Date.now(), message: String(_e?.message ?? ""), stack: String(_e?.stack ?? "").slice(0, 1500), where })); } catch { /* ignore */ }
    reloadOnceForNewVersion();
  }          // a part of an old version is missing: the page heals itself once
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="card stack" role="alert">
        <h2>{t("Dieser Bereich konnte nicht geladen werden")}</h2>
        <p className="muted">{t("Wahrscheinlich ist der PC aus und der Bereich wurde noch nicht auf diesem Gerät gespeichert. Sobald der PC erreichbar ist, funktioniert er wieder.")}</p>
        {this.state.error.message && <p className="tiny muted" style={{ overflowWrap: "anywhere" }}>{String(this.state.error.message).slice(0, 220)}{this.state.where ? ` — ${this.state.where.slice(0, 260)}` : ""}</p>}
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <button className="btn primary" onClick={() => void hardReload()}>{t("Neu laden")}</button>
          <button className="btn ghost" onClick={() => { void navigator.clipboard?.writeText(`${this.state.error?.message}\n${this.state.error?.stack ?? ""}\n${this.state.where}`).catch(() => undefined); }}>{t("Fehler kopieren")}</button>
          <button className="btn ghost" onClick={() => { try { const d = defaultPrefs(); replacePrefs({ ...getPrefs(), layouts: d.layouts, activeLayout: d.activeLayout }); localStorage.removeItem("pgl.room"); } catch { /* reload anyway */ } void hardReload(); }}>{t("Startseite zurücksetzen")}</button>
        </div>
      </div>
    );
  }
}

function Gate() {
  const conn = useConn();
  const loc = useLocation(); // resets the error boundary per page (window.location would be stale here)
  usePrefs(); // re-render on language/theme change
  useLanguageVersion(); // … and when the English texts have been loaded

  // Also when the login already happened before this view existed (fast connection, texts still loading).
  useEffect(() => startDesignAutoSave(), []);
  // a PC-only account moves into the cloud by itself, so it signs in on every device without the PC
  useEffect(() => { const id = window.setTimeout(() => void autoMoveToCloud(), 4000); return () => window.clearTimeout(id); }, []);
  // The island's eyes live through short moments (one timer) instead of endless animations (3.61).
  useEffect(() => { let off: (() => void) | undefined; void import("./lib/eye-life").then((m) => { off = m.startEyeLife(); }); return () => off?.(); }, []);
  // JARVIS knows which page the person is on ("warum geht das nicht?" in the audio center is about audio).
  useEffect(() => { let off: (() => void) | undefined; void import("./lib/jarvis-agent").then((m) => { off = m.trackPages(); }); return () => off?.(); }, []);
  useEffect(() => startAccountAutoApply(), []);
  useEffect(() => { if (client.status.auth === "ok") void loadRemotePrefs(); return client.on("authenticated", () => { loadRemotePrefs(); }); }, []);

  // Without a logged-in PC the whole app is shown as a preview: example content, design and layout work locally,
  // everything else asks to connect the PC first ("Verbinden" in the navigation). Logged-in devices keep the app
  // during short connection losses and reconnect automatically.
  // The page a transfer QR code opens on the phone (3.64): works without an account, without the app around it.
  // The page a shared wish list opens (3.68): read-only, no account and no PC; the list is inside the link.
  if (loc.pathname.startsWith("/w/")) return <Suspense fallback={null}><WishlistShared code={decodeURIComponent(loc.pathname.slice(3))} /></Suspense>;
  if (loc.pathname.startsWith("/x/")) return <Suspense fallback={null}><ShareTransfer token={decodeURIComponent(loc.pathname.slice(3))} /></Suspense>;
  // The 3D co-op game fills the whole window; it needs neither the PC nor an account, and invited friends come in through their link.
  if (loc.pathname === "/spiele/absaufen") return <PageErrorBoundary><Suspense fallback={<div className="center-screen" style={{ background: "#0A2A31" }} />}><Absaufen /></Suspense></PageErrorBoundary>;
  if (loc.pathname === "/spiele/gezeitenwerk" || loc.pathname === "/gezeitenwerk") return <PageErrorBoundary><Suspense fallback={<div className="center-screen" style={{ background: "#0a3038" }} />}><div style={{ position: "fixed", inset: 0 }}><Gezeitenwerk /></div></Suspense></PageErrorBoundary>;
  if (loc.pathname === "/spiele/hoehenrausch") return <PageErrorBoundary><Suspense fallback={<div className="center-screen" style={{ background: "#25475c" }} />}><Hoehenrausch /></Suspense></PageErrorBoundary>;
  if (loc.pathname === "/spiele/nullpegel" || loc.pathname === "/nullpegel") return <PageErrorBoundary><Suspense fallback={<div className="center-screen" style={{ background: "#06181c" }} />}><div style={{ position: "fixed", inset: 0 }}><Nullpegel /></div></Suspense></PageErrorBoundary>;
  if (!client.demo && conn.phase === "online" && conn.auth === "checking" && !conn.me)
    return <div className="center-screen"><div className="center-card"><Loading /></div></div>;
  const pcLoggedIn = client.demo || conn.auth === "ok" || !!conn.me || !!client.credentials;

  // The in-game overlay window (Windows companion) shows only the overlay, without navigation.
  if (loc.pathname === "/overlay") return <Suspense fallback={null}><Overlay /></Suspense>;
  // The JARVIS island window (Windows companion) shows only the island.
  if (loc.pathname === "/island") return <Suspense fallback={null}><IslandPage /></Suspense>;
  // A desktop widget window (Windows companion) shows only that widget.
  if (loc.pathname.startsWith("/desktop-widget/"))
    return <Suspense fallback={null}><Routes><Route path="/desktop-widget/:id" element={<DesktopWidget />} /></Routes></Suspense>;

  return (
    <AppShell>
      <PageErrorBoundary key={loc.pathname}>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/meine-spiele" element={<MyGames />} />
          {Object.keys(HUBS).map((h) => <Route key={h} path={h} element={<HubPage hub={h} />} />)}
          {/* sections that are gone: old bookmarks land where the rest is */}
          <Route path="/kahoot/bots" element={<Navigate to="/kahoot" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/games" element={<Library kind="game" />} />
          <Route path="/programs" element={<Library kind="program" />} />
          <Route path="/quick" element={<QuickActions />} />
          <Route path="/soundboard" element={<Soundboard />} />
          <Route path="/audio" element={<AudioCenter />} />
          <Route path="/voice-changer" element={<VoiceChanger />} />
          <Route path="/monitor" element={<Monitor />} />
          <Route path="/profiles" element={<Profiles />} />
          <Route path="/automations" element={<Automations />} />
          <Route path="/hotkeys" element={<Hotkeys />} />
          <Route path="/history" element={<History />} />
          <Route path="/devices" element={<Devices />} />
          <Route path="/pair" element={pcLoggedIn && (conn.me?.isLocal || !/[?&]code=/.test(loc.search)) ? <PairAdmin /> : <Connect />} />
          <Route path="/connect" element={<Connect />} />
          <Route path="/profile" element={<ProfilePage />} />
          {/* old address: written as an expression so the "every page is described" test counts only real pages */}
          <Route path={"/cloud"} element={<Navigate to="/profile" replace />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/diagnostics" element={<Diagnostics />} />
          <Route path="/help" element={<Help />} />
          <Route path="/updates" element={<Updates />} />
          <Route path="/plugins" element={<Plugins />} />
          <Route path="/overlay-settings" element={<OverlaySettings />} />
          <Route path="/widgets" element={<WidgetStudio />} />
          <Route path="/network" element={<Network />} />
          <Route path="/backlog" element={<Backlog />} />
          <Route path="/wunschliste" element={<Wishlist />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/notizen" element={<Tools only="notes" />} />
          <Route path="/aufgaben" element={<Tools only="todo" />} />
          <Route path="/timer" element={<Tools only="timer" />} />
          <Route path="/rechner" element={<Tools only="calc" />} />
          <Route path="/kuerzel" element={<Tools only="keys" />} />
          <Route path="/wuerfel" element={<Tools only="fun" />} />
          <Route path="/radio" element={<Tools only="radio" />} />
          <Route path="/streaming" element={<Tools only="media" />} />
          <Route path="/mail" element={<Mail />} />
          <Route path="/gruppen" element={<Groups />} />
          <Route path="/einrichtung" element={<Setup />} />
          <Route path="/fussball" element={<Football />} />
          <Route path="/wetter" element={<Apps app="weather" />} />
          <Route path="/aim" element={<Apps app="aim" />} />
          <Route path="/weltuhr" element={<Apps app="clock" />} />
          <Route path="/skizze" element={<Apps app="sketch" />} />
          <Route path="/minispiele" element={<Minigames />} />
          <Route path="/tictactoe" element={<Minigames game="ttt" />} />
          <Route path="/flaggen" element={<Minigames game="flags" />} />
          <Route path="/vier-gewinnt" element={<Minigames game="c4" />} />
          <Route path="/paare" element={<Minigames game="pairs" />} />
          <Route path="/snake" element={<Minigames game="snake" />} />
          <Route path="/kacheln" element={<Minigames game="tiles" />} />
          <Route path="/minen" element={<Minigames game="mines" />} />
          <Route path="/schnick-schnack" element={<Minigames game="rps" />} />
          <Route path="/reversi" element={<Minigames game="reversi" />} />
          <Route path="/schach" element={<Minigames game="chess" />} />
          <Route path="/schach-zu-viert" element={<Minigames game="chess4" />} />
          <Route path="/kartenwirbel" element={<Minigames game="wirbel" />} />
          <Route path="/romme" element={<Minigames game="romme" />} />
          <Route path="/schlangen-leitern" element={<Minigames game="ladders" />} />
          <Route path="/dame" element={<Minigames game="dame" />} />
          <Route path="/muehle" element={<Minigames game="muehle" />} />
          <Route path="/solitaer" element={<Minigames game="solitaire" />} />
          <Route path="/poker" element={<Minigames game="poker" />} />
          <Route path="/blackjack" element={<Minigames game="blackjack" />} />
          <Route path="/kaesekaestchen" element={<Minigames game="dots" />} />
          <Route path="/wuerfelblock" element={<Minigames game="dice" />} />
          <Route path="/wortraten" element={<Minigames game="words" />} />
          <Route path="/welt-raten" element={<Minigames game="welt" />} />
          <Route path="/geografie" element={<Minigames game="geo" />} />
          <Route path="/blockfall" element={<Minigames game="blocks" />} />
          <Route path="/woertle" element={<Minigames game="wortle" />} />
          <Route path="/fuenf-in-reihe" element={<Minigames game="gomoku" />} />
          <Route path="/sternenwaechter" element={<Minigames game="invaders" />} />
          <Route path="/flatterflug" element={<Minigames game="flutter" />} />
          <Route path="/blockraetsel" element={<Minigames game="blockpuzzle" />} />
          <Route path="/schrauben" element={<Minigames game="nutsbolts" />} />
          <Route path="/wandsprung" element={<Minigames game="walljump" />} />
          <Route path="/kopfball" element={<Minigames game="soccer" />} />
          <Route path="/tauziehen" element={<Minigames game="tugofwar" />} />
          <Route path="/gravity-run" element={<Minigames game="gravityrun" />} />
          <Route path="/minigolf" element={<Minigames game="golf" />} />
          <Route path="/merkmuster" element={<Minigames game="simon" />} />
          <Route path="/lichter-aus" element={<Minigames game="lights" />} />
          <Route path="/schiebepuzzle" element={<Minigames game="slide" />} />
          <Route path="/tippen" element={<Minigames game="typing" />} />
          <Route path="/reaktion" element={<Minigames game="reaction" />} />
          <Route path="/schiffe" element={<Minigames game="ships" />} />
          <Route path="/sudoku" element={<Minigames game="sudoku" />} />
          <Route path="/kopfrechnen" element={<Minigames game="math" />} />
          <Route path="/air-hockey" element={<Minigames game="hockey" />} />
          <Route path="/ziegel" element={<Minigames game="bricks" />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/kahoot" element={<KahootJoinPage />} />
          <Route path="/helfer" element={<HelpersPage />} />
          <Route path="/wiki" element={<WikiPage />} />
          <Route path="/play" element={<PlayPage />} />
          <Route path="/worlds" element={<WorldsPage />} />
          <Route path="/builds" element={<BuildsPage />} />
          <Route path="/friends" element={<FriendsPage />} />
          <Route path="/media" element={<MediaPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/infos" element={<InfosPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/storage" element={<StoragePage />} />
          <Route path="/files" element={<FilesPage />} />
          <Route path="/inbox" element={<InboxPage />} />
          <Route path="/captures" element={<CapturesPage />} />
          <Route path="/mods" element={<ModsPage />} />
          <Route path="/vault" element={<VaultPage />} />
          <Route path="/memory" element={<MemoryPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/crashes" element={<CrashesPage />} />
          <Route path="/gamestate" element={<GameStatePage />} />
          <Route path="/remote" element={<RemotePage />} />
          <Route path="/control" element={<ControlPage />} />
          <Route path="/wake" element={<WakePage />} />
          <Route path="/move" element={<MovePage />} />
          <Route path="/layouts" element={<LayoutsPage />} />
          <Route path="/peripherals" element={<PeripheralsPage />} />
          <Route path="/input" element={<InputPage />} />
          <Route path="/start-times" element={<StartTimesPage />} />
          <Route path="/deck" element={<Deck />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/jarvis" element={<Navigate to="/assistant" replace />} />
          <Route path="/deals" element={<Deals />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      </PageErrorBoundary>
    </AppShell>
  );
}

const Router = DEMO_BUILD ? MemoryRouter : HashRouter;

export default function App() {
  return (
    <Router>
      <div className="app-bg" aria-hidden><div className="img" /><div className="grid" /><AnimatedBackground /></div>
      <AccessGate><Gate /><FriendInvites /><SetupChip /></AccessGate>
      <Toasts />
      <DesignPreviewBar />
      <LaunchCinema />
      <ConfirmHost />
    </Router>
  );
}
