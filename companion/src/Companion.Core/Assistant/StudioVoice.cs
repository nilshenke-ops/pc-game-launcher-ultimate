using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;
using Pgl.Core.Rpc;

namespace Pgl.Core.Assistant;

/// <summary>
/// JARVIS' own voice from VoiceStudio running on this PC (OmniVoice, profile "JARVIS": an original designed voice, no real person).
/// Everything stays on the PC: only loopback is ever called, no key, no cost, no monthly cap. When VoiceStudio is not running
/// the devices fall back to the trained on-device JARVIS voice (Piper), so JARVIS keeps the same voice with the PC off.
/// </summary>
public sealed class StudioVoice
{
    public const string DefaultBase = "http://127.0.0.1:3900";
    public const string ProfileName = "JARVIS";
    public const int MaxTextChars = 600, MaxAudioBytes = 3_000_000;

    readonly HttpClient _http;
    readonly string _base;
    readonly Func<DateTime> _now;
    (DateTime at, bool ok)? _probe;

    public StudioVoice(string? baseUrl = null, HttpMessageHandler? handler = null, Func<DateTime>? now = null)
    {
        var b = (baseUrl ?? DefaultBase).TrimEnd('/');
        if (!Uri.TryCreate(b, UriKind.Absolute, out var u) || !u.IsLoopback) throw new ArgumentException("VoiceStudio is only reached on this PC (loopback).");
        _base = b;
        _http = handler == null ? new HttpClient() : new HttpClient(handler);
        _http.Timeout = TimeSpan.FromSeconds(90);
        _now = now ?? (() => DateTime.UtcNow);
    }

