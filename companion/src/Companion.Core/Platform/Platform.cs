using Pgl.Core.Models;

namespace Pgl.Core.Platform;

/// <summary>
/// Everything that touches the operating system goes through these interfaces.
/// Windows implements them natively; the cross-platform host uses <see cref="GenericPlatform"/>,
/// which reports unsupported features honestly instead of pretending.
/// </summary>
public interface IPlatform
{
    string Name { get; }
    ILauncher Launcher { get; }
    IProcessSource Processes { get; }
    IAudioEngine Audio { get; }
    IHotkeyRegistrar Hotkeys { get; }
    IMetricsSource Metrics { get; }
    IAutostart Autostart { get; }
    ISecretProtector Secrets { get; }
    IDesktopIntegration Desktop { get; }
    IEnumerable<IDetector> Detectors { get; }
    /// <summary>Downloads only the system itself knows (Store, Xbox, launchers without a readable state).</summary>
    Func<IEnumerable<(string id, string source, string name, long? done, long? total, long? bps)>?>? ActiveDownloads => null;
    IUpdateInstaller UpdateInstaller { get; }
    /// <summary>Lock, sleep, restart, shut down (Windows companion only).</summary>
    IPowerControl Power => NullPower.Instance;
    /// <summary>Graphics drivers and where Windows keeps its crash reports (Windows companion only).</summary>
    IHardwareInfo Hardware => NullHardwareInfo.Instance;
    /// <summary>Screen capture for the remote desktop (Windows companion only).</summary>
    IScreenCapture Screen => NullScreenCapture.Instance;
    /// <summary>Mouse and keyboard input for the remote desktop (Windows companion only).</summary>
    IRemoteInput RemoteInput => NullRemoteInput.Instance;
    /// <summary>What the PC is playing (for the remote desktop sound) – Windows companion only.</summary>
    IAudioLoopback AudioLoopback => NullAudioLoopback.Instance;
    /// <summary>In-game overlay window (Windows companion only).</summary>
    IOverlay Overlay => NullOverlay.Instance;
    /// <summary>The JARVIS island at the top of the screen (Windows companion only).</summary>
    IDesktopIsland Island => NullDesktopIsland.Instance;
    /// <summary>Volume, mute, brightness, battery and power plan for the island's quick controls (Windows companion only).</summary>
    ISystemControls Controls => NullSystemControls.Instance;
    /// <summary>Which window is in front (desktop, this app, another program) – decides where the island shows (Windows companion only).</summary>
    IForegroundWatcher Foreground => NullForegroundWatcher.Instance;
    /// <summary>What the PC plays right now (Spotify, Firefox, YouTube …: title and artist) from Windows' media sessions (Windows companion only).</summary>
    INowPlaying NowPlaying => NullNowPlaying.Instance;
    /// <summary>Presses keyboard shortcuts of other programs (NVIDIA, Xbox Game Bar …). Windows companion only.</summary>
    IKeySender KeySender => NullKeySender.Instance;
    /// <summary>Makes the companion step back while a game runs (priority, efficiency mode, memory). No-op elsewhere.</summary>
    IGameMode GameMode => NullGameMode.Instance;
    /// <summary>Own widgets as small windows on the Windows desktop (Windows companion only).</summary>
    IDesktopWidgets DesktopWidgets => NullDesktopWidgets.Instance;
    /// <summary>Closes and reopens chosen programs for the game mode (Windows companion only).</summary>
    IProcessControl ProcessControl => NullProcessControl.Instance;
    /// <summary>Thumbnails of screenshots/clips and moving files to the recycle bin (Windows companion only).</summary>
    IMediaTools Media => NullMediaTools.Instance;
    /// <summary>Own folder, Start menu, "Apps &amp; Features" and uninstall (Windows companion only).</summary>
    IInstaller Installer => NullInstaller.Instance;
    /// <summary>Program windows and monitors for window layouts (Windows companion only).</summary>
    IWindowManager WindowManager => NullWindowManager.Instance;
    /// <summary>XInput game controllers (Windows companion only).</summary>
    IControllers Controllers => NullControllers.Instance;
    /// <summary>Windows firewall and network category – can a phone in the home network reach the companion? (Windows only.)</summary>
    INetworkAccess NetworkAccess => NullNetworkAccess.Instance;
    /// <summary>Starts the Windows settings for waking by network with administrator rights (Windows asks first). Null when started, otherwise why not.</summary>
    string? RequestWakeFix() => "Nur am Windows-PC möglich.";
    /// <summary>System-wide key and mouse-button remapping (Windows companion only).</summary>
    IInputHook InputHook => NullInputHook.Instance;
    /// <summary>Frames of running games for the FPS measurement (Intel PresentMon in the Windows companion).</summary>
    Pgl.Core.Services.IFrameCapture FrameCapture => Pgl.Core.Services.NullFrameCapture.Instance;
    /// <summary>Read/write speed and activity per drive (performance counters on Windows, /proc/diskstats on Linux).</summary>
    IDiskActivity DiskActivity => NullDiskActivity.Instance;
    /// <summary>Graphics card use per program (Windows "GPU Engine" counters, like Task Manager).</summary>
    IGpuProcesses GpuProcesses => NullGpuProcesses.Instance;
}

