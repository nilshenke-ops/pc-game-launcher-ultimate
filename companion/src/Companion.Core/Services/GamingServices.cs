using Pgl.Core.Infrastructure;
using Pgl.Core.Models;
using Pgl.Core.Platform;
using Pgl.Core.Rpc;
using Pgl.Core.Security;

namespace Pgl.Core.Services;

// ============================================================ Settings

public sealed class SettingsService
{
    readonly JsonStore<Settings> _store;
    readonly IHub _hub;
    public event Action<Settings>? Saved;

    public SettingsService(AppPaths paths, IHub hub)
    {
        _store = new JsonStore<Settings>(paths.File("settings.json"));
        _hub = hub;
    }

    public Settings Get() => _store.Snapshot();

    /// <summary>
    /// Once per installation: Steam, Epic, EA and Xbox links on, so installed games appear in the library without any setup.
    /// Each link can be switched off afterwards and then stays off. Returns true when it switched them on now.
    /// </summary>
    public bool EnableLauncherLinksOnce()
    {
        var done = _store.Update(s =>
        {
            if (s.AutoLinkDone) return false;
            s.SteamEnabled = s.EpicEnabled = s.EaEnabled = s.XboxEnabled = true;
            s.AutoLinkDone = true;
            return true;
        });
        if (done) _hub.Changed("settings");
        return done;
    }

    public sealed class GeneralUpdate
    {
        public string? PcName { get; set; }
        public string? Language { get; set; }
        public bool? HistoryEnabled { get; set; }
        public bool? DownloadNotices { get; set; }
        public bool? RecordSessionPerf { get; set; }
        public bool? FpsAuto { get; set; }
        public bool? StartMinimized { get; set; }
        public bool? KeepRunningInTray { get; set; }
        public int? ProcessScanSeconds { get; set; }
        public bool? NotifyInfo { get; set; }
        public bool? QuietWhileGaming { get; set; }
        public List<string>? MutedNotificationKeys { get; set; }
        public bool? SteamCoversFromCdn { get; set; }
        public bool? GamePassEnabled { get; set; }
        public string? GamePassMarket { get; set; }
        public bool? CoverSearch { get; set; }
        public bool? SteamEnabled { get; set; }
        public bool? EpicEnabled { get; set; }
        public bool? EaEnabled { get; set; }
        public bool? XboxEnabled { get; set; }
        public bool? AppsEnabled { get; set; }
        public string? OverlayCorner { get; set; }
        public Pgl.Core.Platform.MetricSwitches? Metrics { get; set; }
        public int? TransferMaxMb { get; set; }
        public int? ShareTtlMinutes { get; set; }
        public bool? ShareKnownOnly { get; set; }
        public bool? TransferHistoryEnabled { get; set; }
        public bool? TransferNotify { get; set; }
        public int? ShelfCleanDays { get; set; }
        public bool? SharePreviews { get; set; }
    }

    public Settings SaveGeneral(GeneralUpdate u)
    {
        if (u.Language is { } l && l is not ("de" or "en")) throw new RpcException("invalid-params", "Sprache muss de oder en sein.");
        if (u.GamePassMarket is { } gm && !System.Text.RegularExpressions.Regex.IsMatch(gm, "^[A-Z]{2}$")) throw new RpcException("invalid-params", "Markt muss ein Ländercode aus zwei Großbuchstaben sein (z. B. DE).");
        if (u.OverlayCorner is { } oc && oc is not ("top-left" or "top-right" or "bottom-left" or "bottom-right")) throw new RpcException("invalid-params", "Ecke muss top-left, top-right, bottom-left oder bottom-right sein.");
        if (u.ProcessScanSeconds is { } p && (p < 2 || p > 60)) throw new RpcException("invalid-params", "Prüfintervall muss zwischen 2 und 60 Sekunden liegen.");
        if (u.TransferMaxMb is { } mb && (mb < 1 || mb > 4096)) throw new RpcException("invalid-params", "Größte Datei: 1 bis 4096 MB.");
        if (u.ShareTtlMinutes is { } ttl && (ttl < 1 || ttl > 15)) throw new RpcException("invalid-params", "Gültigkeit des QR-Codes: 1 bis 15 Minuten.");
        if (u.ShelfCleanDays is { } cd && (cd < 0 || cd > 365)) throw new RpcException("invalid-params", "Aufräumen: 0 (nie) bis 365 Tage.");
        var s = _store.Update(s =>
        {
            if (u.PcName != null) s.PcName = DeviceStore.Sanitize(u.PcName, 40, s.PcName);
            if (u.Language != null) s.Language = u.Language;
            if (u.HistoryEnabled != null) s.HistoryEnabled = u.HistoryEnabled.Value;
            if (u.DownloadNotices != null) s.DownloadNotices = u.DownloadNotices.Value;
            if (u.RecordSessionPerf != null) s.RecordSessionPerf = u.RecordSessionPerf.Value;
            if (u.FpsAuto != null) s.FpsAuto = u.FpsAuto.Value;
            if (u.StartMinimized != null) s.StartMinimized = u.StartMinimized.Value;
            if (u.KeepRunningInTray != null) s.KeepRunningInTray = u.KeepRunningInTray.Value;
            if (u.ProcessScanSeconds != null) s.ProcessScanSeconds = u.ProcessScanSeconds.Value;
            if (u.NotifyInfo != null) s.NotifyInfo = u.NotifyInfo.Value;
            if (u.QuietWhileGaming != null) s.QuietWhileGaming = u.QuietWhileGaming.Value;
            if (u.MutedNotificationKeys != null) s.MutedNotificationKeys = u.MutedNotificationKeys.Take(50).ToList();
            if (u.SteamCoversFromCdn != null) s.SteamCoversFromCdn = u.SteamCoversFromCdn.Value;
            if (u.GamePassEnabled != null) s.GamePassEnabled = u.GamePassEnabled.Value;
            if (u.GamePassMarket != null) s.GamePassMarket = u.GamePassMarket;
            if (u.CoverSearch != null) s.CoverSearch = u.CoverSearch.Value;
            if (u.SteamEnabled != null) s.SteamEnabled = u.SteamEnabled.Value;
            if (u.EpicEnabled != null) s.EpicEnabled = u.EpicEnabled.Value;
            if (u.EaEnabled != null) s.EaEnabled = u.EaEnabled.Value;
            if (u.XboxEnabled != null) s.XboxEnabled = u.XboxEnabled.Value;
            if (u.AppsEnabled != null) s.AppsEnabled = u.AppsEnabled.Value;
            if (u.OverlayCorner != null) s.OverlayCorner = u.OverlayCorner;
            if (u.Metrics != null) s.Metrics = u.Metrics.Copy();
            if (u.TransferMaxMb != null) s.TransferMaxMb = u.TransferMaxMb.Value;
            if (u.ShareTtlMinutes != null) s.ShareTtlMinutes = u.ShareTtlMinutes.Value;
            if (u.ShareKnownOnly != null) s.ShareKnownOnly = u.ShareKnownOnly.Value;
            if (u.TransferHistoryEnabled != null) s.TransferHistoryEnabled = u.TransferHistoryEnabled.Value;
            if (u.TransferNotify != null) s.TransferNotify = u.TransferNotify.Value;
            if (u.ShelfCleanDays != null) s.ShelfCleanDays = u.ShelfCleanDays.Value;
            if (u.SharePreviews != null) s.SharePreviews = u.SharePreviews.Value;
            return Json.Deserialize<Settings>(Json.Serialize(s))!;
        });
        _hub.Changed("settings");
        Saved?.Invoke(s);
        return s;
    }

    /// <summary>The folder for files between phone and PC (null = the usual one). Checked by TransferService.CheckFolder.</summary>
    public Settings SetTransferFolder(string? folder)
    {
        var s = _store.Update(s => { s.TransferFolder = folder; return Json.Deserialize<Settings>(Json.Serialize(s))!; });
        _hub.Changed("settings"); _hub.Changed("files");
        return s;
    }

    /// <summary>OBS connection: address (ws/wss), password (already protected; keep = unchanged) and replay buffer while playing.</summary>
    public Settings SetObs(string? url, string? protectedPassword, bool keepPassword, bool? replayWhilePlaying)
    {
        if (url != null)
        {
            url = url.Trim();
            if (url.Length > 200 || !Uri.TryCreate(url, UriKind.Absolute, out var u) || u.Scheme is not ("ws" or "wss") || !string.IsNullOrEmpty(u.UserInfo))
                throw new RpcException("invalid-params", "OBS-Adresse muss mit ws:// oder wss:// beginnen, z. B. ws://127.0.0.1:4455.");
        }
        var r = _store.Update(s =>
        {
            // The stored password never follows a new address – otherwise a device could send it to a computer of its choice.
            if (url != null && keepPassword && !string.Equals(url, s.ObsUrl, StringComparison.OrdinalIgnoreCase)) s.ObsPasswordProtected = null;
            if (url != null) s.ObsUrl = url;
            if (!keepPassword) s.ObsPasswordProtected = protectedPassword;
            if (replayWhilePlaying != null) s.ObsReplayWhilePlaying = replayWhilePlaying.Value;
            return Json.Deserialize<Settings>(Json.Serialize(s))!;
        });
        _hub.Changed("settings");
        return r;
    }

    static readonly System.Text.RegularExpressions.Regex OverlayWidgetId = new("^([a-z]{2,20}|plugin:[a-z0-9.-]{3,64}:[a-z0-9-]{1,32}|custom:cw_[A-Za-z0-9_-]{1,40})$");

    static readonly System.Text.RegularExpressions.Regex HostName = new(@"^(?=.{1,253}$)([A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)(\.[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$");

    /// <summary>Own ping targets: host name or IP address only (no addresses with port or path), at most 3.</summary>
    public Settings SetPingTargets(List<PingTarget> targets)
    {
        if (targets.Count > 3) throw new RpcException("invalid-params", "Höchstens 3 eigene Ziele.");
        foreach (var t in targets)
        {
            t.Host = (t.Host ?? "").Trim();
            if (!System.Net.IPAddress.TryParse(t.Host, out _) && !HostName.IsMatch(t.Host))
                throw new RpcException("invalid-params", $"„{t.Host}“ ist kein Hostname und keine IP-Adresse (ohne http://, Port oder Pfad).");
            t.Label = Security.DeviceStore.Sanitize(t.Label, 40, t.Host);
        }
        var r = _store.Update(s => { s.PingTargets = targets; return Json.Deserialize<Settings>(Json.Serialize(s))!; });
        _hub.Changed("network");
        return r;
    }

    /// <summary>Where the island window shows (the island in the app itself is always possible):
    /// app = only in the app, desktop = on the desktop, programs = over all programs (Discord …) but not in games, games = only in games, all = everywhere.</summary>
    public static readonly string[] IslandScopes = { "app", "desktop", "programs", "games", "all" };
    public static string ScopeOf(Settings s) => s.IslandScope is { } sc && IslandScopes.Contains(sc) ? sc : s.IslandDesktop ? (s.IslandInGames ? "all" : "programs") : (s.IslandInGames ? "games" : "app");

    /// <summary>JARVIS island: the old two switches (desktop/over programs, during games) or the new scope.</summary>
    public Settings SetIsland(bool? desktop, bool? games, string? scope = null)
    {
        if (scope != null && !IslandScopes.Contains(scope)) throw new RpcException("invalid-params", "Unbekannter Bereich für die Insel.");
        var r = _store.Update(s =>
        {
            if (desktop != null) { s.IslandDesktop = desktop.Value; s.IslandScope = null; }
            if (games != null) { s.IslandInGames = games.Value; s.IslandScope = null; }
            if (scope != null)
            {
                s.IslandScope = scope;
                s.IslandDesktop = scope is "desktop" or "programs" or "all";
                s.IslandInGames = scope is "games" or "all";
            }
            return Json.Deserialize<Settings>(Json.Serialize(s))!;
        });
        _hub.Changed("island");
        return r;
    }

