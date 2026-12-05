using System.IO.Compression;
using System.Net;
using System.Text;
using Pgl.Core.Infrastructure;
using Pgl.Core.Platform;
using Pgl.Core.Rpc;
using Pgl.Core.Services;
using Xunit;

namespace Pgl.Core.Tests;

public class OwnGamesTests
{
    sealed class Fake(Func<HttpRequestMessage, HttpResponseMessage> answer) : HttpMessageHandler
    {
        public readonly List<string> Seen = new();
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage r, CancellationToken ct) { Seen.Add(r.Method + " " + r.RequestUri); return Task.FromResult(answer(r)); }
    }

    static byte[] Zip(params (string name, string text)[] files)
    {
        using var ms = new MemoryStream();
        using (var z = new ZipArchive(ms, ZipArchiveMode.Create, true)) foreach (var (n, t) in files) { var e = z.CreateEntry(n); using var w = new StreamWriter(e.Open(), new UTF8Encoding(false)); w.Write(t); }
        return ms.ToArray();
    }

    static (OwnGamesService svc, LibraryService lib, AppPaths paths) Make(Fake fake)
    {
        var paths = new AppPaths(Path.Combine(Path.GetTempPath(), "pgl-own-" + Guid.NewGuid().ToString("N")));
        var lib = new LibraryService(paths, new GenericPlatform(), new NullHub());
        return (new OwnGamesService(paths, lib, new NullHub(), fake) { GitHubApi = "https://api.github.com" }, lib, paths);
    }

    [Theory]
    [InlineData("http://example.com/a.zip")]
    [InlineData("https://localhost/a.zip")]
    [InlineData("https://127.0.0.1/a.zip")]
    [InlineData("https://192.168.0.5/a.zip")]
    [InlineData("https://10.0.0.1/a.zip")]
    [InlineData("https://user:pw@example.com/a.zip")]
    [InlineData("ftp://example.com/a.zip")]
    [InlineData("file:///C:/a.exe")]
    public void Links_zum_eigenen_PC_oder_ohne_https_werden_abgelehnt(string url) => Assert.NotNull(OwnGamesService.ValidateUrl(url, true, "Link"));

    [Fact] public void Ein_normaler_https_Link_ist_erlaubt() => Assert.Null(OwnGamesService.ValidateUrl("https://example.com/spiel.zip", true, "Link"));

    [Fact]
    public void Hinzufuegen_prueft_Name_Link_und_Start_Datei()
    {
        var (svc, _, _) = Make(new Fake(_ => new HttpResponseMessage(HttpStatusCode.OK)));
        Assert.Throws<RpcException>(() => svc.Add(new OwnGamesService.Input { Name = "", Url = "https://example.com/a.zip" }));
        Assert.Throws<RpcException>(() => svc.Add(new OwnGamesService.Input { Name = "X", Url = "http://example.com/a.zip" }));
        Assert.Throws<RpcException>(() => svc.Add(new OwnGamesService.Input { Name = "X", Url = "https://example.com/a.zip", ExePath = "../evil.exe" }));
        var g = svc.Add(new OwnGamesService.Input { Name = "Lava Frontier", Url = "https://example.com/a.zip", Description = "Ein Spiel", ImageUrl = "https://example.com/i.png", ExePath = "Lava/Lava.exe" });
        Assert.Equal("notInstalled", OwnGamesService.StatusOf(g));
        Assert.Single(svc.List());
    }

    [Fact]
    public void Zip_mit_Pfad_nach_draussen_wird_nicht_entpackt()
    {
        var dir = Path.Combine(Path.GetTempPath(), "pgl-zip-" + Guid.NewGuid().ToString("N"));
        var zip = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString("N") + ".zip");
        File.WriteAllBytes(zip, Zip(("../evil.txt", "x")));
        Directory.CreateDirectory(dir);
        var ex = Assert.Throws<RpcException>(() => OwnGamesService.ExtractZip(zip, dir));
        Assert.Equal("zip-unsafe", ex.Code);
        Assert.False(File.Exists(Path.Combine(Path.GetDirectoryName(dir)!, "evil.txt")));
    }

    [Fact]
    public void Start_Datei_wird_gefunden_ohne_Installer()
    {
        var dir = Path.Combine(Path.GetTempPath(), "pgl-exe-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(Path.Combine(dir, "sub"));
        File.WriteAllText(Path.Combine(dir, "unins000.exe"), "x");
        File.WriteAllText(Path.Combine(dir, "sub", "Game.exe"), "game game game");
        Assert.EndsWith("Game.exe", OwnGamesService.FindExe(dir, null));
        Assert.Null(OwnGamesService.FindExe(dir, "../x.exe"));
    }

    [Fact]
    public void Info_Datei_liefert_Version_Beschreibung_und_Neuigkeiten_nur_mit_https()
    {
        var m = OwnGamesService.ParseManifest("""{"name":"Lava","version":"0.3.0","description":"Neu","image":"https://x.de/i.png","downloadUrl":"http://x.de/a.zip","news":[{"date":"2026-12-01","title":"Update","text":"Neue Insel"}]}""")!;
        Assert.Equal("0.3.0", m.Version);
        Assert.Equal("https://x.de/i.png", m.Image);
        Assert.Null(m.DownloadUrl);            // http is dropped
        Assert.Contains("Neue Insel", m.News);
        Assert.Null(OwnGamesService.ParseManifest("kein json"));
    }

    [Fact]
    public async Task Pruefung_ueber_Info_Datei_setzt_Version_und_Neuigkeiten()
    {
        var fake = new Fake(r => new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent("""{"version":"1.2.0","news":"Boote sind schneller","description":"Insel-Spiel"}""") });
        var (svc, _, _) = Make(fake);
        var g = svc.Add(new OwnGamesService.Input { Name = "Lava", Url = "https://example.com/a.zip", ManifestUrl = "https://example.com/game.json" });
        var c = await svc.CheckAsync(g.Id);
        Assert.Equal("1.2.0", c.Version); Assert.Equal("Boote sind schneller", c.News); Assert.Equal("Insel-Spiel", c.Description); Assert.Null(c.CheckError);
    }

    [Fact]
    public async Task Pruefung_ohne_Info_Datei_nutzt_ETag_des_Links_und_meldet_ein_Update()
    {
        var etag = "\"v1\"";
        var fake = new Fake(r => { var resp = new HttpResponseMessage(HttpStatusCode.OK) { Content = new ByteArrayContent(Zip(("Spiel/Spiel.exe", "x"))) }; resp.Headers.ETag = new System.Net.Http.Headers.EntityTagHeaderValue(etag); return resp; });
        var (svc, lib, _) = Make(fake);
        var g = svc.Add(new OwnGamesService.Input { Name = "Lava", Url = "https://example.com/a.zip" });
        var inst = await svc.InstallAsync(g.Id);
        Assert.Equal("installed", OwnGamesService.StatusOf(inst));
        Assert.NotNull(inst.ItemId);
        Assert.Contains("Meine Spiele", lib.Get(inst.ItemId!)!.Categories);
        etag = "\"v2\"";
        var c = await svc.CheckAsync(g.Id);
        Assert.Equal("update", OwnGamesService.StatusOf(c));
    }

    [Fact]
    public async Task Download_der_kein_ZIP_und_keine_Exe_ist_wird_abgelehnt()
    {
        var fake = new Fake(r => new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent("<html>login</html>") });
        var (svc, _, paths) = Make(fake);
        var g = svc.Add(new OwnGamesService.Input { Name = "Lava", Url = "https://example.com/page" });
        var ex = await Assert.ThrowsAsync<RpcException>(() => svc.InstallAsync(g.Id));
        Assert.Equal("unsupported-file", ex.Code);
        Assert.Equal("notInstalled", OwnGamesService.StatusOf(svc.Get(g.Id)!));
    }

    [Fact]
    public async Task Web_Spiel_wird_nur_als_Link_geoeffnet()
    {
        var (svc, _, _) = Make(new Fake(_ => new HttpResponseMessage(HttpStatusCode.OK)));
        var g = svc.Add(new OwnGamesService.Input { Name = "Browsergame", Kind = "web", Url = "https://example.com/play" });
        Assert.Equal("web", OwnGamesService.StatusOf(g));
        await Assert.ThrowsAsync<RpcException>(() => svc.InstallAsync(g.Id));
    }

    [Fact]
    public void Entfernen_loescht_Eintrag()
    {
        var (svc, _, _) = Make(new Fake(_ => new HttpResponseMessage(HttpStatusCode.OK)));
        var g = svc.Add(new OwnGamesService.Input { Name = "X", Url = "https://example.com/a.zip" });
        Assert.True(svc.Remove(g.Id, true)); Assert.False(svc.Remove(g.Id, true)); Assert.Empty(svc.List());
    }
}