/// <summary>Pictures for the capture library and a delete that can be undone.</summary>
public interface IMediaTools
{
    /// <summary>JPEG data URL of at most <paramref name="size"/> px (also for videos), or null if not available.</summary>
    string? Thumbnail(string path, int size);
    bool CanRecycle { get; }
    /// <summary>Moves a file to the recycle bin; false if that is not possible (the file is then left alone).</summary>
    bool MoveToRecycleBin(string path);
}

public sealed class NullMediaTools : IMediaTools
{
    public static readonly NullMediaTools Instance = new();
    public string? Thumbnail(string path, int size) => null;
    public bool CanRecycle => false;
    public bool MoveToRecycleBin(string path) => false;
}

/// <summary>Gentle closing of a program (like clicking its X) and starting it again. Never forced.</summary>
public interface IProcessControl
{
    bool Supported { get; }
    /// <summary>Asks the program to close and waits. Returns null when it ended, otherwise why not.</summary>
    string? CloseGracefully(int pid, TimeSpan wait);
    string? Start(string exePath);
}

public sealed class NullProcessControl : IProcessControl
{
    public static readonly NullProcessControl Instance = new();
    public bool Supported => false;
    public string? CloseGracefully(int pid, TimeSpan wait) => "Nur im Windows-Begleiter möglich.";
    public string? Start(string exePath) => "Nur im Windows-Begleiter möglich.";
}

/// <summary>
/// Widgets from the widget editor as small borderless windows at the bottom of the desktop (below all other windows).
/// Start menu, lock screen and the Windows widget board are closed to normal programs, so there is nothing for them here.
/// </summary>
public interface IDesktopWidgets
{
    bool Supported { get; }
    /// <summary>Shows exactly these widgets (windows of other widgets are closed). Called again after every change.</summary>
    void Sync(IReadOnlyList<Services.CustomWidget> widgets);
    /// <summary>While a game runs the windows are hidden and their browser engine is suspended (no CPU, less memory).</summary>
    void SetPaused(bool paused);
    /// <summary>The user moved a widget window: id, new position as share of the (virtual) screen.</summary>
    event Action<string, double, double>? Moved;
}

public sealed class NullDesktopWidgets : IDesktopWidgets
{
    public static readonly NullDesktopWidgets Instance = new();
    public bool Supported => false;
    public void Sync(IReadOnlyList<Services.CustomWidget> widgets) { }
    public void SetPaused(bool paused) { }
    public event Action<string, double, double>? Moved { add { } remove { } }
}

public interface IGameMode
{
    /// <summary>
    /// true while a game runs (and the large overlay is not open). audioLive: the microphone is passed through right now –
    /// then priority and clock speed stay normal so voice chat does not crackle; only memory is given back.
    /// Returns a readable description of what was applied.
    /// </summary>
    string Apply(bool gaming, bool audioLive);
}

public sealed class NullGameMode : IGameMode
{
    public static readonly NullGameMode Instance = new();
    public string Apply(bool gaming, bool audioLive) => "";
}

public interface IKeySender
{
    bool Supported { get; }
    /// <summary>Presses a normalized combination such as "Alt+F9" once. Returns an error text or null.</summary>
    Task<string?> SendAsync(string combo);
}

public sealed class NullKeySender : IKeySender
{
    public static readonly NullKeySender Instance = new();
    public bool Supported => false;
    public Task<string?> SendAsync(string combo) => Task.FromResult<string?>("Tastenkürzel an andere Programme senden geht nur im Windows-Begleiter.");
}