    /// <summary>What the island may be set to (everything else is refused).</summary>
    public static class IslandLook
    {
        public static readonly string[] Styles = { "default", "neon", "minimal", "glass", "blue", "purple", "mono" };
        public static readonly string[] Eyes = { "auto", "cyan", "green", "pink", "orange", "white" };
        public static readonly string[] EyeSizes = { "s", "m", "l" };
        public static readonly string[] Widgets = { "game", "start", "clock", "music", "focus", "stopwatch", "stats", "temp", "net", "volume", "profile", "sounds", "note" };
        public static readonly string[] Positions = { "center", "left", "right" };
        public static readonly string[] Effects = { "none", "sakura", "snow", "stars", "rain", "bubbles", "fireflies", "confetti", "leaves", "hearts" };
        public static bool ValidAccent(string a) => a is "default" or "auto" || System.Text.RegularExpressions.Regex.IsMatch(a, "^#[0-9a-fA-F]{6}$");
        public static readonly string[] DefaultWidgets = { "game", "clock", "music", "focus", "stats" };
        public const int MinOpacity = 50, MaxOpacity = 100;
    }

    public sealed class IslandLookUpdate
    {
        public string? Style { get; init; } public string? Eye { get; init; } public string? EyeSize { get; init; }
        public List<string>? Widgets { get; init; } public string? Position { get; init; } public int? Opacity { get; init; }
        /// <summary>The island's layout (areas, tiles, their options); with ResetLayout = true the usual island comes back.</summary>
        public System.Text.Json.JsonElement? Layout { get; init; }
        public string? Accent { get; init; } public string? Effect { get; init; }
        public bool ResetLayout { get; init; }
    }

    static readonly string[] LayoutTabs = { "home", "dash", "game", "music", "jarvis", "focus", "inbox", "apps", "controls", "audio", "system", "pc", "note", "shelf", "tools", "world", "lists" };
    static readonly string[] LayoutTiles = { "jarvis", "game", "music", "focus", "pc", "calendar", "weather", "system", "volume", "network", "battery", "clock", "note",
        "dice", "counter", "countdown", "checklist", "breathe", "stopwatch", "links", "devbattery" };
    static readonly string[] LayoutViews = { "cards", "list", "grid" };
    static readonly System.Text.RegularExpressions.Regex TileIdRx = new("^[a-z0-9]{1,16}$"), OptKeyRx = new("^[a-zA-Z]{1,16}$");
    public const int MaxLayoutChars = 12000;

    /// <summary>
    /// Checks the island layout before it is kept: only the known areas and tile kinds, at most 20 areas and 12 tiles per page, short ids,
    /// and options that are plain values (text up to 300 characters, numbers, yes/no). Anything else is refused – nothing unknown is stored.
    /// </summary>
    public static System.Text.Json.Nodes.JsonObject CheckIslandLayout(System.Text.Json.JsonElement e)
    {
        static RpcException Bad(string m) => new("invalid-params", m);
        if (e.ValueKind != System.Text.Json.JsonValueKind.Object) throw Bad("Das Insel-Layout muss ein Objekt sein.");
        var raw = e.GetRawText();
        if (raw.Length > MaxLayoutChars) throw Bad("Das Insel-Layout ist zu groß.");
        foreach (var p in e.EnumerateObject())
        {
            if (p.Name == "tabs")
            {
                if (p.Value.ValueKind != System.Text.Json.JsonValueKind.Array || p.Value.GetArrayLength() > 20) throw Bad("Ungültige Bereiche der Insel.");
                foreach (var t in p.Value.EnumerateArray())
                    if (t.ValueKind != System.Text.Json.JsonValueKind.String || !LayoutTabs.Contains(t.GetString())) throw Bad("Unbekannter Bereich der Insel.");
            }
            else if (p.Name is "home" or "dash")
            {
                if (p.Value.ValueKind != System.Text.Json.JsonValueKind.Array || p.Value.GetArrayLength() > 12) throw Bad("Zu viele Kacheln in der Insel.");
                foreach (var tile in p.Value.EnumerateArray()) CheckTile(tile);
            }
            else if (p.Name == "view")
            {
                // How the tiles of a page are laid out: cards, list or grid.
                if (p.Value.ValueKind != System.Text.Json.JsonValueKind.Object) throw Bad("Ungültige Ansicht der Insel.");
                foreach (var v in p.Value.EnumerateObject())
                    if (v.Name is not ("home" or "dash") || v.Value.ValueKind != System.Text.Json.JsonValueKind.String || !LayoutViews.Contains(v.Value.GetString())) throw Bad("Unbekannte Ansicht der Insel.");
            }
            else throw Bad("Unbekannter Teil des Insel-Layouts: " + p.Name);
        }
        return System.Text.Json.Nodes.JsonNode.Parse(raw)!.AsObject();

        static void CheckTile(System.Text.Json.JsonElement t)
        {
            if (t.ValueKind != System.Text.Json.JsonValueKind.Object) throw Bad("Ungültige Kachel.");
            foreach (var p in t.EnumerateObject())
            {
                switch (p.Name)
                {
                    case "id": if (p.Value.ValueKind != System.Text.Json.JsonValueKind.String || !TileIdRx.IsMatch(p.Value.GetString()!)) throw Bad("Ungültige Kennung einer Kachel."); break;
                    case "type": if (p.Value.ValueKind != System.Text.Json.JsonValueKind.String || !LayoutTiles.Contains(p.Value.GetString())) throw Bad("Unbekannte Kachel."); break;
                    case "opts":
                        if (p.Value.ValueKind != System.Text.Json.JsonValueKind.Object) throw Bad("Ungültige Einstellungen einer Kachel.");
                        var n = 0;
                        foreach (var o in p.Value.EnumerateObject())
                        {
                            if (++n > 16 || !OptKeyRx.IsMatch(o.Name)) throw Bad("Ungültige Einstellung einer Kachel.");
                            var ok = o.Value.ValueKind switch
                            {
                                System.Text.Json.JsonValueKind.String => o.Value.GetString()!.Length <= 300,
                                System.Text.Json.JsonValueKind.Number or System.Text.Json.JsonValueKind.True or System.Text.Json.JsonValueKind.False => true,
                                _ => false,
                            };
                            if (!ok) throw Bad("Ungültiger Wert in einer Kachel.");
                        }
                        break;
                    default: throw Bad("Unbekanntes Feld einer Kachel.");
                }
            }
            if (!t.TryGetProperty("id", out _) || !t.TryGetProperty("type", out _)) throw Bad("Einer Kachel fehlt Kennung oder Art.");
        }
    }

    /// <summary>Look of the island (template, eyes, widgets, place, opacity) – only known values; the island window and every device see the change.</summary>
    public Settings SetIslandLook(IslandLookUpdate u)
    {
        if (u.Style is { } st && !IslandLook.Styles.Contains(st)) throw new RpcException("invalid-params", "Unbekannte Vorlage der Insel.");
        if (u.Eye is { } ey && !IslandLook.Eyes.Contains(ey)) throw new RpcException("invalid-params", "Unbekannte Augenfarbe.");
        if (u.EyeSize is { } es && !IslandLook.EyeSizes.Contains(es)) throw new RpcException("invalid-params", "Augengröße muss s, m oder l sein.");
        if (u.Position is { } po && !IslandLook.Positions.Contains(po)) throw new RpcException("invalid-params", "Position muss center, left oder right sein.");
        if (u.Opacity is { } op && (op < IslandLook.MinOpacity || op > IslandLook.MaxOpacity)) throw new RpcException("invalid-params", $"Deckkraft muss zwischen {IslandLook.MinOpacity} und {IslandLook.MaxOpacity} liegen.");
        List<string>? widgets = null;
        if (u.Widgets != null)
        {
            if (u.Widgets.Any(w => !IslandLook.Widgets.Contains(w))) throw new RpcException("invalid-params", "Unbekanntes Insel-Widget.");
            widgets = IslandLook.Widgets.Where(u.Widgets.Contains).ToList(); // fixed order, no duplicates
        }
        if (u.Accent is { } ac && !IslandLook.ValidAccent(ac)) throw new RpcException("invalid-params", "Farbe der Insel: default, auto oder #rrggbb.");
        if (u.Effect is { } ef && !IslandLook.Effects.Contains(ef)) throw new RpcException("invalid-params", "Unbekannter Effekt der Insel.");
        var layout = u.Layout is { } le && le.ValueKind != System.Text.Json.JsonValueKind.Null ? CheckIslandLayout(le) : null;
        var r = _store.Update(s =>
        {
            if (layout != null) s.IslandLayout = layout;
            else if (u.ResetLayout) s.IslandLayout = null;
            if (u.Accent != null) s.IslandAccent = u.Accent.ToLowerInvariant();
            if (u.Effect != null) s.IslandEffect = u.Effect;
            if (u.Style != null) s.IslandStyle = u.Style;
            if (u.Eye != null) s.IslandEye = u.Eye;
            if (u.EyeSize != null) s.IslandEyeSize = u.EyeSize;
            if (widgets != null) s.IslandWidgets = widgets;
            if (u.Position != null) s.IslandPosition = u.Position;
            if (u.Opacity != null) s.IslandOpacity = u.Opacity.Value;
            return Json.Deserialize<Settings>(Json.Serialize(s))!;
        });
        _hub.Changed("island");
        return r;
    }

    /// <summary>Arrangement of the large overlay (checked: known id format, at most 24 widgets, positions on screen, sensible sizes).</summary>
    public Settings SetOverlayLayout(OverlayLayout? layout)
    {
        if (layout != null) CheckLayout(layout);
        var r = _store.Update(s => { s.OverlayLayout = layout; return Json.Deserialize<Settings>(Json.Serialize(s))!; });
        _hub.Changed("overlay");
        return r;
    }

    static readonly System.Text.RegularExpressions.Regex PresetId = new("^hud_[A-Za-z0-9_-]{1,40}$");

    /// <summary>Saves a HUD arrangement under a name (new or replaced by id). The layout is checked like the live one.</summary>
    public List<OverlayPreset> SaveOverlayPreset(string id, string name, OverlayLayout layout)
    {
        if (!PresetId.IsMatch(id)) throw new RpcException("invalid-params", "Ungültige Kennung.");
        name = name.Trim();
        if (name.Length is 0 or > 40) throw new RpcException("invalid-params", "Name: 1–40 Zeichen.");
        CheckLayout(layout);
        var r = _store.Update(s =>
        {
            var i = s.OverlayPresets.FindIndex(p => p.Id == id);
            if (i < 0 && s.OverlayPresets.Count >= 10) throw new RpcException("limit", "Höchstens 10 HUD-Layouts.");
            var p = new OverlayPreset { Id = id, Name = name, Layout = layout };
            if (i < 0) s.OverlayPresets.Add(p); else s.OverlayPresets[i] = p;
            return s.OverlayPresets.ToList();
        });
        _hub.Changed("overlay");
        return r;
    }

    public bool RemoveOverlayPreset(string id)
    {
        var removed = _store.Update(s => s.OverlayPresets.RemoveAll(p => p.Id == id) > 0);
        _hub.Changed("overlay");
        return removed;
    }

    /// <summary>Puts a saved HUD arrangement on the overlay (a copy – changing the overlay later does not change the saved one).</summary>
    public Settings ApplyOverlayPreset(string id)
    {
        var p = Get().OverlayPresets.FirstOrDefault(x => x.Id == id) ?? throw new RpcException("not-found", "HUD-Layout nicht gefunden.");
        return SetOverlayLayout(Json.Deserialize<OverlayLayout>(Json.Serialize(p.Layout))!);
    }

