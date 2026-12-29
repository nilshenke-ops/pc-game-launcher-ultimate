using System.Diagnostics;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Pgl.Core.Infrastructure;
using Pgl.Core.Services;

namespace Pgl.Windows;

static class Program
{
    static TrayAppContext? _context;

    [STAThread]
    static int Main(string[] args)
    {
        // Second start with administrator rights (after the Windows question): only the firewall/network fix, then end.
        if (args.Contains("--allow-network")) { Application.EnableVisualStyles(); return WindowsNetworkAccess.RunFix(args); }
        if (args.Contains("--prepare-wake")) { Application.EnableVisualStyles(); return WindowsWakeFix.Run(); }
        // One companion per PC (all Windows sessions): two would fight for the same port.
        using var mutex = new Mutex(true, @"Global\PCGameLauncherUltimate.Companion", out var first);
        // "Deinstallieren" from Apps & Features (or from the app itself): a running companion is asked to end first.
        if (args.Contains("--uninstall"))
        {
            if (!first)
            {
                try { using var ev = EventWaitHandle.OpenExisting(@"Local\PCGameLauncherUltimate.Exit"); ev.Set(); } catch { /* not running in this session */ }
                try { first = mutex.WaitOne(TimeSpan.FromSeconds(30)); } catch (AbandonedMutexException) { first = true; }
                if (!first) { MessageBox.Show("Bitte zuerst Nexus Gaming Hub beenden (Symbol neben der Uhr → Beenden) und dann erneut deinstallieren.", "Nexus Gaming Hub", MessageBoxButtons.OK, MessageBoxIcon.Information); return 1; }
            }
            Application.EnableVisualStyles();
            return WindowsInstaller.RunUninstall(args.Contains("--quiet"), args.Contains("--remove-data"));
        }
        // After an update/rollback the previous process is still shutting down: wait for it instead of exiting.
        if (!first && args.Contains("--updated"))
        {
            try { first = mutex.WaitOne(TimeSpan.FromSeconds(30)); }
            catch (AbandonedMutexException) { first = true; }
        }
        if (!first)
        {
            // Already running: bring the existing window to front instead of starting twice.
            try { using var ev = EventWaitHandle.OpenExisting(@"Local\PCGameLauncherUltimate.Show"); ev.Set(); }
            catch
            {
                // Not in this Windows session: another user on this PC runs it.
                MessageBox.Show("Nexus Gaming Hub läuft bereits in einer anderen Windows-Sitzung (anderer Benutzer) auf diesem PC. Es kann nur einer gleichzeitig laufen.", "Nexus Gaming Hub", MessageBoxButtons.OK, MessageBoxIcon.Information);
            }
            return 0;
        }
        // The previous version is kept as "<exe>.old" so it can be restored (Updates → Vorherige Version, or tray menu).
        // Update guard: a new version that crashed twice before running stable goes back to the last stable one by itself.
        Guard = new UpdateGuard(new AppPaths());
        var installer = new SelfReplaceInstaller();
        if (Guard.OnStart(UpdateService.CurrentVersion, installer.CanRollback) == UpdateGuard.Decision.RollBack && installer.Rollback() == null)
            return 0; // the previous version is starting and takes over (it waits for this process to end)
        Microsoft.Win32.SystemEvents.SessionEnding += (_, _) => Guard.CleanExit(); // Windows shutdown is not a crash
        Application.SetHighDpiMode(HighDpiMode.PerMonitorV2);
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.ThreadException += (_, e) => Log.Error("ui", e.Exception.ToString());
        AppDomain.CurrentDomain.UnhandledException += (_, e) => Log.Error("app", e.ExceptionObject.ToString() ?? "");

        _context = new TrayAppContext(startMinimized: args.Contains("--minimized"));
        Application.Run(_context);
        return 0;
    }

    /// <summary>After an update the window comes back only if it was open before.</summary>
    public static bool WindowShown => _context?.WindowShown ?? true;
    public static void RequestExit() => _context?.Post(() => _context.ExitApp());
    /// <summary>Ends the app from a background thread or an RPC call (the UI thread does the work).</summary>
    public static void RequestExitFromAnyThread() => _context?.Post(() => _context.ExitApp());
    public static UpdateGuard Guard { get; private set; } = null!;
}

