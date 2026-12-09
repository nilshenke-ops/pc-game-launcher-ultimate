using System.IO.Compression;
using System.Net;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.RegularExpressions;
using Pgl.Core.Infrastructure;
using Pgl.Core.Models;
using Pgl.Core.Rpc;

namespace Pgl.Core.Services;

public sealed class OwnGamesFile { public List<OwnGame> Games { get; set; } = new(); }

/// <summary>A self-developed game the person added: where to download it, how it looks and what is new.</summary>
public sealed class OwnGame
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public string? ImageUrl { get; set; }
    /// <summary>"download" (ZIP or EXE from a link, fetched and started here) or "web" (a link that is simply opened).</summary>
    public string Kind { get; set; } = "download";
    public string Url { get; set; } = "";
    /// <summary>Optional JSON file next to the game (name, version, description, image, news, downloadUrl) that keeps the page up to date.</summary>
    public string? ManifestUrl { get; set; }
    /// <summary>Optional: the game's EXE inside the ZIP (relative path). Otherwise it is found automatically.</summary>
    public string? ExePath { get; set; }
    public string? Version { get; set; }
    public string? News { get; set; }
    public DateTime? NewsAt { get; set; }
    /// <summary>What the server reported last (version or ETag/date/size) – compared with what is installed.</summary>
    public string? RemoteStamp { get; set; }
    public string? InstalledStamp { get; set; }
    public string? InstalledVersion { get; set; }
    public DateTime? InstalledAt { get; set; }
    public string? Sha256 { get; set; }
    /// <summary>SHA-256 the game's info file promises for the newest download – checked before anything is unpacked.</summary>
    public string? ExpectedSha256 { get; set; }
    public string? ItemId { get; set; }
    public DateTime? CheckedAt { get; set; }
    public string? CheckError { get; set; }
    public DateTime AddedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>
/// "Meine Spiele": own games with a download link that stays the same. The PC fetches the link only when the person starts or
/// updates the game (https only, size and ZIP-content limits, no path leaves the game folder), keeps the files in its own folder and
/// starts the EXE through the normal library (so play time and overlay work). Nothing is run on its own; adding or changing a link
/// needs the PC itself (permission "local"), starting is allowed for paired devices.
/// </summary>
public sealed class OwnGamesService : IDisposable
{
    public const long MaxDownloadBytes = 4L * 1024 * 1024 * 1024;
    public const long MaxUnpackedBytes = 8L * 1024 * 1024 * 1024;
    public const int MaxEntries = 30_000;
    public const string Category = "Meine Spiele";

