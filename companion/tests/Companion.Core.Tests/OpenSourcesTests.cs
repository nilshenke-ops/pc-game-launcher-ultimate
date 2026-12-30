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

    const string Wiki = "{\"query\":{\"search\":[{\"title\":\"Eiffelturm\",\"snippet\":\"\"}],\"pages\":{\"1\":{\"index\":1,\"title\":\"Eiffelturm\",\"extract\":\"Der Eiffelturm ist ein 330 Meter hoher Eisenfachwerkturm in Paris und das Wahrzeichen der Stadt.\"}}}}";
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

    [Theory]
    [InlineData("Wie finde ich Diamanten in Minecraft?", "Minecraft")]
    [InlineData("Welche Waffe ist in Terraria am besten?", "Terraria")]
    [InlineData("Warum rostet Rust?", null)]
    public void TheNamedGameHasItsOwnWiki(string q, string? game) => Assert.Equal(game, OpenSources.GameOf(q));

    [Fact]
    public async Task FittingSourcesAreAskedStraightFromThePc()
    {
        var fake = new Fake((u, _) => u.Contains("frankfurter") ? "{\"date\":\"2026-12-29\",\"rates\":{\"USD\":1.1}}" : u.Contains("de.minecraft.wiki") ? "{\"query\":{\"search\":[{\"title\":\"Diamant\",\"snippet\":\"Diamanten erh\u00e4lt man beim Abbau von <span>Diamanterz</span> tief unten in der Welt.\"}]}}" : null);
        var src = new OpenSources(fake);
        Assert.Contains("20 EUR = 22.00 USD", (await src.AskAsync("Wie viel sind 20 Euro in Dollar?"))!.Block);
        var mc = await src.AskAsync("Wie finde ich Diamanten in Minecraft?");
        Assert.Contains("Diamanterz tief", mc!.Block); Assert.Equal("Minecraft Wiki", mc.Domains);
        Assert.Contains(fake.Calls, c => c.Url.Contains("site=gaming")); Assert.DoesNotContain(fake.Calls, c => c.Url.Contains("workers.dev"));
    }

    [Fact]
    public async Task TheReserveAnswersWhenNobodyElseDoesAndTheCloudComesLast()
    {
        using var dir = new TempDir(); await using var s = Fixtures.Services(dir);
        string Say(string t) => Js(new { model = "m", choices = new[] { new { message = new { content = t } } } });
        var llm7 = true; var net = new Fake((u, _) => u.Contains("llm7") ? llm7 ? Say("Von LLM7.") : null : Say("Von Nexus."));
        var paths = new AppPaths(Path.Combine(dir.Path, "r")); var secrets = new GenericPlatform().Secrets; var now = DateTime.UtcNow;
        var a = new AssistantService(paths, secrets, new NullHub(), new AssistantData(s), freeAi: new FreeAiHub(paths, secrets, new Fake((_, _) => null)), now: () => now) { Reserve = new ReserveAi(net, "https://cloud.test/api/ai/chat") };
        a.AiSet("pollinations", true, null, null, true, true);
        async Task<string> Ask(string q) => JsonSerializer.SerializeToElement(await a.AskAsync("d", "Handy", null, q), Pgl.Core.Infrastructure.Json.Options).GetProperty("reply").GetProperty("text").GetString()!;
        Assert.Contains("Von LLM7.", await Ask("Wie hoch ist der Eiffelturm in Paris?")); Assert.DoesNotContain(net.Calls, c => c.Url.Contains("cloud.test"));
        llm7 = false; Assert.Contains("Von Nexus.", await Ask("Wie alt ist der Kölner Dom eigentlich?")); Assert.DoesNotContain("system", net.Calls.Last().Body);
        // Without the consent for keyless services nothing is asked.
        a.AiSet("pollinations", false, null, null, false, true); var n = net.Calls.Count; await Ask("Wie tief ist der Bodensee an der tiefsten Stelle?"); Assert.Equal(n, net.Calls.Count);
    }

    [Fact]
    public void ThePartOfThePageThatAnswersIsTaken()
    {
        Assert.Equal(new[] { "Diamanten", "Minecraft" }, Retrieve.Terms("Wie finde ich am schnellsten Diamanten in Minecraft?")); Assert.Equal(new[] { "Axolotl" }, Retrieve.Terms("Wie alt wird ein Axolotl?"));
        var page = "Diamanterz ist ein Block.\n" + string.Concat(Enumerable.Repeat("Er sieht türkis aus und wurde früh eingeführt. ", 12)) + "\n== Vorkommen ==\nMan findet Diamanterz am häufigsten auf Höhe -59 über dem Grundgestein.\n== Trivia ==\n" + string.Concat(Enumerable.Repeat("Allerlei Unwichtiges steht hier. ", 20));
        var part = Retrieve.BestParts(page, "Wo finde ich Diamanten?", new[] { "Diamanten" }, 500); Assert.Contains("Höhe -59", part); Assert.DoesNotContain("Unwichtiges", part);
        Assert.Contains("== Fundort ==", Retrieve.PlainHtml("<h2><span>Fundort</span></h2><table><tr><td>x</td></tr></table><p>Tief &amp; dunkel</p>")); Assert.Contains("Tief & dunkel", Retrieve.PlainHtml("<p>Tief &amp; dunkel</p>"));
    }

    [Fact]
    public async Task PercentagesAreCalculatedExactly() => Assert.Contains("17 Prozent von 249,99 = 42,4983", (await new OpenSources(new Fake((_, _) => null)).AskAsync("Was ist 17 Prozent von 249,99 Euro?"))!.Block);

    [Fact]
    public async Task WeatherComesFromTheGermanServiceWhenTheFirstOneIsOverloaded()
    {
        var hours = new[] { 0, 1 }.SelectMany(d => Enumerable.Range(0, 24).Select(h => new { timestamp = $"{DateTime.Now.AddDays(d):yyyy-MM-dd}T{h:00}:00:00+01:00", temperature = d * 10 + h / 4.0, condition = d == 1 && h > 9 ? "rain" : "dry", cloud_cover = 10, precipitation_probability = d == 1 ? 80 : (int?)null, wind_speed = 12 }));
        var fake = new Fake((u, _) => u.Contains("geocoding") ? "{\"results\":[{\"name\":\"L\u00fcneburg\",\"latitude\":53.2,\"longitude\":10.4}]}" : u.Contains("brightsky") ? Js(new { weather = hours }) : null);
        var a = await new WeatherClient(fake).AskAsync("Wie warm wird es morgen in Lüneburg?");
        Assert.Contains("Wetterdienst", a!.Source); Assert.Matches("Morgen .*Regen, 10 bis 16 °C", a.Block);
    }
}