public class OwnGamesSafetyTests
{
    [Fact]
    public void Info_Datei_nimmt_eine_Pruefsumme_nur_im_richtigen_Format()
    {
        var h = new string('a', 64);
        Assert.Equal(h, OwnGamesService.ParseManifest("{\"sha256\":\"" + h.ToUpperInvariant() + "\"}")!.Sha256);
        Assert.Null(OwnGamesService.ParseManifest("{\"sha256\":\"zz\"}")!.Sha256);
    }

    [Fact]
    public async Task Falsche_Pruefsumme_aus_der_Info_Datei_stoppt_vor_dem_Entpacken()
    {
        using var ms = new MemoryStream();
        using (var z = new System.IO.Compression.ZipArchive(ms, System.IO.Compression.ZipArchiveMode.Create, true)) { using var w = new StreamWriter(z.CreateEntry("g.exe").Open()); w.Write("x"); }
        var zip = ms.ToArray();
        var fake = new FakeH(r => r.RequestUri!.AbsolutePath.EndsWith(".json")
            ? new System.Net.Http.HttpResponseMessage(System.Net.HttpStatusCode.OK) { Content = new System.Net.Http.StringContent("{\"version\":\"1\",\"sha256\":\"" + new string('0', 64) + "\"}") }
            : new System.Net.Http.HttpResponseMessage(System.Net.HttpStatusCode.OK) { Content = new System.Net.Http.ByteArrayContent(zip) });
        var paths = new AppPaths(Path.Combine(Path.GetTempPath(), "pgl-own-" + Guid.NewGuid().ToString("N")));
        var svc = new OwnGamesService(paths, new LibraryService(paths, new GenericPlatform(), new NullHub()), new NullHub(), fake);
        var g = svc.Add(new OwnGamesService.Input { Name = "G", Url = "https://example.com/a.zip", ManifestUrl = "https://example.com/game.json" });
        var ex = await Assert.ThrowsAsync<RpcException>(() => svc.InstallAsync(g.Id));
        Assert.Equal("hash-mismatch", ex.Code);
        Assert.Equal("notInstalled", OwnGamesService.StatusOf(svc.Get(g.Id)!));
    }

    sealed class FakeH(Func<System.Net.Http.HttpRequestMessage, System.Net.Http.HttpResponseMessage> a) : System.Net.Http.HttpMessageHandler
    {
        protected override Task<System.Net.Http.HttpResponseMessage> SendAsync(System.Net.Http.HttpRequestMessage r, CancellationToken ct) => Task.FromResult(a(r));
    }
}
