using System.Text.Json;
using Pgl.Core.Infrastructure;

namespace Pgl.Core.Services;

/// <summary>One download that runs (or waits) right now. Bytes or speed are null when the launcher does not say them – never invented.</summary>
public sealed record DownloadNow(string Id, string Source, string Name, string State, long? Done, long? Total, long? Bps, int? EtaSeconds, bool Estimated);

/// <summary>
/// "Was wird gerade heruntergeladen?" across launchers and browsers. Read from what they write themselves: Steam's app manifests, Epic's pending
/// installations, unfinished files in the Downloads folder, and – on Windows – the Store/Xbox downloads Windows reports. For the other launchers
/// only the fact that they are writing a lot right now is known. Measured only when a page asks, at most every two seconds.
/// </summary>
public sealed class DownloadsNow
{
    readonly Func<IEnumerable<string>> _steam; readonly Func<string?> _epic, _folder; readonly Func<long?> _net; readonly Func<DateTime> _now;
    readonly object _lock = new();
    readonly Dictionary<string, (long done, DateTime at, double bps)> _seen = new();
    readonly Dictionary<string, (long size, DateTime at, long first)> _dirs = new();
    List<DownloadNow> _last = new(); DateTime _at = DateTime.MinValue;
    /// <summary>Windows: Store and Xbox downloads (null = Windows does not say) and launchers that write much right now.</summary>
    public Func<IEnumerable<(string id, string source, string name, long? done, long? total, long? bps)>?>? Extra { get; set; }

    public DownloadsNow(Func<IEnumerable<string>> steamRoots, Func<string?> epicManifests, Func<string?> downloads, Func<long?> netBps, Func<DateTime>? now = null)
    { _steam = steamRoots; _epic = epicManifests; _folder = downloads; _net = netBps; _now = now ?? (() => DateTime.UtcNow); }

    public List<DownloadNow> Read()
    {
        lock (_lock)
        {
            var now = _now(); if ((now - _at).TotalSeconds < 2) return _last;
            var raw = new List<(string id, string source, string name, string state, long? done, long? total, long? bps)>();
            void Try(string what, Action a) { try { a(); } catch (Exception ex) { Log.Warn("downloads", $"{what}: {ex.Message}"); } }
            Try("Steam", () => Steam(raw)); Try("Epic", () => Epic(raw, now)); Try("Browser", () => Browser(raw));
            Try("Windows", () => { foreach (var x in Extra?.Invoke() ?? []) raw.Add((x.id, x.source, x.name, "loading", x.done, x.total, x.bps)); });
            var net = _net(); var active = raw.Count(x => x.state == "loading");
            _last = raw.Select(x =>
            {
                long? bps = x.bps; var guess = false;
                if (x.state == "loading" && bps == null && x.done is { } d)
                {
                    if (_seen.TryGetValue(x.id, out var p) && d >= p.done)
                    {
                        var sec = (now - p.at).TotalSeconds;
                        // Launchers write their progress in steps: only a step says something about the speed.
                        if (d > p.done && sec > 0.5) { var v = (d - p.done) / sec; var s = p.bps > 0 ? p.bps * 0.6 + v * 0.4 : v; _seen[x.id] = (d, now, s); bps = (long)s; }
                        else if (p.bps > 0 && sec < 60) bps = (long)p.bps;
                    }
                    else _seen[x.id] = (d, now, 0);
                }
                // One download at a time: the speed of the whole connection is a good stand-in until the launcher reports a step.
                if (x.state == "loading" && bps == null && active == 1 && net > 50_000) { bps = net; guess = true; }
                int? eta = x.state == "loading" && bps > 1000 && x.total is { } t && x.done is { } done && t > done ? (int)Math.Min(864_000, (t - done) / bps.Value) : null;
                return new DownloadNow(x.id, x.source, x.name, x.state, x.done, x.total, bps, eta, guess);
            }).OrderBy(x => x.State == "loading" ? 0 : 1).ThenBy(x => x.Name).ToList();
            foreach (var k in _seen.Keys.Where(k => raw.All(r => r.id != k)).ToList()) _seen.Remove(k);
            _at = now; return _last;
        }
    }

    readonly HashSet<string> _running = new();
    /// <summary>Games whose download was running at an earlier look and that the launcher now lists as complete. Cancelled ones do not count.</summary>
    public List<string> Finished()
    {
        var now = Read().Where(x => x.Source == "Steam").Select(x => x.Id).ToHashSet(); var done = new List<string>();
        foreach (var id in _running.Where(x => !now.Contains(x)).ToList())
        {
            _running.Remove(id);
            foreach (var file in SteamLibraries(_steam()).Select(l => Path.Combine(l, $"appmanifest_{id[6..]}.acf")).Where(File.Exists))
                try { var text = File.ReadAllText(file); if (SteamAppState.Parse(text) is { } st && st.Status is not ("updating" or "paused" or "update")) { done.Add(Vdf.Parse(text).Child("AppState")?.Str("name") ?? "Ein Spiel"); break; } } catch { /* Steam is writing it: the next look would not see it any more, so it is simply not reported */ }
        }
        _running.UnionWith(now); return done;
    }