public interface IOverlay
{
    bool Supported { get; }
    /// <summary>"full" (interactive panel), "mini" (small click-through window in a corner) or null (hidden).</summary>
    string? Visible { get; }
    /// <summary>Shows the overlay in this mode, or hides it if it is already shown in this mode. Returns an error text or null.</summary>
    string? Toggle(string mode);
    void Hide();
    event Action? Changed;
}

/// <summary>
/// The JARVIS island: a small always-on-top window at the top centre of the screen. Collapsed it only shows JARVIS'
/// eyes; it opens on hover or tap. Shown or hidden by the companion (switches "in Programmen" / "in Spielen").
/// </summary>
public interface IDesktopIsland
{
    bool Supported { get; }
    bool Visible { get; }
    /// <summary>Shows or hides the window. Returns an error text (e.g. WebView2 not ready yet) or null.</summary>
    string? SetVisible(bool on);
    /// <summary>Place at the top edge ("center", "left", "right") and opacity in percent (50–100).</summary>
    void SetLook(string position, int opacityPercent);
    /// <summary>Puts the window back on top of all other windows without taking the focus (another always-on-top window may have covered it).</summary>
    void Raise() { }
}

/// <summary>Where the focus is: another program, the desktop (no program window in front) or the companion's own window.</summary>
public enum ForegroundKind { Program, Desktop, App }

public interface IForegroundWatcher
{
    bool Supported { get; }
    ForegroundKind Kind { get; }
    /// <summary>The program in front is a game even though the launcher did not start it: a full-screen window, or a program from a game store folder (Steam, Epic, Xbox, GOG).</summary>
    bool GameInFront { get; }
    /// <summary>The front window changed its kind.</summary>
    event Action? Changed;
    /// <summary>The well-known app or website in front, looked at right now (see ForegroundBrand); "self" for this companion's own windows.</summary>
    string? FrontBrand() => null;
    /// <summary>Why the program in front counts as a game (for the settings: "Vollbild-Fenster von x.exe"); null when it does not.</summary>
    string? GameReason => null;
    /// <summary>The program in front (file name without .exe), null for the desktop, this app or when unknown.</summary>
    string? FrontProgram => null;
    /// <summary>Watching costs a little – only while the island's place depends on it.</summary>
    void SetActive(bool on);
}

public sealed class NullForegroundWatcher : IForegroundWatcher
{
    public static readonly NullForegroundWatcher Instance = new();
    public bool Supported => false;
    public ForegroundKind Kind => ForegroundKind.Program;
    public bool GameInFront => false;
    public event Action? Changed { add { } remove { } }
    public void SetActive(bool on) { }
}

/// <summary>A song or video the PC plays (or has paused): which program, title and artist/channel.</summary>
/// <summary>What the PC plays: program, title, artist, playing or paused; the position and length in milliseconds (0 = the program does not say) and a small cover picture (data URL, may be missing) with a key that changes with the song.</summary>
public sealed record NowPlayingInfo(string App, string Title, string Artist, bool Playing, long PositionMs = 0, long DurationMs = 0, string? Cover = null, string CoverKey = "");

public interface INowPlaying
{
    bool Supported { get; }
    /// <summary>The playing session first, otherwise the paused one; null when nothing has media.</summary>
    NowPlayingInfo? Current();
}

public sealed class NullNowPlaying : INowPlaying
{
    public static readonly NullNowPlaying Instance = new();
    public bool Supported => false;
    public NowPlayingInfo? Current() => null;
}

/// <summary>
/// A song read from a small text file (title, artist, length in ms – one per line) – only for the automatic tests (headless companion with
/// PGL_TEST_MEDIA_FILE). No file = nothing plays. The position counts from the moment the file was written.
/// </summary>
public sealed class FileNowPlaying : INowPlaying
{
    readonly string _path;
    public FileNowPlaying(string path) => _path = path;
    public bool Supported => true;
    public NowPlayingInfo? Current()
    {
        try
        {
            if (!File.Exists(_path)) return null;
            var l = File.ReadAllLines(_path);
            if (l.Length < 2) return null;
            var length = l.Length > 2 && long.TryParse(l[2], out var d) ? d : 0;
            var pos = (long)(DateTime.UtcNow - File.GetLastWriteTimeUtc(_path)).TotalMilliseconds;
            return new NowPlayingInfo("Testplayer", l[0], l[1], true, length > 0 ? Math.Clamp(pos, 0, length) : 0, length, null, "test-" + l[0].GetHashCode().ToString("x"));
        }
        catch { return null; }
    }
}