    static void CheckLayout(OverlayLayout layout)
    {
        {
            if (layout.Widgets.Count > 24) throw new RpcException("invalid-params", "Höchstens 24 Widgets im Overlay.");
            if (layout.Widgets.Any(w => !OverlayWidgetId.IsMatch(w.Id ?? ""))) throw new RpcException("invalid-params", "Unbekanntes Widget im Overlay.");
            if (layout.Widgets.Select(w => w.Id).Distinct().Count() != layout.Widgets.Count) throw new RpcException("invalid-params", "Ein Widget ist doppelt im Overlay.");
            layout.Opacity = double.IsFinite(layout.Opacity) ? Math.Clamp(layout.Opacity, 0.4, 1) : 0.85;
            foreach (var w in layout.Widgets)
            {
                w.X = double.IsFinite(w.X) ? Math.Clamp(w.X, 0, 0.98) : 0;
                w.Y = double.IsFinite(w.Y) ? Math.Clamp(w.Y, 0, 0.98) : 0;
                w.W = Math.Clamp(w.W, 200, 1600);
                w.H = w.H == 0 ? 0 : Math.Clamp(w.H, 100, 1200);
            }
        }
    }

    /// <summary>Recording program, overlay program and shortcuts (already validated by CaptureService). Key value null = back to the default.</summary>
    public Settings SetCapture(string? provider, string? overlayProvider, Dictionary<string, string?> keys, Dictionary<string, string?> actionProviders)
    {
        var r = _store.Update(s =>
        {
            if (provider != null) s.CaptureProvider = provider;
            if (overlayProvider != null) s.OverlayProvider = overlayProvider;
            foreach (var (k, v) in keys) { if (v == null) s.CaptureKeys.Remove(k); else s.CaptureKeys[k] = v; }
            foreach (var (a, p) in actionProviders) { if (p == null) s.CaptureActionProviders.Remove(a); else s.CaptureActionProviders[a] = p; }
            return Json.Deserialize<Settings>(Json.Serialize(s))!;
        });
        _hub.Changed("settings");
        _hub.Changed("capture");
        return r;
    }

    /// <summary>Stores the protected Steam Web API key (or removes it). keep = leave the current key.</summary>
    public void SetSteamKey(string? protectedKey, bool keep)
    {
        if (keep) return;
        _store.Update(s => s.SteamApiKeyProtected = protectedKey);
        _hub.Changed("settings");
    }

    /// <summary>Stores the protected GG.deals API key (null removes it).</summary>
    public void SetGgDealsKey(string? protectedKey)
    {
        _store.Update(s => s.GgDealsKeyProtected = protectedKey);
        _hub.Changed("settings");
    }

    public sealed class SecurityUpdate
    {
        public bool? LanAccess { get; set; }
        public int? Port { get; set; }
        public string? PublicUrl { get; set; }
        public string? WebAppUrl { get; set; }
        public bool? CloudLink { get; set; }
        public bool? LanLink { get; set; }
        public bool? RelayEnabled { get; set; }
        public string? RelayUrl { get; set; }
        public string? RelayCompanionId { get; set; }
        public string? RelaySecret { get; set; }
        public string? UpdateManifestUrl { get; set; }
        public bool? AutoInstallUpdates { get; set; }
        public string? PluginCatalogUrl { get; set; }
    }

    public Settings SaveSecurity(SecurityUpdate u, ISecretProtector secrets)
    {
        if (u.Port is { } port && (port < 1024 || port > 65535)) throw new RpcException("invalid-params", "Port muss zwischen 1024 und 65535 liegen.");
        if (u.PublicUrl is { Length: > 0 } pu && AddressRules.PublicUrlProblem(pu) is { } puProblem)
            throw new RpcException("invalid-params", puProblem);
        if (u.WebAppUrl is { Length: > 0 } wa && !(Uri.TryCreate(wa, UriKind.Absolute, out var wau) && wau.Scheme is "https" or "http"))
            throw new RpcException("invalid-params", "Adresse der Web-App muss mit https:// beginnen.");
        if (u.RelayUrl is { Length: > 0 } ru && AddressRules.RelayProblem(ru, u.Port ?? Get().Port) is { } ruProblem)
            throw new RpcException("invalid-params", ruProblem);
        if (u.UpdateManifestUrl is { Length: > 0 } um && !(Uri.TryCreate(um, UriKind.Absolute, out var umu) && umu.Scheme == "https"))
            throw new RpcException("invalid-params", "Update-Quelle muss eine https-Adresse sein.");
        if (u.PluginCatalogUrl is { Length: > 0 } pc && !(Uri.TryCreate(pc, UriKind.Absolute, out var pcu) && pcu.Scheme == "https"))
            throw new RpcException("invalid-params", "Plugin-Katalog muss eine https-Adresse sein.");
        if (u.RelayCompanionId is { Length: > 0 } rid && !System.Text.RegularExpressions.Regex.IsMatch(rid, "^[a-z0-9-]{3,40}$"))
            throw new RpcException("invalid-params", "Companion-ID: 3–40 Zeichen, nur a–z, 0–9 und Bindestrich.");
        if (u.RelaySecret is { Length: > 0 and < 24 }) throw new RpcException("invalid-params", "Relay-Schlüssel muss mindestens 24 Zeichen lang sein.");
        var s = _store.Update(s =>
        {
            if (u.LanAccess != null) s.LanAccess = u.LanAccess.Value;
            if (u.Port != null) s.Port = u.Port.Value;
            if (u.PublicUrl != null) s.PublicUrl = u.PublicUrl == "" ? null : u.PublicUrl.TrimEnd('/');
            if (u.WebAppUrl != null) s.WebAppUrl = u.WebAppUrl == "" ? null : u.WebAppUrl.Trim().TrimEnd('/');
            if (u.CloudLink != null) s.CloudLink = u.CloudLink.Value;
            if (u.LanLink != null) s.LanLink = u.LanLink.Value;
            if (u.RelayEnabled != null) s.RelayEnabled = u.RelayEnabled.Value;
            if (u.RelayUrl != null) s.RelayUrl = u.RelayUrl == "" ? null : u.RelayUrl;
            if (u.RelayCompanionId != null) s.RelayCompanionId = u.RelayCompanionId == "" ? null : u.RelayCompanionId;
            if (u.RelaySecret != null) s.RelaySecretProtected = u.RelaySecret == "" ? null : secrets.Protect(u.RelaySecret);
            if (u.UpdateManifestUrl != null) s.UpdateManifestUrl = u.UpdateManifestUrl.Trim(); // "" = switched off (null would fall back to the default)
            if (u.PluginCatalogUrl != null) s.PluginCatalogUrl = u.PluginCatalogUrl.Trim();
            if (u.AutoInstallUpdates != null) s.AutoInstallUpdates = u.AutoInstallUpdates.Value;
            return Json.Deserialize<Settings>(Json.Serialize(s))!;
        });
        _hub.Changed("settings");
        Saved?.Invoke(s);
        return s;
    }

    internal void Import(Settings s, Settings keepSecurityFrom)
    {
        // Security relevant values (relay secret, network exposure) are never taken from a backup file.
        s.RelaySecretProtected = keepSecurityFrom.RelaySecretProtected;
        s.LanAccess = keepSecurityFrom.LanAccess;
        s.Port = keepSecurityFrom.Port;
        s.PublicUrl = keepSecurityFrom.PublicUrl;   // allowed web origins are never changed by a backup file
        s.WebAppUrl = keepSecurityFrom.WebAppUrl;
        s.SteamApiKeyProtected = keepSecurityFrom.SteamApiKeyProtected; // secrets never come from a backup file
        s.GgDealsKeyProtected = keepSecurityFrom.GgDealsKeyProtected;
        s.ObsPasswordProtected = keepSecurityFrom.ObsPasswordProtected;
        s.ObsUrl = keepSecurityFrom.ObsUrl; // decides where the OBS password is sent
        // The relay address decides where the companion sends its relay secret – only changeable at the PC (settings.save).
        s.LanLink = keepSecurityFrom.LanLink;
        s.CloudLink = keepSecurityFrom.CloudLink; // how the PC is reachable is never decided by a backup file
        s.RelayEnabled = keepSecurityFrom.RelayEnabled;
        s.RelayUrl = keepSecurityFrom.RelayUrl;
        s.RelayCompanionId = keepSecurityFrom.RelayCompanionId;
        s.UpdateManifestUrl = keepSecurityFrom.UpdateManifestUrl; // where updates are downloaded from
        s.AutoInstallUpdates = keepSecurityFrom.AutoInstallUpdates; // installing on its own is only decided at the PC, never by a backup file
        s.PluginCatalogUrl = keepSecurityFrom.PluginCatalogUrl;
        _store.Replace(s);
        _hub.Changed("settings");
        Saved?.Invoke(_store.Snapshot()); // restored Steam/Epic/EA/Game Pass/cover settings take effect immediately
    }
}

// ============================================================ Notifications

public sealed class NotificationCenter
{
    readonly IHub _hub;
    readonly SettingsService _settings;
    readonly JsonStore<NotificationsFile>? _store;
    readonly List<Notification> _items;
    readonly object _lock = new();
    public const int MaxItems = 200;
    public static readonly TimeSpan KeepFor = TimeSpan.FromDays(30);
    public Func<bool> IsGaming { get; set; } = () => false;
    public Func<bool> ProfileQuiet { get; set; } = () => false;
    public Action<Notification>? OnDesktop { get; set; }
    /// <summary>Privacy mode: categories that get no Windows pop-up and no push message (still stored and listed).</summary>
    public Func<string, bool> Suppressed { get; set; } = _ => false;
    /// <summary>A new notification (not a merged repeat) – e.g. for push messages to phones.</summary>
    public event Action<Notification>? Created;

    /// <param name="paths">Where the history is kept (notifications.json); null = only in memory.</param>
    public NotificationCenter(IHub hub, SettingsService settings, AppPaths? paths = null)
    {
        _hub = hub; _settings = settings;
        if (paths != null) _store = new JsonStore<NotificationsFile>(paths.File("notifications.json"));
        _items = _store?.Snapshot().Items.Where(n => DateTime.UtcNow - n.At < KeepFor).Take(MaxItems).ToList() ?? new();
    }

    /// <summary>Category from the key prefix, so the list can be filtered without every caller naming one.</summary>
    public static string CategoryOf(string key) => key.Split(':', '-')[0] switch
    {
        "update" or "updates" => "update",
        "launch" => "launch",
        "download" => "download",
        "automation" => "automation",
        "plugin" => "plugin",
        "quest" => "quest",
        "deal" => "deal",
        "obs" or "capture" => "recording",
        "assistant" => "assistant",
        "gamemode" => "gamemode",
        "calendar" => "calendar",
        _ => "system",
    };

    void Save() { if (_store != null) { List<Notification> copy; lock (_lock) copy = _items.ToList(); _store.Replace(new NotificationsFile { Items = copy }); } }

