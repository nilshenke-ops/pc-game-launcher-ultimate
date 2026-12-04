using System.Collections.Concurrent;
using System.Text.RegularExpressions;
using Pgl.Core.Infrastructure;
using Pgl.Core.Models;
using Pgl.Core.Platform;
using Pgl.Core.Rpc;

namespace Pgl.Core.Services;

/// <summary>Strict validation of launch targets. Nothing reaches the launcher that does not match these rules.</summary>
public static partial class LaunchValidator
{
    [GeneratedRegex(@"^\d{1,10}$")] private static partial Regex SteamId();
    [GeneratedRegex(@"^[A-Za-z0-9._-]{1,128}(:[A-Za-z0-9._-]{1,128}){0,2}$")] private static partial Regex EpicId();
    // Package family name + "!" + app id, or a start-menu id such as "{GUID}\path\app.exe" / "Microsoft.Windows.Explorer".
    [GeneratedRegex(@"^[A-Za-z0-9{}._\\: -]{1,300}(![A-Za-z0-9._-]{1,128})?$")] private static partial Regex AppsFolderId();

    public static string? ValidateTarget(LaunchSource source, string target)
    {
        if (string.IsNullOrWhiteSpace(target)) return "Startziel fehlt.";
        if (target.Contains('"') || target.Contains('\n') || target.Contains('\0')) return "Startziel enthält unzulässige Zeichen.";
        return source switch
        {
            LaunchSource.Steam => SteamId().IsMatch(target) ? null : "Ungültige Steam-App-ID.",
            LaunchSource.Epic => EpicId().IsMatch(target) ? null : "Ungültige Epic-Kennung.",
            LaunchSource.AppsFolder => AppsFolderId().IsMatch(target) && !target.Contains("..") ? null : "Ungültige App-Kennung.",
            LaunchSource.Exe => Path.IsPathFullyQualified(target) ? null : "Es wird ein vollständiger Pfad benötigt.",
            _ => "Unbekannte Startmethode.",
        };
    }

    public static string? ValidateArgs(string? args) =>
        args == null ? null : args.Length > 500 ? "Startparameter sind zu lang (max. 500 Zeichen)." :
        args.Any(c => char.IsControl(c)) ? "Startparameter enthalten Steuerzeichen." : null;
}

public sealed class LibraryService
{
    readonly JsonStore<LibraryFile> _store;
    readonly IPlatform _platform;
    readonly IHub _hub;
    public event Action<LibraryItem, LaunchResult, string>? Launched;
    /// <summary>Raised after items were added (manually or by the Game Pass sync), e.g. to look up covers.</summary>
    public event Action<int>? Added;

    readonly LibraryImages _images;
    /// <summary>What the game detection needs, built once per change of the library (read under the store lock).</summary>
    IReadOnlyList<RunTarget>? _runTargets;

    public LibraryService(AppPaths paths, IPlatform platform, IHub hub)
    {
        _store = new JsonStore<LibraryFile>(paths.File("library.json"));
        _images = new LibraryImages(paths.File("library-images"));
        _platform = platform;
        _hub = hub;
        // Moves icons and uploaded covers still stored inside library.json (before 3.70.2) to their own files – once.
        _store.UpdateIfChanged(f => (0, _images.Externalize(f)));
        _images.DeleteUnused(); // memory and file agree here (saved or unchanged)
    }

    public List<LibraryItem> List()
    {
        var items = _store.Snapshot().Items;
        foreach (var i in items) _images.Inflate(i);
        return items;
    }

    public LibraryItem? Get(string id) => _store.Get(f => f.Items.FirstOrDefault(i => i.Id == id) is { } i ? _images.Inflate(Clone(i)) : null);
    static LibraryItem Clone(LibraryItem i) => Json.Deserialize<LibraryItem>(Json.Serialize(i))!;

    /// <summary>Process names and install folder of every item the game detection can see – no copy of the library, no images.</summary>
    public IReadOnlyList<RunTarget> RunTargets() => _store.Get(f => _runTargets ??= f.Items
        .Where(i => i.ProcessNames.Count > 0 || i.InstallDir != null)
        .Select(i => new RunTarget(i.Id, i.ProcessNames.ToArray(), i.InstallDir)).ToList());

    /// <summary>Every change of the library goes through here: images move to their own files, the detection list is rebuilt.</summary>
    TOut Mutate<TOut>(Func<LibraryFile, TOut> mutate) => _store.Update(f =>
    {
        _runTargets = null;
        try { return mutate(f); }
        finally { _images.Externalize(f); }
    }, _images.DeleteUnused); // only after library.json was written: a failed save must not lose images it still refers to

    void Mutate(Action<LibraryFile> mutate) => Mutate<object?>(f => { mutate(f); return null; });

    /// <summary>Whether each item can be found on disk. Null means "cannot be determined" (e.g. store apps).</summary>
    public Dictionary<string, bool?> InstallState()
    {
        var result = new Dictionary<string, bool?>();
        foreach (var i in List())
            result[i.Id] = i.Source switch
            {
                LaunchSource.Exe => File.Exists(i.Target),
                LaunchSource.Steam or LaunchSource.Epic => i.InstallDir == null ? null : Directory.Exists(i.InstallDir),
                _ => null,
            };
        return result;
    }