/// <summary>Owns the tray icon, the main window and the companion services for the whole app lifetime.</summary>
sealed class TrayAppContext : ApplicationContext
{
    readonly MainForm _form;
    readonly TrayIcon _tray;
    readonly CompanionServices _services;
    readonly WindowsOverlay _overlay;
    readonly WindowsDesktopIsland _island;
    readonly WindowsDesktopWidgets _desktopWidgets;
    readonly RemoteIndicator _remoteBar;
    readonly EventWaitHandle _showSignal = new(false, EventResetMode.AutoReset, @"Local\PCGameLauncherUltimate.Show");
    /// <summary>Set by an uninstall that was started from Apps &amp; Features while the app runs.</summary>
    readonly EventWaitHandle _exitSignal = new(false, EventResetMode.AutoReset, @"Local\PCGameLauncherUltimate.Exit");
    UiInvoker? _ui;
    public void Post(Action a) => _ui?.Post(a);
    bool _exiting;
    volatile bool _shown;
    bool OnScreen => _form.Visible && _form.WindowState != FormWindowState.Minimized;
    public bool WindowShown => _shown;
    [System.Runtime.InteropServices.StructLayout(System.Runtime.InteropServices.LayoutKind.Sequential)] struct LastInput { public uint Size; public uint Time; }
    [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool GetLastInputInfo(ref LastInput i);
    static TimeSpan SinceInput() { var i = new LastInput { Size = 8 }; return GetLastInputInfo(ref i) ? TimeSpan.FromMilliseconds(unchecked((uint)Environment.TickCount - i.Time)) : TimeSpan.Zero; }
    System.Threading.Timer? _stableTimer;

    public TrayAppContext(bool startMinimized)
    {
        _form = new MainForm();
        _ = _form.Handle; // creates the UI thread's synchronization context target
        var ui = new UiInvoker(_form);
        _ui = ui;
        TrayIcon? trayRef = null;
        var platform = new WindowsPlatform(ui, () => trayRef);
        ((WindowsAutostart)platform.Autostart).RepairMovedPath();
        _overlay = platform.OverlayWindows;
        _desktopWidgets = platform.DesktopWidgetWindows;
        _island = platform.IslandWindow;
        ProcessUsageService.IoOf = ProcessIo.Read; ProcessUsageService.OnlinePids = ProcessIo.Online;
        _services = new CompanionServices(platform, new AppPaths());
        _overlay.Corner = () => _services.Settings.Get().OverlayCorner;
        _services.Obs.RecordingChanged += (active, _) => _overlay.Recording = active;
        _remoteBar = new RemoteIndicator(ui, () => _services.Remote.End("Am PC beendet."));
        _services.Remote.Changed += info => _remoteBar.Show(info == null ? null : $"{info.Device} {(info.Control ? "steuert" : "sieht")} diesen PC");
        _tray = new TrayIcon(this, _services);
        trayRef = _tray;
        _form.Attach(_services, this);
        _form.Resize += (_, _) => _shown = OnScreen; _form.VisibleChanged += (_, _) => _shown = OnScreen;
        _services.Updates.InUse = () => _shown && SinceInput() < TimeSpan.FromMinutes(10);

        var settings = _services.Settings.Get();
        if (!(startMinimized && settings.StartMinimized)) _form.Show();
        _stableTimer = new System.Threading.Timer(_ => Program.Guard.MarkStable(UpdateService.CurrentVersion), null, UpdateGuard.StableAfter, Timeout.InfiniteTimeSpan);

        new Thread(() =>
        {
            _exitSignal.WaitOne();
            if (!_exiting) ui.Post(() => ExitApp());
        }) { IsBackground = true, Name = "exit-signal" }.Start();
        new Thread(() =>
        {
            while (true)
            {
                _showSignal.WaitOne();
                if (_exiting) return;
                ui.Post(() => ShowWindow());
            }
        }) { IsBackground = true, Name = "show-signal" }.Start();

        _ = StartAsync();
    }

    async Task StartAsync()
    {
        await _services.StartAsync();
        _tray.Update();
        await _form.LoadUiAsync();
        // The overlay uses the same WebView2 environment and the same per-launch admin token as the main window.
        _overlay.Environment = _form.WebEnvironment;
        _overlay.Origin = $"http://127.0.0.1:{_services.Web.Port}";
        _overlay.AdminToken = _services.Rpc.AdminToken;
        _desktopWidgets.Ready(_form.WebEnvironment, _overlay.Origin, _services.Rpc.AdminToken);
        _island.Ready(_form.WebEnvironment, _overlay.Origin, _services.Rpc.AdminToken);
        _services.UpdateIsland();
        if (_services.Web.StartError != null)
            MessageBox.Show(_services.Web.StartError, "Nexus Gaming Hub – Webserver", MessageBoxButtons.OK, MessageBoxIcon.Warning);
    }

    public string LocalUrl(string hash = "") => $"http://127.0.0.1:{_services.Web.Port}/{hash}";

    public void ShowWindow(string? hash = null)
    {
        if (!_form.Visible) _form.Show();
        if (_form.WindowState == FormWindowState.Minimized) _form.WindowState = FormWindowState.Normal;
        _form.Activate();
        _form.BringToFront();
        if (hash != null) _form.Navigate(hash);
    }

    public void OpenInBrowser()
    {
        // The admin token is passed in the URL fragment, which browsers never send to a server.
        Process.Start(new ProcessStartInfo(LocalUrl("#admin=" + _services.Rpc.AdminToken)) { UseShellExecute = true })?.Dispose();
    }

    public bool KeepInTray => !_exiting && _services.Settings.Get().KeepRunningInTray;
    public bool Exiting => _exiting;
    public void HintRunningInTray() => _tray.HintRunningInTray();

    public async void ExitApp()
    {
        if (_exiting) return;
        _exiting = true;
        _stableTimer?.Dispose();
        Program.Guard.CleanExit();
        _showSignal.Set();
        _tray.Dispose();
        _form.Hide();
        try { _overlay.Dispose(); } catch { }
        try { _desktopWidgets.Dispose(); } catch { }
        try { _island.Dispose(); } catch { }
        try { _remoteBar.Dispose(); } catch { }
        try { await _services.DisposeAsync().AsTask().WaitAsync(TimeSpan.FromSeconds(5)); } catch { }
        _form.Close();
        ExitThread();
    }
}

sealed class TrayIcon : IDisposable
{
    readonly NotifyIcon _icon;
    readonly TrayAppContext _app;
    readonly CompanionServices _s;
    readonly ToolStripMenuItem _status = new("Startet…") { Enabled = false };
    bool _hintShown;

