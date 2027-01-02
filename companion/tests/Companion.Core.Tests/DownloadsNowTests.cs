using Pgl.Core.Services;
using Xunit;

namespace Pgl.Core.Tests;

public class DownloadsNowTests
{
    static string Manifest(string id, string name, int flags, long total, long done) => $"\"AppState\"\n{{\n\"appid\" \"{id}\"\n\"name\" \"{name}\"\n\"StateFlags\" \"{flags}\"\n\"BytesToDownload\" \"{total}\"\n\"BytesDownloaded\" \"{done}\"\n}}";
    [Fact]
    public void Ein_fertiges_Steam_Spiel_wird_einmal_gemeldet_ein_abgebrochenes_nie()
    {
        using var dir = new TempDir(); var apps = Path.Combine(dir.Path, "steamapps"); Directory.CreateDirectory(apps); var now = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc);
        string F(string id) => Path.Combine(apps, $"appmanifest_{id}.acf");
        File.WriteAllText(F("10"), Manifest("10", "Testspiel", 1048576 | 1024, 1000, 100)); File.WriteAllText(F("11"), Manifest("11", "Abgebrochen", 1048576 | 1024, 1000, 100));
        var d = new DownloadsNow(() => new[] { dir.Path }, () => null, () => null, () => null, () => now);
        Assert.Empty(d.Finished());
        now = now.AddSeconds(20); File.WriteAllText(F("10"), Manifest("10", "Testspiel", 4, 1000, 1000)); File.Delete(F("11"));
        Assert.Equal(new[] { "Testspiel" }, d.Finished()); now = now.AddSeconds(20); Assert.Empty(d.Finished());
    }

    [Fact]
    public void Steam_Epic_und_Browser_mit_Tempo_und_Restzeit_nur_aus_echten_Werten()
    {
        using var dir = new TempDir(); var apps = Path.Combine(dir.Path, "steam", "steamapps"); Directory.CreateDirectory(apps); var epic = Path.Combine(dir.Path, "epic"); Directory.CreateDirectory(Path.Combine(epic, "Pending")); var dl = Path.Combine(dir.Path, "dl"); Directory.CreateDirectory(dl);
        var file = Path.Combine(apps, "appmanifest_10.acf"); File.WriteAllText(file, Manifest("10", "Testspiel", 1048576 | 1024, 10_000_000_000, 1_000_000_000)); File.WriteAllText(Path.Combine(apps, "appmanifest_11.acf"), Manifest("11", "Fertig", 4, 500, 500)); File.WriteAllText(Path.Combine(apps, "appmanifest_12.acf"), Manifest("12", "Pause", 512, 900, 100));
        var now = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc); long? net = null;
        var d = new DownloadsNow(() => new[] { Path.Combine(dir.Path, "steam") }, () => epic, () => dl, () => net, () => now);
        var a = d.Read(); Assert.Equal(new[] { "Testspiel", "Pause" }, a.Select(x => x.Name)); Assert.Null(a[0].Bps); Assert.Null(a[0].EtaSeconds); Assert.Equal("paused", a[1].State);
        now = now.AddSeconds(10); File.WriteAllText(file, Manifest("10", "Testspiel", 1048576, 10_000_000_000, 1_500_000_000)); a = d.Read(); Assert.Equal(50_000_000, a[0].Bps); Assert.Equal(170, a[0].EtaSeconds); Assert.False(a[0].Estimated);
        // the launcher writes nothing new for a while: the last speed counts a minute, then the whole connection stands in – and says so
        now = now.AddSeconds(5); Assert.Equal(50_000_000, d.Read()[0].Bps); now = now.AddSeconds(90); net = 20_000_000; a = d.Read(); Assert.Equal(20_000_000, a[0].Bps); Assert.True(a[0].Estimated); Assert.Equal(425, a[0].EtaSeconds);
        var game = Path.Combine(dir.Path, "epicgame"); Directory.CreateDirectory(game); File.WriteAllBytes(Path.Combine(game, "x"), new byte[1000]);
        File.WriteAllText(Path.Combine(epic, "Pending", "AB.item"), System.Text.Json.JsonSerializer.Serialize(new { DisplayName = "Epicspiel", InstallLocation = game, InstallSize = 10_000 })); File.WriteAllBytes(Path.Combine(dl, "setup.exe.crdownload"), new byte[777]);
        now = now.AddSeconds(3); a = d.Read(); var e = a.Single(x => x.Source == "Epic Games"); Assert.Equal((1000, 10_000), (e.Done, e.Total)); var b = a.Single(x => x.Source == "Browser"); Assert.Equal("setup.exe", b.Name); Assert.Equal(777, b.Done); Assert.Null(b.Total); Assert.Null(b.EtaSeconds); Assert.All(a.Where(x => x.Source != "Steam"), x => Assert.Null(x.Bps));
        File.Delete(file); File.Delete(Path.Combine(dl, "setup.exe.crdownload")); now = now.AddSeconds(3); Assert.DoesNotContain(d.Read(), x => x.Name is "Testspiel" or "setup.exe");
    }
}