public sealed class NullDesktopIsland : IDesktopIsland
{
    public static readonly NullDesktopIsland Instance = new();
    public bool Supported => false;
    public bool Visible => false;
    public string? SetVisible(bool on) => on ? "Die JARVIS-Insel auf dem Bildschirm gibt es nur im Windows-Begleiter." : null;
    public void SetLook(string position, int opacityPercent) { }
}

public sealed class NullOverlay : IOverlay
{
    public static readonly NullOverlay Instance = new();
    public bool Supported => false;
    public string? Visible => null;
    public string? Toggle(string mode) => "Das Overlay gibt es nur im Windows-Begleiter.";
    public void Hide() { }
    public event Action? Changed { add { } remove { } }
}

public interface IPowerControl
{
    bool Supported { get; }
    /// <summary>Runs "lock", "sleep", "restart", "shutdown" or "cancel". Restart/shutdown wait <paramref name="delaySeconds"/> and can be cancelled.</summary>
    string? Run(string action, int delaySeconds);
}

public sealed record GpuDriver(string Name, string? Version, string? Date);

public interface IHardwareInfo
{
    bool Supported { get; }
    List<GpuDriver> Gpus();
    /// <summary>Folders with Windows Error Reporting files (Report.wer) – read only.</summary>
    IEnumerable<string> CrashReportFolders();
}

public sealed class NullHardwareInfo : IHardwareInfo
{
    public static readonly NullHardwareInfo Instance = new();
    public bool Supported => false;
    public List<GpuDriver> Gpus() => new();
    public IEnumerable<string> CrashReportFolders() => Array.Empty<string>();
}

public sealed class NullPower : IPowerControl
{
    public static readonly NullPower Instance = new();
    public bool Supported => false;
    public string? Run(string action, int delaySeconds) => "Energie-Aktionen sind nur im Windows-Begleiter verfügbar.";
}

public interface ILauncher
{
    /// <summary>Starts an already validated item. Must not interpret the target through a shell command line.</summary>
    LaunchResult Launch(LibraryItem item);
    /// <summary>Platform specific validation (e.g. allowed file extensions). Return null if valid.</summary>
    string? ValidateExecutable(string path);
    string? ExtractIcon(string path);
    /// <summary>Opens an http/https address in the default browser (the caller has checked the address). Null = done, else why not.</summary>
    /// <summary>Opens the program's own uninstaller (Steam, or the entry in "Apps &amp; Features"); it asks at the PC before anything is removed.</summary>
    LaunchResult Uninstall(LibraryItem item) => new(false, "Deinstallieren geht nur im Windows-Begleiter.", "unsupported");
    string? OpenUrl(string url) => "Links am PC öffnen geht nur im Windows-Begleiter.";
}

public sealed record ProcessInfo(int Pid, string Name, string? Path);

public interface IProcessSource
{
    IReadOnlyList<ProcessInfo> Snapshot();
    /// <summary>Without paths it is much cheaper (no handle per process) – paths are only needed for games detected by folder.</summary>
    IReadOnlyList<ProcessInfo> Snapshot(bool withPaths) => Snapshot();
}

/// <summary>
/// Remembers the executable path per process id, so each process is opened only once instead of every scan.
/// A recycled id with a different process name is looked up again.
/// </summary>
public sealed class ProcessPathCache
{
    readonly Dictionary<int, (string name, string? path)> _known = new();

    /// <summary>Paths for the current processes; <paramref name="resolve"/> is only called for processes not seen before.</summary>
    public IReadOnlyList<ProcessInfo> Resolve(IEnumerable<(int pid, string name)> current, Func<int, string?> resolve)
    {
        var list = new List<ProcessInfo>();
        var seen = new HashSet<int>();
        foreach (var (pid, name) in current)
        {
            seen.Add(pid);
            if (!_known.TryGetValue(pid, out var k) || k.name != name) _known[pid] = k = (name, resolve(pid));
            list.Add(new ProcessInfo(pid, name, k.path));
        }
        foreach (var gone in _known.Keys.Where(p => !seen.Contains(p)).ToList()) _known.Remove(gone);
        return list;
    }