    public TrayIcon(TrayAppContext app, CompanionServices s)
    {
        _app = app; _s = s;
        var menu = new ContextMenuStrip();
        menu.Items.Add(_status);
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add("Öffnen", null, (_, _) => _app.ShowWindow());
        menu.Items.Add("Im Browser öffnen", null, (_, _) => _app.OpenInBrowser());
        menu.Items.Add("Gerät koppeln…", null, (_, _) => _app.ShowWindow("#/pair"));
        menu.Items.Add("Relay trennen / verbinden", null, async (_, _) =>
        {
            var set = _s.Settings.Get();
            if (string.IsNullOrWhiteSpace(set.RelayUrl) || string.IsNullOrWhiteSpace(set.RelayCompanionId))
            {
                MessageBox.Show("Es ist noch kein Relay eingerichtet. Einstellungen → Verbindung → Relay.", "Nexus Gaming Hub", MessageBoxButtons.OK, MessageBoxIcon.Information);
                return;
            }
            _s.Settings.SaveSecurity(new SettingsService.SecurityUpdate { RelayEnabled = !set.RelayEnabled }, _s.Platform.Secrets);
            await Task.Delay(300);
            Update();
        });
        menu.Items.Add("Datenordner öffnen", null, (_, _) => _s.Platform.Desktop.OpenFolder(_s.Paths.DataDir));
        // Works even if the new version's window does not load: tray → back to the previous version.
        var rollback = new ToolStripMenuItem("Vorherige Version wiederherstellen…", null, (_, _) =>
        {
            if (MessageBox.Show("Zur vorherigen Version zurückkehren? Der Begleiter startet neu. Einstellungen und Listen bleiben erhalten.", "Nexus Gaming Hub", MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return;
            if (_s.Updates.Rollback() is { } err) MessageBox.Show(err, "Nexus Gaming Hub", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        });
        menu.Items.Add(rollback);
        menu.Opening += (_, _) => rollback.Visible = _s.Platform.UpdateInstaller.CanRollback;
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add("Beenden", null, (_, _) => _app.ExitApp());
        menu.Opening += (_, _) => Update();
        using var stream = typeof(TrayIcon).Assembly.GetManifestResourceStream("app.ico");
        _icon = new NotifyIcon
        {
            Icon = stream != null ? new Icon(stream) : SystemIcons.Application,
            Text = "Nexus Gaming Hub",
            ContextMenuStrip = menu,
            Visible = true,
        };
        _icon.DoubleClick += (_, _) => _app.ShowWindow();
        _icon.BalloonTipClicked += (_, _) => _app.ShowWindow();
    }

    public void Update()
    {
        var clients = _s.Rpc.Sessions.Count(x => x.Authenticated && !x.IsLocalAdmin);
        var relay = _s.Relay.State switch { "connected" => "Relay verbunden", "disabled" => "Relay aus", _ => "Relay: " + _s.Relay.State };
        _status.Text = _s.Web.StartError != null ? "Webserver-Fehler" : $"Bereit · {clients} Gerät(e) · {relay}";
        var text = $"Nexus Gaming Hub · {clients} Gerät(e)";
        _icon.Text = text.Length > 63 ? text[..63] : text;
    }

    public void Balloon(string title, string message)
    {
        _icon.BalloonTipTitle = title;
        _icon.BalloonTipText = string.IsNullOrEmpty(message) ? " " : message;
        _icon.ShowBalloonTip(5000);
    }

    public void PairingRequest(string device)
    {
        Balloon("Kopplungsanfrage", $"„{device}“ möchte sich verbinden. Bitte im Companion bestätigen oder ablehnen.");
        _app.ShowWindow("#/pair");
    }

    public void HintRunningInTray()
    {
        if (_hintShown) return;
        _hintShown = true;
        Balloon("Läuft im Hintergrund weiter", "Der Companion ist weiter erreichbar. Beenden über das Symbol im Infobereich.");
    }

    public void Dispose() { _icon.Visible = false; _icon.Dispose(); }
}

sealed class MainForm : Form
{
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int value, int size);

    WebView2? _web;
    CompanionServices? _s;
    public CoreWebView2Environment? WebEnvironment { get; private set; }
    TrayAppContext? _app;
    readonly Panel _fallback = new() { Dock = DockStyle.Fill, Visible = false, BackColor = Color.FromArgb(10, 14, 26) };
    readonly Label _fallbackText = new() { Dock = DockStyle.Top, Height = 140, ForeColor = Color.Gainsboro, Font = new Font("Segoe UI", 11f), Padding = new Padding(24) };
    readonly HiddenRelease _release;
    string _origin = "";
    /// <summary>Where the page was when its browser engine was released (hidden for long) – it opens there again.</summary>
    string? _resumeUrl;
    /// <summary>A page asked for (tray menu, pairing request) while the browser engine was not there yet.</summary>
    string? _pendingHash;
    bool _creating;

    public MainForm()
    {
        Text = "Nexus Gaming Hub";
        Size = new Size(1320, 860);
        MinimumSize = new Size(820, 560);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(10, 14, 26);
        using (var stream = typeof(MainForm).Assembly.GetManifestResourceStream("app.ico")) if (stream != null) Icon = new Icon(stream);
        var buttons = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 60, Padding = new Padding(20, 0, 0, 0) };
        buttons.Controls.Add(MakeButton("Im Browser öffnen", () => _app?.OpenInBrowser()));
        buttons.Controls.Add(MakeButton("WebView2-Runtime herunterladen", () =>
            Process.Start(new ProcessStartInfo("https://developer.microsoft.com/microsoft-edge/webview2/") { UseShellExecute = true })?.Dispose()));
        _fallback.Controls.Add(buttons);
        _fallback.Controls.Add(_fallbackText);
        Controls.Add(_fallback);
        _release = new HiddenRelease(ReleaseWeb);
    }

    static Button MakeButton(string text, Action click)
    {
        var b = new Button { Text = text, AutoSize = true, Padding = new Padding(10, 6, 10, 6), FlatStyle = FlatStyle.Flat, ForeColor = Color.White, BackColor = Color.FromArgb(14, 116, 144), Margin = new Padding(0, 10, 12, 0) };
        b.Click += (_, _) => click();
        return b;
    }

    protected override void OnHandleCreated(EventArgs e)
    {
        base.OnHandleCreated(e);
        int dark = 1;
        try { DwmSetWindowAttribute(Handle, 20, ref dark, sizeof(int)); } catch { }
    }

    public void Attach(CompanionServices s, TrayAppContext app) { _s = s; _app = app; }

    public async Task LoadUiAsync()
    {
        if (_s == null || _app == null) return;
        if (_s.Web.StartError != null) { ShowFallback("Der eingebaute Webserver konnte nicht starten:\n" + _s.Web.StartError); return; }
        try
        {
            var dataDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "PCGameLauncherUltimate", "WebView2");
            var env = await CoreWebView2Environment.CreateAsync(null, dataDir);
            WebEnvironment = env;
            _origin = $"http://127.0.0.1:{_s.Web.Port}";
            await CreateWebAsync(_origin + "/");
            // Started into the tray: the page loads as before (first sync), and is released if the window stays hidden.
            if (!Visible) _release.Arm();
        }
        catch (WebView2RuntimeNotFoundException)
        {
            ShowFallback("Für die eingebaute Oberfläche wird die Microsoft Edge WebView2-Runtime benötigt (bei Windows 11 vorinstalliert).\nDer Companion läuft trotzdem – du kannst die Oberfläche im Browser öffnen.");
        }
        catch (Exception ex)
        {
            Log.Error("ui", "WebView2 konnte nicht starten: " + ex.Message);
            ShowFallback("Die eingebaute Oberfläche konnte nicht starten: " + ex.Message + "\nDer Companion läuft trotzdem – du kannst die Oberfläche im Browser öffnen.");
        }
    }

