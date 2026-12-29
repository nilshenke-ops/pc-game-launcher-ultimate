using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using Pgl.Core.Rpc;
using Pgl.Core.Services;
using Xunit;

namespace Pgl.Core.Tests;

/// <summary>"PC einschalten" set up against a rebuilt FRITZ!Box: real HTTP with digest login, answers as in AVM's TR-064 documents.</summary>
public class FritzBoxTests
{
    sealed class Box : IDisposable
    {
        HttpListener _l = new();
        public int Port { get; }
        public Dictionary<string, string> Users { get; } = new() { ["fritz1234"] = "geheim-9" };
        public bool MyFritz = true, Remote, OnlyRw, KnowsPc = true; public string Name = "abc123def.myfritz.net", CertState = "valid"; public int Https = 443, NeedsSecondFactor;
        public List<string> Actions { get; } = new(); public List<string> Bodies { get; } = new(); public string Right = "";
        public Box()
        {
            for (var i = 0; ; i++) { Port = Random.Shared.Next(20000, 60000); _l = new(); /* on Windows a listener is gone for good after a failed start (port taken) */ _l.Prefixes.Add($"http://127.0.0.1:{Port}/"); try { _l.Start(); break; } catch (HttpListenerException) when (i < 20) { } }
            _ = Task.Run(async () => { while (_l.IsListening) { try { Answer(await _l.GetContextAsync()); } catch { /* ended */ } } });
        }
        static string Md5(string s) => Convert.ToHexString(MD5.HashData(Encoding.UTF8.GetBytes(s))).ToLowerInvariant();
        void Answer(HttpListenerContext c)
        {
            void Send(int code, string text) { c.Response.StatusCode = code; var b = Encoding.UTF8.GetBytes(text); c.Response.OutputStream.Write(b); c.Response.Close(); }
            void Fault(string code) => Send(500, $"<s:Fault><detail><UPnPError><errorCode>{code}</errorCode></UPnPError></detail></s:Fault>");
            var body = new StreamReader(c.Request.InputStream).ReadToEnd(); var path = c.Request.Url!.AbsolutePath;
            if (path == "/tr64desc.xml") { Send(200, "<deviceType>urn:dslforum-org:device:InternetGatewayDevice:1</deviceType><modelName>FRITZ!Box 7590</modelName>"); return; }
            var action = c.Request.Headers["SOAPAction"]!.Split('#')[1].Trim('"');
            string V(string n) => WebUtility.HtmlDecode(Regex.Match(body, $"<{n}>([^<]*)<").Groups[1].Value);
            if (action == "X_AVM-DE_GetUserList") { Send(200, "<NewX_AVM-DE_UserList>&lt;List&gt;&lt;Username last_user=\"0\"&gt;gast&lt;/Username&gt;&lt;Username last_user=\"1\"&gt;fritz1234&lt;/Username&gt;&lt;/List&gt;</NewX_AVM-DE_UserList>"); return; }
            var auth = c.Request.Headers["Authorization"] ?? ""; string A(string n) => Regex.Match(auth, n + "=\"?([^\",]+)").Groups[1].Value;
            var who = A("username");
            if (!Users.TryGetValue(who, out var pw) || A("response") != Md5($"{Md5($"{who}:HTTPS Access:{pw}")}:N1:{A("nc")}:{A("cnonce")}:auth:{Md5($"POST:{path}")}"))
            { c.Response.AddHeader("WWW-Authenticate", "Digest realm=\"HTTPS Access\", nonce=\"N1\", algorithm=MD5, qop=\"auth\""); Send(401, ""); return; }
            lock (Actions) { Actions.Add(action); Bodies.Add(body); }
            switch (action)
            {
                case "GetInfo" when path.EndsWith("x_myfritz"): Send(200, $"<NewEnabled>{(MyFritz ? 1 : 0)}</NewEnabled><NewDynDNSName>{(MyFritz ? Name : "")}</NewDynDNSName>"); break;
                case "SetMyFRITZ": MyFritz = true; Name = ""; Send(200, "<ok/>"); break;
                case "RegisterApp": if (NeedsSecondFactor > 0) { Fault("866"); break; } Right = V("NewAppRight"); Users[V("NewAppUsername")] = V("NewAppPassword"); if (!Remote) Fault("841"); else Send(200, "<ok/>"); break;
                case "X_AVM-DE_WakeOnLANByMACAddress": if (!KnowsPc) Fault("714"); else if (OnlyRw && Right == "RO") Fault("606"); else Send(200, "<ok/>"); break;
                case "GetInfo": Send(200, $"<NewEnabled>{(Remote ? 1 : 0)}</NewEnabled><NewPort>{Https}</NewPort><NewLetsEncryptEnabled>{(CertState == "valid" ? 1 : 0)}</NewLetsEncryptEnabled><NewLetsEncryptState>{CertState}</NewLetsEncryptState>"); break;
                case "SetEnable": Remote = true; Https = 47123; Send(200, "<NewPort>47123</NewPort>"); break;
                case "SetLetsEncryptEnable": Send(200, "<ok/>"); break;
                default: Fault("401"); break;
            }
        }
        public FritzBox Client() => new(() => new[] { "127.0.0.1" }, Port, true, TimeSpan.FromMilliseconds(20));
        public void Dispose() => _l.Close();
    }
    const string Mac = "AA:BB:CC:DD:EE:FF";