    /// <summary>Adds a notification. Repeats of the same key within 10 minutes are merged into one entry with a counter.</summary>
    public Notification? Push(string key, Severity severity, string title, string? message = null, string? link = null)
    {
        var s = _settings.Get();
        if (s.MutedNotificationKeys.Contains(key) && severity < Severity.Error) return null;
        var quiet = ProfileQuiet() || (s.QuietWhileGaming && IsGaming());
        if (severity <= Severity.Success && (!s.NotifyInfo || quiet)) return null;
        Notification n;
        var created = false;
        lock (_lock)
        {
            var existing = _items.FirstOrDefault(x => x.Key == key && !x.Dismissed && DateTime.UtcNow - x.At < TimeSpan.FromMinutes(10));
            if (existing != null)
            {
                existing.Count++;
                existing.At = DateTime.UtcNow;
                existing.Message = message;
                existing.Read = false;
                n = existing;
            }
            else
            {
                n = new Notification { Id = Ids.New("ntf"), Key = key, Severity = severity, Title = title, Message = message, At = DateTime.UtcNow, Link = link, Category = CategoryOf(key) };
                _items.Insert(0, n);
                if (_items.Count > MaxItems) _items.RemoveRange(MaxItems, _items.Count - MaxItems);
                created = true;
            }
        }
        Save();
        var hidden = Suppressed(n.Category);
        if (created && !hidden) try { Created?.Invoke(n); } catch (Exception ex) { Log.Warn("notify", ex.Message); }
        _hub.Broadcast("notification", n);
        // Windows pop-ups: warnings and errors – but while gaming (quiet mode) only errors, so a game is not interrupted.
        if (!hidden && (severity >= Severity.Error || (severity >= Severity.Warning && !quiet))) OnDesktop?.Invoke(n);
        return n;
    }

    /// <summary>Open notifications (not closed), most important first. <paramref name="history"/> = all of the last 30 days, newest first.</summary>
    public List<Notification> List(bool history = false, string? category = null)
    {
        lock (_lock)
        {
            var q = _items.Where(n => (history || !n.Dismissed) && (category == null || n.Category == category));
            return (history ? q.OrderByDescending(n => n.At) : q.OrderByDescending(n => n.Severity).ThenByDescending(n => n.At)).ToList();
        }
    }

    public int Unread() { lock (_lock) return _items.Count(n => !n.Dismissed && !n.Read); }

    void Change(Func<Notification, bool> which, Action<Notification> what)
    {
        lock (_lock) foreach (var n in _items.Where(which)) what(n);
        Save();
        _hub.Changed("notifications");
    }

    public void Dismiss(string id) => Change(n => n.Id == id, n => { n.Dismissed = true; n.Read = true; });
    public void DismissAll() => Change(n => !n.Dismissed, n => { n.Dismissed = true; n.Read = true; });
    public void MarkRead(string? id) => Change(n => id == null ? !n.Read : n.Id == id, n => n.Read = true);
    /// <summary>Deletes the history (closed ones); open notifications stay.</summary>
    public void ClearHistory() { lock (_lock) _items.RemoveAll(n => n.Dismissed); Save(); _hub.Changed("notifications"); }
}

// ============================================================ History & running games

public sealed class HistoryService
{
    readonly JsonStore<HistoryFile> _store;
    readonly SettingsService _settings;
    readonly IHub _hub;

    public HistoryService(AppPaths paths, SettingsService settings, IHub hub)
    {
        _store = new JsonStore<HistoryFile>(paths.File("history.json"));
        _settings = settings;
        _hub = hub;
    }

    bool Enabled => _settings.Get().HistoryEnabled;

    public void RecordLaunch(LibraryItem item, LaunchResult r, string by)
    {
        if (!Enabled) return;
        _store.Update(f =>
        {
            f.Launches.Insert(0, new LaunchRecord { ItemId = item.Id, Name = item.Name, At = DateTime.UtcNow, Ok = r.Ok, Error = r.Ok ? null : r.Message, By = by });
            if (f.Launches.Count > 500) f.Launches.RemoveRange(500, f.Launches.Count - 500);
        });
        _hub.Changed("history");
    }

    public void SessionStarted(LibraryItem item, DateTime at, int accuracySeconds = 0)
    {
        if (!Enabled) return;
        _store.Update(f =>
        {
            var launch = StartTimes.LaunchFor(f, item.Id, at);
            f.Sessions.Insert(0, new GameSession
            {
                ItemId = item.Id, Name = item.Name, StartedAt = at,
                StartSeconds = launch == null ? null : Math.Round((at - launch.At).TotalSeconds, 1),
                StartAccuracy = launch == null || accuracySeconds <= 0 ? null : accuracySeconds,
            });
            if (f.Sessions.Count > 1000) f.Sessions.RemoveRange(1000, f.Sessions.Count - 1000);
        });
        _hub.Changed("history");
    }

    /// <summary>Play time the companion measured itself for a game (sessions it saw; a running one counts until now).</summary>
    public (int minutes, int sessions, DateTime? first, DateTime? last) MeasuredFor(Func<string, bool> isGame)
    {
        var now = DateTime.UtcNow;
        // A session without an end older than 12 h was never closed (PC crashed, companion ended) – it would count for days.
        var list = _store.Get(f => f.Sessions.Where(x => isGame(x.Name) && (x.EndedAt != null || now - x.StartedAt < TimeSpan.FromHours(12))).Select(x => (x.StartedAt, x.EndedAt)).ToList());
        var minutes = list.Sum(x => Math.Max(0, ((x.EndedAt ?? now) - x.StartedAt).TotalMinutes));
        return ((int)Math.Round(minutes), list.Count, list.Count > 0 ? list.Min(x => x.StartedAt) : null, list.Count > 0 ? list.Max(x => x.EndedAt ?? x.StartedAt) : null);
    }

    public void SessionEnded(string itemId, DateTime at)
    {
        if (!Enabled) return;
        _store.Update(f =>
        {
            var s = f.Sessions.FirstOrDefault(x => x.ItemId == itemId && x.EndedAt == null);
            if (s != null) s.EndedAt = at;
        });
        _hub.Changed("history");
    }

    /// <summary>Note for one session (identified by game and start time).</summary>
    public void SetNote(string itemId, DateTime startedAt, string? note)
    {
        var text = string.IsNullOrWhiteSpace(note) ? null : note.Trim().Length > 1000 ? note.Trim()[..1000] : note.Trim();
        var ok = _store.Update(f =>
        {
            var s = f.Sessions.FirstOrDefault(x => x.ItemId == itemId && Math.Abs((x.StartedAt - startedAt.ToUniversalTime()).TotalSeconds) < 1);
            if (s == null) return false;
            s.Note = text;
            return true;
        });
        if (!ok) throw new RpcException("not-found", "Sitzung nicht gefunden.");
        _hub.Changed("history");
    }

    public void AttachPerf(string itemId, SessionPerf perf)
    {
        if (!Enabled || perf.Samples == 0) return;
        _store.Update(f =>
        {
            var s = f.Sessions.FirstOrDefault(x => x.ItemId == itemId);
            if (s != null) s.Perf = perf;
        });
        _hub.Changed("history");
    }

    /// <summary>Closes sessions left open by a crash or shutdown so durations stay plausible.</summary>
    public void CloseDanglingSessions()
    {
        _store.Update(f => { foreach (var s in f.Sessions.Where(s => s.EndedAt == null)) s.EndedAt = s.StartedAt; });
    }

    public object StartTimeReport(int defaultAccuracy) => StartTimes.Report(_store.Snapshot(), defaultAccuracy);

    static double? Median(List<double> v)
    {
        if (v.Count < 3) return null;
        v.Sort();
        var m = v.Count % 2 == 1 ? v[v.Count / 2] : (v[v.Count / 2 - 1] + v[v.Count / 2]) / 2;
        return Math.Round(m);
    }

    /// <summary>
    /// All recorded sessions in a period (newest first, at most the 1000 the PC keeps) – for the year review, the play
    /// style and the performance archive. Only what was measured: no session = nothing to show.
    /// </summary>
    /// <summary>Item ids of the latest sessions, newest first (each once).</summary>
    public List<string> LastPlayedIds() => _store.Snapshot().Sessions.OrderByDescending(s => s.StartedAt).Select(s => s.ItemId).Distinct().Take(20).ToList();

    public object Sessions(DateTime? from, DateTime? to)
    {
        var f = _store.Snapshot();
        var list = f.Sessions.Where(s => (from == null || s.StartedAt >= from) && (to == null || s.StartedAt < to)).ToList();
        return new
        {
            enabled = Enabled,
            kept = f.Sessions.Count,
            oldest = f.Sessions.Count > 0 ? f.Sessions.Min(s => s.StartedAt) : (DateTime?)null,
            full = f.Sessions.Count >= 1000,
            sessions = list.Select(s => new { s.ItemId, s.Name, s.StartedAt, s.EndedAt, minutes = Math.Round(s.Minutes, 1), s.Perf }),
        };
    }

    public object Get()
    {
        var f = _store.Snapshot();
        var stats = f.Sessions.GroupBy(s => s.ItemId).Select(g => new
        {
            itemId = g.Key,
            name = g.First().Name,
            sessions = g.Count(),
            totalMinutes = Math.Round(g.Sum(s => s.Minutes), 1),
            lastPlayed = g.Max(s => s.StartedAt),
            // Typical session: median of the real sessions (at least 3 of 5 minutes or more) – null when there is too little data.
            typicalMinutes = Median(g.Where(s => s.EndedAt != null && s.Minutes >= 5).Select(s => s.Minutes).ToList()),
        }).OrderByDescending(x => x.totalMinutes).ToList();
        var launchStats = f.Launches.GroupBy(l => l.ItemId).Select(g => new { itemId = g.Key, name = g.First().Name, launches = g.Count(), failures = g.Count(l => !l.Ok) })
            .OrderByDescending(x => x.launches).ToList();
        return new
        {
            enabled = Enabled,
            sessions = f.Sessions.Take(100).Select(s => new { s.ItemId, s.Name, s.StartedAt, s.EndedAt, minutes = Math.Round(s.Minutes, 1), s.Note, s.Perf }),
            launches = f.Launches.Take(100),
            stats,
            launchStats,
            failures = f.Launches.Where(l => !l.Ok).Take(20),
        };
    }

    public void Clear() { _store.Replace(new HistoryFile()); _hub.Changed("history"); }
    internal HistoryFile Export() => _store.Snapshot();
    internal void Import(HistoryFile f) { _store.Replace(f); _hub.Changed("history"); }
}

/// <summary>
/// Detects running games by process name or install directory. Uses a single process snapshot every few
/// seconds (default 5 s) and only when at least one item has a detection rule.
/// </summary>
public sealed class SessionTracker : IDisposable
{
    readonly LibraryService _library;
    readonly IProcessSource _processes;
    readonly SettingsService _settings;
    readonly Dictionary<string, DateTime> _running = new();
    readonly object _lock = new();
    Timer? _timer;
    public event Action<LibraryItem, DateTime>? Started;
    public event Action<LibraryItem, DateTime>? Stopped;
    bool _scannedOnce;
    /// <summary>
    /// True while the events of the very first scan run: those items were already running before the companion started. A
    /// restart of the companion is no new start of them – nothing may be launched, closed or reopened because of it.
    /// </summary>
    public bool InitialScan { get; private set; }

    public SessionTracker(LibraryService library, IProcessSource processes, SettingsService settings)
    {
        _library = library; _processes = processes; _settings = settings;
    }

    public int PeriodSeconds { get; private set; }
    DateTime _boostUntil;
    /// <summary>Scan interval right now – 1 s for a while after a start command, so "running" and the start time are exact.</summary>
    public int CurrentAccuracy => DateTime.UtcNow < _boostUntil ? 1 : PeriodSeconds;

    /// <summary>Scan interval of the scan that saw the last change (for the start-time measurement).</summary>
    public int LastScanAccuracy { get; private set; }

    /// <summary>After a start command: look every second for up to 3 minutes (or until a new game is seen).</summary>
    public void Boost()
    {
        if (_timer == null) return;
        _boostUntil = DateTime.UtcNow.AddMinutes(3);
        _timer.Change(TimeSpan.FromSeconds(1), TimeSpan.FromSeconds(1));
    }

    void EndBoost()
    {
        if (_boostUntil == default) return;
        _boostUntil = default;
        _timer?.Change(TimeSpan.FromSeconds(PeriodSeconds), TimeSpan.FromSeconds(PeriodSeconds));
    }