    /// <summary>Creates the browser engine of the window and opens <paramref name="url"/> (the app's own address).</summary>
    async Task CreateWebAsync(string url)
    {
        if (_s == null || WebEnvironment == null) return;
        var web = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(10, 14, 26) };
        _web = web;
        Controls.Add(web);
        web.BringToFront();
        await web.EnsureCoreWebView2Async(WebEnvironment);
        if (_web != web) return; // released again while starting
        var core = web.CoreWebView2;
        var origin = _origin;
        core.Settings.AreDevToolsEnabled = false;
        core.Settings.IsStatusBarEnabled = false;
        core.Settings.AreDefaultScriptDialogsEnabled = true;
        // The per-launch admin token is injected only into the companion's own origin.
        await core.AddScriptToExecuteOnDocumentCreatedAsync($"if (location.origin === '{origin}') {{ window.__PGL_ADMIN__ = '{_s.Rpc.AdminToken}'; window.__PGL_EMBEDDED__ = true; }}");
        core.NavigationStarting += (_, e) =>
        {
            if (e.Uri.StartsWith(origin + "/", StringComparison.OrdinalIgnoreCase) || e.Uri == origin) return;
            e.Cancel = true;
            OpenExternal(e.Uri);
        };
        core.NewWindowRequested += (_, e) => { e.Handled = true; OpenExternal(e.Uri); };
        // A page asked for meanwhile wins over the remembered one.
        if (_pendingHash != null) { url = origin + "/" + _pendingHash; _pendingHash = null; }
        core.Navigate(url);
    }

