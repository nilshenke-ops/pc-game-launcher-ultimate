using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Pgl.Core.Assistant;

/// <summary>
/// AIs that everybody has without a key or an account, asked when none of the set-up ones answered: first LLM7 (straight from this PC), then "Nexus-KI" – open
/// models on the project's own cloud service (cloud-account-worker/src/ai.js). As little cloud as possible: it is the very last step.
/// Only while keyless services are allowed (the consent for Pollinations). Never a key, never PC data.
/// </summary>
public sealed class ReserveAi
{
    public const string Llm7 = "https://api.llm7.io/v1/chat/completions";
    readonly HttpClient _http; readonly string _nexus;
    DateTime _llm7Until, _nexusUntil;

    public ReserveAi(HttpMessageHandler? handler = null, string? nexus = null)
    {
        _http = handler == null ? new HttpClient() : new HttpClient(handler);
        _http.Timeout = TimeSpan.FromSeconds(35);
        _nexus = nexus ?? (Environment.GetEnvironmentVariable("PGL_NEXUS_AI") is { Length: > 0 } e ? e : Services.PcLinkService.DefaultApi + "/api/ai/chat");
    }

    public sealed record Answer(string Text, string Model, string Label);

    public async Task<Answer?> AskAsync(string system, IReadOnlyList<ChatTurn> history, DateTime now, CancellationToken ct)
    {
        var talk = history.TakeLast(9).Select(t => new { role = t.Role == "user" ? "user" : "assistant", content = t.Text }).ToList<object>();
        if (_llm7Until <= now)
        {
            if (await PostAsync(Llm7, new { model = "default", messages = talk.Prepend(new { role = "system", content = system }), max_tokens = 900 }, true, ct) is { } a) return a with { Label = "Beantwortet von LLM7 – kostenloser Dienst ohne Konto" };
            _llm7Until = now.AddSeconds(60);
        }
        if (_nexusUntil <= now && _nexus != "off")
        {
            if (await PostAsync(_nexus, new { messages = talk }, false, ct) is { } a) return a with { Label = $"Beantwortet von Nexus-KI – kostenlose Reserve ({a.Model})" };
            _nexusUntil = now.AddMinutes(5);
        }
        return null;
    }

    async Task<Answer?> PostAsync(string url, object body, bool anonymous, CancellationToken ct)
    {
        try
        {
            using var req = new HttpRequestMessage(HttpMethod.Post, url) { Content = JsonContent.Create(body) };
            if (anonymous) req.Headers.TryAddWithoutValidation("Authorization", "Bearer unused");      // the service's word for "no account"
            using var res = await _http.SendAsync(req, ct);
            if (!res.IsSuccessStatusCode) return null;
            using var d = JsonDocument.Parse(await res.Content.ReadAsStringAsync(ct));
            var c = d.RootElement.GetProperty("choices")[0].GetProperty("message").GetProperty("content");
            var text = c.ValueKind == JsonValueKind.String ? Regex.Replace(c.GetString()!, @"<think>[\s\S]*?(</think>|$)", "").Replace("**", "").Trim() : "";
            // "Please top up" is a notice, never an answer.
            if (text.Length == 0 || (text.Length < 400 && Regex.IsMatch(text, @"\b(top.?up|insufficient|quota|billing|payment|credits)\b", RegexOptions.IgnoreCase))) return null;
            return new Answer(text, d.RootElement.TryGetProperty("model", out var m) && m.ValueKind == JsonValueKind.String ? m.GetString()! : "", "");
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested) { throw; }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException or JsonException or KeyNotFoundException or InvalidOperationException or IndexOutOfRangeException) { return null; }
    }
}