    [Fact]
    public async Task Ein_Kennwort_genuegt_und_die_Box_bekommt_einen_eigenen_kleinen_Zugang()
    {
        using var b = new Box { CertState = "not_used" };
        var r = await b.Client().SetupAsync(null, "geheim-9", null, Mac, "nexus-wake-x");
        Assert.Equal("ok", r.state); Assert.Equal(("abc123def.myfritz.net", 47123, Mac), (r.access!.host, r.access.port, r.access.mac));
        Assert.StartsWith("nexus", r.access.fbUser); Assert.Matches("^[a-zA-Z][a-zA-Z0-9]{0,31}$", r.access.fbUser); Assert.InRange(r.access.fbPass.Length, 8, 32); Assert.NotEqual("geheim-9", r.access.fbPass);
        Assert.Equal("RO", b.Right); Assert.False(r.certificateReady); Assert.Contains("SetLetsEncryptEnable", b.Actions); Assert.All(b.Bodies, x => Assert.DoesNotContain("geheim-9", x));
        var reg = b.Bodies[b.Actions.IndexOf("RegisterApp")]; Assert.Contains("<NewNasRight>NO<", reg); Assert.Contains("<NewPhoneRight>NO<", reg); Assert.Contains("<NewHomeautoRight>NO<", reg);
    }
    [Fact]
    public async Task Reichen_kleine_Rechte_nicht_wird_genau_eine_Stufe_mehr_genommen()
    { using var b = new Box { OnlyRw = true, Remote = true, Https = 44321 }; var r = await b.Client().SetupAsync("fritz1234", "geheim-9", null, Mac, "x"); Assert.Equal("RW", b.Right); Assert.Equal(44321, r.access!.port); Assert.DoesNotContain("SetEnable", b.Actions); Assert.True(r.certificateReady); }
    [Fact]
    public async Task Falsches_Kennwort_aendert_nichts_und_nennt_die_Namen()
    { using var b = new Box(); var r = await b.Client().SetupAsync(null, "falsch", null, Mac, "x"); Assert.Equal("user", r.state); Assert.Null(r.access); Assert.Equal("fritz1234", r.users![0]); Assert.Empty(b.Actions); }
    [Fact]
    public async Task MyFritz_aus_fragt_nach_der_Adresse_und_wartet_dann_auf_die_Mail()
    {
        using var b = new Box { MyFritz = false };
        Assert.Equal("email", (await b.Client().SetupAsync(null, "geheim-9", null, Mac, "x")).state); Assert.DoesNotContain("SetMyFRITZ", b.Actions);
        Assert.Equal("mail-sent", (await b.Client().SetupAsync(null, "geheim-9", "a@example.com", Mac, "x")).state); Assert.Equal("mail-sent", (await b.Client().SetupAsync(null, "geheim-9", null, Mac, "x")).state);
        b.Name = "neu1.myfritz.net"; Assert.Equal("ok", (await b.Client().SetupAsync(null, "geheim-9", null, Mac, "x")).state);
    }
    [Fact]
    public async Task Unbekannter_PC_und_Bestaetigung_an_der_Box_werden_klar_gesagt()
    {
        using var b = new Box { KnowsPc = false }; Assert.Equal("fritz-unknown-device", (await Assert.ThrowsAsync<RpcException>(() => b.Client().SetupAsync(null, "geheim-9", null, Mac, "x"))).Code);
        using var c = new Box { NeedsSecondFactor = 1 }; Assert.Equal("fritz-confirm", (await Assert.ThrowsAsync<RpcException>(() => c.Client().SetupAsync(null, "geheim-9", null, Mac, "x"))).Code);
        var none = new FritzBox(() => Array.Empty<string>(), 1, true, TimeSpan.Zero); Assert.Equal("fritz-missing", (await Assert.ThrowsAsync<RpcException>(() => none.SetupAsync(null, "x", null, Mac, "x"))).Code);
    }
    [Theory]
    [InlineData("192.168.178.1", true)] [InlineData("10.0.0.1", true)] [InlineData("172.20.1.1", true)] [InlineData("172.40.1.1", false)] [InlineData("8.8.8.8", false)] [InlineData("127.0.0.1", false)] [InlineData("169.254.1.1", false)] [InlineData("fritz.box", false)]
    public void Nur_Adressen_im_Heimnetz(string ip, bool home) => Assert.Equal(home, FritzBox.IsHome(ip));

