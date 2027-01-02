using System.Net.WebSockets;
using System.Text;
using System.Text.Json;

namespace Pgl.Core.Services;

/// <summary>Steps into a room of the cloud (cloud-account-worker/src/play.js), leaves one sealed message for the phone that waits there, and goes again.</summary>
public static class AppRoom
{
    public const string Game = "pcpush";
    public static Uri Address(string api, string room) => new((api.StartsWith("http://", StringComparison.Ordinal) ? "ws://" + api[7..] : "wss://" + api.Replace("https://", "")).TrimEnd('/') + $"/api/play/ws?room={room}&game={Game}&name=PC");

    public static Task<string?> DeliverAsync(string room, string text) => DeliverAsync(Environment.GetEnvironmentVariable("PGL_CLOUD_API") is { Length: > 0 } x ? x : PcLinkService.DefaultApi, room, text);
    public static async Task<string?> DeliverAsync(string api, string room, string text)
    {
        const string away = "Das Handy ist gerade nicht erreichbar.";
        using var stop = new CancellationTokenSource(TimeSpan.FromSeconds(12)); using var ws = new ClientWebSocket();
        try
        {
            await ws.ConnectAsync(Address(api, room), stop.Token);
            var buf = new byte[16 * 1024]; var n = 0;
            WebSocketReceiveResult r; do { r = await ws.ReceiveAsync(new ArraySegment<byte>(buf, n, buf.Length - n), stop.Token); n += r.Count; } while (!r.EndOfMessage && n < buf.Length && r.MessageType == WebSocketMessageType.Text);
            if (r.MessageType != WebSocketMessageType.Text) return away;
            using var hello = JsonDocument.Parse(buf.AsMemory(0, n)); var root = hello.RootElement;
            if (root.GetProperty("t").GetString() != "hello" || root.GetProperty("peers").GetArrayLength() < 2) return away;       // nobody waits there
            await ws.SendAsync(Encoding.UTF8.GetBytes(JsonSerializer.Serialize(new { t = "msg", d = new { e = text } })), WebSocketMessageType.Text, true, stop.Token);
            // The phone says that it has it – only then it counts as delivered.
            for (; ; )
            {
                n = 0; do { r = await ws.ReceiveAsync(new ArraySegment<byte>(buf, n, buf.Length - n), stop.Token); n += r.Count; } while (!r.EndOfMessage && n < buf.Length && r.MessageType == WebSocketMessageType.Text);
                if (r.MessageType != WebSocketMessageType.Text) return away;
                using var f = JsonDocument.Parse(buf.AsMemory(0, n)); if (f.RootElement.GetProperty("t").GetString() == "msg" && f.RootElement.GetProperty("d").TryGetProperty("ok", out _)) break;
            }
            try { await ws.CloseAsync(WebSocketCloseStatus.NormalClosure, "bye", stop.Token); } catch { /* gone */ }
            return null;
        }
        catch (Exception ex) when (ex is WebSocketException or OperationCanceledException or JsonException or KeyNotFoundException or HttpRequestException or InvalidOperationException) { return away; }
    }
}
