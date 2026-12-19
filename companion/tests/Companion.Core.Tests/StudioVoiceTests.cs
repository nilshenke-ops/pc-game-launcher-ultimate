using System.Net;
using System.Text;
using Pgl.Core.Assistant;
using Pgl.Core.Rpc;
using Xunit;

namespace Pgl.Core.Tests;

public class StudioVoiceTests
{
    sealed class Fake(Func<HttpRequestMessage, HttpResponseMessage> f) : HttpMessageHandler
    {
        public readonly List<string> Calls = new();
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage r, CancellationToken ct) { Calls.Add(r.Method + " " + r.RequestUri!.AbsolutePath); return Task.FromResult(f(r)); }
    }

    static HttpResponseMessage Voices(string name) => new(HttpStatusCode.OK) { Content = new StringContent($"{{\"voices\":[{{\"voice_id\":\"x1\",\"name\":\"{name}\"}}]}}", Encoding.UTF8, "application/json") };

    [Fact]
    public void Refuses_non_loopback() => Assert.Throws<ArgumentException>(() => new StudioVoice("http://example.com:3900"));

    [Fact]
    public async Task Speaks_with_jarvis_profile()
    {
        var h = new Fake(r => r.RequestUri!.AbsolutePath.EndsWith("/voices") ? Voices("JARVIS") : new HttpResponseMessage(HttpStatusCode.OK) { Content = new ByteArrayContent(new byte[] { 1, 2, 3 }) });
        var s = new StudioVoice(null, h);
        var r = await s.SpeakAsync("Hallo", 70, default);
        Assert.Equal("audio/mpeg", r.Mime);
        Assert.Equal(70, r.Volume);
        Assert.Contains("POST /v1/audio/speech", h.Calls);
    }

    [Fact]
    public async Task Without_profile_is_off()
    {
        var s = new StudioVoice(null, new Fake(_ => Voices("Default")));
        Assert.False(await s.ReadyAsync(default));
        var e = await Assert.ThrowsAsync<RpcException>(() => s.SpeakAsync("Hallo", 80, default));
        Assert.Equal("studio-off", e.Code);
    }

    [Fact]
    public async Task Not_running_is_off()
    {
        var s = new StudioVoice(null, new Fake(_ => throw new HttpRequestException("refused")));
        Assert.False(await s.ReadyAsync(default));
    }

    [Fact]
    public async Task Transcribes_with_local_whisper()
    {
        var h = new Fake(r => r.RequestUri!.AbsolutePath.EndsWith("/voices") ? Voices("JARVIS") : new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent("{\"text\":\"  Starte   Minecraft \"}", Encoding.UTF8, "application/json") });
        var s = new StudioVoice(null, h);
        var text = await s.TranscribeAsync(Convert.ToBase64String(new byte[4000]), "audio/webm", "de", default);
        Assert.Equal("Starte Minecraft", text);
        Assert.Contains("POST /v1/audio/transcriptions", h.Calls);
        Assert.Equal("", await s.TranscribeAsync(Convert.ToBase64String(new byte[10]), "audio/webm", "de", default));
    }
}
