using System.Net;
using System.Text.Json;
using Pgl.Core.Infrastructure;
using Pgl.Core.Assistant;
using Pgl.Core.Platform;
using Pgl.Core.Rpc;
using Xunit;

namespace Pgl.Core.Tests;

public class OpenSourcesTests
{
    sealed class Fake(Func<string, string, string?> answer) : HttpMessageHandler
    {
        public readonly List<(string Url, string Body)> Calls = new();
        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage r, CancellationToken ct)
        {
            var url = r.RequestUri!.AbsoluteUri; var body = r.Content == null ? "" : await r.Content.ReadAsStringAsync(ct);
            lock (Calls) Calls.Add((url, body));
            if (answer(url, body) is not { } text) throw new HttpRequestException("offline");
            if (text == "SLOW") { await Task.Delay(Timeout.Infinite, ct); }
            return new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(text) };
        }
    }

    const string Wiki = "{\"query\":{\"pages\":{\"1\":{\"index\":1,\"title\":\"Eiffelturm\",\"extract\":\"Der Eiffelturm ist ein 330 Meter hoher Eisenfachwerkturm in Paris und das Wahrzeichen der Stadt.\"}}}}";
    static string Js(object o) => JsonSerializer.Serialize(o);

    [Theory]
    [InlineData("Wie hoch ist der Eiffelturm?", true)]
    [InlineData("Was ist der Unterschied zwischen DLSS und FSR?", true)]
    [InlineData("Danke dir, super!", false)]
    [InlineData("Starte Forza Horizon", false)]
    [InlineData("Wie warm ist meine Grafikkarte?", false)]
    [InlineData("12 * 7 + 3", false)]
    [InlineData("Hallo Jarvis", false)]
    public void OnlyKnowledgeQuestionsAreLookedUp(string q, bool worth) => Assert.Equal(worth, OpenSources.Worth(q));

    [Fact]
    public void FollowUpsAreSearchedWithTheQuestionBefore()
    {
        Assert.Equal("Wie hoch ist der Eiffelturm? und wann wurde er gebaut?", OpenSources.WithContext("und wann wurde er gebaut?", "Wie hoch ist der Eiffelturm?"));
        Assert.Equal("Wer hat Minecraft entwickelt?", OpenSources.WithContext("Wer hat Minecraft entwickelt?", "Wie hoch ist der Eiffelturm?"));
    }

    [Fact]
    public async Task ASlowOrBrokenSourceDoesNotHoldTheAnswerUp()
    {
        var fake = new Fake((u, _) => u.Contains("de.wikipedia") ? Wiki : u.Contains("duckduckgo") ? "SLOW" : null);
        var found = await new OpenSources(fake) { Patience = TimeSpan.FromMilliseconds(200) }.AskAsync("Wie hoch ist der Eiffelturm?");
        Assert.Contains("330 Meter", found!.Block); Assert.Equal("Wikipedia (de)", found.Domains);
        Assert.Null(await new OpenSources(new Fake((_, _) => null)).AskAsync("Wie hoch ist der Eiffelturm?"));
    }

    [Fact]
    public async Task EveryKnowledgeQuestionGoesToTheAiWithWhatTheInternetSays()
    {
        using var dir = new TempDir(); await using var s = Fixtures.Services(dir);
        var ai = new Fake((u, _) => u.Contains("/models") ? Js(new { data = new[] { new { id = "llama-3.3-70b", active = true, context_window = 131072 } } })
            : Js(new { id = "x", model = "llama-3.3-70b", choices = new[] { new { index = 0, message = new { role = "assistant", content = "330 Meter." }, finish_reason = "stop" } }, usage = new { prompt_tokens = 9, completion_tokens = 5 } }));
        var web = new Fake((u, _) => u.Contains("wikipedia") ? Wiki : null);
        var paths = new AppPaths(Path.Combine(dir.Path, "o")); var secrets = new GenericPlatform().Secrets;
        var a = new AssistantService(paths, secrets, new NullHub(), new AssistantData(s), freeAi: new FreeAiHub(paths, secrets, ai)) { AlwaysLook = true, Open = new OpenSources(web) };
        a.AiSet("groq", true, "gsk_" + new string('a', 40), true, null, true);
        string Sources(object o) => JsonSerializer.Serialize(JsonSerializer.SerializeToElement(o, Pgl.Core.Infrastructure.Json.Options).GetProperty("reply").GetProperty("sources"));

        Assert.Contains("Wikipedia", Sources(await a.AskAsync("d", "Handy", null, "Wie hoch ist der Eiffelturm in Paris?")));
        Assert.Contains("330 Meter hoher", ai.Calls.Last(c => c.Body.Length > 0).Body);
        // "Nie nachschlagen" on this device: nothing is searched.
        var n = web.Calls.Count;
        Assert.DoesNotContain("Wikipedia", Sources(await a.AskAsync("d", "Handy", null, "Wie alt ist der Kölner Dom?", look: false)));
        Assert.Equal(n, web.Calls.Count);
        // The search key of the account arrives the same way as an AI key.
        a.AiSet("search:tavily", null, "tvly-" + new string('b', 32), null, null, true);
        Assert.Contains("\"keySet\":true", JsonSerializer.Serialize(JsonSerializer.SerializeToElement(a.Status(), Pgl.Core.Infrastructure.Json.Options).GetProperty("search")));
    }
}
