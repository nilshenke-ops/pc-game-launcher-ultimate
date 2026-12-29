using System.Buffers.Binary;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Pgl.Core.Hosting;
using Pgl.Core.Rpc;
using Pgl.Core.Security;
using Xunit;

namespace Pgl.Core.Tests;

/// <summary>PC and phone with the same account find each other in the Wi-Fi without the cloud (LanLink) – against a phone rebuilt here, over real sockets.</summary>
[Collection(RealTime.Name)]
public class LanLinkTests
{
    static readonly string Enc = Convert.ToBase64String(Enumerable.Range(1, 32).Select(i => (byte)i).ToArray()), Other = Convert.ToBase64String(new byte[32]);
    static byte[] Proof(byte[] key, string what, params byte[][] p) => HMACSHA256.HashData(key, Encoding.ASCII.GetBytes(what).Concat(p.SelectMany(x => x)).ToArray());
    static byte[] Iv(ulong n) { var iv = new byte[12]; BinaryPrimitives.WriteUInt64BigEndian(iv.AsSpan(4), n); return iv; }

    sealed class Phone(string enc) : IDisposable
    {
        readonly byte[] _key = LanLink.KeyOf(enc); readonly UdpClient _u = new(new IPEndPoint(IPAddress.Any, LanLink.Port)); TcpClient? _t; byte[]? _out, _in; ulong _sent, _got;
        public byte[]? LastCall; public IPEndPoint? Pc;
        /// <summary>Waits for a call; true when it belongs to this account. Only the link under test counts, which calls from 127.0.0.1: the companion
        /// around it has a link of its own, and on a machine with a home network (10.x, 192.168.x) that one calls here as well.</summary>
        public async Task<bool> Hear(int ms) { using var end = new CancellationTokenSource(ms); try { while (true) { var r = await _u.ReceiveAsync(end.Token); if (r.Buffer.Length != 36 || !IPAddress.IsLoopback(r.RemoteEndPoint.Address)) continue; LastCall = r.Buffer; Pc = r.RemoteEndPoint; if (Proof(_key, "call", r.Buffer[4..20])[..16].SequenceEqual(r.Buffer[20..])) return true; } } catch (OperationCanceledException) { return false; } }
        public async Task<bool> Answer(bool forged = false, bool speak = true)
        {
            var mine = RandomNumberGenerator.GetBytes(16); var theirs = LastCall![4..20]; var l = new TcpListener(IPAddress.Any, 0); l.Start(); var port = new byte[2]; BinaryPrimitives.WriteUInt16BigEndian(port, (ushort)((IPEndPoint)l.LocalEndpoint).Port);
            var tag = Proof(_key, "reply", theirs, mine, port)[..16]; if (forged) tag[0] ^= 1; await _u.SendAsync("NXR1"u8.ToArray().Concat(theirs).Concat(mine).Concat(port).Concat(tag).ToArray(), Pc!);
            try { _t = await l.AcceptTcpClientAsync(new CancellationTokenSource(1500).Token); } catch (OperationCanceledException) { l.Stop(); return false; }
            l.Stop(); var which = new byte[16]; await _t.GetStream().ReadExactlyAsync(which); Assert.Equal(theirs, which); var k = Proof(_key, "keys", theirs, mine); _in = Proof(k, "pc"); _out = Proof(k, "phone"); if (speak) { await Say("hi"); Assert.Equal("hi", await Read()); } return true;
        }
        public async Task Say(string s) { var p = Encoding.UTF8.GetBytes(s); var f = new byte[4 + p.Length + 16]; BinaryPrimitives.WriteInt32BigEndian(f, p.Length + 16); using var a = new AesGcm(_out!, 16); a.Encrypt(Iv(_sent++), p, f.AsSpan(4, p.Length), f.AsSpan(4 + p.Length)); await _t!.GetStream().WriteAsync(f); }
        public async Task<string?> Read() { var h = new byte[4]; var s = _t!.GetStream(); try { await s.ReadExactlyAsync(h, new CancellationTokenSource(6000).Token); } catch (Exception e) when (e is IOException or OperationCanceledException) { return null; } var n = BinaryPrimitives.ReadInt32BigEndian(h); var d = new byte[n]; await s.ReadExactlyAsync(d); var p = new byte[n - 16]; using var a = new AesGcm(_in!, 16); a.Decrypt(Iv(_got++), d.AsSpan(0, n - 16), d.AsSpan(n - 16), p); return Encoding.UTF8.GetString(p); }
        public async Task<JsonElement> Call(int id, string m, object p) { await Say(JsonSerializer.Serialize(new { v = 1, id, m, p })); while (true) { var j = JsonDocument.Parse((await Read())!).RootElement; if (j.TryGetProperty("id", out var i) && i.GetInt32() == id) return j; } }
        public void Dispose() { _u.Dispose(); _t?.Dispose(); }
    }
    static LanLink Link(RpcServer rpc) => new(rpc, TimeSpan.FromMilliseconds(250), () => new[] { (IPAddress.Loopback, IPAddress.Loopback) });