    /// <summary>Is VoiceStudio running with the JARVIS profile? Cached for 30 s so speaking never waits on it twice.</summary>
    public async Task<bool> ReadyAsync(CancellationToken ct)
    {
        if (_probe is { } p && _now() - p.at < TimeSpan.FromSeconds(30)) return p.ok;
        var ok = false;
        try
        {
            using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
            cts.CancelAfter(TimeSpan.FromSeconds(3));
            using var res = await _http.GetAsync(_base + "/elevenlabs/v1/voices", cts.Token);
            if (res.IsSuccessStatusCode)
            {
                using var doc = JsonDocument.Parse(await res.Content.ReadAsStringAsync(cts.Token));
                ok = doc.RootElement.TryGetProperty("voices", out var arr) && arr.ValueKind == JsonValueKind.Array
                     && arr.EnumerateArray().Any(v => v.TryGetProperty("name", out var n) && string.Equals(n.GetString(), ProfileName, StringComparison.OrdinalIgnoreCase));
            }
        }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException or JsonException) { }
        var was = _probe?.ok ?? false;
        _probe = (_now(), ok);
        if (ok && !was && !_warmed) { _warmed = true; _ = Task.Run(WarmUpAsync); }
        return ok;
    }

    bool _warmed;

    /// <summary>Loads Whisper once in the background as soon as VoiceStudio is seen, so the first spoken question is not the one that waits minutes.</summary>
    async Task WarmUpAsync()
    {
        try
        {
            using var form = new MultipartFormDataContent
            {
                { new StringContent("whisper-1"), "model" },
                { new StringContent("de"), "language" },
                { new ByteArrayContent(SilentWav()), "file", "warmup.wav" },
            };
            using var cts = new CancellationTokenSource(TimeSpan.FromMinutes(6));
            using var res = await _http.PostAsync(_base + "/v1/audio/transcriptions", form, cts.Token);
        }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException) { _warmed = false; }
    }

    static byte[] SilentWav()
    {
        const int rate = 16000, samples = rate;
        using var ms = new MemoryStream();
        using var w = new BinaryWriter(ms);
        w.Write("RIFF"u8); w.Write(36 + samples * 2); w.Write("WAVE"u8);
        w.Write("fmt "u8); w.Write(16); w.Write((short)1); w.Write((short)1); w.Write(rate); w.Write(rate * 2); w.Write((short)2); w.Write((short)16);
        w.Write("data"u8); w.Write(samples * 2); w.Write(new byte[samples * 2]);
        w.Flush();
        return ms.ToArray();
    }

    public async Task<object> StatusAsync(CancellationToken ct) { var ok = await ReadyAsync(ct); return new { ready = ok, stt = ok, profile = ProfileName }; }

    public const int MaxAudioInBytes = 3_000_000;

    /// <summary>Speech → text with VoiceStudio's local Whisper large-v3 on this PC's GPU. Nothing leaves the PC, no key, no monthly cap.</summary>
    public async Task<string> TranscribeAsync(string? base64, string? mime, string? lang, CancellationToken ct)
    {
        if (string.IsNullOrEmpty(base64)) throw new RpcException("invalid-params", "Keine Aufnahme.");
        byte[] audio;
        try { audio = Convert.FromBase64String(base64); } catch (FormatException) { throw new RpcException("invalid-params", "Die Aufnahme ist beschädigt."); }
        if (audio.Length < 1500) return "";
        if (audio.Length > MaxAudioInBytes) throw new RpcException("invalid-params", "Die Aufnahme ist zu lang.");
        if (!await ReadyAsync(ct)) throw new RpcException("studio-off", "VoiceStudio läuft nicht.");
        var ext = mime != null && mime.Contains("mp4") ? "mp4" : mime != null && mime.Contains("ogg") ? "ogg" : mime != null && mime.Contains("wav") ? "wav" : "webm";
        using var form = new MultipartFormDataContent
        {
            { new StringContent("whisper-1"), "model" },
            { new StringContent(lang != null && lang.StartsWith("en", StringComparison.OrdinalIgnoreCase) ? "en" : "de"), "language" },
            { new StringContent("json"), "response_format" },
            { new StringContent("0"), "temperature" },
            { new StringContent("JARVIS, Nexus, Steam, Discord, Minecraft, Fortnite, Spielzeit, Lautstärke."), "prompt" },
            { new ByteArrayContent(audio), "file", $"sprache.{ext}" },
        };
        HttpResponseMessage res;
        try { res = await _http.PostAsync(_base + "/v1/audio/transcriptions", form, ct); }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException) { _probe = null; throw new RpcException("studio-off", "VoiceStudio antwortet nicht."); }
        using (res)
        {
            if (!res.IsSuccessStatusCode) throw new RpcException("studio-off", $"VoiceStudio-Spracherkennung meldet einen Fehler (HTTP {(int)res.StatusCode}).");
            using var doc = JsonDocument.Parse(await res.Content.ReadAsStringAsync(ct));
            var text = doc.RootElement.TryGetProperty("text", out var t) && t.ValueKind == JsonValueKind.String ? t.GetString() ?? "" : "";
            text = Regex.Replace(text, @"\s+", " ").Trim();
            return text[..Math.Min(600, text.Length)];
        }
    }

    /// <summary>Text → MP3 with the JARVIS profile. Throws "studio-off" when VoiceStudio is not running, so the device uses its own voice.</summary>
    public async Task<VoiceService.Speech> SpeakAsync(string? text, int volume, CancellationToken ct)
    {
        var clean = Regex.Replace(text ?? "", @"[\u0000-\u0008\u000B\u000C\u000E-\u001F]", "").Trim();
        if (clean.Length == 0) throw new RpcException("invalid-params", "Kein Text zum Vorlesen.");
        if (clean.Length > MaxTextChars) throw new RpcException("invalid-params", $"Der Text ist zu lang (höchstens {MaxTextChars} Zeichen).");
        if (!await ReadyAsync(ct)) throw new RpcException("studio-off", "VoiceStudio läuft nicht oder hat kein Profil „JARVIS“.");
        HttpResponseMessage res;
        try
        {
            res = await _http.PostAsJsonAsync(_base + "/v1/audio/speech",
                new { model = "omnivoice", input = clean, voice = ProfileName, language = "de", response_format = "mp3", num_step = 16 }, ct);
        }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException)
        {
            _probe = null;
            throw new RpcException("studio-off", "VoiceStudio antwortet nicht.");
        }
        using (res)
        {
            if (!res.IsSuccessStatusCode) { _probe = null; throw new RpcException("studio-off", $"VoiceStudio meldet einen Fehler (HTTP {(int)res.StatusCode})."); }
            var bytes = await res.Content.ReadAsByteArrayAsync(ct);
            if (bytes.Length == 0 || bytes.Length > MaxAudioBytes) throw new RpcException("studio-off", "VoiceStudio hat keine brauchbare Sprachausgabe geliefert.");
            return new VoiceService.Speech(Convert.ToBase64String(bytes), "audio/mpeg", clean.Length, Math.Clamp(volume, 0, 100));
        }
    }
}