    static void OpenExternal(string uri)
    {
        if (Uri.TryCreate(uri, UriKind.Absolute, out var u) && u.Scheme is "https" or "http")
            Process.Start(new ProcessStartInfo(u.ToString()) { UseShellExecute = true })?.Dispose();
    }

    void ShowFallback(string text)
    {
        _fallbackText.Text = text;
        _fallback.Visible = true;
        _fallback.BringToFront();
    }

    // Hidden in the tray or minimized (typical while gaming): the browser engine is suspended and gives memory back,
    // so it uses no CPU at all. It continues where it was as soon as the window is shown again. Hidden for longer than
    // HiddenRelease.After it is closed completely (ReleaseWeb) and built anew at the same page when the window opens.
    protected override void OnVisibleChanged(EventArgs e) { base.OnVisibleChanged(e); _ = WebActive(Visible && WindowState != FormWindowState.Minimized); }
    protected override void OnResize(EventArgs e) { base.OnResize(e); _ = WebActive(Visible && WindowState != FormWindowState.Minimized); }

    bool _webActive = true;
    async Task WebActive(bool active)
    {
        if (active) _release.Cancel(); else if (_web != null) _release.Arm();
        if (active && _web == null && _resumeUrl != null) { await RecreateWebAsync(); return; }
        if (_web?.CoreWebView2 is not { } core || active == _webActive) return;
        _webActive = active;
        try
        {
            if (active)
            {
                _web.Visible = true;
                if (core.IsSuspended) core.Resume();
                core.MemoryUsageTargetLevel = CoreWebView2MemoryUsageTargetLevel.Normal;
            }
            else
            {
                _web.Visible = false; // suspending needs an invisible WebView
                core.MemoryUsageTargetLevel = CoreWebView2MemoryUsageTargetLevel.Low;
                await core.TrySuspendAsync();
            }
        }
        catch (Exception ex) { Log.Warn("ui", "WebView2 ruhen/aufwecken: " + ex.Message); }
    }