    public IReadOnlyList<DetectedItem> Detect()
    {
        var existing = _store.Get(f => f.Items.Select(i => (i.Source, i.Target)).ToHashSet());
        var all = new List<DetectedItem>();
        foreach (var d in _platform.Detectors)
        {
            try { all.AddRange(d.Detect()); }
            catch (Exception ex) { Log.Warn("detect", $"{d.Name}: {ex.Message}"); }
        }
        try { all.AddRange(_platform.Desktop.StartMenuApps()); }
        catch (Exception ex) { Log.Warn("detect", $"Startmenü: {ex.Message}"); }
        return all.Select(d => d with { AlreadyAdded = existing.Contains((d.Source, d.Target)) }).ToList();
    }

    public LibraryItem AddDetected(string key, ItemKind? kindOverride)
    {
        var d = Detect().FirstOrDefault(x => x.Key == key) ?? throw new RpcException("not-found", "Eintrag wurde bei der Suche nicht (mehr) gefunden.");
        if (d.AlreadyAdded) throw new RpcException("duplicate", $"„{d.Name}“ ist bereits in der Bibliothek.");
        var item = new LibraryItem
        {
            Id = Ids.New("item"),
            Kind = kindOverride ?? d.Kind,
            Name = d.Name,
            Source = d.Source,
            Target = d.Target,
            InstallDir = d.InstallDir,
            ProcessNames = d.ProcessNames,
            CoverUrl = d.CoverUrl,
        };
        item.IconData = SafeIcon(d.Source, d.Target);
        item.IconChecked = true;
        return Add(item);
    }

    /// <summary>Adds a Steam game by app id (e.g. picked on the phone from the Steam library before the PC was connected).
    /// Launching it via steam:// also offers the installation if it is not installed yet. Existing entries are returned unchanged.</summary>
    public LibraryItem AddSteam(string appId, string? name)
    {
        if (LaunchValidator.ValidateTarget(LaunchSource.Steam, appId) is { } err) throw new RpcException("invalid-params", err);
        var existing = List().FirstOrDefault(i => i.Source == LaunchSource.Steam && i.Target == appId);
        if (existing != null) return existing;
        return Add(new LibraryItem
        {
            Id = Ids.New("item"), Kind = ItemKind.Game, Name = Security.DeviceStore.Sanitize(name, 80, "Steam-Spiel " + appId),
            Source = LaunchSource.Steam, Target = appId,
        });
    }

    public LibraryItem AddPath(string path, ItemKind kind, string? name, string? args)
    {
        path = path.Trim();
        var err = LaunchValidator.ValidateTarget(LaunchSource.Exe, path) ?? _platform.Launcher.ValidateExecutable(path) ?? LaunchValidator.ValidateArgs(args);
        if (err != null) throw new RpcException("invalid-target", err);
        if (_store.Get(f => f.Items.Any(i => i.Source == LaunchSource.Exe && string.Equals(i.Target, path, StringComparison.OrdinalIgnoreCase))))
            throw new RpcException("duplicate", "Diese Datei ist bereits freigegeben.");
        var item = new LibraryItem
        {
            Id = Ids.New("item"),
            Kind = kind,
            Name = string.IsNullOrWhiteSpace(name) ? Path.GetFileNameWithoutExtension(path) : name.Trim(),
            Source = LaunchSource.Exe,
            Target = path,
            Args = args ?? "",
            InstallDir = Path.GetDirectoryName(path),
            ProcessNames = Path.GetExtension(path).Equals(".exe", StringComparison.OrdinalIgnoreCase) ? new() { Path.GetFileNameWithoutExtension(path) } : new(),
            IconData = SafeIcon(LaunchSource.Exe, path),
            IconChecked = true,
            GameIconTried = true,
        };
        return Add(item);
    }