    public void Start()
    {
        PeriodSeconds = Math.Clamp(_settings.Get().ProcessScanSeconds, 2, 60);
        _timer = new Timer(_ => Tick(), null, TimeSpan.FromSeconds(1), TimeSpan.FromSeconds(PeriodSeconds));
        _settings.Saved += s =>
        {
            var p = Math.Clamp(s.ProcessScanSeconds, 2, 60);
            if (p == PeriodSeconds) return;
            PeriodSeconds = p;
            if (DateTime.UtcNow < _boostUntil) return; // the end of the boost applies the new interval
            _timer?.Change(TimeSpan.FromSeconds(p), TimeSpan.FromSeconds(p)); // new scan interval applies without a restart
        };
    }

    public IReadOnlyList<(string itemId, DateTime since)> Running()
    {
        lock (_lock) return _running.Select(kv => (kv.Key, kv.Value)).ToList();
    }

    public bool AnyGameRunning()
    {
        lock (_lock) return _running.Count > 0;
    }

    public void Tick()
    {
        var first = !_scannedOnce;
        _scannedOnce = true;
        // Only id, process names and install folder – no copy of the whole library (icons, covers …) on every scan.
        var items = _library.RunTargets();
        if (items.Count == 0 && _running.Count == 0) return;
        IReadOnlyList<ProcessInfo> snapshot;
        var needPaths = items.Any(i => i.InstallDir != null);
        try { snapshot = _processes.Snapshot(needPaths); } catch (Exception ex) { Log.Warn("sessions", ex.Message); return; }
        var names = snapshot.Select(p => p.Name).ToHashSet(StringComparer.OrdinalIgnoreCase);
        var paths = snapshot.Where(p => p.Path != null).Select(p => p.Path!).ToList();
        var now = DateTime.UtcNow;
        var startedIds = new List<string>();
        var stoppedIds = new List<string>();
        lock (_lock)
        {
            foreach (var item in items)
            {
                var isRunning = IsRunning(item.ProcessNames, item.InstallDir, names, paths);
                var was = _running.ContainsKey(item.Id);
                if (isRunning && !was) { _running[item.Id] = now; startedIds.Add(item.Id); }
                else if (!isRunning && was) { _running.Remove(item.Id); stoppedIds.Add(item.Id); }
            }
            if (_running.Count > 0)
            {
                var known = items.Select(i => i.Id).ToHashSet();
                foreach (var id in _running.Keys.Where(id => !known.Contains(id)).ToList()) _running.Remove(id);
            }
        }
        // The full entries only for the few that changed (and only then).
        var started = startedIds.Select(_library.Get).OfType<LibraryItem>().ToList();
        var stopped = stoppedIds.Select(_library.Get).OfType<LibraryItem>().ToList();
        LastScanAccuracy = CurrentAccuracy;
        if (started.Count > 0 || (_boostUntil != default && now >= _boostUntil)) EndBoost();
        InitialScan = first;
        try
        {
            foreach (var i in started) Started?.Invoke(i, now);
            foreach (var i in stopped) Stopped?.Invoke(i, now);
        }
        finally { InitialScan = false; }
    }

    public static bool IsRunning(LibraryItem item, HashSet<string> processNames, List<string> processPaths) =>
        IsRunning(item.ProcessNames, item.InstallDir, processNames, processPaths);

    public static bool IsRunning(IReadOnlyList<string> itemProcessNames, string? installDir, HashSet<string> processNames, List<string> processPaths)
    {
        if (itemProcessNames.Any(processNames.Contains)) return true;
        if (installDir is { Length: > 3 } dir)
        {
            var prefix = dir.TrimEnd('\\', '/') + Path.DirectorySeparatorChar;
            var cmp = OperatingSystem.IsWindows() ? StringComparison.OrdinalIgnoreCase : StringComparison.Ordinal;
            return processPaths.Any(p => p.StartsWith(prefix, cmp));
        }
        return false;
    }

    public void Dispose() => _timer?.Dispose();
}

// ============================================================ Profiles

public sealed class ProfileService
{
    readonly JsonStore<ProfilesFile> _store;
    readonly IHub _hub;
    public event Action<Profile, string>? Activated;
    /// <summary>Applies audio/soundboard parts of a profile. Set by the composition root.</summary>
    public Action<Profile, ProfileAudioPlan>? Apply { get; set; }
    /// <summary>Current output device, soundboard volume and active collection (to remember the user's own values).</summary>
    public Func<(string? output, int volume, string? collection)>? CurrentAudio { get; set; }
    public Func<string, string, LaunchResult>? LaunchItem { get; set; }

    public ProfileService(AppPaths paths, IHub hub)
    {
        _store = new JsonStore<ProfilesFile>(paths.File("profiles.json"));
        _hub = hub;
        if (_store.Get(f => f.Profiles.Count == 0)) SeedDefaults();
    }

    void SeedDefaults()
    {
        _store.Update(f =>
        {
            f.Profiles.Add(new Profile { Id = "prof_general", Name = "Allgemein", Icon = "monitor", Color = "#22d3ee" });
            f.Profiles.Add(new Profile { Id = "prof_competitive", Name = "Competitive", Icon = "crosshair", Color = "#f43f5e", QuietNotifications = true });
            f.Profiles.Add(new Profile { Id = "prof_streaming", Name = "Streaming", Icon = "radio", Color = "#a78bfa" });
            f.Profiles.Add(new Profile { Id = "prof_quiet", Name = "Ruhemodus", Icon = "moon", Color = "#34d399", QuietNotifications = true, SoundboardVolume = 30 });
            f.ActiveProfileId = "prof_general";
            f.ActiveReason = "Standard";
            f.ActiveSince = DateTime.UtcNow;
        });
    }

    public ProfilesFile Get() => _store.Snapshot();
    public Profile? Active() => _store.Get(f => f.Profiles.FirstOrDefault(p => p.Id == f.ActiveProfileId));
    public Profile? Find(string id) => _store.Get(f => f.Profiles.FirstOrDefault(p => p.Id == id));

    public Profile Save(Profile p)
    {
        p.Name = DeviceStore.Sanitize(p.Name, 40, "Profil");
        if (!System.Text.RegularExpressions.Regex.IsMatch(p.Color ?? "", "^#[0-9a-fA-F]{6}$")) p.Color = "#22d3ee";
        if (p.Theme != null && !ValidTheme(p.Theme)) throw new RpcException("invalid-params", "Theme: Modus dark/light und Farben als #RRGGBB.");
        if (p.SoundboardVolume is { } v) p.SoundboardVolume = Math.Clamp(v, 0, 100);
        var r = _store.Update(f =>
        {
            if (string.IsNullOrEmpty(p.Id)) p.Id = Ids.New("prof");
            var i = f.Profiles.FindIndex(x => x.Id == p.Id);
            if (i >= 0) f.Profiles[i] = p; else f.Profiles.Add(p);
            return p;
        });
        _hub.Changed("profiles");
        return r;
    }

    public Profile Copy(string id)
    {
        var src = Find(id) ?? throw new RpcException("not-found", "Profil nicht gefunden.");
        var copy = Json.Deserialize<Profile>(Json.Serialize(src))!;
        copy.Id = "";
        copy.Name = src.Name + " (Kopie)";
        return Save(copy);
    }

    public void Remove(string id)
    {
        _store.Update(f =>
        {
            if (f.Profiles.Count <= 1) throw new RpcException("invalid", "Das letzte Profil kann nicht gelöscht werden.");
            f.Profiles.RemoveAll(p => p.Id == id);
            if (f.ActiveProfileId == id) { f.ActiveProfileId = f.Profiles[0].Id; f.ActiveReason = "Aktives Profil wurde gelöscht"; }
            if (f.PreviousProfileId == id) f.PreviousProfileId = null;
        });
        _hub.Changed("profiles");
    }

    public void SetAutoSwitch(bool on) { _store.Update(f => f.AutoSwitch = on); _hub.Changed("profiles"); }

    public Profile Activate(string id, string reason, bool rememberPrevious = true, bool launchPrograms = true)
    {
        var current = CurrentAudio?.Invoke();
        var (p, plan) = _store.Update(f =>
        {
            var p = f.Profiles.FirstOrDefault(x => x.Id == id) ?? throw new RpcException("not-found", "Profil nicht gefunden.");
            var prev = f.Profiles.FirstOrDefault(x => x.Id == f.ActiveProfileId);
            if (rememberPrevious && f.ActiveProfileId != id) f.PreviousProfileId = f.ActiveProfileId;
            f.ActiveProfileId = id;
            f.ActiveReason = reason;
            f.ActiveSince = DateTime.UtcNow;
            return (p, Plan(f.Baseline, p, prev, current));
        });
        try { Apply?.Invoke(p, plan); } catch (Exception ex) { Log.Warn("profiles", $"Profil teilweise angewendet: {ex.Message}"); }
        if (launchPrograms) foreach (var progId in p.LaunchProgramIds) LaunchItem?.Invoke(progId, $"Profil {p.Name}");
        Log.Info("profiles", $"Profil aktiviert: {p.Name} ({reason})");
        _hub.Broadcast("profile.active", new { id = p.Id, name = p.Name, reason });
        _hub.Changed("profiles");
        Activated?.Invoke(p, reason);
        return p;
    }

    /// <summary>
    /// A value set by the profile wins. A value the profile leaves open falls back to the user's own value from before the
    /// previous profile overrode it – so "Ruhemodus (30 %) → Allgemein" brings the volume back instead of keeping 30 %.
    /// </summary>
    internal static ProfileAudioPlan Plan(ProfileBaseline b, Profile p, Profile? prev, (string? output, int volume, string? collection)? current)
    {
        // Remember the user's own value the first time a profile overrides it.
        if (current is { } c)
        {
            if (p.AudioOutputDeviceId != null && prev?.AudioOutputDeviceId == null) { b.HasOutput = true; b.OutputDeviceId = c.output; }
            if (p.SoundboardVolume != null && prev?.SoundboardVolume == null) b.SoundboardVolume = c.volume;
            if (p.SoundCollectionId != null && prev?.SoundCollectionId == null) { b.HasCollection = true; b.SoundCollectionId = c.collection; }
        }
        var restoreOutput = p.AudioOutputDeviceId == null && prev?.AudioOutputDeviceId != null && b.HasOutput;
        var restoreVolume = p.SoundboardVolume == null && prev?.SoundboardVolume != null && b.SoundboardVolume != null;
        var restoreCollection = p.SoundCollectionId == null && prev?.SoundCollectionId != null && b.HasCollection;
        return new ProfileAudioPlan(
            p.AudioOutputDeviceId != null || restoreOutput, p.AudioOutputDeviceId ?? (restoreOutput ? b.OutputDeviceId : null),
            p.SoundboardVolume ?? (restoreVolume ? b.SoundboardVolume : null),
            p.SoundCollectionId != null || restoreCollection, p.SoundCollectionId ?? (restoreCollection ? b.SoundCollectionId : null));
    }

    public Profile? Revert(string reason)
    {
        var prev = _store.Get(f => f.PreviousProfileId);
        // Going back must not start the profile's programs a second time (they are usually still running).
        return prev == null ? null : Activate(prev, reason, rememberPrevious: false, launchPrograms: false);
    }

    internal void Import(ProfilesFile f)
    {
        foreach (var p in f.Profiles) if (p.Theme != null && !ValidTheme(p.Theme)) p.Theme = null; // a broken theme must not break the restore
        _store.Replace(f); _hub.Changed("profiles");
    }

    static bool ValidTheme(ProfileTheme th)
    {
        static bool Hex(string? v) => System.Text.RegularExpressions.Regex.IsMatch(v ?? "", "^#[0-9a-fA-F]{6}$");
        if (th.BgScene != null && !System.Text.RegularExpressions.Regex.IsMatch(th.BgScene, "^[a-z0-9-]{1,40}$")) th.BgScene = null;
        return th.Mode is "dark" or "light" && Hex(th.Primary) && Hex(th.Accent) && Hex(th.Background);
    }
}