    public int Count => _known.Count;
}

public sealed class PlayRequest
{
    public required string FilePath { get; init; }
    public required string PlaybackId { get; init; }
    public string? OutputDeviceId { get; init; }
    public float Volume { get; init; } = 1f;
    public string? MonitorDeviceId { get; init; }
    public float MonitorVolume { get; init; } = 1f;
    /// <summary>Repeat until stopped.</summary>
    public bool Loop { get; init; }
}

public interface IAudioEngine
{
    bool Supported { get; }
    string? UnsupportedReason { get; }
    IReadOnlyList<AudioDevice> Devices();
    /// <summary>Starts playback; returns duration if known. Invokes <paramref name="onEnded"/> on completion.</summary>
    TimeSpan? Play(PlayRequest request, Action<string, string?> onEnded);
    void Stop(string playbackId);
    void Pause(string playbackId);
    void Resume(string playbackId);
    void StopAll();
    /// <summary>Changes the volume of a sound that is playing right now (main output and monitor, 0..2) – the slider then works at once, not only for the next sound.</summary>
    void SetVolume(string playbackId, float volume, float monitorVolume) { }
    /// <summary>Mixes the microphone into the soundboard output (for a virtual cable). Returns an error message or null.</summary>
    string? SetMicPassthrough(bool enabled, string? micDeviceId, string? outputDeviceId, float volume);
    bool MicPassthroughActive { get; }
    /// <summary>Current mic peak level 0..1 while passthrough is active; null otherwise.</summary>
    float? MicLevel { get; }
    string? PlayTestTone(string? deviceId, float volume);
    /// <summary>Records the microphone for <paramref name="duration"/> and reports its peak level (0..1) about 10× per second.
    /// Independent of the passthrough; nothing is stored or sent anywhere.</summary>
    Task<MicTestResult> MicTestAsync(string? deviceId, TimeSpan duration, Action<float> onLevel);
    /// <summary>Raised when an audio device is plugged in/removed, enabled/disabled or the Windows default changes.</summary>
    event Action? DevicesChanged;
    /// <summary>Can the Windows default microphones be muted (endpoint mute, like the speaker icon in Windows)?</summary>
    bool MicMuteSupported => false;
    /// <summary>Mutes the default microphones (multimedia and communication) that were not muted yet; returns their ids.</summary>
    IReadOnlyList<string> MuteDefaultMics() => throw new NotSupportedException("Nur im Windows-Begleiter.");
    /// <summary>Unmutes exactly these microphones (the ones muted before) – others stay as they are.</summary>
    void UnmuteMics(IEnumerable<string> ids) { }
}

public sealed record MicTestResult(string? Device, float Peak, float Average, string? Error);

public interface IHotkeyRegistrar
{
    bool Supported { get; }
    /// <summary>Registers a combination. Returns null on success or an error text (e.g. already used by another program).</summary>
    string? Register(int id, string keys, Action onPressed);
    void Unregister(int id);
    void UnregisterAll();
}

public sealed class MetricsSample
{
    public DateTime At { get; set; } = DateTime.UtcNow;
    public double? CpuPercent { get; set; }
    public string? CpuName { get; set; }
    public int? CpuCores { get; set; }
    public double? CpuTempC { get; set; }
    public string CpuTempSource { get; set; } = "Nicht verfügbar";
    public long? MemTotalBytes { get; set; }
    public long? MemUsedBytes { get; set; }
    public List<GpuSample> Gpus { get; set; } = new();
    public List<DiskSample> Disks { get; set; } = new();
    public double? UptimeHours { get; set; }
    public string? FpsStatus { get; set; } = "Nicht verfügbar – benötigt einen Frame-Capture-Dienst (z. B. PresentMon), der nicht eingebunden ist.";
    public Dictionary<string, string> Sources { get; set; } = new();
    /// <summary>Values switched off in the settings (cpu, ram, gpu, disks) – not measured, so the UI says "ausgeschaltet" instead of "nicht verfügbar".</summary>
    public List<string> Off { get; set; } = new();
    // 3.66 – filled by the monitor service (not by the metrics sources): live FPS, network speed, drive activity, own use.
    public Pgl.Core.Services.FpsLive? Fps { get; set; }
    public NetSample? Net { get; set; }
    public List<DiskIo>? DiskIo { get; set; }
    public SelfUsage? Self { get; set; }
}