    /// <summary>The program's own icon from Windows (EXE file or start-menu/Store app). Null where there is none.</summary>
    string? SafeIcon(LaunchSource source, string target)
    {
        try
        {
            return source switch
            {
                LaunchSource.Exe => _platform.Launcher.ExtractIcon(target),
                LaunchSource.AppsFolder => _platform.Launcher.ExtractIcon(@"shell:AppsFolder\" + target),
                _ => null,
            };
        }
        catch { return null; }
    }

    /// <summary>Own icon of any item: for Steam and Epic games the icon of the game's EXE in its install folder – the exact
    /// original logo (e.g. RocketLeague.exe).</summary>
    string? SafeIcon(LibraryItem i)
    {
        if (i.Source is LaunchSource.Steam or LaunchSource.Epic)
        {
            try { return GameExe(i) is { } exe ? _platform.Launcher.ExtractIcon(exe) : null; } catch { return null; }
        }
        return SafeIcon(i.Source, i.Target);
    }

    // Helpers that ship with many games but are not the game.
    static readonly System.Text.RegularExpressions.Regex NotTheGame = new(@"^(unins\d*|uninstall.*|setup.*|.*redist.*|dxsetup|dotnet.*|crash.*|.*crashhandler.*|unitycrashhandler.*|easyanticheat.*|beservice.*|battleye.*|start_protected_game|cefsharp.*|.*helper|ue4prereqsetup.*|ueprereqsetup.*|prereq.*|redist.*|.*updater|.*launcherhelper.*|dowser|cleanup|touchup)\.exe$",
        System.Text.RegularExpressions.RegexOptions.IgnoreCase | System.Text.RegularExpressions.RegexOptions.CultureInvariant);

    static readonly System.Text.RegularExpressions.Regex HelperFolder = new(@"(^|[\\/])(_?commonredist|redist|redistributables?|installers?|prereq\w*|directx|support|extras|easyanticheat|battleye|tools)[\\/]",
        System.Text.RegularExpressions.RegexOptions.IgnoreCase | System.Text.RegularExpressions.RegexOptions.CultureInvariant);

    /// <summary>The game's EXE: the one named like its process (known for Epic), otherwise the largest EXE in the first
    /// three folder levels, ignoring installers, crash handlers and anti-cheat helpers.</summary>
    internal static string? GameExe(LibraryItem i)
    {
        if (i.InstallDir is not { Length: > 0 } dir || !Directory.Exists(dir)) return null;
        var opts = new EnumerationOptions { RecurseSubdirectories = true, MaxRecursionDepth = 3, IgnoreInaccessible = true };
        var exes = Directory.EnumerateFiles(dir, "*.exe", opts).Take(500)
            .Where(p => !NotTheGame.IsMatch(Path.GetFileName(p)) && !HelperFolder.IsMatch(Path.GetRelativePath(dir, p))).ToList();
        var names = i.ProcessNames.Select(n => n.ToLowerInvariant()).ToHashSet();
        return exes.FirstOrDefault(p => names.Contains(Path.GetFileNameWithoutExtension(p).ToLowerInvariant()))
            ?? exes.OrderByDescending(p => new FileInfo(p).Length).FirstOrDefault();
    }

    /// <summary>Reads the icon of programs added before icons were read for start-menu and Store apps (once per item).
    /// Runs in the background; reading happens outside the store lock.</summary>
    public int FillMissingIcons()
    {
        static bool Due(LibraryItem i) => i.IconData == null && (i.Source is LaunchSource.Exe or LaunchSource.AppsFolder ? (!i.IconChecked || i.IconTries < 2) : i.Source is LaunchSource.Steam or LaunchSource.Epic && !i.GameIconTried);
        var todo = List().Where(Due).Take(50).ToList();
        if (todo.Count == 0) return 0;
        var found = todo.ToDictionary(i => i.Id, SafeIcon);
        var n = 0;
        Mutate(f =>
        {
            foreach (var i in f.Items.Where(x => found.ContainsKey(x.Id) && Due(x)))
            {
                i.IconChecked = i.GameIconTried = true; i.IconTries++;
                if (i.IconData == null && found[i.Id] is { } ic && ic.Length <= 200_000) { i.IconData = ic; n++; }
            }
            return n;
        });
        if (n > 0) _hub.Changed("library");
        return n;
    }

    /// <summary>
    /// Game Pass sync: installed catalog games are added (category "Game Pass", marked AutoAdded); auto-added games that are
    /// uninstalled or left Game Pass are removed. Games the user added by hand only gain or lose the category.
    /// </summary>
    public (int added, int removed) ReconcileGamePass(IReadOnlyList<GamePassGame> catalog, IReadOnlyDictionary<string, string> installedByPfn)
    {
        int added = 0, removed = 0;
        var byPfn = catalog.Where(g => g.Pfn != null).GroupBy(g => g.Pfn!, StringComparer.OrdinalIgnoreCase).ToDictionary(g => g.Key, g => g.First(), StringComparer.OrdinalIgnoreCase);
        var catalogIds = catalog.Select(g => g.Id).ToHashSet();
        static string? PfnOf(LibraryItem i) => i.Source == LaunchSource.AppsFolder && i.Target.IndexOf('!') is var b && b > 0 ? i.Target[..b] : null;
        Mutate(f =>
        {
            foreach (var i in f.Items.ToList())
            {
                var pfn = PfnOf(i);
                var game = pfn != null && byPfn.TryGetValue(pfn, out var g) ? g : null;
                var inPass = game != null || (i.GamePassId != null && catalogIds.Contains(i.GamePassId));
                var installed = pfn != null && installedByPfn.ContainsKey(pfn);
                // Only what this sync added itself (games of the Xbox link have their own AutoSource and stay).
                if (i.AutoAdded && i.AutoSource == null && (!inPass || !installed)) { f.Items.Remove(i); removed++; continue; }
                if (inPass)
                {
                    i.GamePassId ??= game?.Id;
                    if (!i.Categories.Contains(GamePassService.Category)) i.Categories.Add(GamePassService.Category);
                    if (i.CoverUrl == null && game?.Cover != null) i.CoverUrl = game.Cover;
                }
                else if (i.Categories.Remove(GamePassService.Category)) i.GamePassId = null;
            }
            ForgetHidden(f, LaunchSource.AppsFolder, installedByPfn.Values);
            foreach (var (pfn, aumid) in installedByPfn)
            {
                if (!byPfn.TryGetValue(pfn, out var game)) continue;
                if (IsHidden(f, LaunchSource.AppsFolder, aumid)) continue;
                if (f.Items.Any(i => string.Equals(PfnOf(i), pfn, StringComparison.OrdinalIgnoreCase))) continue;
                if (LaunchValidator.ValidateTarget(LaunchSource.AppsFolder, aumid) != null) continue;
                f.Items.Add(new LibraryItem
                {
                    Id = Ids.New("item"), Kind = ItemKind.Game, Name = game.Title, Source = LaunchSource.AppsFolder, Target = aumid,
                    Categories = new() { GamePassService.Category }, CoverUrl = game.Cover, GamePassId = game.Id, AutoAdded = true,
                });
                added++;
            }
        });
        if (added + removed > 0) _hub.Changed("library");
        if (added > 0) Added?.Invoke(added);
        return (added, removed);
    }

    /// <summary>
    /// Steam link: installed Steam games that are not in the library yet are added (AutoAdded); auto-added Steam games that are
    /// no longer installed are removed. Games the user added by hand stay.
    /// </summary>
    public (int added, int removed) ReconcileSteam(IReadOnlyList<DetectedItem> installed)
    {
        int added = 0, removed = 0;
        var ids = installed.Select(d => d.Target).ToHashSet();
        Mutate(f =>
        {
            removed = f.Items.RemoveAll(i => i.AutoAdded && i.Source == LaunchSource.Steam && !ids.Contains(i.Target));
            ForgetHidden(f, LaunchSource.Steam, ids);
            foreach (var d in installed)
            {
                if (f.Items.Any(i => i.Source == LaunchSource.Steam && i.Target == d.Target)) continue;
                if (IsHidden(f, LaunchSource.Steam, d.Target)) continue;
                if (LaunchValidator.ValidateTarget(LaunchSource.Steam, d.Target) != null) continue;
                f.Items.Add(new LibraryItem
                {
                    Id = Ids.New("item"), Kind = ItemKind.Game, Name = d.Name, Source = LaunchSource.Steam, Target = d.Target,
                    InstallDir = d.InstallDir, ProcessNames = d.ProcessNames, CoverUrl = d.CoverUrl, AutoAdded = true,
                });
                added++;
            }
        });
        if (added + removed > 0) _hub.Changed("library");
        if (added > 0) Added?.Invoke(added);
        return (added, removed);
    }

    /// <summary>Epic/EA link: like the Steam sync – adds installed games, removes the ones this sync added once they are uninstalled.</summary>
    public (int added, int removed) ReconcileLauncher(string autoSource, IReadOnlyList<DetectedItem> installed)
    {
        int added = 0, removed = 0;
        var targets = installed.Select(d => d.Target).ToHashSet(StringComparer.OrdinalIgnoreCase);
        Mutate(f =>
        {
            removed = f.Items.RemoveAll(i => i.AutoAdded && i.AutoSource == autoSource && !targets.Contains(i.Target));
            foreach (var src in installed.Select(d => d.Source).Append(autoSource switch { LauncherService.Epic => LaunchSource.Epic, LauncherService.Xbox => LaunchSource.AppsFolder, _ => LaunchSource.Exe }).Distinct())
                ForgetHidden(f, src, installed.Where(d => d.Source == src).Select(d => d.Target));
            foreach (var d in installed)
            {
                // A game the "installed apps" sync listed as a program becomes a game here.
                f.Items.RemoveAll(i => i.AutoAdded && i.AutoSource == AppsSource && i.Source == d.Source && string.Equals(i.Target, d.Target, StringComparison.OrdinalIgnoreCase));
                if (f.Items.Any(i => i.Source == d.Source && string.Equals(i.Target, d.Target, StringComparison.OrdinalIgnoreCase))) continue;
                if (IsHidden(f, d.Source, d.Target)) continue;
                if (LaunchValidator.ValidateTarget(d.Source, d.Target) != null) continue;
                f.Items.Add(new LibraryItem
                {
                    Id = Ids.New("item"), Kind = ItemKind.Game, Name = d.Name, Source = d.Source, Target = d.Target, InstallDir = d.InstallDir,
                    ProcessNames = d.ProcessNames, CoverUrl = d.CoverUrl, AutoAdded = true, AutoSource = autoSource,
                });
                added++;
            }
        });
        if (added + removed > 0) _hub.Changed("library");
        if (added > 0) Added?.Invoke(added);
        return (added, removed);
    }

    public const string AppsSource = "apps";

    /// <summary>
    /// Start-menu entries that are no app to start: uninstallers, read-me/help/web links, Windows' own system tools
    /// (System32/Windows folders, Settings & co.) and this companion itself.
    /// </summary>
    public static bool IsUsefulApp(DetectedItem d)
    {
        if (System.Text.RegularExpressions.Regex.IsMatch(d.Name, @"\b(uninstall|deinstall|entfernen|readme|liesmich|read me|hilfe|help|manual|handbuch|website|webseite|homepage|support|release notes|changelog|lizenz|license|dokumentation|documentation|what's new|neuigkeiten)\b", System.Text.RegularExpressions.RegexOptions.IgnoreCase)) return false;
        var t = d.Target;
        // Known-folder ids of System32, SysWOW64 and Windows: cmd, regedit, Windows tools …
        if (t.StartsWith("{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}", StringComparison.OrdinalIgnoreCase) || t.StartsWith("{D65231B0-B2F1-4857-A4CE-A8E7C6EA7D27}", StringComparison.OrdinalIgnoreCase)
            || t.StartsWith("{F38BF404-1D43-42F2-9305-67DE0B28FC23}", StringComparison.OrdinalIgnoreCase)) return false;
        if (t.StartsWith("windows.", StringComparison.OrdinalIgnoreCase) || t.StartsWith("Microsoft.Windows.", StringComparison.OrdinalIgnoreCase) || t.StartsWith("Microsoft.AutoGenerated.", StringComparison.OrdinalIgnoreCase)) return false;
        if (t.Contains("PCGameLauncherCompanion", StringComparison.OrdinalIgnoreCase) || d.Name.Contains("Nexus Gaming Hub", StringComparison.OrdinalIgnoreCase)) return false;
        return true;
    }

    /// <summary>
    /// "Installierte Apps": every useful start-menu app (Discord, Spotify, Store apps …) under "Programme", without adding it.
    /// Already known entries (same start target or same name) are not added twice; removed ones stay hidden until they are
    /// uninstalled; apps this sync added disappear when they are uninstalled. An empty list (start menu not readable)
    /// removes nothing.
    /// </summary>
    public (int added, int removed) ReconcileApps(IReadOnlyList<DetectedItem> apps)
    {
        int added = 0, removed = 0;
        var useful = apps.Where(IsUsefulApp).GroupBy(a => a.Name.Trim(), StringComparer.CurrentCultureIgnoreCase).Select(g => g.First()).ToList();
        if (useful.Count == 0) return (0, 0);
        var targets = useful.Select(d => d.Target).ToHashSet(StringComparer.OrdinalIgnoreCase);
        Mutate(f =>
        {
            removed = f.Items.RemoveAll(i => i.AutoAdded && i.AutoSource == AppsSource && !targets.Contains(i.Target));
            ForgetHidden(f, LaunchSource.AppsFolder, useful.Select(d => d.Target));
            foreach (var d in useful)
            {
                if (f.Items.Any(i => (i.Source == d.Source && string.Equals(i.Target, d.Target, StringComparison.OrdinalIgnoreCase))
                    || string.Equals(i.Name.Trim(), d.Name.Trim(), StringComparison.CurrentCultureIgnoreCase)
                    || (i.Source == LaunchSource.Exe && string.Equals(i.Target, d.Target, StringComparison.OrdinalIgnoreCase)))) continue;
                if (IsHidden(f, d.Source, d.Target)) continue;
                if (LaunchValidator.ValidateTarget(d.Source, d.Target) != null) continue;
                f.Items.Add(new LibraryItem
                {
                    Id = Ids.New("item"), Kind = ItemKind.Program, Name = d.Name.Trim(), Source = d.Source, Target = d.Target, InstallDir = d.InstallDir,
                    ProcessNames = d.ProcessNames, AutoAdded = true, AutoSource = AppsSource,
                });
                added++;
            }
        });
        if (added + removed > 0) _hub.Changed("library");
        return (added, removed);
    }

    /// <summary>Replaces missing or old-style (now broken) Steam cover paths with the real ones. Covers the user chose stay.</summary>
    public void ReplaceSteamCovers(IReadOnlyDictionary<string, string> covers)
    {
        var changed = Mutate(f =>
        {
            var n = 0;
            foreach (var i in f.Items.Where(i => i.Source == LaunchSource.Steam && covers.ContainsKey(i.Target)))
                if ((string.IsNullOrEmpty(i.CoverUrl) || i.CoverUrl == SteamArt.OldCover(i.Target)) && i.CoverUrl != covers[i.Target]) { i.CoverUrl = covers[i.Target]; n++; }
            return n;
        });
        if (changed > 0) _hub.Changed("library");
    }

    /// <summary>Result of the automatic cover search. Never overwrites a cover the user set in the meantime.</summary>
    public void SetCover(string id, string? coverUrl)
    {
        var changed = Mutate(f =>
        {
            var i = f.Items.FirstOrDefault(x => x.Id == id);
            if (i == null) return false;
            i.CoverLookupAt = DateTime.UtcNow;
            if (coverUrl == null || !string.IsNullOrEmpty(i.CoverUrl)) return false;
            i.CoverUrl = coverUrl;
            return true;
        });
        if (changed) _hub.Changed("library");
    }

    internal static string HiddenKey(LaunchSource source, string target) => $"{source}:{target}".ToLowerInvariant();
    static bool IsHidden(LibraryFile f, LaunchSource source, string target) => f.Hidden.Contains(HiddenKey(source, target));
    /// <summary>Forgets removed games that are no longer installed – reinstalling one adds it again.</summary>
    static void ForgetHidden(LibraryFile f, LaunchSource source, IEnumerable<string> installedTargets)
    {
        var keep = installedTargets.Select(t => HiddenKey(source, t)).ToHashSet();
        var prefix = (source + ":").ToLowerInvariant();
        f.Hidden.RemoveAll(h => h.StartsWith(prefix, StringComparison.Ordinal) && !keep.Contains(h));
    }

    LibraryItem Add(LibraryItem item)
    {
        // A copy goes into the store: its images are replaced by file references there, the caller keeps the full item.
        Mutate(f => { f.Items.Add(Clone(item)); f.Hidden.Remove(HiddenKey(item.Source, item.Target)); });
        Log.Info("library", $"Hinzugefügt: {item.Name} ({item.Source})");
        _hub.Changed("library");
        Added?.Invoke(1);
        return item;
    }

    public sealed class MetadataUpdate
    {
        public string Id { get; set; } = "";
        public string? Name { get; set; }
        public ItemKind? Kind { get; set; }
        public List<string>? Categories { get; set; }
        public bool? Favorite { get; set; }
        public string? CoverUrl { get; set; }
        public string? IconData { get; set; }
        public string? ProfileId { get; set; }
        public List<string>? ProcessNames { get; set; }
        public string? Notes { get; set; }
        public int? Rating { get; set; }
        /// <summary>Backlog status; "" removes the game from the backlog.</summary>
        public string? Backlog { get; set; }
        public int? Priority { get; set; }
        /// <summary>Own goal in hours; 0 removes it.</summary>
        public double? GoalHours { get; set; }
        /// <summary>Own time estimate in hours; 0 removes it.</summary>
        public double? EstimateHours { get; set; }
        /// <summary>Typical session in minutes; 0 removes it.</summary>
        public int? SessionMinutes { get; set; }
        public bool? BacklogArchived { get; set; }
        /// <summary>Id of the entry this one is a duplicate of; "" clears it.</summary>
        public string? DuplicateOf { get; set; }
    }

    /// <summary>Changes display data only. Launch target and arguments need <see cref="UpdateTarget"/> (PC only).</summary>
    public LibraryItem UpdateMetadata(MetadataUpdate u)
    {
        if (u.CoverUrl is { Length: > 0 } c && !(c.StartsWith("https://") || c.StartsWith("data:image/")))
            throw new RpcException("invalid-params", "Cover muss eine https-Adresse oder ein hochgeladenes Bild sein.");
        if ((u.CoverUrl?.Length ?? 0) > 700_000 || (u.IconData?.Length ?? 0) > 200_000)
            throw new RpcException("invalid-params", "Bild ist zu groß (max. ca. 500 KB).");
        if (u.IconData is { Length: > 0 } ic && !ic.StartsWith("data:image/"))
            throw new RpcException("invalid-params", "Ungültiges Icon.");
        if (u.Backlog is { Length: > 0 } bl && !Models.Backlog.Statuses.Contains(bl))
            throw new RpcException("invalid-params", "Unbekannter Backlog-Status.");
        if (u.GoalHours is { } gh && (double.IsNaN(gh) || gh < 0 || gh > 10_000))
            throw new RpcException("invalid-params", "Ziel muss zwischen 0 und 10 000 Stunden liegen.");
        if (u.EstimateHours is { } eh && (double.IsNaN(eh) || eh < 0 || eh > 10_000))
            throw new RpcException("invalid-params", "Schätzung muss zwischen 0 und 10 000 Stunden liegen.");
        if (u.SessionMinutes is < 0 or > 24 * 60)
            throw new RpcException("invalid-params", "Sitzungsdauer: 0 bis 1440 Minuten.");
        var r = Mutate(f =>
        {
            var i = f.Items.FirstOrDefault(x => x.Id == u.Id) ?? throw new RpcException("not-found", "Eintrag nicht gefunden.");
            if (u.Name != null) i.Name = Security.DeviceStore.Sanitize(u.Name, 80, i.Name);
            if (u.Kind != null) i.Kind = u.Kind.Value;
            if (u.Categories != null) i.Categories = u.Categories.Select(x => Security.DeviceStore.Sanitize(x, 30, "")).Where(x => x != "").Distinct().Take(10).ToList();
            if (u.Favorite != null) i.Favorite = u.Favorite.Value;
            if (u.CoverUrl != null) i.CoverUrl = u.CoverUrl == "" ? null : u.CoverUrl;
            if (u.IconData != null) { i.IconData = u.IconData == "" ? null : u.IconData; i.IconCustom = i.IconData != null; i.IconChecked = i.GameIconTried = true; i.IconTries = 2; }
            if (u.ProfileId != null) i.ProfileId = u.ProfileId == "" ? null : u.ProfileId;
            if (u.ProcessNames != null) i.ProcessNames = u.ProcessNames.Select(p => Path.GetFileNameWithoutExtension(p.Trim())).Where(p => p.Length is > 0 and < 100).Distinct().Take(10).ToList();
            if (u.Notes != null) i.Notes = u.Notes.Length > 1000 ? u.Notes[..1000] : u.Notes;
            if (u.Rating != null) i.Rating = Math.Clamp(u.Rating.Value, 0, 5);
            if (u.Backlog != null && (u.Backlog == "" ? null : u.Backlog) != i.Backlog) { i.Backlog = u.Backlog == "" ? null : u.Backlog; i.BacklogChangedAt = DateTime.UtcNow; }
            if (u.Priority != null) i.Priority = Math.Clamp(u.Priority.Value, 0, 3);
            if (u.GoalHours != null) i.GoalHours = u.GoalHours.Value <= 0 ? null : Math.Round(u.GoalHours.Value, 1);
            if (u.EstimateHours != null) i.EstimateHours = u.EstimateHours.Value <= 0 ? null : Math.Round(u.EstimateHours.Value, 1, MidpointRounding.AwayFromZero);
            if (u.SessionMinutes != null) i.SessionMinutes = u.SessionMinutes.Value <= 0 ? null : u.SessionMinutes.Value;
            if (u.BacklogArchived != null && u.BacklogArchived.Value != i.BacklogArchived) { i.BacklogArchived = u.BacklogArchived.Value; i.BacklogChangedAt = DateTime.UtcNow; }
            if (u.DuplicateOf != null)
            {
                if (u.DuplicateOf == "") i.DuplicateOf = null;
                else if (u.DuplicateOf == i.Id || !f.Items.Any(x => x.Id == u.DuplicateOf)) throw new RpcException("invalid-params", "Unbekannter Eintrag für das Zusammenführen.");
                else i.DuplicateOf = u.DuplicateOf;
            }
            return Clone(i);
        });
        _hub.Changed("library");
        return _images.Inflate(r);
    }

    /// <summary>The game moved to another folder (drive move assistant).</summary>
    public void SetInstallDir(string id, string dir)
    {
        Mutate(f => { if (f.Items.FirstOrDefault(x => x.Id == id) is { } i) i.InstallDir = dir; });
        _hub.Changed("library");
    }

    public LibraryItem UpdateTarget(string id, string? target, string? args, string? workingDir)
    {
        var r = Mutate(f =>
        {
            var i = f.Items.FirstOrDefault(x => x.Id == id) ?? throw new RpcException("not-found", "Eintrag nicht gefunden.");
            if (target != null)
            {
                var err = LaunchValidator.ValidateTarget(i.Source, target) ?? (i.Source == LaunchSource.Exe ? _platform.Launcher.ValidateExecutable(target) : null);
                if (err != null) throw new RpcException("invalid-target", err);
                i.Target = target;
            }
            if (args != null)
            {
                if (LaunchValidator.ValidateArgs(args) is { } e) throw new RpcException("invalid-params", e);
                i.Args = args;
            }
            if (workingDir != null)
            {
                if (workingDir != "" && !Directory.Exists(workingDir)) throw new RpcException("invalid-params", "Arbeitsordner existiert nicht.");
                i.WorkingDir = workingDir == "" ? null : workingDir;
            }
            return Clone(i);
        });
        _hub.Changed("library");
        return _images.Inflate(r);
    }

    public bool Remove(string id)
    {
        var ok = Mutate(f =>
        {
            var item = f.Items.FirstOrDefault(i => i.Id == id);
            if (item == null) return false;
            f.Items.Remove(item);
            // Removing a synced game is meant to last – otherwise the next sync would add it straight back.
            if (item.AutoAdded && !IsHidden(f, item.Source, item.Target)) f.Hidden.Add(HiddenKey(item.Source, item.Target));
            return true;
        });
        if (ok) _hub.Changed("library");
        return ok;
    }

    public LaunchResult Launch(string id, string by)
    {
        var item = Get(id);
        if (item == null) return new LaunchResult(false, "Eintrag nicht gefunden.", "not-found");
        var err = LaunchValidator.ValidateTarget(item.Source, item.Target) ?? LaunchValidator.ValidateArgs(item.Args)
            ?? (item.Source == LaunchSource.Exe ? _platform.Launcher.ValidateExecutable(item.Target) : null); // also covers entries from a restored backup
        LaunchResult result;
        if (err != null) result = new LaunchResult(false, err, "invalid-target");
        else
        {
            try { result = _platform.Launcher.Launch(item); }
            catch (System.ComponentModel.Win32Exception ex) { result = new LaunchResult(false, $"Start fehlgeschlagen: {ex.Message}", "start-failed"); }
            catch (Exception ex) { result = new LaunchResult(false, $"Start fehlgeschlagen: {ex.Message}", "start-failed"); }
        }
        Log.Info("launch", $"{item.Name}: {(result.Ok ? "gestartet" : result.Message)} (durch {by})");
        Launched?.Invoke(item, result, by);
        return result;
    }

    internal LibraryFile Export()
    {
        var f = _store.Snapshot();
        foreach (var i in f.Items) _images.Inflate(i);
        return f;
    }

    internal void Import(LibraryFile f)
    {
        // Own copy: the images of the imported entries are replaced by file references, the caller's objects stay as they are.
        var copy = Json.Deserialize<LibraryFile>(Json.Serialize(f)) ?? new LibraryFile();
        _store.Replace(copy, v => { _runTargets = null; _images.Externalize(v); }, _images.DeleteUnused);
        _hub.Changed("library");
    }
}

/// <summary>An item as the game detection sees it.</summary>
public sealed record RunTarget(string Id, IReadOnlyList<string> ProcessNames, string? InstallDir);

/// <summary>
/// Large images of the library – program icons and uploaded covers (data: URLs up to 200/700 KB each) – each in its own file
/// instead of inside library.json. library.json then only holds a short reference ("file:icon"/"file:cover"), so reading,
/// copying and saving the library no longer moves megabytes of image data; the images are held in memory exactly once.
/// </summary>
sealed class LibraryImages
{
    public const string IconRef = "file:icon";
    public const string CoverRef = "file:cover";
    static readonly Regex SafeId = new("^[A-Za-z0-9_-]{1,64}$", RegexOptions.CultureInvariant);
    readonly string _dir;
    readonly ConcurrentDictionary<string, string> _data = new(StringComparer.Ordinal);
    /// <summary>Images the current state no longer refers to; deleted by <see cref="DeleteUnused"/> once that state is saved.</summary>
    readonly List<string> _unused = new();
    /// <summary>A file could not be read at start – then a missing image is not taken as deleted (it may only be locked).</summary>
    bool _incomplete;