    public void Navigate(string hash)
    {
        var safe = new string(hash.Where(c => char.IsLetterOrDigit(c) || c is '#' or '/' or '-').ToArray());
        if (_web?.CoreWebView2 == null) { _pendingHash = safe; return; } // opens there as soon as the page is (re)built
        _ = _web.CoreWebView2.ExecuteScriptAsync($"location.hash = '{safe}';");
    }

    /// <summary>
    /// Hidden for <see cref="HiddenRelease.After"/>: the browser engine is closed completely (memory and its processes go back to
    /// Windows). The address of the page is kept; showing the window builds it anew there – settings and lists come from the
    /// companion, so nothing is lost. Not while the page plays sound (e.g. music or a soundboard preview); then it is tried later.
    /// </summary>
    bool ReleaseWeb()
    {
        if (_web == null || _creating || (Visible && WindowState != FormWindowState.Minimized)) return true;
        if (_web.CoreWebView2 is not { } core) return false; // still starting
        try { if (core.IsDocumentPlayingAudio) return false; } catch { /* treat as silent */ }
        var url = core.Source;
        _resumeUrl = url.StartsWith(_origin + "/", StringComparison.OrdinalIgnoreCase) ? url : _origin + "/";
        var web = _web;
        _web = null;
        _webActive = false;
        Controls.Remove(web);
        web.Dispose();
        Log.Info("ui", "Hauptfenster länger versteckt: Oberfläche freigegeben (wird beim Öffnen neu geladen).");
        return true;
    }

    async Task RecreateWebAsync()
    {
        if (_creating || _resumeUrl == null) return;
        _creating = true;
        try
        {
            await CreateWebAsync(_resumeUrl);
            _resumeUrl = null;
            _webActive = true;
        }
        catch (Exception ex)
        {
            Log.Error("ui", "Oberfläche konnte nicht neu starten: " + ex.Message);
            ShowFallback("Die eingebaute Oberfläche konnte nicht neu starten: " + ex.Message + "\nDer Companion läuft trotzdem – du kannst die Oberfläche im Browser öffnen.");
        }
        finally { _creating = false; }
        // Hidden again while it was being built: the usual pause applies.
        if (!(Visible && WindowState != FormWindowState.Minimized)) _ = WebActive(false);
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing) _release.Dispose();
        base.Dispose(disposing);
    }

    protected override void OnFormClosing(FormClosingEventArgs e)
    {
        if (e.CloseReason == CloseReason.UserClosing && _app != null && _app.KeepInTray)
        {
            e.Cancel = true;
            Hide();
            _app.HintRunningInTray();
            return;
        }
        if (e.CloseReason == CloseReason.UserClosing && _app != null && !_app.Exiting) { e.Cancel = true; _app.ExitApp(); return; }
        base.OnFormClosing(e);
    }
}