// ============================================================ Action execution (shared by quick actions, automations, hotkeys)

public sealed class ActionRunner
{
    public Func<string, string, LaunchResult>? LaunchItem { get; set; }
    public Func<string, string, Profile>? ActivateProfile { get; set; }
    public Func<string, Profile?>? RevertProfile { get; set; }
    public Func<string, string?>? PlaySound { get; set; }
    public Action? StopAllSounds { get; set; }
    public Action<string?>? SetCollection { get; set; }
    public Action<string?>? SetAudioOutput { get; set; }
    public Func<Task<object>>? RunDiagnostics { get; set; }
    public Action<string>? Notify { get; set; }
    /// <summary>Shows/hides the overlay ("full" or "mini"); returns an error text or null.</summary>
    public Func<string, Task<string?>>? ToggleOverlay { get; set; }
    public Func<Task<string>>? ObsRecordToggle { get; set; }
    public Func<Task<string>>? ObsReplaySave { get; set; }
    public Func<Task<string>>? ObsReplayBufferToggle { get; set; }
    /// <summary>Is this game/program from the library running right now (process detection)?</summary>
    public Func<string, bool>? IsRunning { get; set; }
    public Func<string, string?>? ItemName { get; set; }
    /// <summary>Presses a media key (play/pause, next …) like the key on the keyboard; returns an error text or null.</summary>
    public Func<string, Task<string?>>? SendKey { get; set; }
    /// <summary>Puts open windows back into a saved layout; returns a short result text.</summary>
    public Func<string, string>? ApplyLayout { get; set; }
    /// <summary>One color (#RRGGBB) on all OpenRGB devices; returns a short result text.</summary>
    public Func<string, Task<string>>? RgbColor { get; set; }
    /// <summary>Loads an OpenRGB profile; returns a short result text.</summary>
    public Func<string, Task<string>>? RgbProfile { get; set; }
    /// <summary>Closes a game/program gently (like its X, never forced); returns a short result text.</summary>
    public Func<string, Task<string>>? CloseItem { get; set; }
    /// <summary>Closes every running game from the library except the given one (null = all); returns a short result text.</summary>
    public Func<string?, Task<string>>? CloseGames { get; set; }
    /// <summary>Steps of a quick action (null if unknown) and whether it asks before running.</summary>
    public Func<string, QuickAction?>? QuickAction { get; set; }
    public Func<bool>? AnyGameRunning { get; set; }
    /// <summary>Local time for time and weekday conditions (tests set their own).</summary>
    public Func<DateTime> Now { get; set; } = () => DateTime.Now;
    /// <summary>The game/program whose start or end triggered the running automation ("all other games" keeps it open).</summary>
    public static readonly AsyncLocal<string?> TriggerItem = new();
    static readonly AsyncLocal<int> Nested = new();

    public static readonly Dictionary<string, string> MediaKeys = new()
    {
        ["playpause"] = "MediaPlayPause", ["next"] = "MediaNextTrack", ["prev"] = "MediaPreviousTrack", ["stop"] = "MediaStop",
        ["mute"] = "VolumeMute", ["volup"] = "VolumeUp", ["voldown"] = "VolumeDown",
    };

    public const int MaxWaitSeconds = 300;
    static readonly StepType[] Control = { StepType.Wait, StepType.IfRunning, StepType.IfNotRunning, StepType.IfTime, StepType.IfWeekday, StepType.IfGameRunning, StepType.IfNoGameRunning };
    static readonly System.Text.RegularExpressions.Regex TimeRange = new(@"^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$");
    static readonly System.Text.RegularExpressions.Regex Weekdays = new(@"^[1-7](,[1-7]){0,6}$");

    /// <summary>"22:00-02:00" also works across midnight; the end minute is excluded.</summary>
    public static bool InTimeRange(string range, DateTime now)
    {
        var parts = range.Split('-');
        var from = TimeSpan.Parse(parts[0]); var to = TimeSpan.Parse(parts[1]);
        var t = new TimeSpan(now.Hour, now.Minute, 0);
        return from <= to ? t >= from && t < to : t >= from || t < to;
    }

    /// <summary>1 = Monday … 7 = Sunday.</summary>
    public static int WeekdayOf(DateTime d) => d.DayOfWeek == DayOfWeek.Sunday ? 7 : (int)d.DayOfWeek;
    static readonly string[] DayNames = { "", "Mo", "Di", "Mi", "Do", "Fr", "Sa", "So" };

    /// <summary>Checks building blocks that need a value: wait 1–300 s in total, conditions need a game/program.</summary>
    public static void Check(IReadOnlyCollection<ActionStep> steps, bool allowControl = true)
    {
        static RpcException Bad(string m) => new("invalid-params", m);
        var total = 0;
        foreach (var st in steps)
        {
            if (!allowControl && Control.Contains(st.Type)) throw Bad("Warten und Bedingungen gibt es nur in Quick Actions und Automatisierungen.");
            if (st.Type == StepType.Wait)
            {
                if (!int.TryParse(st.Ref, out var sec) || sec < 1 || sec > MaxWaitSeconds) throw Bad($"Warten: 1 bis {MaxWaitSeconds} Sekunden.");
                total += sec;
            }
            if (st.Type is StepType.IfRunning or StepType.IfNotRunning && string.IsNullOrEmpty(st.Ref)) throw Bad("Die Bedingung braucht ein Spiel oder Programm.");
            if (st.Type == StepType.MediaKey && !MediaKeys.ContainsKey(st.Ref ?? "")) throw Bad("Unbekannte Medientaste.");
            if (st.Type == StepType.ApplyLayout && !System.Text.RegularExpressions.Regex.IsMatch(st.Ref ?? "", "^lay_[A-Za-z0-9_-]{1,40}$")) throw Bad("Das Fenster-Layout fehlt.");
            if (st.Type == StepType.RgbColor && !System.Text.RegularExpressions.Regex.IsMatch(st.Ref ?? "", "^#[0-9a-fA-F]{6}$")) throw Bad("RGB-Farbe als #RRGGBB.");
            if (st.Type == StepType.RgbProfile && (string.IsNullOrWhiteSpace(st.Ref) || st.Ref.Length > 60)) throw Bad("Das RGB-Profil fehlt.");
            if (st.Type is StepType.CloseItem && string.IsNullOrEmpty(st.Ref)) throw Bad("Was soll geschlossen werden? Ein Spiel oder Programm wählen.");
            if (st.Type is StepType.RunQuickAction && !System.Text.RegularExpressions.Regex.IsMatch(st.Ref ?? "", "^qa_[A-Za-z0-9_-]{1,40}$")) throw Bad("Die Quick Action fehlt.");
            if (st.Type is StepType.IfTime && !TimeRange.IsMatch(st.Ref ?? "")) throw Bad("Uhrzeit als „von-bis“, z. B. 18:00-23:00.");
            if (st.Type is StepType.IfWeekday && !Weekdays.IsMatch(st.Ref ?? "")) throw Bad("Mindestens einen Wochentag wählen.");
        }
        if (total > MaxWaitSeconds) throw Bad($"Zusammen höchstens {MaxWaitSeconds} Sekunden warten.");
    }

    public static bool TakesLong(IEnumerable<ActionStep> steps) => steps.Where(s => s.Type == StepType.Wait).Sum(s => int.TryParse(s.Ref, out var v) ? v : 0) > 5;

    /// <summary>Executes steps in order. Returns a human readable result per step. A condition that is not met ends the run.</summary>
    public Task<List<string>> RunAsync(IEnumerable<ActionStep> steps, string by) => RunAsync(steps, by, null, default);

    /// <summary>Like <see cref="RunAsync(IEnumerable{ActionStep}, string)"/>, reporting each step (index, result) and stopping
    /// before the next step once <paramref name="ct"/> is cancelled. A wait is interrupted at once; steps already done stay done.</summary>
    public async Task<List<string>> RunAsync(IEnumerable<ActionStep> steps, string by, Action<int, string>? onStep, CancellationToken ct)
    {
        var results = new List<string>();
        var waited = 0;
        var index = -1;
        foreach (var s in steps.Take(20))
        {
            index++;
            if (ct.IsCancellationRequested) { results.Add(Cancelled); break; }
            var before = results.Count;
            try
            {
                switch (s.Type)
                {
                    case StepType.Wait:
                        var sec = Math.Clamp(int.TryParse(s.Ref, out var v) ? v : 1, 1, MaxWaitSeconds - waited);
                        if (sec <= 0) { results.Add("Wartezeit übersprungen (zusammen höchstens 5 Minuten)"); break; }
                        waited += sec;
                        try { await Task.Delay(TimeSpan.FromSeconds(sec), ct); }
                        catch (OperationCanceledException) { results.Add(Cancelled); onStep?.Invoke(index, Cancelled); return results; }
                        results.Add($"{sec} s gewartet");
                        break;
                    case StepType.MediaKey:
                        var key = MediaKeys.GetValueOrDefault(s.Ref ?? "") ?? throw new RpcException("invalid-params", "Unbekannte Medientaste.");
                        results.Add(SendKey == null ? "Fehler: Medientasten gehen nur im Windows-Begleiter." : await SendKey(key) is { } ke ? "Fehler: " + ke : "Medientaste gedrückt");
                        break;
                    case StepType.IfRunning:
                    case StepType.IfNotRunning:
                        var name = ItemName?.Invoke(s.Ref ?? "") ?? "Eintrag";
                        var running = IsRunning?.Invoke(s.Ref ?? "") ?? false;
                        var go = s.Type == StepType.IfRunning ? running : !running;
                        results.Add(go ? $"Bedingung erfüllt: {name} läuft{(running ? "" : " nicht")}" : $"Beendet: {name} läuft{(running ? "" : " nicht")}");
                        if (!go) { onStep?.Invoke(index, results[^1]); return results; }
                        break;
                    case StepType.IfTime:
                    case StepType.IfWeekday:
                    case StepType.IfGameRunning:
                    case StepType.IfNoGameRunning:
                        var now = Now();
                        var (ok, text) = s.Type switch
                        {
                            StepType.IfTime => (InTimeRange(s.Ref ?? "", now), $"Uhrzeit {now:HH:mm} {(InTimeRange(s.Ref ?? "", now) ? "liegt" : "liegt nicht")} in {s.Ref}"),
                            StepType.IfWeekday => ((s.Ref ?? "").Split(',').Contains(WeekdayOf(now).ToString()), $"Heute ist {DayNames[WeekdayOf(now)]}"),
                            StepType.IfGameRunning => (AnyGameRunning?.Invoke() ?? false, (AnyGameRunning?.Invoke() ?? false) ? "Ein Spiel läuft" : "Kein Spiel läuft"),
                            _ => (!(AnyGameRunning?.Invoke() ?? false), (AnyGameRunning?.Invoke() ?? false) ? "Ein Spiel läuft" : "Kein Spiel läuft"),
                        };
                        results.Add(ok ? "Bedingung erfüllt: " + text : "Beendet: " + text);
                        if (!ok) { onStep?.Invoke(index, results[^1]); return results; }
                        break;
                    case StepType.CloseItem:
                        results.Add(CloseItem == null ? "Fehler: Schließen geht nur im Windows-Begleiter." : await CloseItem(s.Ref ?? ""));
                        break;
                    case StepType.CloseOtherGames:
                    case StepType.CloseAllGames:
                        results.Add(CloseGames == null ? "Fehler: Schließen geht nur im Windows-Begleiter." : await CloseGames(s.Type == StepType.CloseOtherGames ? TriggerItem.Value : null));
                        break;
                    case StepType.RunQuickAction:
                        var qa = QuickAction?.Invoke(s.Ref ?? "");
                        if (qa == null) { results.Add("Fehler: Quick Action nicht gefunden."); break; }
                        if (Nested.Value > 0) { results.Add($"Fehler: „{qa.Name}“ – eine Quick Action in einer aufgerufenen Quick Action wird nicht ausgeführt."); break; }
                        if (qa.RequireConfirm) { results.Add($"Fehler: „{qa.Name}“ fragt vor dem Ausführen nach – nur von Hand startbar."); break; }
                        Nested.Value++;
                        try { var inner = await RunAsync(qa.Steps, $"{by} → {qa.Name}", null, ct); results.Add($"„{qa.Name}“: " + string.Join(", ", inner)); }
                        finally { Nested.Value--; }
                        break;
                    case StepType.LaunchItem:
                        var r = LaunchItem!(s.Ref ?? "", by);
                        results.Add(r.Ok ? "Gestartet" : "Fehler: " + r.Message);
                        break;
                    case StepType.ActivateProfile:
                        results.Add("Profil aktiv: " + ActivateProfile!(s.Ref ?? "", by).Name);
                        break;
                    case StepType.RevertProfile:
                        var prev = RevertProfile!(by);
                        results.Add(prev == null ? "Kein vorheriges Profil" : "Zurück zu " + prev.Name);
                        break;
                    case StepType.PlaySound:
                        results.Add(PlaySound!(s.Ref ?? "") is { } err ? "Fehler: " + err : "Sound gestartet");
                        break;
                    case StepType.StopAllSounds:
                        StopAllSounds!(); results.Add("Sounds gestoppt");
                        break;
                    case StepType.SetCollection:
                        SetCollection!(s.Ref); results.Add("Sammlung gewählt");
                        break;
                    case StepType.SetAudioOutput:
                        SetAudioOutput!(s.Ref); results.Add("Audioausgabe gesetzt");
                        break;
                    case StepType.RunDiagnostics:
                        await RunDiagnostics!(); results.Add("Diagnose ausgeführt");
                        break;
                    case StepType.Notify:
                        Notify!(DeviceStore.Sanitize(s.Ref, 120, "Hinweis")); results.Add("Hinweis angezeigt");
                        break;
                    case StepType.ToggleOverlay:
                        results.Add(await ToggleOverlay!(s.Ref == "mini" ? "mini" : "full") is { } oe ? "Fehler: " + oe : "Overlay umgeschaltet");
                        break;
                    case StepType.ObsRecordToggle:
                        results.Add(await ObsRecordToggle!());
                        break;
                    case StepType.ObsReplaySave:
                        results.Add(await ObsReplaySave!());
                        break;
                    case StepType.ObsReplayBufferToggle:
                        results.Add(await ObsReplayBufferToggle!());
                        break;
                    case StepType.ApplyLayout:
                        results.Add(ApplyLayout == null ? "Fehler: Fenster-Layouts gibt es hier nicht." : ApplyLayout(s.Ref ?? ""));
                        break;
                    case StepType.RgbColor:
                        results.Add(RgbColor == null ? "Fehler: RGB nicht verfügbar." : await RgbColor(s.Ref ?? ""));
                        break;
                    case StepType.RgbProfile:
                        results.Add(RgbProfile == null ? "Fehler: RGB nicht verfügbar." : await RgbProfile(s.Ref ?? ""));
                        break;
                }
            }
            catch (RpcException ex) { results.Add("Fehler: " + ex.Message); }
            catch (Exception ex) { results.Add("Fehler: " + ex.Message); }
            if (results.Count > before) onStep?.Invoke(index, results[^1]);
        }
        return results;
    }