    public LibraryImages(string dir)
    {
        _dir = dir;
        try
        {
            Directory.CreateDirectory(dir);
            foreach (var path in Directory.EnumerateFiles(dir, "*.txt"))
                try { _data[Path.GetFileNameWithoutExtension(path)] = File.ReadAllText(path); } catch (Exception ex) { _incomplete = true; Log.Warn("library", $"Bild {Path.GetFileName(path)} nicht lesbar: {ex.Message}"); }
        }
        catch (Exception ex) { _incomplete = true; Log.Warn("library", $"Bilderordner nicht lesbar: {ex.Message}"); }
    }

    /// <summary>Puts the real image data back in place of the references (for a copy handed out of the store).</summary>
    public LibraryItem Inflate(LibraryItem i)
    {
        if (i.IconData == IconRef) i.IconData = _data.GetValueOrDefault(i.Id + ".icon");
        if (i.CoverUrl == CoverRef) i.CoverUrl = _data.GetValueOrDefault(i.Id + ".cover");
        return i;
    }

    /// <summary>
    /// Runs under the store lock after every change: new images (data: URLs) go to their own file and are replaced by a
    /// reference; images of removed pictures or entries are noted for <see cref="DeleteUnused"/>. Returns whether an entry changed.
    /// </summary>
    public bool Externalize(LibraryFile f)
    {
        var changed = false;
        var live = new HashSet<string>(StringComparer.Ordinal);
        foreach (var i in f.Items)
        {
            if (!SafeId.IsMatch(i.Id)) continue; // no file name from an odd id – such an entry keeps its images inline
            var icon = Keep(i.Id + ".icon", i.IconData, IconRef, live);
            var cover = Keep(i.Id + ".cover", i.CoverUrl, CoverRef, live);
            if (icon != i.IconData || cover != i.CoverUrl) { i.IconData = icon; i.CoverUrl = cover; changed = true; }
        }
        _unused.Clear();
        _unused.AddRange(_data.Keys.Where(k => !live.Contains(k)));
        return changed;
    }

