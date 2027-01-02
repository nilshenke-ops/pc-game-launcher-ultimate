using Pgl.Core.Api;
using Pgl.Core.Hosting;
using Pgl.Core.Infrastructure;
using Pgl.Core.Models;
using Pgl.Core.Platform;
using Pgl.Core.Rpc;
using Pgl.Core.Security;

namespace Pgl.Core.Services;

/// <summary>Composition root: creates all services, wires their events and starts the servers.</summary>
public sealed class CompanionServices : IAsyncDisposable
{
    public AppPaths Paths { get; }
    public IPlatform Platform { get; }
    public DateTime StartedAt { get; } = DateTime.UtcNow;
    public RpcServer Rpc { get; }
    public DeviceStore Devices { get; }
    public PairingService Pairing { get; }
    public SettingsService Settings { get; }
    public NotificationCenter Notifications { get; }
    public PowerService Power { get; }
    public SaveVaultService Vault { get; }
    public InventoryService Inventory { get; }
    public WakeService Wake { get; } = new();
    public CrashReportService Crashes { get; }
    public PrivacyService Privacy { get; }
    public RemoteService Remote { get; }
    /// <summary>Beat/loudness of the PC's sound for the island – listens only while the island is shown.</summary>
    public MusicActivity Music { get; }
    public MoveService Moves { get; }
    public GameStateService GameState { get; }
    public LibraryService Library { get; }
    public HistoryService History { get; }
    public SessionTracker Sessions { get; }
    public ProfileService Profiles { get; }
    public ActionRunner Runner { get; } = new();
    public RunTracker Runs { get; }
    public CompatService Compat { get; }
    public WebPushService Push { get; }
    public ModService Mods { get; }
    public WindowLayoutService Layouts { get; }
    public InputRemapService Input { get; }
    public DesignAccountService DesignAccounts { get; }
    public RgbService Rgb { get; }
    public QuickActionService QuickActions { get; }
    public AutomationEngine Automations { get; }
    public HotkeyService Hotkeys { get; }
    public AudioService Audio { get; }
    public SoundboardService Soundboard { get; }
    public MonitorService Monitor { get; }
    public LanAddressWatch LanAddress { get; }
    public StableAddress Stable { get; }
    public MdnsResponder Mdns { get; private set; }
    Timer? _stableTimer;
    Timer? _scheduleTimer;
    /// <summary>PC values with the user's switches applied (switched-off values are not measured).</summary>
    public IMetricsSource Metrics { get; }
    public ProcessUsageService ProcessUsage { get; } = new();
    public NetworkDiagnostics Network { get; }
    public UpdateService Updates { get; }
    public PluginService Plugins { get; }
    public PerformanceRecorder Perf { get; }
    public FpsService Fps { get; }
    public NetworkMonitor NetMonitor { get; }
    public StorageService Storage { get; }
    public TransferService Transfer { get; }
    public ShareService Shares { get; }
    public CaptureLibraryService Captures { get; }
    public GamePassService GamePass { get; }
    public CoverService Covers { get; }
    public SteamService Steam { get; }
    public LauncherService Launchers { get; }
    public ObsService Obs { get; }
    public CaptureService Capture { get; }
    public CustomWidgetService Widgets { get; }
    public DeckService Decks { get; }
    public CalendarService Calendar { get; }
    public JournalService Journal { get; }
    public Assistant.MemoryVault Memory { get; }
    public ServerQueryService Servers { get; } = new();
    public ActivityService Activity { get; }
    public InboxService Inbox { get; }
    public CloudSyncService CloudSync { get; }
    public BackupService Backup { get; }
    public QuestService Quests { get; }
    public DealService Deals { get; }
    public NewsService News { get; }
    public OwnGamesService OwnGames { get; }
    public MailService Mail { get; }
    public ResearchService Research { get; }
    public KeyforsteamService Keyforsteam { get; }
    /// <summary>Reads the price of a product from a shop page (Christmas wish list) – see PriceLookupService for the safety rules.</summary>
    public PriceLookupService PriceLookup { get; } = new();
    public SteamAchievementsService SteamAchievements { get; }
    /// <summary>Play time (Steam, measured sessions) and average durations (IGDB) for "Wie lange brauche ich noch?".</summary>
    public PlaytimeService Playtime { get; }
    public GameModePrograms GameModePrograms { get; }
    public Assistant.AssistantService Assistant { get; }
    /// <summary>JARVIS' voice through ElevenLabs (off until switched on; key only at the PC).</summary>
    public Assistant.VoiceService Voice { get; }
    public Assistant.StudioVoice Studio { get; }
    /// <summary>JARVIS control centre: plans, diagnoses with real values, runs confirmed steps, keeps the task history (3.59).</summary>
    public Assistant.JarvisAgent Agent { get; }
    public DownloadWatchService Downloads { get; }
    public NetSpeedService NetSpeed { get; } = new();
    Timer? _downloadsDone; int _downloadsBusy;
    bool DownloadsTurn() => Interlocked.Exchange(ref _downloadsBusy, 1) == 0;
    public DownloadsNow DownloadsNow { get; private set; } = null!;
    public RelayClient Relay { get; }
    /// <summary>Outbound connection to the cloud account's link: the account's devices reach this PC through it from anywhere (no open port).</summary>
    public RelayClient CloudLink { get; }
    /// <summary>Outbound cloud link without an account: paired devices reach this PC through it from anywhere (see PcLinkService).</summary>
    public RelayClient PcLink { get; }
    /// <summary>Direct connections of phones in the same Wi-Fi and account.</summary>
    public LanLink Lan { get; }
    public PcLinkService PcLinkIds { get; }
    /// <summary>Wrong answers to the account login (pairing.account) per address.</summary>
    public RateLimiter AccountPairLimiter { get; } = new(8, TimeSpan.FromMinutes(5));
    public WebHost Web { get; }

