using System.Buffers.Binary;
using System.Collections.Concurrent;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Channels;
using Pgl.Core.Infrastructure;
using Pgl.Core.Rpc;
using Pgl.Core.Services;

namespace Pgl.Core.Hosting;

/// <summary>
/// The direct way between this PC and the Nexus app on a phone in the same Wi-Fi when both are signed in to the same account – no cloud, no pairing
/// code, no open port on the PC and no firewall rule:
///   1. every few seconds the PC calls into the home network (UDP broadcast "NXL1" + random number + proof),
///   2. an app with the same account recognises the proof and answers with its own proof and a TCP port (Windows lets the answer to a call in),
///   3. the PC connects OUT to the phone. From there on everything is encrypted (AES-GCM, new keys for every connection).
/// Both sides prove the account by its data key, which never goes over the network; somebody else in the Wi-Fi sees random bytes. Login and rights are
/// then the same as on every other way (RpcServer). Counterpart: android/…/LanLink.java.
/// </summary>
public sealed class LanLink : IAsyncDisposable
{
    public const int Port = 47810;
    const int Nonce = 16, Tag = 16;
    static readonly byte[] Call = "NXL1"u8.ToArray(), Reply = "NXR1"u8.ToArray();
    readonly RpcServer _rpc;
    readonly TimeSpan _every;
    readonly Func<IEnumerable<(IPAddress ip, IPAddress to)>> _nets;
    readonly ConcurrentDictionary<string, Peer> _peers = new();
    readonly object _lock = new();
    readonly ConcurrentDictionary<string, DateTime> _known = new();
    DateTime _quickUntil = DateTime.MinValue; volatile TaskCompletionSource _now = new();
    CancellationTokenSource? _cts;
    /// <summary>Where phones of this PC were last seen in the home network – asked directly as well, because some routers do not pass calls to everybody.</summary>
    public Func<IEnumerable<string>>? LastSeen { get; set; }
    /// <summary>Calls again at once and more often for a while: the network changed, the PC woke up or a phone was just lost.</summary>
    public void Hurry() { _quickUntil = DateTime.UtcNow.AddSeconds(40); var n = _now; _now = new(); n.TrySetResult(); }
    byte[]? _key;

    public LanLink(RpcServer rpc) : this(rpc, TimeSpan.FromSeconds(3), Networks) { }
    internal LanLink(RpcServer rpc, TimeSpan every, Func<IEnumerable<(IPAddress, IPAddress)>> nets) { _rpc = rpc; _every = every; _nets = nets; }

    static IEnumerable<(IPAddress, IPAddress)> Networks() => WakeService.Ipv4().Where(x => FritzBox.IsHome(x.ip.ToString()) && !x.mask.Equals(IPAddress.Broadcast))
        .Select(x => (x.ip, new IPAddress(x.ip.GetAddressBytes().Zip(x.mask.GetAddressBytes(), (a, m) => (byte)(a | ~m)).ToArray())));

    /// <summary>The key of this way, derived from the account's data key (as Base64 text) – so the data key itself is not used on the network.</summary>
    public static byte[] KeyOf(string enc) => HMACSHA256.HashData(Encoding.UTF8.GetBytes(enc), "nexus-lan-v1"u8);

    public object Status() => new { enabled = _key != null, clients = _peers.Count };

    /// <summary>Starts with this account, changes to another one, or stops (null).</summary>
    public void Apply(string? enc)
    {
        lock (_lock)
        {
            var key = enc == null ? null : KeyOf(enc);
            if (key == null ? _key == null : _key != null && key.AsSpan().SequenceEqual(_key)) return;
            _cts?.Cancel(); _cts = null; _key = key;
            foreach (var p in _peers.Values) p.Drop();
            if (key == null) return;
            _cts = new CancellationTokenSource(); var ct = _cts.Token;
            Hurry(); _ = Task.Run(() => Loop(key, ct));
            Log.Info("lanlink", "Direkte Verbindung im WLAN ist bereit (gleiches Konto, Nexus-App).");
        }
    }

    static byte[] Proof(byte[] key, string what, params byte[][] parts)
    {
        using var h = IncrementalHash.CreateHMAC(HashAlgorithmName.SHA256, key);
        h.AppendData(Encoding.ASCII.GetBytes(what)); foreach (var p in parts) h.AppendData(p);
        return h.GetHashAndReset();
    }