/// <summary>Network speed in bytes per second (the pages show Mbit/s), the active connections and the data since the companion started.</summary>
public sealed record NetSample(long? DownBps, long? UpBps, long? RxSinceStart, long? TxSinceStart, List<NetLink> Links);
public sealed record NetLink(string Name, string Kind, long? SpeedBps);
/// <summary>What the companion itself uses (so its own load can be told apart).</summary>
public sealed record SelfUsage(double? CpuPercent, double RamMb, int Threads);

public sealed class GpuSample
{
    public string Name { get; set; } = "";
    public double? UtilPercent { get; set; }
    public double? TempC { get; set; }
    public long? MemUsedBytes { get; set; }
    public long? MemTotalBytes { get; set; }
    public string Source { get; set; } = "";
}

public sealed record DiskSample(string Name, string Label, long TotalBytes, long FreeBytes);

public interface IMetricsSource
{
    MetricsSample Sample();
    /// <summary>Which values are measured. Sources that can skip expensive queries (e.g. nvidia-smi) do so for switched-off values.</summary>
    void Apply(MetricSwitches on) { }
}

/// <summary>Each value of the PC monitor can be switched off; off means not measured at all (not just hidden).</summary>
public sealed class MetricSwitches
{
    public bool Cpu { get; set; } = true;
    public bool Ram { get; set; } = true;
    /// <summary>Utilization, graphics memory and temperature of the graphics card.</summary>
    public bool Gpu { get; set; } = true;
    /// <summary>Free space per drive.</summary>
    public bool Disks { get; set; } = true;

    public MetricSwitches Copy() => new() { Cpu = Cpu, Ram = Ram, Gpu = Gpu, Disks = Disks };

    /// <summary>Removes switched-off values from a sample (for sources that measured them anyway) and lists them in <see cref="MetricsSample.Off"/>.</summary>
    public MetricsSample Strip(MetricsSample s)
    {
        s.Off.Clear();
        if (!Cpu) { s.CpuPercent = null; s.CpuTempC = null; s.Sources.Remove("cpu"); s.Off.Add("cpu"); }
        if (!Ram) { s.MemUsedBytes = null; s.MemTotalBytes = null; s.Sources.Remove("ram"); s.Off.Add("ram"); }
        if (!Gpu) { s.Gpus = new(); s.Off.Add("gpu"); }
        if (!Disks) { s.Disks = new(); s.Off.Add("disks"); }
        return s;
    }
}

/// <summary>The platform source with the user's switches applied – used by everything in the companion that reads values.</summary>
public sealed class SwitchedMetrics(IMetricsSource inner, Func<MetricSwitches> on) : IMetricsSource
{
    public MetricsSample Sample() => on().Strip(inner.Sample());
    public void Apply(MetricSwitches s) => inner.Apply(s);
}

public interface IAutostart
{
    bool Supported { get; }
    bool IsEnabled();
    string? SetEnabled(bool enabled);
}

public interface ISecretProtector
{
    string Protect(string plain);
    string? Unprotect(string protectedValue);
    string Description { get; }
}

public interface IDesktopIntegration
{
    bool CanPickFiles { get; }
    Task<string?> PickExecutableAsync();
    void OpenFolder(string path);
    void ShowPairingRequest(string deviceName);
    void ShowToast(string title, string message);
    IReadOnlyList<DetectedItem> StartMenuApps();
    /// <summary>True if <see cref="StartMenuApps"/> really lists installed apps (needed to recognise installed Game Pass games).</summary>
    bool CanListApps { get; }
    /// <summary>Opens a Microsoft Store product (already validated id) in the Xbox app or Store. Returns an error text or null.</summary>
    string? OpenStoreProduct(string productId);
    /// <summary>Asks the Steam client to install a game (already validated numeric app id). Returns an error text or null.</summary>
    string? OpenSteamInstall(string appId);
    /// <summary>Asks the Epic Games Launcher to install a game ("namespace:catalogItemId:appName", already validated).</summary>
    string? OpenEpicInstall(string epicId);
}

public interface IDetector
{
    string Name { get; }
    IEnumerable<DetectedItem> Detect();
}