    public CompanionServices(IPlatform platform, AppPaths paths, WebAssets? assets = null)
    {
        Paths = paths;
        Platform = platform;
        Log.Init(paths.LogsDir);
        Log.CleanupOldFiles();

        Devices = new DeviceStore(paths, platform.Secrets);
        Rpc = new RpcServer(Devices);
        Pairing = new PairingService(Devices);
        Settings = new SettingsService(paths, Rpc);
        Notifications = new NotificationCenter(Rpc, Settings, paths);
        Power = new PowerService(platform.Power, Rpc, Notifications);
        Library = new LibraryService(paths, platform, Rpc);
        History = new HistoryService(paths, Settings, Rpc);
        Sessions = new SessionTracker(Library, platform.Processes, Settings);
        Profiles = new ProfileService(paths, Rpc);
        QuickActions = new QuickActionService(paths, Rpc);
        Automations = new AutomationEngine(paths, Rpc, Runner);
        Hotkeys = new HotkeyService(paths, platform.Hotkeys, Rpc);
        Audio = new AudioService(paths, platform.Audio, Rpc);
        Soundboard = new SoundboardService(paths, Audio, Rpc);
        Metrics = new SwitchedMetrics(platform.Metrics, () => Settings.Get().Metrics ?? new());
        Metrics.Apply(Settings.Get().Metrics ?? new());
        Monitor = new MonitorService(Metrics, Rpc);
        Downloads = new DownloadWatchService(
            (name, size) => Notifications.Push("download-" + name, Severity.Info, "Download fertig: " + name, $"{size / 1048576.0:0.#} MB im Downloads-Ordner."),
            () => Settings.Get().DownloadNotices);
        Relay = new RelayClient(Rpc);
        CloudLink = new RelayClient(Rpc, "cloudlink");
        PcLink = new RelayClient(Rpc, "pclink");
        Lan = new LanLink(Rpc) { LastSeen = () => Rpc.Devices.List().OrderByDescending(d => d.LastSeenAt).Select(d => d.LastIp ?? "") };
        System.Net.NetworkInformation.NetworkChange.NetworkAddressChanged += (_, _) => Lan.Hurry();   // cable in, other Wi-Fi, back from sleep
        PcLinkIds = new PcLinkService(paths, platform.Secrets);
        Web = new WebHost(this, assets);
        Network = new NetworkDiagnostics(Relay.Status, Settings.Get, Web.LanUrls);
        Updates = new UpdateService(paths, Settings.Get, platform.UpdateInstaller, Rpc);
        Updates.Failed += message => { _ = Automations.Fire(TriggerType.UpdateFailed, null); };
        if (new UpdateGuard(paths).TakeRollbackNote(UpdateService.CurrentVersion) is { } rb)
            Notifications.Push("update-rolled-back", Severity.Warning, $"Update {rb.from} automatisch zurückgesetzt",
                $"Version {rb.from} ist zweimal kurz nach dem Start abgestürzt. Der Begleiter läuft wieder mit Version {UpdateService.CurrentVersion}. Fehlerdetails: Diagnose → Protokoll.", "/updates");
        LanAddress = new LanAddressWatch(paths, () => Settings.Get().LanAccess ? NetworkDiagnostics.LocalIPv4() : Array.Empty<string>(), () => Devices.List().Count > 0);
        LanAddress.Changed = (old, now) => LanChanged(old, now);
        void LanChanged(IReadOnlyList<string> old, IReadOnlyList<string> now)
        {
            // New Wi-Fi address: the fixed name follows by itself (new announcement on the new network).
            Mdns.Dispose(); Mdns = NewMdns(); if (Settings.Get().LanAccess) Mdns.Start();
            if (Mdns.Running) return; // devices find the PC under its fixed name – no warning needed
            Notifications.Push("lan-address-changed", Severity.Warning, "WLAN-Adresse des PCs hat sich geändert",
            $"Neu: {string.Join(", ", now.Select(a => $"{a}:{Settings.Get().Port}"))} (vorher {string.Join(", ", old)}). Handys, die die alte Adresse gespeichert haben, finden den PC nicht mehr. " +
            "Einmal den QR-Code unter „Gerät koppeln“ neu scannen. Der feste Name im WLAN war nicht verfügbar (Diagnose → „Feste Adresse“ zeigt den Grund).", "/pair");
        }
        Mdns = NewMdns();
        Stable = new StableAddress(() => Settings.Get().LanAccess ? NetworkDiagnostics.LocalIPv4() : Array.Empty<string>(), isThisCompanion: IsThisCompanion);
        RequestOrigin.OwnHost = h => Stable.IsOwnHost(h) || (Mdns.Running && h.Equals(Mdns.Name, StringComparison.OrdinalIgnoreCase));
        Stable.Changed += () => Rpc.Changed("pairing");
        Updates.Available += m => Notifications.Push("update-available", Severity.Info, $"Update {m.Version} verfügbar", "Updates & Versionen: Änderungen ansehen, herunterladen und installieren. Es wird nie automatisch installiert.", "/updates");
        Plugins = new PluginService(paths, Rpc, Settings.Get);
        Perf = new PerformanceRecorder(Metrics, () => Settings.Get().RecordSessionPerf && Settings.Get().HistoryEnabled);
        NetMonitor = new NetworkMonitor(Rpc, () => Settings.Get().PingTargets);
        Fps = new FpsService(platform.FrameCapture, paths, () => Settings.Get().FpsAuto);
        if (platform.GpuProcesses.Supported) ProcessUsage.Gpu = ct => platform.GpuProcesses.ReadAsync(ct);
        Fps.SessionLoad = id => { var (c, g) = Perf.Peek(id); return (c, g, null, null); };
        Fps.Saved += s => Rpc.Changed("fps");
        Monitor.Fps = () => Fps.Live();
        Monitor.Net = () => NetSpeed.Sample();
        DownloadsNow = new DownloadsNow(SteamDetector.DefaultRoots, EpicDetector.DefaultManifestDir, DownloadWatchService.DefaultFolder, () => NetSpeed.Sample()?.DownBps) { Extra = platform.ActiveDownloads };
        _downloadsDone = new Timer(_ =>
        {
            if (!Settings.Get().DownloadNotices || !DownloadsTurn()) return;
            try { foreach (var name in DownloadsNow.Finished()) Notifications.Push("download-steam-" + name, Severity.Info, "Download fertig: " + name, "Das Spiel ist in Steam bereit.", "/library"); }
            catch (Exception ex) { Log.Warn("downloads", ex.Message); } finally { Interlocked.Exchange(ref _downloadsBusy, 0); }
        }, null, TimeSpan.FromSeconds(40), TimeSpan.FromSeconds(20));
        Monitor.Disks = () => platform.DiskActivity.Supported ? platform.DiskActivity.Read() : null;
        Storage = new StorageService(paths, Library, platform, Rpc);
        Transfer = new TransferService(paths, platform, Rpc, Notifications, Settings.Get);
        Shares = new ShareService(paths, Transfer, Rpc, Settings.Get, (title, text) => Notifications.Push("share:" + title, Severity.Info, title, text, "/files"));
        try { Transfer.CleanOld(Settings.Get().ShelfCleanDays); } catch { /* best effort */ }
        Captures = new CaptureLibraryService(paths, Library, platform, Rpc);
        Runs = new RunTracker(Runner, Rpc, StepLabel);
        Compat = new CompatService(paths, Metrics, Library);
        Push = new WebPushService(paths, platform.Secrets, id => Devices.Get(id) != null);
        Mods = new ModService(paths, Library, Transfer, id => Sessions.Running().Any(r => r.itemId == id), Rpc);
        Vault = new SaveVaultService(paths, Library, id => Sessions.Running().Any(r => r.itemId == id), Rpc);
        Inventory = new InventoryService(platform, Audio);
        Crashes = new CrashReportService(paths, platform, Library, () => History.Export(), () => Profiles.Get(), RecentChanges, Rpc);
        Privacy = new PrivacyService(paths, platform.Audio, Audio, () => Soundboard.StopAll(), Rpc)
        {
            PauseOthers = keep => Rpc.PauseDevices(d => d.Id != keep, "Der PC ist im Datenschutzmodus – dieses Gerät ist bis zum Ausschalten pausiert. Die Kopplung bleibt bestehen."),
        };
        Rpc.LoginBlocked = Privacy.Blocks;
        Music = new MusicActivity(platform.AudioLoopback, d => Rpc.Broadcast("island.audio", d, Permissions.Local));
        Remote = new RemoteService(paths, platform.Screen, platform.RemoteInput, Rpc, Rpc.SendToAsync, audio: platform.AudioLoopback)
        {
            Notify = (key, title, text) => Notifications.Push(key, Severity.Warning, title, text, "/remote"),
            Blocked = Privacy.BlocksRemote,
        };
        Privacy.EndRemote = Remote.End;
        Moves = new MoveService(paths, Library, SteamDetector.DefaultRoots, id => Sessions.Running().Any(r => r.itemId == id),
            () => platform.Processes.Snapshot().Any(p => string.Equals(p.Name, "steam", StringComparison.OrdinalIgnoreCase) || string.Equals(p.Name, "steam.exe", StringComparison.OrdinalIgnoreCase)), Rpc);
        Rpc.Closed += Remote.Closed;
        Rpc.Closed += Shares.Closed;
        Notifications.Suppressed = Privacy.Quiet;
        GameState = new GameStateService(paths, platform, Library, Vault, Mods, () => Profiles.Get(), () => Plugins.Versions(), id => Sessions.Running().Any(r => r.itemId == id), Rpc);
        Layouts = new WindowLayoutService(paths, platform.WindowManager, Rpc);
        Rgb = new RgbService(paths);
        Input = new InputRemapService(paths, platform.InputHook, Rpc);
        DesignAccounts = new DesignAccountService(paths);
        Notifications.Created += Push.OnNotification;
        Updates.CreateRestorePoint = name =>
        {
            try { return Path.GetFileName(Backup.CreateZip(includeSounds: false, Path.Combine(paths.BackupsDir, $"{name}-{DateTime.Now:yyyyMMdd-HHmmss}.zip"))); }
            catch (Exception ex) { Log.Warn("updates", "Wiederherstellungspunkt nicht erstellt: " + ex.Message); return null; }
        };
        Backup = new BackupService(paths, this);
        GamePass = new GamePassService(paths, Library, platform, Settings.Get, Rpc);
        Covers = new CoverService(Library, Settings.Get);
        Steam = new SteamService(paths, Library, platform, Settings, Rpc);
        Obs = new ObsService(Settings.Get, platform.Secrets, Rpc);
        Widgets = new CustomWidgetService(paths, Rpc);
        Decks = new DeckService(paths, Rpc);
        Calendar = new CalendarService(paths, Rpc, Notifications);
        Journal = new JournalService(paths, Rpc);
        Inbox = new InboxService(paths, Rpc, platform.Launcher);
        // The cloud copy of this PC's data: read with the rights of a paired device (never "local"), so whatever is only allowed at the PC
        // itself stays at the PC – also for changes that come from the cloud.
        var cloudSession = new RpcSession
        {
            Channel = new InternalChannel("internal-cloud", "cloud"),
            Device = new PairedDevice { Id = "cloud", Name = "Cloud-Konto" },
            Permissions = new HashSet<string> { Security.Permissions.View, Security.Permissions.Launch, Security.Permissions.Manage },
        };
        Wake.Autostart = () => platform.Autostart.Supported ? platform.Autostart.IsEnabled() : null;
        CloudSync = new CloudSyncService(paths, platform.Secrets, (m, p) => Rpc.InvokeInternalAsync(m, cloudSession, p), () => Settings.Get().PcName ?? Environment.MachineName, Rpc);
        // What the account owner set up once (memory folder and rules, AI keys) is applied here with the PC's own rights – no second set-up at the PC.
        CloudSync.AccountSettings = (accMethod, acc) =>
        {
            string? AccStr(string n) => acc.TryGetProperty(n, out var accV) && accV.ValueKind == System.Text.Json.JsonValueKind.String ? accV.GetString() : null;
            bool? AccBool(string n) => acc.TryGetProperty(n, out var accB) && accB.ValueKind is System.Text.Json.JsonValueKind.True or System.Text.Json.JsonValueKind.False ? accB.GetBoolean() : null;
            if (accMethod == "memory.configure") Memory.Configure(AccStr("path"), AccBool("enabled"), AccBool("writeEnabled"), AccBool("deleteEnabled"), AccStr("auto"), true);
            else Assistant.AiSet(AccStr("provider") ?? throw new RpcException("invalid-params", "Anbieter fehlt."), AccBool("enabled"), AccStr("key"), AccBool("attested"), AccBool("consent"), true);
            return Task.CompletedTask;
        };
        CloudSync.LinkStatus = () => new { enabled = Settings.Get().CloudLink, state = CloudLink.State, lastError = CloudLink.LastError, connectedAt = CloudLink.ConnectedAt };
        CloudLink.StateChanged += _ => Rpc.Changed("cloud");
        Rpc.TopicChanged += CloudSync.Changed;
        Rpc.TopicChanged += topic => { if (topic == "cloud") { ApplyCloudLink(); ApplyPcLink(); ApplyLanLink(); } };
        Activity = new ActivityService(paths, Rpc, () => Sessions.Running().Select(r => (r.itemId, Library.Get(r.itemId)?.Name ?? "?", r.since)).ToList());
        Capture = new CaptureService(Settings.Get, Settings, Obs, platform) { OwnHotkeys = () => Hotkeys.List().Where(h => h.Enabled).Select(h => h.Keys) };
        Launchers = new LauncherService(Library, platform, Settings, Rpc) { CoverByName = name => Covers.FindByNameAsync(name) };
        Quests = new QuestService(paths, () => History.Export().Sessions, id => Library.Get(id)?.Name, Rpc);
        string[] defaultProfiles = { "prof_general", "prof_competitive", "prof_streaming", "prof_quiet" };
        Quests.Launcher = () => new LauncherCounts(
            Profiles.Get().Profiles.Count(p => !defaultProfiles.Contains(p.Id)), Devices.List().Count,
            Automations.List().Count(r => !(r.Trigger == TriggerType.AudioDeviceMissing && r.Name == "Warnung bei fehlendem Audiogerät")),
            QuickActions.List().Count, Library.List().Count(i => i.Backlog == "completed"), Soundboard.Get().Sounds.Count,
            Widgets.List().Count, Profiles.Get().Profiles.Count(p => p.Theme != null));
        Deals = new DealService(paths, Rpc) { SteamId = () => Steam.KnownSteamId(), GgBase = Environment.GetEnvironmentVariable("PGL_GG_BASE") is { Length: > 0 } gg ? gg : "https://api.gg.deals" };
        News = new NewsService { ApiBase = Environment.GetEnvironmentVariable("PGL_STEAM_NEWS_BASE") is { Length: > 0 } nb ? nb : "https://api.steampowered.com" };
        OwnGames = new OwnGamesService(paths, Library, Rpc);
        Mail = new MailService(paths, Rpc, platform.Secrets);
        Keyforsteam = new KeyforsteamService { Base = Environment.GetEnvironmentVariable("PGL_KEYFORSTEAM_BASE") is { Length: > 0 } kb ? kb : "https://www.keyforsteam.de" };
        SteamAchievements = new SteamAchievementsService { StoreBase = Environment.GetEnvironmentVariable("PGL_STEAM_STORE_BASE") is { Length: > 0 } sb ? sb : "https://store.steampowered.com", CommunityBase = Environment.GetEnvironmentVariable("PGL_STEAM_COMMUNITY_BASE") is { Length: > 0 } cb ? cb : "https://steamcommunity.com", ApiBase = Environment.GetEnvironmentVariable("PGL_STEAM_NEWS_BASE") is { Length: > 0 } ab ? ab : "https://api.steampowered.com" };
        Playtime = new PlaytimeService(paths, platform.Secrets, Steam, History) { TokenBase = Environment.GetEnvironmentVariable("PGL_TWITCH_BASE") is { Length: > 0 } tw ? tw : "https://id.twitch.tv", IgdbBase = Environment.GetEnvironmentVariable("PGL_IGDB_BASE") is { Length: > 0 } ig ? ig : "https://api.igdb.com", HelixBase = Environment.GetEnvironmentVariable("PGL_HELIX_BASE") is { Length: > 0 } hx ? hx : "https://api.twitch.tv", YouTubeBase = Environment.GetEnvironmentVariable("PGL_YOUTUBE_BASE") is { Length: > 0 } yt ? yt : "https://www.googleapis.com",
            // Videos without a key (open Invidious API); tests point it elsewhere with PGL_INVIDIOUS_BASES (comma-separated) and then skip the public list.
            InvidiousBases = Environment.GetEnvironmentVariable("PGL_INVIDIOUS_BASES") is { Length: > 0 } ib ? ib.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries) : PlaytimeService.DefaultInvidious,
            InvidiousDirectory = Environment.GetEnvironmentVariable("PGL_INVIDIOUS_BASES") is { Length: > 0 } ? null : PlaytimeService.DefaultInvidiousDirectory };
        Deals.GgDealsKey = () => Settings.Get().GgDealsKeyProtected is { } k ? Platform.Secrets.Unprotect(k) : null;
        // Games from the library are never closed by the game mode (process names and the started EXE).
        GameModePrograms = new GameModePrograms(paths, platform.Processes, platform.ProcessControl, Rpc, () => Library.List().Where(i => i.Kind == ItemKind.Game)
            .SelectMany(i => i.ProcessNames.Concat(i.Source == LaunchSource.Exe ? new[] { Path.GetFileNameWithoutExtension(i.Target) } : Array.Empty<string>())));
        Memory = new Assistant.MemoryVault(paths, Rpc);
        Assistant = new Assistant.AssistantService(paths, platform.Secrets, Rpc, new Assistant.AssistantData(this), memory: Memory);
        // JARVIS works out of the box without own keys: the keyless free AI is switched on once, and an Ollama that is already installed is used
        // (checked once, 20 s after the start, so the start stays quick). PGL_KEYLESS_DEFAULTS=0 leaves everything as set (tests).
        if (Environment.GetEnvironmentVariable("PGL_KEYLESS_DEFAULTS") != "0")
        {
            Assistant.ApplyKeylessDefaults();
            var assistant = Assistant;
            _ = Task.Run(async () =>
            {
                try { await Task.Delay(TimeSpan.FromSeconds(20)); using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(10)); await assistant.DetectOllamaAsync(cts.Token); }
                catch (Exception e) { Log.Warn("assistant", "Ollama-Suche: " + e.Message); }
            });
        }
        // Tests may point the voice at a stand-in server (loopback); the real address is fixed in the code.
        Agent = new Assistant.JarvisAgent(this, paths);
        Voice = new Assistant.VoiceService(paths, platform.Secrets, baseUrl: Environment.GetEnvironmentVariable("PGL_TEST_ELEVENLABS_BASE") is { Length: > 0 } vb && Uri.TryCreate(vb, UriKind.Absolute, out var vu) && vu.IsLoopback ? vb : null);
        Studio = new Assistant.StudioVoice(Environment.GetEnvironmentVariable("PGL_TEST_STUDIO_BASE") is { Length: > 0 } vsb && Uri.TryCreate(vsb, UriKind.Absolute, out var vsu) && vsu.IsLoopback ? vsb : null);
        Research = new ResearchService(Assistant, News, SteamAchievements, Rpc) { MojangBase = Environment.GetEnvironmentVariable("PGL_MOJANG_BASE") is { Length: > 0 } mb ? mb : "https://launchercontent.mojang.com" };

        Wire();
        Rpc.HelloInfo = HelloInfo;
        RpcApi.Register(this);
    }

    public object Features() => new
    {
        audio = Platform.Audio.Supported,
        hotkeys = Platform.Hotkeys.Supported,
        autostart = Platform.Autostart.Supported,
        pickFile = Platform.Desktop.CanPickFiles,
        installUpdates = Platform.UpdateInstaller.Supported,
        overlay = Platform.Overlay.Supported,
        sendKeys = Platform.KeySender.Supported,
        desktopWidgets = Platform.DesktopWidgets.Supported,
    };

    object HelloInfo(RpcSession s) => new
    {
        app = "Nexus Gaming Hub",
        version = UpdateService.CurrentVersion,
        pcName = Settings.Get().PcName,
        platform = Platform.Name,
        account = Settings.Get().CloudLink ? CloudSync.AccountMark() : null,
        features = Features(),
    };

    void Wire()
    {
        Runner.LaunchItem = (id, by) => Library.Launch(id, by);
        // A media key that is itself an active hotkey would trigger that hotkey again and again.
        if (Platform.KeySender.Supported)
            Runner.SendKey = async key => Hotkeys.List().Any(h => h.Enabled && h.Keys == key)
                ? $"{key} ist selbst als Hotkey belegt – das würde sich endlos selbst auslösen."
                : await Platform.KeySender.SendAsync(key);
        Runner.IsRunning = id => Sessions.Running().Any(r => r.itemId == id);
        Runner.AnyGameRunning = GameRunning;
        Runner.QuickAction = id => QuickActions.Get(id);
        if (Platform.ProcessControl.Supported)
        {
            Runner.CloseItem = async id => Library.Get(id) is { } it ? await CloseItemAsync(it) : "Fehler: Eintrag nicht gefunden.";
            Runner.CloseGames = async except =>
            {
                var games = Sessions.Running().Select(r => Library.Get(r.itemId)).Where(i => i is { Kind: ItemKind.Game } && i.Id != except).Cast<LibraryItem>().ToList();
                if (games.Count == 0) return except == null ? "Kein Spiel lief" : "Kein anderes Spiel lief";
                var res = new List<string>();
                foreach (var g in games) res.Add(await CloseItemAsync(g));
                return string.Join(", ", res);
            };
        }
        Runner.ItemName = id => Library.Get(id)?.Name;
        Runner.ApplyLayout = id =>
        {
            var r = Layouts.Apply(id);
            var failed = r.Where(x => !x.Ok).ToList();
            return r.Count == 0 ? "Layout ist leer" : failed.Count == r.Count ? "Fehler: " + string.Join(", ", failed.Select(x => $"{x.Process} {x.Result}")) : $"{r.Count - failed.Count} Fenster an ihren Platz" + (failed.Count > 0 ? $" ({string.Join(", ", failed.Select(x => $"{x.Process} {x.Result}"))})" : "");
        };
        Runner.RgbColor = async c => $"RGB-Farbe {c} auf {await Rgb.SetColorAsync(c, null)} Gerät(en)";
        Runner.RgbProfile = async p => { await Rgb.LoadProfileAsync(p); return $"RGB-Profil „{p}“ geladen"; };
        Runner.ActivateProfile = (id, by) => Profiles.Activate(id, by);
        Runner.RevertProfile = by => Profiles.Revert(by);
        Runner.PlaySound = id => Soundboard.Play(id);
        Runner.StopAllSounds = Soundboard.StopAll;
        Runner.SetCollection = Soundboard.SetActiveCollection;
        Runner.SetAudioOutput = id => Audio.Update(a => a.OutputDeviceId = id);
        Runner.RunDiagnostics = async () => await Network.Run();
        Runner.Notify = text => Notifications.Push("automation:" + text, Severity.Info, text);
        // The step names say "obs" for historical reasons; they run with the program chosen under "Overlay & Aufnahme".
        Runner.ToggleOverlay = Capture.ToggleOverlay;
        Runner.ObsRecordToggle = () => Capture.Run("record");
        Runner.ObsReplaySave = () => Capture.Run("replay");
        Runner.ObsReplayBufferToggle = () => Capture.Run("buffer");
        Platform.Overlay.Changed += () => { Rpc.Changed("overlay"); UpdateGameMode(); };
        Platform.Foreground.Changed += () => UpdateIsland();
        Widgets.Changed += () => Platform.DesktopWidgets.Sync(Widgets.DesktopWidgets());
        Platform.DesktopWidgets.Moved += Widgets.SetDesktopPosition;
        Platform.DesktopWidgets.Sync(Widgets.DesktopWidgets());
        Obs.RecordingChanged += (active, path) =>
        {
            Notifications.Push("obs-record", Severity.Success, active ? "Aufnahme läuft" : "Aufnahme gespeichert", active ? "OBS nimmt auf." : path, active ? "/overlay-settings" : "/captures");
            if (!active) Captures.RememberObsFile(path);
        };
        Obs.ReplaySaved += path => { Notifications.Push("obs-replay", Severity.Success, "Replay gespeichert", path, "/captures"); Captures.RememberObsFile(path); };
        Plugins.RunSteps = (steps, by) => Runner.RunAsync(steps, by);
        GameModePrograms.Report = (key, title, text) => Notifications.Push("gamemode:" + key, Severity.Info, title, text, "/profiles");
        Quests.Reached = (title, text) => Notifications.Push("quest:" + title, Severity.Success, title, text, "/insights");
        Deals.TargetReached = (title, text) => Notifications.Push("deal:" + title, Severity.Success, title, text, "/deals");
        Plugins.Notify = (title, text) => Notifications.Push("plugin:" + title, Severity.Warning, title, text, "/plugins");

        Library.Launched += (item, result, by) =>
        {
            History.RecordLaunch(item, result, by);
            if (result.Ok) Sessions.Boost();
            if (!result.Ok) Notifications.Push("launch-failed:" + item.Id, Severity.Error, $"Start fehlgeschlagen: {item.Name}", result.Message, "/games");
        };

        Sessions.Started += (item, at) =>
        {
            History.SessionStarted(item, at, Sessions.LastScanAccuracy);
            Perf.GameStarted(item.Id);
            if (IsRealGame(item)) Fps.GameStarted(item.Id, item.Name);   // FPS measurement starts by itself – nothing to set up per game
            // Already running when the companion started (a restart, Windows autostart): shown as running, but no profile
            // switch with its programs, no automation and no game mode – otherwise every start of the companion opened and
            // closed programs on its own.
            var initial = Sessions.InitialScan;
            var realGame = IsRealGame(item);
            var p = Profiles.Get();
            var profileId = ProfileFor(item, p);
            if (!initial && p.AutoSwitch && profileId != null && p.ActiveProfileId != profileId)
                Profiles.Activate(profileId, $"{(realGame ? "Spiel" : "Programm")} gestartet: {item.Name}");
            Rpc.Broadcast("session", RunningInfo());
            Activity.GameChanged();
            if (!initial) _ = Automations.FireItem(item, started: true);
            // Game mode closes programs only for a real game – never because Discord, a browser or another program from the
            // library started (that closed and reopened programs in a loop).
            if (!initial && realGame) _ = GameModePrograms.GameStartedAsync();
            UpdateGameMode();
            if (Settings.Get() is { ObsReplayWhilePlaying: true } st && CaptureService.ProviderFor(st, "replay") == "obs") _ = ObsReplayBuffer(true);
        };
        Sessions.Stopped += (item, at) =>
        {
            History.SessionEnded(item.Id, at);
            GameActivity.RunWhenIdle("vault:" + item.Id, () => { Vault.AfterPlay(item.Id); return Task.CompletedTask; });
            // Windows writes its crash report a moment after the crash – look a little later.
            var started = History.Export().Sessions.Where(x => x.ItemId == item.Id).OrderByDescending(x => x.StartedAt).FirstOrDefault()?.StartedAt;
            if (started != null) _ = Task.Delay(TimeSpan.FromSeconds(20)).ContinueWith(_ =>
            {
                try { if (Crashes.AfterSession(item.Id, started.Value, at) is { } r) Notifications.Push("crash:" + item.Id, Severity.Warning, r.Trigger == "crash" ? $"{item.Name} ist abgestürzt" : $"{item.Name} wurde nach kurzer Zeit beendet", "Ein Fehlerbericht liegt bereit.", "/crashes"); }
                catch (Exception ex) { Log.Warn("crash", ex.Message); }
            });
            // The FPS session takes the load of the session recorder, so it is finished first.
            if (IsRealGame(item) && !GameRunning() && Fps.GameStopped() is { } fs)
                Notifications.Push("fps:" + fs.Id, Severity.Info, $"{fs.Game}: {fs.Avg:0} FPS im Schnitt",
                    $"1 %-Low {(fs.Low1 is { } l ? $"{l:0}" : "–")} FPS · {fs.Minutes:0.#} min. {FpsService.Compare(fs, Fps.Sessions().Skip(1).FirstOrDefault(o => o.Game == fs.Game)) ?? ""}".Trim(), "/monitor");
            if (Perf.GameStopped(item.Id) is { } perf) History.AttachPerf(item.Id, perf);
            var p = Profiles.Get();
            var profileId = ProfileFor(item, p);
            // Only switch back if no other running game still wants this profile.
            var stillNeeded = Sessions.Running().Any(r => r.itemId != item.Id && Library.Get(r.itemId) is { } other && ProfileFor(other, p) == profileId);
            if (p.AutoSwitch && profileId != null && p.ActiveProfileId == profileId && !stillNeeded)
                Profiles.Revert($"Spiel beendet: {item.Name}");
            Rpc.Broadcast("session", RunningInfo());
            Activity.GameChanged();
            _ = Automations.FireItem(item, started: false);
            // Reopen what game mode closed only when the last real game ended (programs that still run do not matter).
            if (IsRealGame(item) && !GameRunning()) _ = GameModePrograms.AllGamesStoppedAsync();
            GameActivity.RunWhenIdle("quests", () => { try { Quests.Get(); } catch (Exception ex) { Log.Warn("quests", ex.Message); } return Task.CompletedTask; });
            UpdateGameMode();
            if (Settings.Get() is { ObsReplayWhilePlaying: true } st && CaptureService.ProviderFor(st, "replay") == "obs" && Sessions.Running().Count == 0) _ = ObsReplayBuffer(false);
        };

        Profiles.LaunchItem = (id, by) => Library.Launch(id, by);
        Profiles.CurrentAudio = () => { var a = Audio.Settings(); return (a.OutputDeviceId, a.SoundboardVolume, Soundboard.Get().ActiveCollectionId); };
        Profiles.Apply = (p, plan) =>
        {
            if (plan.SetOutput || plan.SoundboardVolume != null)
                Audio.Update(a =>
                {
                    if (plan.SetOutput) a.OutputDeviceId = plan.OutputDeviceId;
                    if (plan.SoundboardVolume != null) a.SoundboardVolume = plan.SoundboardVolume.Value;
                });
            if (plan.SetCollection) Soundboard.SetActiveCollection(plan.SoundCollectionId);
            if (p.AudioOutputDeviceId != null && Audio.Engine.Supported && Audio.Devices().All(d => d.Id != p.AudioOutputDeviceId))
            {
                Notifications.Push("audio-missing", Severity.Warning, "Audiogerät des Profils fehlt", $"Profil „{p.Name}“ nutzt ein Gerät, das nicht angeschlossen ist.", "/audio");
                _ = Automations.Fire(TriggerType.AudioDeviceMissing, p.AudioOutputDeviceId);
            }
        };
        Profiles.Activated += (p, reason) => _ = Automations.Fire(TriggerType.ProfileActivated, p.Id);

        Hotkeys.ActiveNow = h =>
        {
            var f = Profiles.Get();
            var owners = f.Profiles.Where(p => p.HotkeyIds.Contains(h.Id)).Select(p => p.Id).ToList();
            return owners.Count == 0 || owners.Contains(f.ActiveProfileId ?? "");
        };
        Hotkeys.OnPressed = async h => { if (Hotkeys.ActiveNow(h)) await RunHotkey(h); }; // profile-specific hotkeys only in their profile
        Profiles.Activated += (_, _) => Hotkeys.RegisterAll(); // profile-only hotkeys follow the active profile

        Pairing.PendingAdded += p =>
        {
            Rpc.Broadcast("pairing.pending", new { requestId = p.RequestId, deviceName = p.DeviceName, platform = p.Platform, ip = p.Ip, createdAt = p.CreatedAt }, Permissions.Local);
            try { Platform.Desktop.ShowPairingRequest(p.DeviceName); } catch { }
        };
        Pairing.Decided += p =>
        {
            Rpc.Broadcast("changed", new { topic = "pairing" }, Permissions.Local);
            if (p.Approved == true) Rpc.Changed("devices");
            var session = p.ChannelId != null ? Rpc.Session(p.ChannelId) : null;
            if (session == null) return; // device will use pairing.claim after reconnecting
            if (p.Approved == true) Rpc.SendTo(session, "pairing.result", new { approved = true, token = Pairing.TakeToken(p), deviceId = p.DeviceId });
            else Rpc.SendTo(session, "pairing.result", new { approved = false });
        };
        Pairing.HandedOff += (device, source) =>
        {
            Notifications.Push("pairing-handoff", Severity.Info, $"Neuer Zugang: {device.Name}", $"Über „{source.Name}“ übertragen (z. B. Home-Bildschirm-App oder feste Adresse). Nicht gewollt? Unter Geräte & Verbindungen entfernen.", "/devices");
            Rpc.Changed("devices");
        };
        Pairing.CodeLocked += () => Notifications.Push("pairing-locked", Severity.Warning, "Kopplungscode gesperrt", "Zu viele falsche Eingaben. Ein neuer Code muss am PC erzeugt werden.", "/pair");

        Relay.StateChanged += state =>
        {
            if (state == "error" || state == "reconnecting")
            {
                Notifications.Push("relay-down", Severity.Warning, "Relay-Verbindung unterbrochen", Relay.LastError);
                _ = Automations.Fire(TriggerType.RelayDisconnected, null);
            }
        };

        Notifications.IsGaming = GameRunning;
        Notifications.ProfileQuiet = () => Profiles.Active()?.QuietNotifications == true;
        Notifications.OnDesktop = n => { try { Platform.Desktop.ShowToast(n.Title, n.Message ?? ""); } catch { } };

        Settings.Saved += s => { ApplyRelaySettings(s); ApplyCloudLink(); ApplyPcLink(); ApplyLanLink(); };
        Settings.Saved += s => Metrics.Apply(s.Metrics ?? new());
        var (epicWasOn, eaWasOn) = (Settings.Get().EpicEnabled, Settings.Get().EaEnabled);
        Settings.Saved += s =>
        {
            try
            {
                if (s.EpicEnabled && !epicWasOn) Launchers.Sync(LauncherService.Epic);
                if (s.EaEnabled && !eaWasOn) Launchers.Sync(LauncherService.Ea);
            }
            catch (Exception ex) { Log.Warn("launchers", ex.Message); }
            (epicWasOn, eaWasOn) = (s.EpicEnabled, s.EaEnabled);
        };
        var steamWasOn = Settings.Get().SteamEnabled;
        Settings.Saved += s =>
        {
            if (s.SteamEnabled && !steamWasOn) _ = Steam.SyncAsync(force: true).ContinueWith(t => { if (t.Exception != null) Log.Warn("steam", t.Exception.GetBaseException().Message); });
            steamWasOn = s.SteamEnabled;
        };
        var gamePassWasOn = Settings.Get().GamePassEnabled;
        Settings.Saved += s =>
        {
            if (s.GamePassEnabled && !gamePassWasOn) _ = GamePass.SyncAsync(force: true).ContinueWith(t => { if (t.Exception != null) Log.Warn("gamepass", t.Exception.GetBaseException().Message); });
            gamePassWasOn = s.GamePassEnabled;
        };
    }

    /// <summary>The profile linked to a game: set on the game itself, or the game is listed in a profile.</summary>
    public static string? ProfileFor(LibraryItem item, ProfilesFile p)
    {
        if (item.ProfileId != null && p.Profiles.Any(x => x.Id == item.ProfileId)) return item.ProfileId;
        return p.Profiles.FirstOrDefault(x => x.GameIds.Contains(item.Id))?.Id;
    }

    /// <summary>What a step does, in words, for the progress view.</summary>
    string StepLabel(ActionStep st)
    {
        string Item() => Library.Get(st.Ref ?? "")?.Name ?? "Spiel/Programm";
        return st.Type switch
        {
            StepType.LaunchItem => $"{Item()} starten",
            StepType.ActivateProfile => $"Profil „{Profiles.Get().Profiles.FirstOrDefault(p => p.Id == st.Ref)?.Name ?? "?"}“",
            StepType.RevertProfile => "Vorheriges Profil",
            StepType.PlaySound => $"Sound „{Soundboard.Get().Sounds.FirstOrDefault(x => x.Id == st.Ref)?.Name ?? "?"}“",
            StepType.StopAllSounds => "Alle Sounds stoppen",
            StepType.SetCollection => "Sound-Sammlung wählen",
            StepType.SetAudioOutput => "Audioausgabe setzen",
            StepType.RunDiagnostics => "Diagnose",
            StepType.Notify => "Hinweis: " + DeviceStore.Sanitize(st.Ref, 60, ""),
            StepType.ToggleOverlay => "Overlay umschalten",
            StepType.ObsRecordToggle => "Aufnahme starten/stoppen",
            StepType.ObsReplaySave => "Replay speichern",
            StepType.ObsReplayBufferToggle => "Replay-Puffer umschalten",
            StepType.Wait => $"{st.Ref} s warten",
            StepType.IfRunning => $"Nur wenn {Item()} läuft",
            StepType.IfNotRunning => $"Nur wenn {Item()} nicht läuft",
            StepType.MediaKey => "Medientaste " + st.Ref,
            StepType.ApplyLayout => $"Fenster-Layout „{Layouts.Export().Layouts.FirstOrDefault(l => l.Id == st.Ref)?.Name ?? "?"}“",
            StepType.RgbColor => "RGB-Farbe " + st.Ref,
            StepType.RgbProfile => $"RGB-Profil „{st.Ref}“",
            StepType.CloseItem => $"{Item()} schließen",
            StepType.CloseOtherGames => "Andere Spiele schließen",
            StepType.CloseAllGames => "Alle Spiele schließen",
            StepType.RunQuickAction => $"Quick Action „{QuickActions.Get(st.Ref ?? "")?.Name ?? "?"}“",
            StepType.IfTime => $"Nur {st.Ref?.Replace("-", " – ")} Uhr",
            StepType.IfWeekday => "Nur an bestimmten Tagen",
            StepType.IfGameRunning => "Nur wenn ein Spiel läuft",
            StepType.IfNoGameRunning => "Nur wenn kein Spiel läuft",
            _ => st.Type.ToString(),
        };
    }

    (DateTime at, MetricsSample sample)? _nowSample;
    readonly object _nowLock = new();
    /// <summary>The current values plus what runs (one measurement, reused for 2 s).</summary>
    /// <summary>Nexus Performance Intelligence: what stands out right now (see <see cref="PerfAdvisor"/>).</summary>
    public async Task<object> Insights()
    {
        var now = Monitor.Last is { } l && DateTime.UtcNow - l.At < TimeSpan.FromSeconds(5) ? l : Monitor.SampleNow();
        IReadOnlyList<ProcUsage>? cpu = null, ram = null;
        try
        {
            using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(6));
            var top = await ProcessUsage.ListAsync(cts.Token);
            cpu = top.OrderByDescending(p => p.CpuPercent ?? 0).Take(8).ToList(); ram = top.OrderByDescending(p => p.RamMb).Take(8).ToList();
        }
        catch (Exception ex) { Log.Warn("perf", ex.Message); }
        var input = new AdvisorInput(now, GameRunning(), Monitor.Recent(p => p.Cpu), Monitor.Recent(p => p.Gpu), Monitor.Recent(p => p.Ram), cpu, ram, NetMonitor.Recent(), null,
            Sessions.Running().Select(r => Library.Get(r.itemId)?.Target).Where(t => !string.IsNullOrEmpty(t) && t!.EndsWith(".exe", StringComparison.OrdinalIgnoreCase)).Select(t => Path.GetFileName(t!)).ToList());
        return new { at = DateTime.UtcNow, gaming = GameRunning(), findings = PerfAdvisor.Analyze(input), self = now.Self, fps = now.Fps };
    }

    List<DriveHealth>? _health; DateTime _healthAt;
    /// <summary>Drive health (SMART), at most every 10 minutes – the query is slow and wakes sleeping disks.</summary>
    public async Task<List<DriveHealth>?> DriveHealth()
    {
        if (_health != null && DateTime.UtcNow - _healthAt < TimeSpan.FromMinutes(10)) return _health;
        using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(20));
        _health = await Platform.DiskActivity.HealthAsync(cts.Token); _healthAt = DateTime.UtcNow;
        return _health;
    }

    public object MetricsNow()
    {
        MetricsSample sample;
        lock (_nowLock)
        {
            if (_nowSample is not { } c || DateTime.UtcNow - c.at > TimeSpan.FromSeconds(2)) _nowSample = (DateTime.UtcNow, Metrics.Sample());
            sample = _nowSample.Value.sample;
        }
        return new { sample, running = RunningList(), gameRunning = Sessions.Running().Any(r => Library.Get(r.itemId)?.Kind == ItemKind.Game) };
    }

    public List<object> RunningList() =>
        Sessions.Running().Select(r => (object)new { itemId = r.itemId, name = Library.Get(r.itemId)?.Name ?? "?", since = r.since }).ToList();

    public object RunningInfo() => new { running = RunningList() };

    /// <summary>What changed for a game in the last 24 hours (for error reports): mods, restored savegames, profile switch.</summary>
    IEnumerable<string> RecentChanges(string itemId)
    {
        var since = DateTime.UtcNow.AddDays(-1);
        var list = new List<(DateTime at, string text)>();
        try { foreach (var b in Mods.Backups(itemId).Where(b => b.At > since)) list.Add((b.At, "Mods: " + b.Reason)); } catch { /* no mods folder */ }
        try
        {
            foreach (var l in Vault.Locations().Where(l => l.ItemId == itemId))
                foreach (var b in Vault.Backups(l.Id).Where(b => b.At > since && b.Reason.StartsWith("Vor dem Wiederherstellen")))
                    list.Add((b.At, $"Savegame-Tresor: „{l.Name}“ zurückgeholt"));
        }
        catch { /* not readable */ }
        var p = Profiles.Get();
        if (p.ActiveSince > since && p.ActiveReason != null) list.Add((p.ActiveSince.Value, "Gaming-Profil: " + p.ActiveReason));
        return list.OrderByDescending(x => x.at).Select(x => $"{x.at:u} {x.text}");
    }

    string? _relayFingerprint, _cloudLinkFingerprint;
    readonly object _cloudLinkLock = new();

    void ApplyLanLink() => Lan.Apply(Settings.Get().LanLink ? CloudSync.LanAccount()?.enc : null);

    /// <summary>Starts, restarts or stops the outbound cloud link – whenever the account link, its token or the switch changes.</summary>
    void ApplyCloudLink()
    {
        lock (_cloudLinkLock)
        {
            var target = Settings.Get().CloudLink ? CloudSync.LinkTarget() : null;
            var fp = target == null ? null : $"{target.Value.endpoint}|{Ids.Sha256Hex(target.Value.token)}";
            if (fp == _cloudLinkFingerprint) return;
            _cloudLinkFingerprint = fp;
            if (target == null) { _ = CloudLink.StopAsync(); return; }
            CloudLink.Start(target.Value.endpoint, target.Value.user, target.Value.token);
        }
    }

    string? _pcLinkFingerprint;
    /// <summary>The cloud API the PC link uses: the account's cloud when one is linked, else the project's cloud.</summary>
    public string PcLinkApi { get; private set; } = PcLinkService.DefaultApi;

    /// <summary>Starts or stops the account-free cloud link (same switch as the account's cloud link).</summary>
    void ApplyPcLink()
    {
        lock (_cloudLinkLock)
        {
            // PGL_PCLINK_API: another cloud for tests, or "off" (e.g. end-to-end tests without internet).
            var over = Environment.GetEnvironmentVariable("PGL_PCLINK_API");
            if (!Settings.Get().CloudLink || over == "off") { if (_pcLinkFingerprint != null) { _pcLinkFingerprint = null; _ = PcLink.StopAsync(); } return; }
            var api = over is { Length: > 0 } ? over : CloudSync.ApiBase ?? PcLinkService.DefaultApi;
            var (id, secret, key) = PcLinkIds.Credentials();
            var fp = $"{api}|{id}|{Ids.Sha256Hex(secret)}|{Ids.Sha256Hex(key)}";
            if (fp == _pcLinkFingerprint) return;
            _pcLinkFingerprint = fp;
            PcLinkApi = api;
            PcLink.Start(PcLinkService.CompanionEndpoint(api, id), id, secret, Ids.Sha256Hex(key));
        }
    }

    /// <summary>What a paired device needs to find this PC through the cloud (null while the cloud link is switched off).</summary>
    public object? PcLinkTicket()
    {
        if (!Settings.Get().CloudLink || _pcLinkFingerprint == null) return null;
        var (id, _, key) = PcLinkIds.Credentials();
        return new { url = PcLinkService.DeviceEndpoint(PcLinkApi, id), key };
    }

    void ApplyRelaySettings(Settings s)
    {
        var secret = s.RelaySecretProtected == null ? null : Platform.Secrets.Unprotect(s.RelaySecretProtected);
        var fp = s.RelayEnabled && s.RelayUrl != null && s.RelayCompanionId != null && secret != null ? $"{s.RelayUrl}|{s.RelayCompanionId}|{Ids.Sha256Hex(secret)}" : null;
        if (fp == _relayFingerprint) return;
        _relayFingerprint = fp;
        if (fp == null) { _ = Relay.StopAsync(); return; }
        // Settings from older versions may still point the relay at this companion itself (e.g. ws://127.0.0.1:8787/ws).
        if (AddressRules.RelayProblem(s.RelayUrl!, s.Port) is { } problem)
        {
            Relay.Block(s.RelayUrl!, problem);
            Notifications.Push("relay-config", Severity.Error, "Relay-Adresse ungültig", problem, "/settings?s=connection");
            return;
        }
        Relay.Start(s.RelayUrl!, s.RelayCompanionId!, secret!);
    }

    public async Task StartAsync()
    {
        History.CloseDanglingSessions();
        await Web.StartAsync();
        if (Web.StartError != null) Notifications.Push("web-start", Severity.Error, "Webserver konnte nicht starten", Web.StartError, "/settings");
        Hotkeys.RegisterAll();
        if (Audio.ApplyMic() is { } micErr) Notifications.Push("mic", Severity.Warning, "Mikrofon-Durchleitung nicht aktiv", micErr, "/audio");
        if (Audio.Engine.Supported && AudioService.MissingDevices(Audio.Settings(), Audio.Devices()) is { Count: > 0 } missing)
        {
            Notifications.Push("audio-missing", Severity.Warning, "Audiogerät fehlt", string.Join(", ", missing) + " nicht gefunden.", "/audio");
            _ = Automations.Fire(TriggerType.AudioDeviceMissing, null);
        }
        Audio.WatchDevices(missing =>
        {
            Notifications.Push("audio-missing", Severity.Warning, "Audiogerät fehlt", string.Join(", ", missing) + " nicht gefunden.", "/audio");
            _ = Automations.Fire(TriggerType.AudioDeviceMissing, null);
        });
        GameModePrograms.ForgetStaleClosed();
        Sessions.Start();
        LanAddress.Start();
        if (Settings.Get().LanAccess) Mdns.Start();
        // Fixed addresses (router name, Tailscale): every 5 minutes – every minute while Tailscale is installed but not seen
        // yet (Windows often starts the companion before Tailscale is connected) or its https address is not up yet in the
        // first 15 minutes, so the pairing page shows the Tailscale address right after Tailscale connects.
        var started = DateTime.UtcNow;
        _stableTimer = new Timer(_ =>
        {
            var at = Stable.CheckedAt;
            var waiting = TailscaleCli.Exe() != null && (Stable.TailscaleName == null || (!Stable.TailscaleHttps && DateTime.UtcNow - started < TimeSpan.FromMinutes(15)));
            if (at == null || DateTime.UtcNow - at > TimeSpan.FromMinutes(5) || waiting) _ = Stable.RefreshAsync();
        }, null, TimeSpan.FromSeconds(3), TimeSpan.FromMinutes(1));
        GamePass.Start();
        Updates.StartAutoCheck();
        CloudSync.Start();
        Covers.Start();
        Calendar.Start();
        Plugins.Start();
        _ = Task.Run(Backup.EnsureAutoPoint);
        if (Settings.EnableLauncherLinksOnce()) Log.Info("launchers", "Steam, Epic, EA und Xbox verknüpft – installierte Spiele kommen automatisch in die Bibliothek.");
        Steam.Start();
        Launchers.Start();
        ApplyRelaySettings(Settings.Get());
        ApplyLanLink();
        ApplyCloudLink();
        ApplyPcLink();
        Downloads.Start();
        _ = Automations.Fire(TriggerType.CompanionStarted, null);
        _scheduleTimer = new Timer(_ => _ = Automations.CheckSchedule(DateTime.Now), null, TimeSpan.FromSeconds(20), TimeSpan.FromSeconds(20));
        Log.Info("companion", $"Companion {UpdateService.CurrentVersion} gestartet. Daten: {Paths.DataDir}");
    }

    /// <summary>
    /// Closes a game/program from the library gently (like clicking its X; the program may still ask to save). Never forced,
    /// never Windows' own processes or game launchers/anti-cheat, never this companion.
    /// </summary>
    public async Task<string> CloseItemAsync(LibraryItem item)
    {
        var own = Environment.ProcessId;
        var snapshot = Platform.Processes.Snapshot(withPaths: item.InstallDir != null);
        var prefix = item.InstallDir is { Length: > 3 } dir ? dir.TrimEnd('\\', '/') + Path.DirectorySeparatorChar : null;
        var procs = snapshot.Where(p => p.Pid != own && !GameModePrograms.Blocked.Contains(p.Name)
            && (item.ProcessNames.Contains(p.Name, StringComparer.OrdinalIgnoreCase) || (prefix != null && p.Path?.StartsWith(prefix, StringComparison.OrdinalIgnoreCase) == true))).ToList();
        if (procs.Count == 0) return $"{item.Name} lief nicht";
        string? error = null; var closed = false;
        foreach (var p in procs)
        {
            var err = await Task.Run(() => Platform.ProcessControl.CloseGracefully(p.Pid, TimeSpan.FromSeconds(8)));
            if (err == null) closed = true; else error ??= err;
        }
        return closed ? $"{item.Name} geschlossen" : $"Fehler: {item.Name} nicht geschlossen ({error})";
    }

    /// <summary>Runs a hotkey's action – on key press and for "Jetzt testen" in the app.</summary>
    public async Task<List<string>> RunHotkey(Hotkey h)
    {
        List<string> results;
        if (h.QuickActionId != null) results = QuickActions.Get(h.QuickActionId) is { } qa ? await Runner.RunAsync(qa.Steps, "Hotkey " + h.Keys) : new() { "Fehler: Schnellaktion wurde gelöscht" };
        else results = await Runner.RunAsync(new[] { h.Action }, "Hotkey " + h.Keys);
        // A hotkey has no screen of its own – failures would otherwise go unnoticed.
        if (results.FirstOrDefault(r => r.StartsWith("Fehler", StringComparison.Ordinal)) is { } err)
            Notifications.Push("hotkey-" + h.Id, Severity.Warning, $"Hotkey {h.Keys} fehlgeschlagen", err, "/hotkeys");
        return results;
    }

        (bool, bool)? _gameMode;

    /// <summary>
    /// While a game runs: background work waits (GameActivity) and the companion steps back (lower priority, efficiency
    /// mode, smaller memory footprint). While the large overlay is open, the companion runs normally so it reacts at once.
    /// </summary>
    /// <summary>A game from the library runs – a live wallpaper (Wallpaper Engine …) does not count, it is running all day.</summary>
    public bool GameRunning() => Sessions.Running().Any(r => Library.Get(r.itemId) is { } it && IsRealGame(it));
    /// <summary>A game from the library – not a program and not a background app such as Wallpaper Engine.</summary>
    public static bool IsRealGame(LibraryItem it) => it.Kind == ItemKind.Game && !AmbientApps.IsAmbient(it.Name);

    /// <summary>
    /// Where the island window shows. In front of the companion's own window it never shows (the island in the app is there):
    /// app = nowhere else, desktop = only with no program in front, programs = desktop and every program (Discord …) but not
    /// in games, games = only while a game runs, all = everywhere.
    /// </summary>
    public static bool IslandWanted(Settings set, bool gaming, ForegroundKind front = ForegroundKind.Program)
    {
        if (front == ForegroundKind.App) return false;
        return SettingsService.ScopeOf(set) switch
        {
            "desktop" => front == ForegroundKind.Desktop && !gaming,
            "programs" => !gaming,
            "games" => gaming,
            "all" => true,
            _ => false,
        };
    }

    /// <summary>
    /// Why the island window is not shown right now (for the settings), null while it is wanted. Says what is really the case instead of
    /// "not visible": the scope, this app in front, a library game that runs, or the program in front that counts as a game and why.
    /// </summary>
    public static string? IslandWhyHidden(Settings set, bool libraryGame, bool gameInFront, string? gameReason, ForegroundKind front)
    {
        var gaming = libraryGame || gameInFront;
        if (IslandWanted(set, gaming, front)) return null;
        var scope = SettingsService.ScopeOf(set);
        if (scope == "app") return "Die Insel ist nur in der App eingestellt – es gibt kein Fenster auf dem Bildschirm.";
        if (front == ForegroundKind.App) return "Gerade ist dieses Fenster vorne – dort ist die Insel in der App selbst.";
        if (scope == "games" && !gaming) return "Es läuft kein Spiel – diese Einstellung zeigt die Insel nur in Spielen.";
        if (scope == "desktop" && front == ForegroundKind.Program && !gaming) return "Ein Programm ist vorne – diese Einstellung zeigt die Insel nur auf dem Desktop.";
        if (gaming) return libraryGame
            ? "Ein Spiel aus deiner Bibliothek läuft – dann ist die Insel in dieser Einstellung ausgeblendet. „Überall“ zeigt sie auch dort."
            : $"{gameReason ?? "Das Programm vorne"} – das wird als Spiel erkannt und die Insel ist in dieser Einstellung ausgeblendet. „Überall“ zeigt sie auch dort.";
        return null;
    }

    readonly object _npGate = new();
    NowPlayingInfo? _np; DateTime _npAt = DateTime.MinValue;
    /// <summary>The current song/video, read from Windows at most every 1.5 seconds.</summary>
    public NowPlayingInfo? NowPlayingCached()
    {
        lock (_npGate)
        {
            if (DateTime.UtcNow - _npAt < TimeSpan.FromMilliseconds(1500)) return _np;
            try { _np = Platform.NowPlaying.Current(); } catch (Exception ex) { Log.Warn("media", ex.Message); _np = null; }
            _npAt = DateTime.UtcNow;
            return _np;
        }
    }

    readonly object _islandGate = new();
    bool? _islandShown;
    public string? UpdateIsland()
    {
        lock (_islandGate)
        {
            var set = Settings.Get();
            Platform.Island.SetLook(set.IslandPosition, set.IslandOpacity); // place and opacity follow the settings at once (also while it stays shown)
            var scope = SettingsService.ScopeOf(set);
            Platform.Foreground.SetActive(scope is "desktop" or "programs" or "games"); // "all" and "app" do not depend on the front window
            var want = IslandWanted(set, GameRunning() || Platform.Foreground.GameInFront, Platform.Foreground.Kind);
            if (_islandShown == want) { if (want) Platform.Island.Raise(); return null; }   // front window changed: back on top of an always-on-top program
            if (want) Music.Start(); else Music.Stop();
            var err = Platform.Island.SetVisible(want);
            _islandShown = err == null ? want : null;
            if (err != null && want) Log.Warn("island", err);
            Rpc.Changed("island");
            return err;
        }
    }

    void UpdateGameMode()
    {
        var gaming = GameRunning();
        UpdateIsland();
        GameActivity.Set(gaming);
        Platform.DesktopWidgets.SetPaused(gaming);
        var step = gaming && Platform.Overlay.Visible != "full";
        var audioLive = Audio.Engine.MicPassthroughActive;
        if (_gameMode == (step, audioLive)) return;
        _gameMode = (step, audioLive);
        if (Platform.GameMode.Apply(step, audioLive) is { Length: > 0 } what) Log.Info("gamemode", what);
    }

    async Task ObsReplayBuffer(bool on)
    {
        try { await Obs.EnsureReplayBuffer(on); }
        catch (Exception ex)
        {
            Log.Warn("obs", ex.Message);
            // OBS simply not running is no fault worth a pop-up; a refusal by a running OBS is.
            if (on && System.Diagnostics.Process.GetProcessesByName("obs64").Length > 0) Notifications.Push("obs-replay-buffer", Severity.Warning, "Replay-Puffer nicht gestartet", ex.Message, "/overlay-settings");
        }
    }

    public async ValueTask DisposeAsync()
    {
        Music.Dispose();
        try { await Rpc.CloseAllAsync("Der PC-Begleiter wird beendet."); } catch (Exception ex) { Log.Warn("companion", ex.Message); }
        Remote.Dispose();
        Moves.Dispose();
        await Obs.DisposeAsync();
        Sessions.Dispose();
        Calendar.Dispose();
        Input.Dispose();
        Monitor.Dispose();
        Fps.Dispose();
        LanAddress.Dispose();
        _stableTimer?.Dispose();
        _scheduleTimer?.Dispose();
        Mdns.Dispose();
        GamePass.Dispose();
        Updates.Dispose();
        CloudSync.Dispose();
        Covers.Dispose();
        Plugins.Dispose();
        Perf.Dispose();
        NetMonitor.Dispose();
        Steam.Dispose();
        Launchers.Dispose();
        Deals.Dispose();
        News.Dispose();
        OwnGames.Dispose();
        Keyforsteam.Dispose();
        PriceLookup.Dispose();
        SteamAchievements.Dispose();
        Playtime.Dispose();
        try { Platform.Hotkeys.UnregisterAll(); } catch { }
        try { Platform.Audio.StopAll(); Platform.Audio.SetMicPassthrough(false, null, null, 0); } catch { }
        Downloads.Dispose(); _downloadsDone?.Dispose();
        await Relay.DisposeAsync();
        await Lan.DisposeAsync();
        await CloudLink.DisposeAsync();
        await PcLink.DisposeAsync();
        await Web.DisposeAsync();
        Log.Info("companion", "Companion beendet.");
    }

    static readonly HttpClient ProbeHttp = new() { Timeout = TimeSpan.FromSeconds(4) };
    /// <summary>True when https://… answers /healthz with this very companion (same instance id), e.g. through Tailscale Serve.</summary>
    static async Task<bool> IsThisCompanion(string baseUrl)
    {
        var json = await ProbeHttp.GetStringAsync(baseUrl.TrimEnd('/') + "/healthz");
        using var doc = System.Text.Json.JsonDocument.Parse(json);
        return doc.RootElement.TryGetProperty("instance", out var i) && i.GetString() == WebHost.InstanceId;
    }

    /// <summary>Fixed ".local" name for the home network (tests: PGL_TEST_LAN_HOST as address, PGL_MDNS_PORT as port).</summary>
    MdnsResponder NewMdns() => new(
        () => Environment.GetEnvironmentVariable("PGL_TEST_LAN_HOST") is { Length: > 0 } h ? new[] { h.Split(':')[0] } : Settings.Get().LanAccess ? NetworkDiagnostics.LocalIPv4() : Array.Empty<string>(),
        port: int.TryParse(Environment.GetEnvironmentVariable("PGL_MDNS_PORT"), out var mp) ? mp : MdnsResponder.MdnsPort);
}