    public const string Cancelled = "Abgebrochen";
}

// ============================================================ Quick actions

public sealed class QuickActionService
{
    readonly JsonStore<QuickActionsFile> _store;
    readonly IHub _hub;

    public QuickActionService(AppPaths paths, IHub hub)
    {
        _store = new JsonStore<QuickActionsFile>(paths.File("quickactions.json"));
        _hub = hub;
    }

    public List<QuickAction> List() => _store.Snapshot().Actions;
    public QuickAction? Get(string id) => List().FirstOrDefault(a => a.Id == id);

    public QuickAction Save(QuickAction a)
    {
        a.Name = DeviceStore.Sanitize(a.Name, 40, "Aktion");
        a.Icon = DeviceStore.Sanitize(a.Icon, 30, "zap");
        a.Category = a.Category == null ? null : DeviceStore.Sanitize(a.Category, 30, "");
        if (a.Steps.Count == 0) throw new RpcException("invalid-params", "Eine Quick Action braucht mindestens einen Schritt.");
        if (a.Steps.Count > 20) throw new RpcException("invalid-params", "Maximal 20 Schritte.");
        ActionRunner.Check(a.Steps);
        var r = _store.Update(f =>
        {
            if (string.IsNullOrEmpty(a.Id)) a.Id = Ids.New("qa");
            var i = f.Actions.FindIndex(x => x.Id == a.Id);
            if (i >= 0) f.Actions[i] = a; else f.Actions.Add(a);
            return a;
        });
        _hub.Changed("quick");
        return r;
    }

    public void Remove(string id) { _store.Update(f => f.Actions.RemoveAll(a => a.Id == id)); _hub.Changed("quick"); }

    public void Reorder(List<string> ids)
    {
        _store.Update(f => f.Actions = f.Actions.OrderBy(a => { var i = ids.IndexOf(a.Id); return i < 0 ? int.MaxValue : i; }).ToList());
        _hub.Changed("quick");
    }

    internal QuickActionsFile Export() => _store.Snapshot();
    internal void Import(QuickActionsFile f) { _store.Replace(f); _hub.Changed("quick"); }
}

// ============================================================ Automations

/// <summary>
/// Rule engine. Protection against loops: actions run with a nesting depth limit of 1 (events caused by an
/// automation do not trigger further automations), each rule has a 3-second cooldown and at most 20 runs per minute.
/// </summary>
public sealed class AutomationEngine
{
    readonly JsonStore<AutomationsFile> _store;
    readonly IHub _hub;
    readonly ActionRunner _runner;
    readonly RateLimiter _perRule = new(20, TimeSpan.FromMinutes(1));
    readonly Dictionary<string, DateTime> _lastRun = new();
    readonly AsyncLocal<int> _depth = new();
    static readonly HashSet<StepType> AllowedSteps = Enum.GetValues<StepType>().ToHashSet();

    public AutomationEngine(AppPaths paths, IHub hub, ActionRunner runner)
    {
        _store = new JsonStore<AutomationsFile>(paths.File("automations.json"));
        _hub = hub;
        _runner = runner;
        if (!File.Exists(paths.File("automations.json"))) SeedDefaults();
    }

    void SeedDefaults()
    {
        _store.Update(f =>
        {
            f.Rules.Add(new AutomationRule
            {
                Id = Ids.New("rule"), Name = "Warnung bei fehlendem Audiogerät", Trigger = TriggerType.AudioDeviceMissing,
                Actions = { new ActionStep { Type = StepType.Notify, Ref = "Ein im Profil gewähltes Audiogerät fehlt." } },
            });
        });
    }

    public List<AutomationRule> List() => _store.Snapshot().Rules;

    public AutomationRule Save(AutomationRule r)
    {
        r.Name = DeviceStore.Sanitize(r.Name, 60, "Regel");
        if (r.Actions.Count == 0) throw new RpcException("invalid-params", "Eine Regel braucht mindestens eine Aktion.");
        if (r.Actions.Count > 10) throw new RpcException("invalid-params", "Maximal 10 Aktionen pro Regel.");
        if (r.Actions.Any(a => !AllowedSteps.Contains(a.Type))) throw new RpcException("invalid-params", "Unbekannte Aktion.");
        ActionRunner.Check(r.Actions);
        if (r.Trigger == TriggerType.Schedule && !ScheduleRef.IsMatch(r.TriggerRef ?? "")) throw new RpcException("invalid-params", "Uhrzeit fehlt (z. B. 18:00), Wochentage optional.");
        var conflict = Conflict(r);
        if (conflict != null) throw new RpcException("conflict", conflict);
        var res = _store.Update(f =>
        {
            if (string.IsNullOrEmpty(r.Id)) r.Id = Ids.New("rule");
            var i = f.Rules.FindIndex(x => x.Id == r.Id);
            if (i >= 0) { r.LastRunAt = f.Rules[i].LastRunAt; r.LastResult = f.Rules[i].LastResult; r.RunCount = f.Rules[i].RunCount; r.Runs = f.Rules[i].Runs; f.Rules[i] = r; }
            else { r.Runs = new(); f.Rules.Add(r); }
            return r;
        });
        _hub.Changed("automations");
        return res;
    }

    /// <summary>Detects contradictory rules, e.g. a profile activation that triggers a rule activating another profile.</summary>
    public string? Conflict(AutomationRule r)
    {
        if (r.Trigger == TriggerType.ProfileActivated && r.Actions.Any(a => a.Type is StepType.ActivateProfile or StepType.RevertProfile))
            return "Eine Regel „Profil aktiviert“ darf selbst kein Profil wechseln (Endlosschleife).";
        var others = List().Where(o => o.Enabled && o.Id != r.Id && o.Trigger == r.Trigger && (o.TriggerRef ?? "") == (r.TriggerRef ?? "")).ToList();
        var myProfiles = r.Actions.Where(a => a.Type == StepType.ActivateProfile).Select(a => a.Ref).ToHashSet();
        foreach (var o in others)
        {
            var theirs = o.Actions.Where(a => a.Type == StepType.ActivateProfile).Select(a => a.Ref).ToHashSet();
            if (myProfiles.Count > 0 && theirs.Count > 0 && !myProfiles.SetEquals(theirs))
                return $"Widerspruch zu Regel „{o.Name}“: gleicher Auslöser aktiviert ein anderes Profil.";
        }
        return null;
    }

    public AutomationRule Copy(string id)
    {
        var src = List().FirstOrDefault(r => r.Id == id) ?? throw new RpcException("not-found", "Regel nicht gefunden.");
        var c = Json.Deserialize<AutomationRule>(Json.Serialize(src))!;
        c.Id = ""; c.Name += " (Kopie)"; c.Enabled = false; c.LastRunAt = null; c.LastResult = null; c.RunCount = 0; c.Runs = new();
        return Save(c);
    }

    public void Remove(string id) { _store.Update(f => f.Rules.RemoveAll(r => r.Id == id)); _hub.Changed("automations"); }

    public async Task Fire(TriggerType trigger, string? reference)
    {
        if (_depth.Value > 0) return; // events caused by automations never trigger automations
        foreach (var rule in List().Where(r => r.Enabled && r.Trigger == trigger && (r.TriggerRef == null || r.TriggerRef == reference)))
        {
            lock (_lastRun)
            {
                if (_lastRun.TryGetValue(rule.Id, out var last) && DateTime.UtcNow - last < TimeSpan.FromSeconds(3)) continue;
                _lastRun[rule.Id] = DateTime.UtcNow;
            }
            if (!_perRule.TryHit(rule.Id)) { Log.Warn("automation", $"Regel „{rule.Name}“ gedrosselt (zu häufig ausgelöst)."); continue; }
            await Execute(rule, "Automatisierung");
        }
    }

    /// <summary>
    /// A game or program from the library started or ended: games fire "Spiel …", programs "Programm …". Older rules that name
    /// a program under "Spiel …" keep working. The item is remembered for "alle anderen Spiele schließen".
    /// </summary>
    public async Task FireItem(LibraryItem item, bool started)
    {
        ActionRunner.TriggerItem.Value = item.Id;
        if (item.Kind == ItemKind.Game) { await Fire(started ? TriggerType.GameStarted : TriggerType.GameStopped, item.Id); return; }
        await Fire(started ? TriggerType.ProgramStarted : TriggerType.ProgramStopped, item.Id);
        var legacy = started ? TriggerType.GameStarted : TriggerType.GameStopped;
        if (List().Any(r => r.Enabled && r.Trigger == legacy && r.TriggerRef == item.Id)) await Fire(legacy, item.Id);
    }