public interface IUpdateInstaller
{
    bool Supported { get; }
    /// <summary>Replaces the running executable with <paramref name="newFile"/> and restarts. Returns error or null.</summary>
    string? Install(string newFile);
    /// <summary>True if the previous version is kept and can be restored.</summary>
    bool CanRollback => false;
    string? Rollback() => "Nur im Windows-Begleiter möglich.";
}


/// <summary>One monitor in desktop coordinates (pixels).</summary>
public sealed record ScreenInfo(int Index, string Name, int X, int Y, int Width, int Height, bool Primary);

/// <summary>An encoded picture of a monitor (JPEG on Windows), scaled to at most the requested width. When Windows does
/// not allow a picture (locked, sign-in or UAC prompt) <see cref="Data"/> is empty and <see cref="Problem"/> says why.</summary>
public sealed record ScreenFrame(byte[] Data, string Mime, int Width, int Height, ScreenInfo Screen, string? Problem = null);

public interface IScreenCapture
{
    bool Supported { get; }
    string? UnsupportedReason { get; }
    /// <summary>True only for the developer test picture (headless companion with PGL_REMOTE_TESTSOURCE=1), never on a real PC.</summary>
    bool IsTestSource => false;
    IReadOnlyList<ScreenInfo> Screens();
    ScreenFrame Capture(int screen, int maxWidth, int quality);
}

public enum RemoteButton { Left, Right, Middle }

/// <summary>Normal Windows input (SendInput) – the same as a mouse and keyboard at the PC. No elevation, no driver.</summary>
public interface IRemoteInput
{
    bool Supported { get; }
    /// <summary>Moves the pointer to a point given as 0..1 of the monitor.</summary>
    void MoveTo(ScreenInfo screen, double x, double y);
    void Button(RemoteButton button, bool down);
    /// <summary>Wheel steps (120 = one notch); positive dy scrolls up, positive dx scrolls right.</summary>
    void Wheel(int dy, int dx);
    /// <summary>Types text as Unicode characters (independent of the keyboard layout).</summary>
    void Text(string text);
    /// <summary>Presses (or releases) one key from <see cref="RemoteKeys.Names"/>.</summary>
    void Key(string key, bool down);
    /// <summary>Releases every button and key this session pressed (after a cancel or when the session ends).</summary>
    void ReleaseAll();
}

/// <summary>Keys a remote device may press. Letters and digits are only for combinations (Ctrl+C); text goes through Text().</summary>
public static class RemoteKeys
{
    public static readonly HashSet<string> Modifiers = new() { "Ctrl", "Alt", "Shift", "Win" };
    public static readonly HashSet<string> Names = new(new[]
    {
        "Enter", "Escape", "Tab", "Backspace", "Delete", "Insert", "Home", "End", "PageUp", "PageDown", "Up", "Down", "Left", "Right", "Space",
        "PrintScreen", "ContextMenu",
    }.Concat(Modifiers).Concat(Enumerable.Range(1, 12).Select(i => "F" + i)).Concat(Enumerable.Range('A', 26).Select(c => ((char)c).ToString())).Concat(Enumerable.Range(0, 10).Select(i => i.ToString())));
}

public sealed class NullScreenCapture : IScreenCapture
{
    public static readonly NullScreenCapture Instance = new();
    public bool Supported => false;
    public string? UnsupportedReason => "Die Bildschirmübertragung gibt es nur im Windows-Begleiter.";
    public IReadOnlyList<ScreenInfo> Screens() => Array.Empty<ScreenInfo>();
    public ScreenFrame Capture(int screen, int maxWidth, int quality) => throw new NotSupportedException(UnsupportedReason);
}

public sealed class NullRemoteInput : IRemoteInput
{
    public static readonly NullRemoteInput Instance = new();
    public bool Supported => false;
    public void MoveTo(ScreenInfo screen, double x, double y) { }
    public void Button(RemoteButton button, bool down) { }
    public void Wheel(int dy, int dx) { }
    public void Text(string text) { }
    public void Key(string key, bool down) { }
    public void ReleaseAll() { }
}


/// <summary>
/// Sound the PC is playing right now (loopback of the default output), as 16-bit PCM in chunks of about 100 ms.
/// Only listens – no default device is changed, the microphone is never recorded.
/// </summary>
public interface IAudioLoopback
{
    bool Supported { get; }
    string? UnsupportedReason { get; }
    /// <summary>Starts listening; <paramref name="onChunk"/> gets interleaved samples, sample rate and channel count. Dispose stops it.</summary>
    IDisposable Start(Action<short[], int, int> onChunk);
}