    /// <summary>Deletes the images noted by the last <see cref="Externalize"/>. Called under the store lock after the save.</summary>
    public void DeleteUnused()
    {
        foreach (var key in _unused)
        {
            _data.TryRemove(key, out _);
            try { File.Delete(PathOf(key)); } catch (Exception ex) { Log.Warn("library", $"Bild {key} nicht gelöscht: {ex.Message}"); }
        }
        _unused.Clear();
    }

    string? Keep(string key, string? value, string reference, HashSet<string> live)
    {
        if (value == reference)
        {
            if (!_data.ContainsKey(key)) return _incomplete ? value : null; // file gone (deleted by hand) – the entry has no image any more
            live.Add(key);
            return value;
        }
        if (value == null || !value.StartsWith("data:", StringComparison.Ordinal)) return value; // none or a link: an old file goes
        if (!_data.TryGetValue(key, out var old) || old != value)
        {
            var tmp = $"{PathOf(key)}.{Guid.NewGuid():N}.tmp";
            try
            {
                File.WriteAllText(tmp, value);
                File.Move(tmp, PathOf(key), true);
            }
            catch (Exception ex)
            {
                // Could not write (disk full …): the image simply stays inside library.json as before.
                try { File.Delete(tmp); } catch { }
                Log.Warn("library", $"Bild {key} nicht gespeichert: {ex.Message}");
                return value;
            }
            _data[key] = value;
        }
        live.Add(key);
        return reference;
    }

    string PathOf(string key) => Path.Combine(_dir, key + ".txt");
}