    async Task Loop(byte[] key, CancellationToken ct)
    {
        var sockets = new Dictionary<string, UdpClient>(); var calls = new ConcurrentDictionary<string, DateTime>();
        try
        {
            while (!ct.IsCancellationRequested)
            {
                try
                {
                    foreach (var old in calls.Where(x => DateTime.UtcNow - x.Value > TimeSpan.FromSeconds(10)).Select(x => x.Key).ToList()) calls.TryRemove(old, out _);
                    var nets = _nets().ToList();
                    foreach (var gone in sockets.Keys.Where(k => nets.All(n => n.ip.ToString() != k)).ToList()) { sockets[gone].Dispose(); sockets.Remove(gone); }
                    foreach (var (ip, to) in nets)
                    {
                        if (!sockets.TryGetValue(ip.ToString(), out var u))
                        {
                            try { u = new UdpClient(new IPEndPoint(ip, 0)) { EnableBroadcast = true }; } catch (SocketException) { continue; }
                            sockets[ip.ToString()] = u; _ = Listen(u, key, calls, ct);
                        }
                        var n = RandomNumberGenerator.GetBytes(Nonce); calls[Convert.ToHexString(n)] = DateTime.UtcNow;
                        var call = Call.Concat(n).Concat(Proof(key, "call", n)[..Tag]).ToArray();
                        foreach (var target in Direct(ip, to).Prepend(to)) try { await u.SendAsync(call, new IPEndPoint(target, Port), ct); } catch (SocketException) { /* this network or phone is gone for now */ }
                    }
                }
                catch (Exception e) when (e is not OperationCanceledException) { Log.Warn("lanlink", e.Message); }
                await Task.WhenAny(Task.Delay(DateTime.UtcNow < _quickUntil && _every > TimeSpan.FromSeconds(1) ? TimeSpan.FromSeconds(1) : _every, ct), _now.Task); ct.ThrowIfCancellationRequested();
            }
        }
        catch (OperationCanceledException) { /* stopped */ }
        finally { foreach (var u in sockets.Values) u.Dispose(); }
    }

    /// <summary>Phones in the same network part as this adapter (first three numbers), at most six.</summary>
    IEnumerable<IPAddress> Direct(IPAddress ip, IPAddress all)
    {
        IEnumerable<string> seen; try { seen = _known.OrderByDescending(x => x.Value).Select(x => x.Key).Concat(LastSeen?.Invoke() ?? []).ToList(); } catch { seen = []; }
        var part = ip.GetAddressBytes().AsSpan(0, 3).ToArray();
        return seen.Distinct().Where(FritzBox.IsHome).Select(IPAddress.Parse).Where(a => a.GetAddressBytes().AsSpan(0, 3).SequenceEqual(part) && !a.Equals(all) && !a.Equals(ip)).Take(6).ToList();
    }