    [Fact]
    public async Task Gleiches_Konto_verbindet_sich_ohne_Cloud_und_bekommt_einen_eigenen_Zugang()
    {
        using var dir = new TempDir(); await using var s = Fixtures.Services(dir); await using var link = Link(s.Rpc); using var phone = new Phone(Enc);
        Assert.False(await phone.Hear(500));                                               // no account at the PC: it does not call at all
        Assert.True(s.CloudSync.RememberLan("Nils", Enc, false)); Assert.Equal("nils", s.CloudSync.LanAccount()!.Value.user); link.Apply(s.CloudSync.LanAccount()!.Value.enc);
        Assert.True(await phone.Hear(3000)); Assert.True(await phone.Answer());
        var hello = await phone.Call(1, "hello", new { protocol = 1 }); var r = hello.GetProperty("r"); Assert.Equal("lan", r.GetProperty("transport").GetString());
        var nonce = Convert.FromHexString(r.GetProperty("nonce").GetString()!); string Prove(string enc) => Convert.ToHexString(HMACSHA256.HashData(SHA256.HashData(Encoding.UTF8.GetBytes(enc)), nonce)).ToLowerInvariant();
        Assert.False((await phone.Call(2, "library.list", new { })).GetProperty("ok").GetBoolean());                                                // being connected is not being signed in
        Assert.False((await phone.Call(3, "pairing.account", new { user = "nils", proof = Prove(Other), deviceName = "x", platform = "Android" })).GetProperty("ok").GetBoolean());
        var pair = await phone.Call(4, "pairing.account", new { user = "nils", proof = Prove(Enc), deviceName = "Handy", platform = "Android" }); Assert.True(pair.GetProperty("ok").GetBoolean(), pair.ToString());
        var device = s.Rpc.Devices.List().Single(); Assert.DoesNotContain(Permissions.Admin, device.Permissions);
    }
    [Fact]
    public async Task Anderes_Konto_gefaelschte_Antwort_und_alte_Rufe_bringen_nichts()
    {
        using var dir = new TempDir(); await using var s = Fixtures.Services(dir); await using var link = Link(s.Rpc); link.Apply(Enc);
        using (var stranger = new Phone(Other)) { Assert.False(await stranger.Hear(900)); Assert.NotNull(stranger.LastCall); Assert.False(await stranger.Answer()); }
        using var phone = new Phone(Enc); Assert.True(await phone.Hear(3000)); Assert.False(await phone.Answer(forged: true));
        Assert.True(await phone.Hear(3000)); var call = phone.LastCall; Assert.True(await phone.Answer()); phone.LastCall = call; Assert.False(await phone.Answer());   // a call is good for one connection
        Assert.True(await phone.Hear(3000)); Assert.True(await phone.Answer(speak: false)); Assert.Null(await phone.Read());                          // silent: no session, closed after a moment
        Assert.DoesNotContain(s.Rpc.Sessions, x => x.Channel.Transport == "lan" && x.Channel.RemoteIp == "x");
    }
    [Fact]
    public async Task Ein_anderes_Konto_uebernimmt_den_PC_nie_von_selbst_und_Abschalten_trennt()
    {
        using var dir = new TempDir(); await using var s = Fixtures.Services(dir); Assert.True(s.CloudSync.RememberLan("nils", Enc, false)); Assert.False(s.CloudSync.RememberLan("anna", Other, false)); Assert.Equal("nils", s.CloudSync.LanAccount()!.Value.user);
        Assert.True(s.CloudSync.RememberLan("nils", Other, false)); Assert.Equal(Other, s.CloudSync.LanAccount()!.Value.enc);                      // same person, new password
        Assert.True(s.CloudSync.RememberLan("anna", Enc, true)); Assert.Equal("anna", s.CloudSync.LanAccount()!.Value.user); Assert.Throws<RpcException>(() => s.CloudSync.RememberLan("a", "x", true));
        await using var link = Link(s.Rpc); link.Apply(Enc); using var phone = new Phone(Enc); Assert.True(await phone.Hear(3000)); Assert.True(await phone.Answer()); link.Apply(null); Assert.Null(await phone.Read()); for (var i = 0; i < 20 && await phone.Hear(600); i++) { } /* what was already on its way */ Assert.False(await phone.Hear(900));
    }
}