    static readonly System.Text.RegularExpressions.Regex ScheduleRef = new(@"^([01]\d|2[0-3]):[0-5]\d(\|[1-7](,[1-7]){0,6})?$");
    string _lastScheduleMinute = "";

    /// <summary>Runs "Zu einer Uhrzeit" rules whose minute is now (called every ~20 s; each minute counts once).</summary>
    public async Task CheckSchedule(DateTime localNow)
    {
        var minute = localNow.ToString("yyyy-MM-dd HH:mm");
        if (minute == _lastScheduleMinute) return;
        _lastScheduleMinute = minute;
        var hhmm = localNow.ToString("HH:mm");
        var day = ActionRunner.WeekdayOf(localNow).ToString();
        foreach (var r in List().Where(r => r.Enabled && r.Trigger == TriggerType.Schedule && r.TriggerRef != null))
        {
            var parts = r.TriggerRef!.Split('|');
            if (parts[0] != hhmm || (parts.Length > 1 && !parts[1].Split(',').Contains(day))) continue;
            await Fire(TriggerType.Schedule, r.TriggerRef);
        }
    }

    public async Task<List<string>> Test(string id)
    {
        var rule = List().FirstOrDefault(r => r.Id == id) ?? throw new RpcException("not-found", "Regel nicht gefunden.");
        return await Execute(rule, "Test");
    }

    readonly HashSet<string> _running = new();

    async Task<List<string>> Execute(AutomationRule rule, string by)
    {
        // A rule that is still running (e.g. waiting) is not started a second time.
        lock (_running) if (!_running.Add(rule.Id)) { Log.Info("automation", $"Regel „{rule.Name}“ läuft noch – nicht doppelt gestartet."); return new() { "Läuft noch – nicht doppelt gestartet" }; }
        _depth.Value++;
        List<string> results;
        try { results = await _runner.RunAsync(rule.Actions, $"{by}: {rule.Name}"); }
        finally { _depth.Value--; lock (_running) _running.Remove(rule.Id); }
        var summary = string.Join("; ", results);
        var run = new RuleRun { At = DateTime.UtcNow, By = by, Ok = !results.Any(x => x.StartsWith("Fehler")), Results = results };
        _store.Update(f =>
        {
            var r = f.Rules.FirstOrDefault(x => x.Id == rule.Id);
            if (r != null) { r.LastRunAt = run.At; r.LastResult = summary; r.RunCount++; r.Runs.Insert(0, run); if (r.Runs.Count > 10) r.Runs.RemoveRange(10, r.Runs.Count - 10); }
        });
        Log.Info("automation", $"Regel „{rule.Name}“ ausgeführt: {summary}");
        _hub.Changed("automations");
        return results;
    }

    internal AutomationsFile Export() => _store.Snapshot();
    internal void Import(AutomationsFile f) { _store.Replace(f); _hub.Changed("automations"); }
}

// ============================================================ Hotkeys

public sealed class HotkeyService
{
    static readonly string[] Modifiers = { "Ctrl", "Alt", "Shift", "Win" };
    /// <summary>Combinations reserved by Windows or very commonly used; never registered.</summary>
    static readonly HashSet<string> Reserved = new(StringComparer.OrdinalIgnoreCase)
    {
        "Alt+Tab", "Alt+F4", "Ctrl+Alt+Delete", "Ctrl+Shift+Escape", "Ctrl+Escape", "Win+L", "Win+D", "Win+E", "Win+R", "Win+Tab", "Win+G",
        "Win+I", "Win+S", "Win+X", "Win+V", "Alt+Escape", "Ctrl+C", "Ctrl+V", "Ctrl+X", "Ctrl+Z", "Ctrl+A", "Ctrl+S", "Win+PrintScreen", "Alt+Enter",
    };

    readonly JsonStore<HotkeysFile> _store;
    readonly IHotkeyRegistrar _registrar;
    readonly IHub _hub;
    readonly Dictionary<string, HotkeyStatus> _status = new();
    readonly Dictionary<string, int> _nativeIds = new();
    public Func<Hotkey, Task>? OnPressed { get; set; }
    /// <summary>False if the hotkey belongs to profiles that are not active right now.</summary>
    public Func<Hotkey, bool>? ActiveNow { get; set; }

    public HotkeyService(AppPaths paths, IHotkeyRegistrar registrar, IHub hub)
    {
        _store = new JsonStore<HotkeysFile>(paths.File("hotkeys.json"));
        _registrar = registrar;
        _hub = hub;
    }

    /// <summary>Normalizes "ctrl + alt + f9" to "Ctrl+Alt+F9". Returns null if invalid.</summary>
    public static string? Normalize(string? keys)
    {
        if (string.IsNullOrWhiteSpace(keys)) return null;
        var parts = keys.Split('+', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        var mods = new List<string>();
        string? key = null;
        foreach (var raw in parts)
        {
            var p = raw.ToLowerInvariant() switch { "control" or "strg" or "ctrl" => "Ctrl", "alt" => "Alt", "shift" or "umschalt" => "Shift", "win" or "meta" or "windows" => "Win", _ => null };
            if (p != null) { if (!mods.Contains(p)) mods.Add(p); continue; }
            if (key != null) return null;
            key = NormalizeKey(raw);
            if (key == null) return null;
        }
        if (key == null) return null;
        bool isFKey = key.Length >= 2 && key[0] == 'F' && int.TryParse(key[1..], out var fn) && fn is >= 1 and <= 24;
        // Mouse side buttons (e.g. gaming mice) may be used alone – they do not interfere with typing.
        if (mods.Count == 0 && !isFKey && !key.StartsWith("Num") && !key.StartsWith("Mouse") && !key.StartsWith("Media") && !key.StartsWith("Volume") && key != "Pause" && key != "ScrollLock") return null; // plain letters would break typing
        var ordered = Modifiers.Where(mods.Contains).ToList();
        ordered.Add(key);
        return string.Join("+", ordered);
    }

    static string? NormalizeKey(string k)
    {
        if (k.Length == 1 && char.IsLetterOrDigit(k[0])) return k.ToUpperInvariant();
        var u = k.ToLowerInvariant();
        if (u.StartsWith('f') && int.TryParse(u[1..], out var f) && f is >= 1 and <= 24) return "F" + f;
        if (u.StartsWith("num") && int.TryParse(u[3..], out var n) && n is >= 0 and <= 9) return "Num" + n;
        return u switch
        {
            "space" or "leertaste" => "Space", "enter" => "Enter", "escape" or "esc" => "Escape", "tab" => "Tab", "delete" or "entf" => "Delete",
            "insert" or "einfg" => "Insert", "home" or "pos1" => "Home", "end" or "ende" => "End", "pageup" => "PageUp", "pagedown" => "PageDown",
            "up" => "Up", "down" => "Down", "left" => "Left", "right" => "Right", "pause" => "Pause", "scrolllock" => "ScrollLock", "printscreen" or "druck" => "PrintScreen",
            "mouse4" or "maus4" or "xbutton1" => "Mouse4", "mouse5" or "maus5" or "xbutton2" => "Mouse5",
            // Media keys: registering one takes it away from music players while the hotkey is active.
            "mediaplaypause" or "playpause" => "MediaPlayPause", "medianexttrack" or "medianext" => "MediaNextTrack", "mediaprevioustrack" or "mediaprev" => "MediaPreviousTrack",
            "mediastop" => "MediaStop", "volumemute" => "VolumeMute", "volumeup" => "VolumeUp", "volumedown" => "VolumeDown",
            "numadd" or "numplus" => "NumAdd", "numsubtract" or "numminus" => "NumSubtract", "nummultiply" => "NumMultiply", "numdivide" => "NumDivide",
            _ => null,
        };
    }

    public List<Hotkey> List() => _store.Snapshot().Hotkeys;

    public object ListWithStatus()
    {
        var list = List();
        lock (_status)
            return new
            {
                supported = _registrar.Supported,
                hotkeys = list.Select(h => new { hotkey = h, status = _status.GetValueOrDefault(h.Id) ?? new HotkeyStatus(h.Id, h.Enabled ? "pending" : "disabled", null) }),
            };
    }

    public string? Conflict(Hotkey h)
    {
        if (Reserved.Contains(h.Keys)) return $"{h.Keys} ist von Windows reserviert oder sehr gebräuchlich und wird nicht überschrieben.";
        var dup = List().FirstOrDefault(o => o.Id != h.Id && o.Enabled && string.Equals(o.Keys, h.Keys, StringComparison.OrdinalIgnoreCase));
        return dup != null ? $"{h.Keys} ist bereits einer anderen Aktion zugewiesen." : null;
    }

    public Hotkey Save(Hotkey h)
    {
        h.Keys = Normalize(h.Keys) ?? throw new RpcException("invalid-params", "Ungültige Tastenkombination. Beispiel: Strg+Alt+F9 (einzelne Buchstaben nur mit Strg/Alt/Shift/Win).");
        if (h.Enabled && Conflict(h) is { } c) throw new RpcException("conflict", c);
        ActionRunner.Check(new[] { h.Action }, allowControl: false);
        if (h.QuickActionId == null && h.Action.Type is StepType.LaunchItem or StepType.ActivateProfile or StepType.PlaySound && string.IsNullOrEmpty(h.Action.Ref))
            throw new RpcException("invalid-params", "Bitte ein Ziel wählen (Spiel, Profil oder Sound) – sonst würde der Hotkey nichts tun.");
        var r = _store.Update(f =>
        {
            if (string.IsNullOrEmpty(h.Id)) h.Id = Ids.New("hk");
            var i = f.Hotkeys.FindIndex(x => x.Id == h.Id);
            if (i >= 0) f.Hotkeys[i] = h; else f.Hotkeys.Add(h);
            return h;
        });
        RegisterAll();
        _hub.Changed("hotkeys");
        return r;
    }

    public void Remove(string id) { _store.Update(f => f.Hotkeys.RemoveAll(h => h.Id == id)); RegisterAll(); _hub.Changed("hotkeys"); }

    public void RegisterAll()
    {
        _registrar.UnregisterAll();
        lock (_status)
        {
            _status.Clear();
            _nativeIds.Clear();
            int nextId = 1;
            foreach (var h in List())
            {
                if (!h.Enabled) { _status[h.Id] = new HotkeyStatus(h.Id, "disabled", null); continue; }
                if (Reserved.Contains(h.Keys)) { _status[h.Id] = new HotkeyStatus(h.Id, "error", "Reserviert"); continue; }
                // Profile-only hotkeys are registered only while their profile is active – otherwise Windows would swallow
                // the key in every other profile without anything happening.
                if (ActiveNow?.Invoke(h) == false) { _status[h.Id] = new HotkeyStatus(h.Id, "inactive", "Nur in einem anderen Profil aktiv"); continue; }
                var id = nextId++;
                var captured = h;
                var err = _registrar.Register(id, h.Keys, () => _ = OnPressed?.Invoke(captured));
                _status[h.Id] = err == null ? new HotkeyStatus(h.Id, "active", null) : new HotkeyStatus(h.Id, "error", err);
                if (err != null) Log.Warn("hotkeys", $"{h.Keys}: {err}");
                _nativeIds[h.Id] = id;
            }
        }
        _hub.Changed("hotkeys");
    }

    internal HotkeysFile Export() => _store.Snapshot();
    internal void Import(HotkeysFile f) { _store.Replace(f); RegisterAll(); _hub.Changed("hotkeys"); }
}