    async Task Listen(UdpClient u, byte[] key, ConcurrentDictionary<string, DateTime> calls, CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            UdpReceiveResult r;
            try { r = await u.ReceiveAsync(ct); }
            catch (SocketException) { continue; }                                        // e.g. "port unreachable" from a device without the app
            catch (Exception e) when (e is OperationCanceledException or ObjectDisposedException) { return; }
            var b = r.Buffer;                                                            // NXR1 | our number | theirs | port | proof
            if (b.Length != 4 + Nonce * 2 + 2 + Tag || !b.AsSpan(0, 4).SequenceEqual(Reply)) continue;
            byte[] mine = b[4..(4 + Nonce)], theirs = b[(4 + Nonce)..(4 + Nonce * 2)], port = b[(4 + Nonce * 2)..(6 + Nonce * 2)];
            if (!CryptographicOperations.FixedTimeEquals(Proof(key, "reply", mine, theirs, port).AsSpan(0, Tag), b.AsSpan(b.Length - Tag))) continue;
            if (!calls.TryRemove(Convert.ToHexString(mine), out _)) continue;                // unknown, too old or used before
            var to = new IPEndPoint(r.RemoteEndPoint.Address, BinaryPrimitives.ReadUInt16BigEndian(port));
            _ = Connect(to, Proof(key, "keys", mine, theirs), mine, ct);
        }
    }

    async Task Connect(IPEndPoint to, byte[] session, byte[] mine, CancellationToken ct)
    {
        Peer? p = null;
        try
        {
            using var tcp = new TcpClient { NoDelay = true };
            using (var c = CancellationTokenSource.CreateLinkedTokenSource(ct)) { c.CancelAfter(TimeSpan.FromSeconds(4)); await tcp.ConnectAsync(to, c.Token); }
            var s = tcp.GetStream(); await s.WriteAsync(mine, ct);                          // which call this belongs to
            p = new Peer(tcp, to.Address.ToString(), Proof(session, "pc"), Proof(session, "phone"));
            _peers[p.Id] = p; var writer = p.WriteLoop(ct);
            // The app speaks first: only somebody with the right keys gets a session here.
            var first = await p.Read(ct, TimeSpan.FromSeconds(5)); if (first != "hi") return;
            _known[to.Address.ToString()] = DateTime.UtcNow; _rpc.OnConnected(p); await p.SendAsync("hi");
            Log.Info("lanlink", "Ein Gerät ist direkt im WLAN verbunden.");
            _rpc.Changed("cloud");
            while (await p.Read(ct, null) is { } text) _ = _rpc.OnMessageAsync(p, text);
        }
        catch (Exception e) when (e is IOException or SocketException or OperationCanceledException or CryptographicException or ObjectDisposedException) { /* the phone left; it answers the next call when it is back */ }
        catch (Exception e) { Log.Warn("lanlink", e.Message); }
        finally { if (p != null) { p.Drop(); if (_peers.TryRemove(p.Id, out _)) { _rpc.OnClosed(p); _rpc.Changed("cloud"); if (!ct.IsCancellationRequested) Hurry(); } } }
    }

    public ValueTask DisposeAsync() { Apply(null); return ValueTask.CompletedTask; }

    /// <summary>One phone. Frames: length (4 bytes) and AES-GCM text; the number of the frame is its IV, every direction has its own key.</summary>
    sealed class Peer(TcpClient tcp, string ip, byte[] send, byte[] receive) : IClientChannel
    {
        readonly AesGcm _out = new(send, Tag), _in = new(receive, Tag);
        readonly Channel<string> _queue = System.Threading.Channels.Channel.CreateBounded<string>(new BoundedChannelOptions(4000) { FullMode = BoundedChannelFullMode.Wait, SingleReader = true });
        ulong _sent, _got;
        public string Id { get; } = "lan:" + Convert.ToHexString(RandomNumberGenerator.GetBytes(6));
        public string RemoteIp => ip;
        public bool IsLoopback => false;
        public string Transport => "lan";
        static byte[] Iv(ulong n) { var iv = new byte[12]; BinaryPrimitives.WriteUInt64BigEndian(iv.AsSpan(4), n); return iv; }
        public Task SendAsync(string text) { if (!_queue.Writer.TryWrite(text)) Drop(); return Task.CompletedTask; }
        public Task CloseAsync(string reason) { _queue.Writer.TryComplete(); return Task.CompletedTask; }
        public void Drop() { _queue.Writer.TryComplete(); try { tcp.Close(); } catch { /* already closed */ } }
        public async Task WriteLoop(CancellationToken ct)
        {
            try
            {
                var s = tcp.GetStream();
                await foreach (var text in _queue.Reader.ReadAllAsync(ct))
                {
                    var plain = Encoding.UTF8.GetBytes(text); var frame = new byte[4 + plain.Length + Tag];
                    BinaryPrimitives.WriteInt32BigEndian(frame, plain.Length + Tag);
                    _out.Encrypt(Iv(_sent++), plain, frame.AsSpan(4, plain.Length), frame.AsSpan(4 + plain.Length));
                    await s.WriteAsync(frame, ct);
                }
            }
            catch (Exception e) when (e is IOException or OperationCanceledException or ObjectDisposedException or InvalidOperationException) { /* closed */ }
            try { tcp.Close(); } catch { /* already closed */ }
        }
        /// <summary>The next message; null = closed.</summary>
        public async Task<string?> Read(CancellationToken ct, TimeSpan? within)
        {
            using var c = CancellationTokenSource.CreateLinkedTokenSource(ct); if (within is { } w) c.CancelAfter(w);
            var s = tcp.GetStream(); var head = new byte[4];
            try { await s.ReadExactlyAsync(head, c.Token); } catch (EndOfStreamException) { return null; }
            var n = BinaryPrimitives.ReadInt32BigEndian(head);
            if (n < Tag || n > RpcServer.MaxMessageBytes * 2) return null;
            var data = new byte[n]; await s.ReadExactlyAsync(data, c.Token);
            var plain = new byte[n - Tag]; _in.Decrypt(Iv(_got++), data.AsSpan(0, n - Tag), data.AsSpan(n - Tag), plain);
            return Encoding.UTF8.GetString(plain);
        }
    }
}