    sealed class Cloud(List<(string action, System.Text.Json.JsonElement body)> seen) : HttpMessageHandler
    {
        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage r, CancellationToken ct)
        {
            seen.Add((r.RequestUri!.Segments[^1], System.Text.Json.JsonDocument.Parse(await r.Content!.ReadAsStringAsync(ct)).RootElement.Clone()));
            return new(HttpStatusCode.OK) { Content = new StringContent("{\"ok\":true,\"token\":\"" + new string('a', 64) + "\",\"id\":\"x\"}") };
        }
    }
    [Fact]
    public async Task Der_Zugang_geht_nur_versiegelt_und_nur_ins_eigene_Konto()
    {
        using var dir = new TempDir(); var seen = new List<(string action, System.Text.Json.JsonElement body)>(); var enc = RandomNumberGenerator.GetBytes(32);
        using var sync = new CloudSyncService(new Infrastructure.AppPaths(dir.Path), new Platform.GenericPlatform().Secrets, (_, _) => Task.FromResult<object?>(null), () => "VICTUS", new NullHub(), new Cloud(seen));
        Assert.Equal("not-linked", (await Assert.ThrowsAsync<RpcException>(() => sync.CheckWakeAsync("nils"))).Code);
        await sync.LinkAsync("https://cloud.example", "nils", new string('b', 64), Convert.ToBase64String(enc)); seen.Clear();
        Assert.Equal("other-account", (await Assert.ThrowsAsync<RpcException>(() => sync.StoreWakeAsync("anna", "t", new { }))).Code); Assert.DoesNotContain(seen, x => x.action.StartsWith("wake"));
        await sync.StoreWakeAsync("Nils", "ticket1", new FritzBox.Access("a.myfritz.net", 47123, "nexusab", "Aa1-geheim", Mac)); await sync.AskWakeAsync("nils");
        var calls = seen.Where(x => x.action.StartsWith("wake")).ToList(); var b = calls[0].body; Assert.Equal("wakesetup", calls[0].action); Assert.DoesNotContain("geheim", b.GetRawText()); Assert.DoesNotContain("myfritz", b.GetRawText());
        Assert.Equal(64, b.GetProperty("dev").GetString()!.Length); Assert.Equal(b.GetProperty("dev").GetString(), calls[1].body.GetProperty("dev").GetString()); Assert.Equal("ticket1", b.GetProperty("ticket").GetString());
        var open = CloudSyncService.Open(enc, b.GetProperty("wrap").GetString()!); var plain = CloudSyncService.Open(Convert.FromBase64String(open), b.GetProperty("box").GetString()!);
        Assert.Equal("{\"host\":\"a.myfritz.net\",\"port\":47123,\"fbUser\":\"nexusab\",\"fbPass\":\"Aa1-geheim\",\"mac\":\"" + Mac + "\"}", plain);
    }
}