public sealed class NullAudioLoopback : IAudioLoopback
{
    public static readonly NullAudioLoopback Instance = new();
    public bool Supported => false;
    public string? UnsupportedReason => "Ton gibt es nur im Windows-Begleiter.";
    public IDisposable Start(Action<short[], int, int> onChunk) => throw new NotSupportedException(UnsupportedReason);
}


/// <summary>Live activity of one drive. Values the system does not give stay null.</summary>
public sealed record DiskIo(string Name, double? ReadBps, double? WriteBps, double? BusyPercent);

/// <summary>Health of a physical drive as the system reports it (SMART via Windows' storage reliability counters).</summary>
public sealed record DriveHealth(string Name, string? MediaType, string? Health, double? TempC, double? WearPercent, long? ReadErrors, long? WriteErrors, long? PowerOnHours);

public interface IDiskActivity
{
    bool Supported { get; }
    /// <summary>Rates since the previous call (the first call gives nulls).</summary>
    List<DiskIo> Read();
    /// <summary>Drive health; slow – call only when someone looks. Null when the system cannot tell.</summary>
    Task<List<DriveHealth>?> HealthAsync(CancellationToken ct) => Task.FromResult<List<DriveHealth>?>(null);
}

public sealed class NullDiskActivity : IDiskActivity
{
    public static readonly NullDiskActivity Instance = new();
    public bool Supported => false;
    public List<DiskIo> Read() => new();
}

/// <summary>Linux: sectors read/written and time spent doing I/O from /proc/diskstats (whole disks only, no partitions).</summary>
public sealed class ProcDiskActivity : IDiskActivity
{
    readonly Func<string?> _read;
    Dictionary<string, (long rd, long wr, long ioMs)>? _last; DateTime _at;
    public ProcDiskActivity(Func<string?>? read = null) => _read = read ?? (() => File.Exists("/proc/diskstats") ? File.ReadAllText("/proc/diskstats") : null);
    public bool Supported => _read() != null;

    public List<DiskIo> Read()
    {
        var text = _read();
        if (text == null) return new();
        var now = DateTime.UtcNow; var cur = new Dictionary<string, (long, long, long)>();
        foreach (var line in text.Split('\n', StringSplitOptions.RemoveEmptyEntries))
        {
            var p = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            if (p.Length < 14) continue;
            var name = p[2];
            if (name.StartsWith("loop") || name.StartsWith("ram") || name.StartsWith("zram") || name.StartsWith("dm-")) continue;
            if (System.Text.RegularExpressions.Regex.IsMatch(name, @"^(sd[a-z]+|vd[a-z]+|xvd[a-z]+|hd[a-z]+)\d+$|^(nvme\d+n\d+|mmcblk\d+)p\d+$")) continue; // partitions
            cur[name] = (long.Parse(p[5]), long.Parse(p[9]), long.Parse(p[12]));
        }
        var list = new List<DiskIo>();
        var sec = (now - _at).TotalSeconds;
        foreach (var (n, v) in cur)
        {
            if (_last != null && _last.TryGetValue(n, out var o) && sec > 0.2)
                list.Add(new DiskIo(n, Math.Max(0, (v.Item1 - o.rd) * 512 / sec), Math.Max(0, (v.Item2 - o.wr) * 512 / sec), Math.Round(Math.Min(100, (v.Item3 - o.ioMs) / (sec * 10)), 1)));
            else list.Add(new DiskIo(n, null, null, null));
        }
        _last = cur; _at = now;
        return list;
    }
}

public interface IGpuProcesses
{
    bool Supported { get; }
    /// <summary>Measures over about one second. Null when the system cannot tell.</summary>
    Task<List<Pgl.Core.Services.GpuProcUsage>?> ReadAsync(CancellationToken ct);
}

public sealed class NullGpuProcesses : IGpuProcesses
{
    public static readonly NullGpuProcesses Instance = new();
    public bool Supported => false;
    public Task<List<Pgl.Core.Services.GpuProcUsage>?> ReadAsync(CancellationToken ct) => Task.FromResult<List<Pgl.Core.Services.GpuProcUsage>?>(null);
}