    static readonly Regex GitHubRepo = new(@"^https://github\.com/([A-Za-z0-9_.-]{1,100})/([A-Za-z0-9_.-]{1,100})(/.*)?$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
    static readonly Regex NotTheGame = new(@"^(unins\d*|uninstall.*|setup.*|.*redist.*|dxsetup|dotnet.*|crash.*|.*crashhandler.*|unitycrashhandler.*|vc_?redist.*|vcredist.*)$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);

    readonly JsonStore<OwnGamesFile> _store;
    readonly AppPaths _paths;
    readonly LibraryService _library;
    readonly IHub _hub;
    readonly HttpClient _http;
    readonly HashSet<string> _busy = new();
    readonly object _busyLock = new();
    public string GitHubApi { get; init; } = "https://api.github.com";

    public OwnGamesService(AppPaths paths, LibraryService library, IHub hub, HttpMessageHandler? http = null)
    {
        _paths = paths; _library = library; _hub = hub;
        _store = new JsonStore<OwnGamesFile>(paths.File("own-games.json"));
        _http = http == null ? new HttpClient(SafeHandler()) : new HttpClient(http);
        _http.Timeout = TimeSpan.FromMinutes(30);
        _http.DefaultRequestHeaders.UserAgent.ParseAdd("NexusGamingHub/2.5 (+https://github.com/nilshenke-ops/pc-game-launcher-ultimate)");
    }

    /// <summary>Every connection (also after a redirect, also for a name that points into the home network) is checked at connect time:
    /// the resolved address must not be local or private.</summary>
    static SocketsHttpHandler SafeHandler() => new()
    {
        MaxAutomaticRedirections = 5,
        ConnectCallback = async (ctx, ct) =>
        {
            var addrs = await Dns.GetHostAddressesAsync(ctx.DnsEndPoint.Host, ct);
            if (addrs.Length == 0 || addrs.Any(IsPrivate)) throw new HttpRequestException("Die Adresse zeigt auf den eigenen PC oder das Heimnetz und wird nicht geladen.");
            var sock = new System.Net.Sockets.Socket(System.Net.Sockets.SocketType.Stream, System.Net.Sockets.ProtocolType.Tcp) { NoDelay = true };
            try { await sock.ConnectAsync(new IPEndPoint(addrs[0], ctx.DnsEndPoint.Port), ct); return new System.Net.Sockets.NetworkStream(sock, true); }
            catch { sock.Dispose(); throw; }
        },
    };

    string Root => _paths.File("own-games");
    string AppDir(string id) => Path.Combine(Root, id, "app");

    // ------------------------------------------------------------------ list / edit

    public sealed record Row(OwnGame Game, string Status, bool Busy, string? Dir);

    /// <summary>Status per game: web (just a link), notInstalled, installed, update (the server has something newer).</summary>
    public static string StatusOf(OwnGame g) =>
        g.Kind == "web" ? "web" : g.InstalledStamp == null ? "notInstalled" : g.RemoteStamp != null && g.RemoteStamp != g.InstalledStamp ? "update" : "installed";

    public IReadOnlyList<Row> List()
    {
        var busy = BusyIds();
        return _store.Get(f => f.Games.Select(g => new Row(Clone(g), StatusOf(g), busy.Contains(g.Id), g.InstalledStamp != null ? AppDir(g.Id) : null)).ToList());
    }

    HashSet<string> BusyIds() { lock (_busyLock) return new HashSet<string>(_busy); }

    public OwnGame? Get(string id) => _store.Get(f => f.Games.FirstOrDefault(g => g.Id == id) is { } g ? Clone(g) : null);

    static OwnGame Clone(OwnGame g) => JsonSerializer.Deserialize<OwnGame>(JsonSerializer.Serialize(g, Json.Options), Json.Options)!;

    public sealed class Input
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? ImageUrl { get; set; }
        public string? Kind { get; set; }
        public string? Url { get; set; }
        public string? ManifestUrl { get; set; }
        public string? ExePath { get; set; }
        public string? News { get; set; }
    }

    /// <summary>https only, no address of the own PC or home network (a link added here must never reach into the local network).</summary>
    public static string? ValidateUrl(string? url, bool required, string what)
    {
        if (string.IsNullOrWhiteSpace(url)) return required ? $"{what} fehlt." : null;
        url = url.Trim();
        if (url.Length > 1000 || url.Any(char.IsControl)) return $"{what} ist ungültig.";
        if (!Uri.TryCreate(url, UriKind.Absolute, out var u) || u.Scheme != Uri.UriSchemeHttps || !string.IsNullOrEmpty(u.UserInfo))
            return $"{what} muss mit https:// beginnen.";
        var h = u.Host.ToLowerInvariant();
        if (h == "localhost" || h.EndsWith(".local") || h.EndsWith(".localhost") || h.EndsWith(".internal")) return $"{what} darf nicht auf den eigenen PC oder das Heimnetz zeigen.";
        if (IPAddress.TryParse(h.Trim('[', ']'), out var ip) && IsPrivate(ip)) return $"{what} darf nicht auf den eigenen PC oder das Heimnetz zeigen.";
        return null;
    }

    internal static bool IsPrivate(IPAddress ip)
    {
        if (IPAddress.IsLoopback(ip)) return true;
        if (ip.IsIPv6LinkLocal || ip.IsIPv6SiteLocal || ip.Equals(IPAddress.IPv6None) || ip.Equals(IPAddress.IPv6Any)) return true;
        if (ip.IsIPv4MappedToIPv6) ip = ip.MapToIPv4();
        if (ip.AddressFamily != System.Net.Sockets.AddressFamily.InterNetwork) return false;
        var b = ip.GetAddressBytes();
        return b[0] is 10 or 127 or 0 || (b[0] == 172 && b[1] is >= 16 and <= 31) || (b[0] == 192 && b[1] == 168) || (b[0] == 169 && b[1] == 254) || (b[0] == 100 && b[1] is >= 64 and <= 127);
    }

    static string? ValidateExePath(string? p)
    {
        if (string.IsNullOrWhiteSpace(p)) return null;
        p = p.Trim().Replace('\\', '/');
        if (p.Length > 200 || p.StartsWith('/') || p.Contains("..") || p.Contains(':') || p.Any(char.IsControl) || !p.EndsWith(".exe", StringComparison.OrdinalIgnoreCase))
            return "Die Start-Datei im ZIP muss ein relativer Pfad zu einer .exe sein (z. B. Spiel/Spiel.exe).";
        return null;
    }

    OwnGame Apply(OwnGame g, Input i, bool isNew)
    {
        if (i.Name != null) { var n = i.Name.Trim(); if (n.Length is 0 or > 80) throw new RpcException("invalid-params", "Der Name braucht 1 bis 80 Zeichen."); g.Name = n; }
        if (i.Description != null) { if (i.Description.Length > 4000) throw new RpcException("invalid-params", "Die Beschreibung ist zu lang (max. 4000 Zeichen)."); g.Description = i.Description.Trim(); }
        if (i.Kind != null) { if (i.Kind is not ("download" or "web")) throw new RpcException("invalid-params", "Art: download oder web."); g.Kind = i.Kind; }
        if (i.Url != null) { var e = ValidateUrl(i.Url, true, g.Kind == "web" ? "Der Spiel-Link" : "Der Download-Link"); if (e != null) throw new RpcException("invalid-params", e); g.Url = i.Url.Trim(); }
        if (i.ImageUrl != null) { var e = ValidateUrl(i.ImageUrl, false, "Die Bild-Adresse"); if (e != null) throw new RpcException("invalid-params", e); g.ImageUrl = string.IsNullOrWhiteSpace(i.ImageUrl) ? null : i.ImageUrl.Trim(); }
        if (i.ManifestUrl != null) { var e = ValidateUrl(i.ManifestUrl, false, "Die Info-Datei-Adresse"); if (e != null) throw new RpcException("invalid-params", e); g.ManifestUrl = string.IsNullOrWhiteSpace(i.ManifestUrl) ? null : i.ManifestUrl.Trim(); }
        if (i.ExePath != null) { var e = ValidateExePath(i.ExePath); if (e != null) throw new RpcException("invalid-params", e); g.ExePath = string.IsNullOrWhiteSpace(i.ExePath) ? null : i.ExePath.Trim().Replace('\\', '/'); }
        if (i.News != null) { if (i.News.Length > 8000) throw new RpcException("invalid-params", "Die Neuigkeiten sind zu lang (max. 8000 Zeichen)."); g.News = string.IsNullOrWhiteSpace(i.News) ? null : i.News.Trim(); g.NewsAt = g.News == null ? null : DateTime.UtcNow; }
        if (isNew && (string.IsNullOrEmpty(g.Name) || string.IsNullOrEmpty(g.Url))) throw new RpcException("invalid-params", "Name und Link werden gebraucht.");
        return g;
    }

    public OwnGame Add(Input i)
    {
        var g = Apply(new OwnGame { Id = Ids.New("own"), Kind = i.Kind ?? "download" }, i, true);
        _store.Update(f => { if (f.Games.Count >= 100) throw new RpcException("limit", "Mehr als 100 eigene Spiele sind nicht vorgesehen."); f.Games.Add(g); });
        _hub.Changed("owngames");
        return Clone(g);
    }

    public OwnGame Update(string id, Input i)
    {
        var res = _store.Update(f =>
        {
            var g = f.Games.FirstOrDefault(x => x.Id == id) ?? throw new RpcException("not-found", "Spiel nicht gefunden.");
            var urlChanged = i.Url != null && i.Url.Trim() != g.Url;
            Apply(g, i, false);
            if (urlChanged) { g.RemoteStamp = null; g.CheckError = null; }
            return Clone(g);
        });
        _hub.Changed("owngames");
        return res;
    }

    public bool Remove(string id, bool deleteFiles)
    {
        OwnGame? gone = null;
        _store.Update(f => { gone = f.Games.FirstOrDefault(g => g.Id == id); if (gone != null) f.Games.Remove(gone); });
        if (gone == null) return false;
        if (gone.ItemId != null) { try { _library.Remove(gone.ItemId); } catch { } }
        if (deleteFiles) { try { var d = Path.Combine(Root, id); if (Directory.Exists(d)) Directory.Delete(d, true); } catch (Exception ex) { Log.Warn("owngames", "Löschen: " + ex.Message); } }
        _hub.Changed("owngames");
        return true;
    }

    // ------------------------------------------------------------------ check for news / updates

    public sealed record Manifest(string? Name, string? Version, string? Description, string? Image, string? News, DateTime? NewsAt, string? DownloadUrl, string? Exe, string? Sha256 = null);

    /// <summary>The game's info file → fields. Anything missing stays null (never guessed); links must be https.</summary>
    public static Manifest? ParseManifest(string json)
    {
        try
        {
            using var doc = JsonDocument.Parse(json);
            var r = doc.RootElement;
            if (r.ValueKind != JsonValueKind.Object) return null;
            string? S(string k, int max) => r.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.String && v.GetString() is { Length: > 0 } s ? (s.Length > max ? s[..max] : s) : null;
            string? Link(string k) => S(k, 1000) is { } u && ValidateUrl(u, false, "x") == null ? u : null;
            string? news = S("news", 8000); DateTime? at = null;
            if (r.TryGetProperty("news", out var nv) && nv.ValueKind == JsonValueKind.Array)
            {
                var parts = new List<string>();
                foreach (var n in nv.EnumerateArray().Take(10))
                {
                    if (n.ValueKind == JsonValueKind.String) { parts.Add(n.GetString() ?? ""); continue; }
                    if (n.ValueKind != JsonValueKind.Object) continue;
                    string T(string k) => n.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() ?? "" : "";
                    var line = (T("date") + " " + T("title")).Trim();
                    var text = T("text");
                    parts.Add(line.Length > 0 && text.Length > 0 ? line + "\n" + text : line + text);
                    if (at == null && n.TryGetProperty("date", out var dv) && dv.ValueKind == JsonValueKind.String && DateTime.TryParse(dv.GetString(), System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.AdjustToUniversal | System.Globalization.DateTimeStyles.AssumeUniversal, out var d)) at = d;
                }
                news = string.Join("\n\n", parts.Where(p => p.Length > 0));
                if (news.Length > 8000) news = news[..8000];
            }
            if (S("newsDate", 40) is { } nd && DateTime.TryParse(nd, System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.AdjustToUniversal | System.Globalization.DateTimeStyles.AssumeUniversal, out var nd2)) at = nd2;
            var exe = S("exe", 200);
            return new Manifest(S("name", 80), S("version", 60), S("description", 4000), Link("image"), string.IsNullOrWhiteSpace(news) ? null : news, at, Link("downloadUrl"), ValidateExePath(exe) == null ? exe : null,
                S("sha256", 64) is { } h && Regex.IsMatch(h, "^[0-9a-fA-F]{64}$") ? h.ToLowerInvariant() : null);
        }
        catch (JsonException) { return null; }
    }

    async Task<string> GetTextAsync(string url, int maxBytes, CancellationToken ct)
    {
        using var resp = await _http.GetAsync(url, HttpCompletionOption.ResponseHeadersRead, ct);
        if (!resp.IsSuccessStatusCode) throw new RpcException("unavailable", $"Der Server antwortet mit {(int)resp.StatusCode}.");
        if (resp.Content.Headers.ContentLength is { } l && l > maxBytes) throw new RpcException("too-big", "Die Antwort ist zu groß.");
        await using var s = await resp.Content.ReadAsStreamAsync(ct);
        using var ms = new MemoryStream();
        var buf = new byte[16 * 1024]; int n;
        while ((n = await s.ReadAsync(buf, ct)) > 0) { ms.Write(buf, 0, n); if (ms.Length > maxBytes) throw new RpcException("too-big", "Die Antwort ist zu groß."); }
        return System.Text.Encoding.UTF8.GetString(ms.ToArray());
    }

    /// <summary>Asks the server what is new: the info file if there is one, else GitHub's latest release, else the link's own headers.</summary>
    public async Task<OwnGame> CheckAsync(string id, CancellationToken ct = default)
    {
        var g = Get(id) ?? throw new RpcException("not-found", "Spiel nicht gefunden.");
        string? version = null, news = null, desc = null, image = null, name = null, dl = null, exe = null, expectSha = null; DateTime? newsAt = null; string? stamp = null, error = null;
        try
        {
            if (g.ManifestUrl != null)
            {
                var m = ParseManifest(await GetTextAsync(g.ManifestUrl, 256 * 1024, ct)) ?? throw new RpcException("bad-manifest", "Die Info-Datei ist kein gültiges JSON.");
                (name, version, desc, image, news, newsAt, dl, exe, expectSha) = (m.Name, m.Version, m.Description, m.Image, m.News, m.NewsAt, m.DownloadUrl, m.Exe, m.Sha256);
                // The info file may only point to a download on the same site as the link or the info file itself – never to a foreign server.
                if (dl != null && !(new Uri(dl).Host.Equals(new Uri(g.Url).Host, StringComparison.OrdinalIgnoreCase) || new Uri(dl).Host.Equals(new Uri(g.ManifestUrl).Host, StringComparison.OrdinalIgnoreCase))) dl = null;
            }
            else if (GitHubRepo.Match(g.Url) is { Success: true } gh)
            {
                try
                {
                    var rel = JsonDocument.Parse(await GetTextAsync($"{GitHubApi}/repos/{gh.Groups[1].Value}/{gh.Groups[2].Value}/releases/latest", 512 * 1024, ct)).RootElement;
                    version = rel.TryGetProperty("tag_name", out var tg) && tg.ValueKind == JsonValueKind.String ? tg.GetString() : null;
                    var body = rel.TryGetProperty("body", out var bd) && bd.ValueKind == JsonValueKind.String ? bd.GetString() : null;
                    news = string.IsNullOrWhiteSpace(body) ? null : (body!.Length > 8000 ? body[..8000] : body);
                    if (rel.TryGetProperty("published_at", out var pa) && pa.TryGetDateTime(out var pd)) newsAt = pd.ToUniversalTime();
                    if (!g.Url.Contains("/releases/download/", StringComparison.OrdinalIgnoreCase) && !g.Url.Contains("/releases/latest/download/", StringComparison.OrdinalIgnoreCase)
                        && !g.Url.EndsWith(".zip", StringComparison.OrdinalIgnoreCase) && !g.Url.EndsWith(".exe", StringComparison.OrdinalIgnoreCase)
                        && rel.TryGetProperty("assets", out var assets) && assets.ValueKind == JsonValueKind.Array)
                    {
                        foreach (var a in assets.EnumerateArray())
                        {
                            var u = a.TryGetProperty("browser_download_url", out var bu) && bu.ValueKind == JsonValueKind.String ? bu.GetString() : null;
                            if (u != null && (u.EndsWith(".zip", StringComparison.OrdinalIgnoreCase) || u.EndsWith(".exe", StringComparison.OrdinalIgnoreCase)) && ValidateUrl(u, false, "x") == null) { dl = u; break; }
                        }
                    }
                }
                catch (RpcException) { /* no release: the link's own headers decide below */ }
                catch (JsonException) { }
            }
            var target = dl ?? g.Url;
            if (g.Kind == "download")
            {
                stamp = version != null ? version : await HeaderStampAsync(target, ct);
            }
        }
        catch (RpcException ex) { error = ex.Message; }
        catch (HttpRequestException ex) { error = "Server nicht erreichbar: " + ex.Message; }
        catch (TaskCanceledException) when (!ct.IsCancellationRequested) { error = "Server antwortet nicht (Zeitüberschreitung)."; }

        var res = _store.Update(f =>
        {
            var x = f.Games.FirstOrDefault(v => v.Id == id) ?? throw new RpcException("not-found", "Spiel nicht gefunden.");
            x.CheckedAt = DateTime.UtcNow; x.CheckError = error;
            if (error == null)
            {
                if (version != null) x.Version = version;
                if (!string.IsNullOrEmpty(name)) x.Name = name!;
                if (!string.IsNullOrEmpty(desc)) x.Description = desc!;
                if (image != null) x.ImageUrl = image;
                if (news != null && news != x.News) { x.News = news; x.NewsAt = newsAt ?? DateTime.UtcNow; }
                if (exe != null && x.ManifestUrl != null) x.ExePath = exe;
                if (dl != null && x.ManifestUrl != null) x.Url = dl;
                if (x.ManifestUrl != null) x.ExpectedSha256 = expectSha;
                if (stamp != null) x.RemoteStamp = stamp;
            }
            return Clone(x);
        });
        _hub.Changed("owngames");
        return res;
    }

    async Task<string?> HeaderStampAsync(string url, CancellationToken ct)
    {
        using var req = new HttpRequestMessage(HttpMethod.Head, url);
        using var resp = await _http.SendAsync(req, HttpCompletionOption.ResponseHeadersRead, ct);
        if (!resp.IsSuccessStatusCode) throw new RpcException("unavailable", $"Der Download-Server antwortet mit {(int)resp.StatusCode}.");
        var h = resp.Headers; var c = resp.Content.Headers;
        var etag = h.ETag?.Tag; var lm = c.LastModified?.UtcDateTime.ToString("O"); var len = c.ContentLength;
        if (etag == null && lm == null && len == null) return null;
        return $"{etag}|{lm}|{len}";
    }

    // ------------------------------------------------------------------ install / start

    public bool IsBusy(string id) { lock (_busyLock) return _busy.Contains(id); }

    /// <summary>Downloads the link and puts the game into its own folder (an existing folder is overwritten file by file – saves next to the game stay).</summary>
    public async Task<OwnGame> InstallAsync(string id, CancellationToken ct = default)
    {
        var g = Get(id) ?? throw new RpcException("not-found", "Spiel nicht gefunden.");
        if (g.Kind != "download") throw new RpcException("not-a-download", "Dieses Spiel hat nur einen Link zum Öffnen.");
        var urlErr = ValidateUrl(g.Url, true, "Der Download-Link"); if (urlErr != null) throw new RpcException("invalid-params", urlErr);
        lock (_busyLock) { if (!_busy.Add(id)) throw new RpcException("busy", "Dieses Spiel wird gerade geladen."); }
        _hub.Changed("owngames");
        var tmp = Path.Combine(Root, id, "download.tmp");
        try
        {
            // Newest info first (version, the real file behind the link).
            try { g = await CheckAsync(id, ct); } catch (RpcException) { }
            var url = g.Url;
            if (GitHubRepo.IsMatch(url) && !url.Contains("/releases/", StringComparison.OrdinalIgnoreCase) && !url.EndsWith(".zip", StringComparison.OrdinalIgnoreCase) && !url.EndsWith(".exe", StringComparison.OrdinalIgnoreCase))
                url = await GitHubAssetAsync(url, ct) ?? throw new RpcException("no-asset", "Im neuesten Release auf GitHub gibt es keine .zip- oder .exe-Datei.");
            Directory.CreateDirectory(Path.GetDirectoryName(tmp)!);
            string fileName; string sha;
            using (var resp = await _http.GetAsync(url, HttpCompletionOption.ResponseHeadersRead, ct))
            {
                if (!resp.IsSuccessStatusCode) throw new RpcException("unavailable", $"Der Download-Server antwortet mit {(int)resp.StatusCode}.");
                var total = resp.Content.Headers.ContentLength;
                if (total is > MaxDownloadBytes) throw new RpcException("too-big", "Die Datei ist größer als 4 GB – das lade ich nicht.");
                fileName = SafeFileName(resp.Content.Headers.ContentDisposition?.FileNameStar ?? resp.Content.Headers.ContentDisposition?.FileName ?? Path.GetFileName(resp.RequestMessage?.RequestUri?.AbsolutePath ?? new Uri(url).AbsolutePath));
                using var hash = SHA256.Create();
                long got = 0, lastReport = 0;
                await using (var src = await resp.Content.ReadAsStreamAsync(ct))
                await using (var dst = new FileStream(tmp, FileMode.Create, FileAccess.Write, FileShare.None, 81920, true))
                {
                    var buf = new byte[81920]; int n;
                    while ((n = await src.ReadAsync(buf, ct)) > 0)
                    {
                        got += n; if (got > MaxDownloadBytes) throw new RpcException("too-big", "Die Datei ist größer als 4 GB – das lade ich nicht.");
                        hash.TransformBlock(buf, 0, n, null, 0);
                        await dst.WriteAsync(buf.AsMemory(0, n), ct);
                        if (got - lastReport > 1_000_000) { lastReport = got; _hub.Broadcast("owngames.progress", new { id, received = got, total }); }
                    }
                    hash.TransformFinalBlock(Array.Empty<byte>(), 0, 0);
                }
                sha = Convert.ToHexString(hash.Hash!).ToLowerInvariant();
                if (g.ExpectedSha256 != null && g.ExpectedSha256 != sha) throw new RpcException("hash-mismatch", "Die Prüfsumme (SHA-256) der Datei stimmt nicht mit der Info-Datei überein – nichts wurde entpackt oder gestartet.");
                _hub.Broadcast("owngames.progress", new { id, received = got, total = got, done = true });
            }
            var dir = AppDir(id);
            Directory.CreateDirectory(dir);
            if (IsZip(tmp)) ExtractZip(tmp, dir, ct);
            else if (fileName.EndsWith(".exe", StringComparison.OrdinalIgnoreCase)) { var ex = Path.Combine(dir, fileName); File.Copy(tmp, ex, true); if (!OperatingSystem.IsWindows()) File.SetUnixFileMode(ex, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute); }
            else throw new RpcException("unsupported-file", "Der Link liefert weder ein ZIP noch eine .exe-Datei.");
            var exe = FindExe(dir, g.ExePath) ?? throw new RpcException("no-exe", "Im Download habe ich keine Start-Datei (.exe) gefunden. Trage sie bei „Bearbeiten“ als Start-Datei im ZIP ein.");
            var itemId = RegisterInLibrary(g, exe);
            var stamp = g.RemoteStamp ?? $"installed:{sha[..16]}";
            var res = _store.Update(f =>
            {
                var x = f.Games.FirstOrDefault(v => v.Id == id) ?? throw new RpcException("not-found", "Spiel nicht gefunden.");
                x.InstalledStamp = stamp; x.RemoteStamp ??= stamp; x.InstalledVersion = x.Version; x.InstalledAt = DateTime.UtcNow; x.Sha256 = sha; x.ItemId = itemId;
                return Clone(x);
            });
            Log.Info("owngames", $"{g.Name} installiert (SHA-256 {sha[..16]}…)");
            return res;
        }
        finally
        {
            try { if (File.Exists(tmp)) File.Delete(tmp); } catch { }
            lock (_busyLock) _busy.Remove(id);
            _hub.Changed("owngames");
        }
    }

    async Task<string?> GitHubAssetAsync(string url, CancellationToken ct)
    {
        var gh = GitHubRepo.Match(url);
        var rel = JsonDocument.Parse(await GetTextAsync($"{GitHubApi}/repos/{gh.Groups[1].Value}/{gh.Groups[2].Value}/releases/latest", 512 * 1024, ct)).RootElement;
        if (!rel.TryGetProperty("assets", out var assets) || assets.ValueKind != JsonValueKind.Array) return null;
        foreach (var a in assets.EnumerateArray())
        {
            var u = a.TryGetProperty("browser_download_url", out var bu) && bu.ValueKind == JsonValueKind.String ? bu.GetString() : null;
            if (u != null && (u.EndsWith(".zip", StringComparison.OrdinalIgnoreCase) || u.EndsWith(".exe", StringComparison.OrdinalIgnoreCase)) && ValidateUrl(u, false, "x") == null) return u;
        }
        return null;
    }

    static string SafeFileName(string? n)
    {
        n = Path.GetFileName((n ?? "").Trim('"', ' '));
        var clean = new string(n.Where(c => !Path.GetInvalidFileNameChars().Contains(c)).ToArray());
        return clean.Length is 0 or > 120 ? "spiel.exe" : clean;
    }

    static bool IsZip(string path)
    {
        using var fs = File.OpenRead(path);
        Span<byte> b = stackalloc byte[4];
        return fs.Read(b) == 4 && b[0] == 'P' && b[1] == 'K' && b[2] is 3 or 5 && b[3] is 4 or 6;
    }

    /// <summary>Unpacks a ZIP into <paramref name="dir"/>: no entry may leave the folder, limits for count and size.</summary>
    public static void ExtractZip(string zipPath, string dir, CancellationToken ct = default)
    {
        using var zip = ZipFile.OpenRead(zipPath);
        if (zip.Entries.Count > MaxEntries) throw new RpcException("zip-too-many", "Das ZIP enthält zu viele Dateien.");
        long total = 0;
        foreach (var e in zip.Entries) { total += e.Length; if (total > MaxUnpackedBytes) throw new RpcException("zip-too-big", "Das ZIP wäre entpackt größer als 8 GB."); }
        var root = Path.GetFullPath(dir) + Path.DirectorySeparatorChar;
        foreach (var e in zip.Entries)
        {
            ct.ThrowIfCancellationRequested();
            var dest = Path.GetFullPath(Path.Combine(dir, e.FullName.Replace('\\', '/')));
            if (!dest.StartsWith(root, StringComparison.Ordinal)) throw new RpcException("zip-unsafe", "Das ZIP enthält einen unzulässigen Pfad und wurde nicht entpackt.");
            if (e.FullName.EndsWith('/') || e.FullName.EndsWith('\\')) { Directory.CreateDirectory(dest); continue; }
            Directory.CreateDirectory(Path.GetDirectoryName(dest)!);
            try { e.ExtractToFile(dest, true); if (!OperatingSystem.IsWindows() && dest.EndsWith(".exe", StringComparison.OrdinalIgnoreCase)) File.SetUnixFileMode(dest, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute); }
            catch (IOException ex) { throw new RpcException("locked", "Eine Datei ist in Benutzung – bitte das Spiel schließen und noch einmal versuchen. (" + ex.Message + ")"); }
        }
    }

    /// <summary>The game's EXE: the one named by the person, else the only EXE, else the largest one that is not an installer/helper.</summary>
    public static string? FindExe(string dir, string? wanted)
    {
        if (!string.IsNullOrWhiteSpace(wanted))
        {
            var p = Path.GetFullPath(Path.Combine(dir, wanted.Replace('\\', '/')));
            return p.StartsWith(Path.GetFullPath(dir) + Path.DirectorySeparatorChar, StringComparison.Ordinal) && File.Exists(p) ? p : null;
        }
        var exes = Directory.EnumerateFiles(dir, "*.exe", new EnumerationOptions { RecurseSubdirectories = true, MaxRecursionDepth = 4, IgnoreInaccessible = true })
            .Where(f => !NotTheGame.IsMatch(Path.GetFileNameWithoutExtension(f))).ToList();
        if (exes.Count == 0 && !OperatingSystem.IsWindows()) return null;
        return exes.OrderBy(f => f.Count(c => c == Path.DirectorySeparatorChar)).ThenByDescending(f => new FileInfo(f).Length).FirstOrDefault();
    }

    string RegisterInLibrary(OwnGame g, string exe)
    {
        if (g.ItemId != null && _library.Get(g.ItemId) is { } existing)
        {
            if (!string.Equals(existing.Target, exe, StringComparison.OrdinalIgnoreCase)) _library.UpdateTarget(existing.Id, exe, existing.Args, Path.GetDirectoryName(exe) ?? "");
            return existing.Id;
        }
        LibraryItem item;
        try { item = _library.AddPath(exe, ItemKind.Game, g.Name, null); }
        catch (RpcException ex) when (ex.Code == "duplicate") { item = _library.List().First(i => string.Equals(i.Target, exe, StringComparison.OrdinalIgnoreCase)); }
        _library.UpdateMetadata(new LibraryService.MetadataUpdate { Id = item.Id, Categories = new List<string> { Category }, CoverUrl = g.ImageUrl });
        return item.Id;
    }

    /// <summary>Start: downloads first if not installed (or, only with allowUpdate, if outdated), then starts it through the library.</summary>
    public async Task<object> PlayAsync(string id, string by, bool allowUpdate = false, CancellationToken ct = default)
    {
        var g = Get(id) ?? throw new RpcException("not-found", "Spiel nicht gefunden.");
        if (g.Kind == "web") return new { kind = "web", url = g.Url };
        if (g.InstalledStamp != null) { try { g = await CheckAsync(id, ct); } catch { /* offline: start what is installed */ } }
        var installed = false;
        var updateAvailable = g.InstalledStamp != null && StatusOf(g) == "update";
        // Newer code is only loaded when the person confirmed it (allowUpdate); otherwise the installed version starts and the update is offered.
        if (g.InstalledStamp == null || (updateAvailable && allowUpdate)) { g = await InstallAsync(id, ct); installed = true; updateAvailable = false; }
        var r = _library.Launch(g.ItemId ?? throw new RpcException("not-installed", "Das Spiel ist nicht installiert."), by);
        if (!r.Ok) throw new RpcException(r.Code ?? "launch-failed", r.Message);
        return new { kind = "download", started = true, installed, updateAvailable, version = g.Version };
    }

    public void Dispose() => _http.Dispose();
}