    void Steam(List<(string, string, string, string, long?, long?, long?)> to)
    {
        foreach (var lib in SteamLibraries(_steam()))
            foreach (var file in Directory.EnumerateFiles(lib, "appmanifest_*.acf"))
            {
                string text; try { text = File.ReadAllText(file); } catch { continue; }                         // Steam is writing it right now
                if (SteamAppState.Parse(text) is not { Status: "updating" or "paused" or "update" } st || st.BytesToDownload is not > 0 || (st.BytesDownloaded ?? 0) >= st.BytesToDownload) continue;
                var name = Vdf.Parse(text).Child("AppState")?.Str("name") ?? Path.GetFileNameWithoutExtension(file);
                to.Add(("steam:" + Path.GetFileNameWithoutExtension(file)[12..], "Steam", name, st.Status == "updating" ? "loading" : st.Status == "paused" ? "paused" : "waiting", st.BytesDownloaded ?? 0, st.BytesToDownload, null));
            }
    }

    public static IEnumerable<string> SteamLibraries(IEnumerable<string> roots)
    {
        var all = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var root in roots)
        {
            all.Add(Path.Combine(root, "steamapps"));
            var vdf = Path.Combine(root, "steamapps", "libraryfolders.vdf");
            try { if (File.Exists(vdf) && Vdf.Parse(File.ReadAllText(vdf)).Child("libraryfolders") is { } f) foreach (var (_, v) in f) if (v is Vdf.Node n && n.Str("path") is { } p) all.Add(Path.Combine(p, "steamapps")); } catch { /* unreadable: the main library is still there */ }
        }
        return all.Where(Directory.Exists);
    }

    void Epic(List<(string, string, string, string, long?, long?, long?)> to, DateTime now)
    {
        var dir = _epic() is { } m ? Path.Combine(m, "Pending") : null; if (dir == null || !Directory.Exists(dir)) return;
        foreach (var file in Directory.EnumerateFiles(dir, "*.item").Take(20))
        {
            try
            {
                var j = JsonDocument.Parse(File.ReadAllText(file)).RootElement;
                string? S(string k) => j.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;
                long? size = j.TryGetProperty("InstallSize", out var z) && z.TryGetInt64(out var l) && l > 0 ? l : null;
                var id = "epic:" + Path.GetFileNameWithoutExtension(file); long? done = null;
                if (S("InstallLocation") is { } at && Directory.Exists(at))
                {
                    if (!_dirs.TryGetValue(id, out var d) || (now - d.at).TotalSeconds > 8) { var b = Size(at, 60_000); d = (b, now, _dirs.ContainsKey(id) ? d.first : b); _dirs[id] = d; }
                    // An update of an installed game: the folder is full from the start and says nothing about the progress.
                    if (size == null || d.first < size * 0.9) done = size is { } s ? Math.Min(d.size, s) : d.size;
                }
                to.Add((id, "Epic Games", S("DisplayName") ?? "Epic Games", "loading", done, size, null));
            }
            catch (Exception ex) when (ex is JsonException or IOException or UnauthorizedAccessException) { /* being written */ }
        }
    }

    void Browser(List<(string, string, string, string, long?, long?, long?)> to)
    {
        var dir = _folder(); if (dir == null || !Directory.Exists(dir)) return;
        foreach (var f in new DirectoryInfo(dir).EnumerateFiles().Where(f => f.Extension.ToLowerInvariant() is ".crdownload" or ".part" or ".partial" or ".opdownload" or ".download" && f.LastWriteTimeUtc > DateTime.UtcNow.AddMinutes(-3)).Take(20))
        {
            f.Refresh(); var name = Path.GetFileNameWithoutExtension(f.Name);
            to.Add(("file:" + f.Name, "Browser", name.StartsWith("Unconfirmed", StringComparison.OrdinalIgnoreCase) || name.StartsWith("Nicht bestätigt", StringComparison.OrdinalIgnoreCase) ? "Datei aus dem Browser" : name, "loading", f.Length, null, null));
        }
    }

    /// <summary>Size of a folder; stops after so many files (then it is a lower limit).</summary>
    public static long Size(string dir, int max)
    {
        long sum = 0; var n = 0;
        foreach (var f in new DirectoryInfo(dir).EnumerateFiles("*", new EnumerationOptions { RecurseSubdirectories = true, IgnoreInaccessible = true, AttributesToSkip = FileAttributes.ReparsePoint })) { try { sum += f.Length; } catch { /* gone */ } if (++n >= max) break; }
        return sum;
    }
}
