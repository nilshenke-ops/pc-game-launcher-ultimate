using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Text.RegularExpressions;
using MailKit;
using MailKit.Net.Imap;
using MailKit.Security;
using Pgl.Core.Infrastructure;
using Pgl.Core.Platform;
using Pgl.Core.Rpc;

namespace Pgl.Core.Services;

public sealed class MailFile { public List<MailAccount> Accounts { get; set; } = new(); }

/// <summary>A linked mailbox. The password (an app password) is stored protected on the PC and never leaves it.</summary>
public sealed class MailAccount
{
    public string Id { get; set; } = "";
    public string Label { get; set; } = "";
    public string Email { get; set; } = "";
    public string Host { get; set; } = "";
    public string User { get; set; } = "";
    public string PasswordProtected { get; set; } = "";
    public DateTime AddedAt { get; set; } = DateTime.UtcNow;
}

public sealed record MailItem(uint Uid, string From, string Subject, DateTime? Date, bool Unread);
public sealed record MailList(List<MailItem> Items, int Total, int Unread);
public sealed record MailBody(uint Uid, string From, string To, string Subject, DateTime? Date, string Text, bool WasHtml, List<string> Attachments, bool Truncated);

public interface IMailSession : IDisposable
{
    Task<MailList> ListAsync(int count, CancellationToken ct);
    Task<MailBody> ReadAsync(uint uid, CancellationToken ct);
}
public delegate Task<IMailSession> MailConnector(MailAccount account, string password, CancellationToken ct);

/// <summary>
/// E-mail inbox (read only): the PC logs in to the mailbox over IMAP with TLS (port 993) using an app password and shows the newest mails.
/// Nothing is ever sent, moved, deleted or marked as read; HTML mails are shown as plain text and nothing is loaded from the internet
/// (no images, no tracking pixels). The server name must be a public address (never the PC or the home network). Linking and removing
/// needs the PC itself (permission "local"); reading needs the permission "admin" because mails are private.
/// </summary>
public sealed class MailService
{
    public const int MaxAccounts = 5, MaxBodyChars = 60_000;
    public static readonly (string Name, string Host, string Hint)[] Presets =
    {
        ("GMX", "imap.gmx.net", "In GMX unter Einstellungen → POP3/IMAP den Zugriff erlauben; bei aktiver Zwei-Faktor-Anmeldung ein Anwendungspasswort anlegen."),
        ("web.de", "imap.web.de", "In web.de unter Einstellungen → POP3/IMAP den Zugriff erlauben; bei Zwei-Faktor ein Anwendungspasswort."),
        ("Gmail", "imap.gmail.com", "Zwei-Faktor-Anmeldung einschalten und unter Google-Konto → Sicherheit ein App-Passwort erzeugen (nicht das normale Passwort)."),
        ("iCloud", "imap.mail.me.com", "Unter appleid.apple.com ein App-spezifisches Passwort erzeugen."),
        ("Yahoo", "imap.mail.yahoo.com", "Unter Kontosicherheit ein App-Passwort erzeugen."),
        ("Outlook / Microsoft", "outlook.office365.com", "Private Outlook.com-Konten erlauben die Anmeldung mit Passwort meist nicht mehr; dann geht es hier nicht."),
    };
    static readonly Regex HostRe = new(@"^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
    static readonly Regex EmailRe = new(@"^[^\s@]{1,100}@[^\s@]{1,150}$", RegexOptions.CultureInvariant);

    readonly JsonStore<MailFile> _store;
    readonly ISecretProtector _secrets;
    readonly IHub _hub;
    readonly MailConnector _connect;

    public MailService(AppPaths paths, IHub hub, ISecretProtector secrets, MailConnector? connector = null)
    {
        _store = new JsonStore<MailFile>(paths.File("mail-accounts.json"));
        _hub = hub; _secrets = secrets; _connect = connector ?? ConnectImapAsync;
    }

    public sealed class Input { public string? Label { get; set; } public string? Email { get; set; } public string? Host { get; set; } public string? User { get; set; } public string? Password { get; set; } }

    public List<object> Accounts() => _store.Get(f => f.Accounts.Select(a => (object)new { a.Id, a.Label, a.Email, a.Host, a.AddedAt }).ToList());

    public static string? ValidateHost(string? host)
    {
        host = host?.Trim().ToLowerInvariant();
        if (string.IsNullOrEmpty(host)) return "Der Server (IMAP-Adresse) fehlt.";
        if (IPAddress.TryParse(host.Trim('[', ']'), out _)) return "Bitte den Servernamen angeben, keine IP-Adresse (z. B. imap.gmx.net).";
        if (!HostRe.IsMatch(host) || host.EndsWith(".local") || host.EndsWith(".localhost") || host.EndsWith(".internal") || host.EndsWith(".lan") || host.EndsWith(".home"))
            return "Der Servername ist ungültig oder zeigt nicht ins Internet (z. B. imap.gmx.net).";
        return null;
    }

    public async Task<object> AddAsync(Input i, CancellationToken ct = default)
    {
        var email = (i.Email ?? "").Trim(); var host = (i.Host ?? "").Trim().ToLowerInvariant(); var pw = i.Password ?? "";
        if (!EmailRe.IsMatch(email)) throw new RpcException("invalid-params", "Die E-Mail-Adresse ist ungültig.");
        if (ValidateHost(host) is { } he) throw new RpcException("invalid-params", he);
        if (pw.Length is 0 or > 200 || pw.Any(char.IsControl)) throw new RpcException("invalid-params", "Das Passwort fehlt oder ist ungültig.");
        if (_store.Get(f => f.Accounts.Count) >= MaxAccounts) throw new RpcException("invalid-params", $"Es sind höchstens {MaxAccounts} Postfächer möglich.");
        var acc = new MailAccount { Id = Guid.NewGuid().ToString("N")[..12], Email = email, Host = host, User = string.IsNullOrWhiteSpace(i.User) ? email : i.User.Trim()[..Math.Min(i.User.Trim().Length, 150)],
            Label = string.IsNullOrWhiteSpace(i.Label) ? email : i.Label.Trim()[..Math.Min(i.Label.Trim().Length, 40)] };
        // One real login before anything is stored – a wrong password or server is reported right away.
        await WithSession(acc, pw, ct, async s => await s.ListAsync(1, ct));
        acc.PasswordProtected = _secrets.Protect(pw);
        _store.Update(f => f.Accounts.Add(acc));
        _hub.Changed("mail");
        return new { acc.Id, acc.Label, acc.Email, acc.Host, acc.AddedAt };
    }

    public bool Remove(string id)
    {
        var ok = _store.Update(f => f.Accounts.RemoveAll(a => a.Id == id) > 0);
        if (ok) _hub.Changed("mail");
        return ok;
    }

    public async Task<MailList> ListAsync(string id, int count, CancellationToken ct = default)
    {
        var (acc, pw) = Find(id);
        return await WithSession(acc, pw, ct, s => s.ListAsync(Math.Clamp(count, 1, 50), ct));
    }

    public async Task<MailBody> ReadAsync(string id, uint uid, CancellationToken ct = default)
    {
        var (acc, pw) = Find(id);
        return await WithSession(acc, pw, ct, s => s.ReadAsync(uid, ct));
    }

    (MailAccount, string) Find(string id)
    {
        var acc = _store.Get(f => f.Accounts.FirstOrDefault(a => a.Id == id)) ?? throw new RpcException("not-found", "Dieses Postfach gibt es nicht.");
        var pw = _secrets.Unprotect(acc.PasswordProtected) ?? throw new RpcException("invalid-params", "Das gespeicherte Passwort lässt sich auf diesem PC nicht lesen – bitte das Postfach neu verknüpfen.");
        return (acc, pw);
    }

    async Task<T> WithSession<T>(MailAccount acc, string pw, CancellationToken ct, Func<IMailSession, Task<T>> work)
    {
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct); cts.CancelAfter(TimeSpan.FromSeconds(30));
        try
        {
            using var s = await _connect(acc, pw, cts.Token);
            return await work(s);
        }
        catch (RpcException) { throw; }
        catch (OperationCanceledException) { throw new RpcException("unavailable", "Der Mail-Server antwortet nicht (Zeitüberschreitung)."); }
        catch (AuthenticationException) { throw new RpcException("invalid-params", "Anmeldung abgelehnt. Bei GMX, web.de, Gmail, iCloud und Yahoo brauchst du meist ein App-/Anwendungspasswort und freigeschalteten IMAP-Zugriff."); }
        catch (Exception ex) when (ex is IOException or SocketException or SslHandshakeException or ProtocolException or ServiceNotConnectedException or ServiceNotAuthenticatedException or ImapCommandException or InvalidOperationException)
        {
            Log.Warn("mail", $"Verbindung zu {acc.Host} fehlgeschlagen: {ex.GetType().Name}");
            throw new RpcException("unavailable", ex is SslHandshakeException ? "Die sichere Verbindung zum Mail-Server konnte nicht aufgebaut werden (Zertifikat)." : "Der Mail-Server ist nicht erreichbar oder hat die Anfrage abgelehnt.");
        }
    }

    // ------------------------------------------------------------------ real IMAP (MailKit)

    static async Task<IMailSession> ConnectImapAsync(MailAccount acc, string password, CancellationToken ct)
    {
        var addrs = await Dns.GetHostAddressesAsync(acc.Host, ct);
        if (addrs.Length == 0 || addrs.Any(OwnGamesService.IsPrivate)) throw new RpcException("invalid-params", "Der Server zeigt auf den eigenen PC oder das Heimnetz und wird nicht verwendet.");
        var sock = new Socket(addrs[0].AddressFamily, SocketType.Stream, ProtocolType.Tcp) { NoDelay = true };
        ImapClient? client = null;
        try
        {
            await sock.ConnectAsync(new IPEndPoint(addrs[0], 993), ct);
            client = new ImapClient { Timeout = 20_000 };
            await client.ConnectAsync(sock, acc.Host, 993, SecureSocketOptions.SslOnConnect, ct);
            await client.AuthenticateAsync(acc.User, password, ct);
            return new ImapSession(client);
        }
        catch { client?.Dispose(); sock.Dispose(); throw; }
    }

    sealed class ImapSession(ImapClient client) : IMailSession
    {
        public async Task<MailList> ListAsync(int count, CancellationToken ct)
        {
            var inbox = client.Inbox;
            await inbox.OpenAsync(FolderAccess.ReadOnly, ct);                    // read only: reading never marks anything as seen
            var total = inbox.Count; var unread = inbox.Unread;
            var items = new List<MailItem>();
            if (total > 0)
            {
                var sums = await inbox.FetchAsync(Math.Max(0, total - count), -1, MessageSummaryItems.Envelope | MessageSummaryItems.Flags | MessageSummaryItems.UniqueId, ct);
                foreach (var m in sums.OrderByDescending(x => x.Index))
                    items.Add(new MailItem(m.UniqueId.Id, Clean(m.Envelope?.From?.ToString() ?? "", 150), Clean(m.Envelope?.Subject ?? "", 300), m.Envelope?.Date?.UtcDateTime, !(m.Flags?.HasFlag(MessageFlags.Seen) ?? false)));
            }
            return new MailList(items, total, unread);
        }

        public async Task<MailBody> ReadAsync(uint uid, CancellationToken ct)
        {
            var inbox = client.Inbox;
            await inbox.OpenAsync(FolderAccess.ReadOnly, ct);
            var msg = await inbox.GetMessageAsync(new UniqueId(uid), ct);
            var wasHtml = string.IsNullOrWhiteSpace(msg.TextBody) && !string.IsNullOrWhiteSpace(msg.HtmlBody);
            var text = wasHtml ? HtmlToText(msg.HtmlBody) : msg.TextBody ?? "";
            var trunc = text.Length > MaxBodyChars; if (trunc) text = text[..MaxBodyChars];
            var atts = msg.Attachments.Select(a => Clean((a as MimeKit.MimePart)?.FileName ?? a.ContentType?.MimeType ?? "Anhang", 120)).Take(30).ToList();
            return new MailBody(uid, Clean(msg.From.ToString(), 150), Clean(msg.To.ToString(), 300), Clean(msg.Subject ?? "", 300), msg.Date == DateTimeOffset.MinValue ? null : msg.Date.UtcDateTime, text, wasHtml, atts, trunc);
        }

        public void Dispose() { try { client.Disconnect(true); } catch { } client.Dispose(); }
    }

    static string Clean(string s, int max) { s = new string(s.Where(c => !char.IsControl(c) || c == ' ').ToArray()).Trim(); return s.Length > max ? s[..max] : s; }

    /// <summary>Plain text from an HTML mail: scripts, styles and tags are dropped, nothing is fetched.</summary>
    public static string HtmlToText(string? html)
    {
        if (string.IsNullOrEmpty(html)) return "";
        var t = Regex.Replace(html, @"<(script|style|head)\b[^>]*>.*?</\1\s*>", " ", RegexOptions.IgnoreCase | RegexOptions.Singleline | RegexOptions.CultureInvariant, TimeSpan.FromSeconds(2));
        t = Regex.Replace(t, @"<(br|/p|/div|/tr|/li|/h[1-6])\b[^>]*>", "\n", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TimeSpan.FromSeconds(2));
        t = Regex.Replace(t, @"<[^>]*>", "", RegexOptions.CultureInvariant, TimeSpan.FromSeconds(2));
        t = WebUtility.HtmlDecode(t).Replace(' ', ' ');
        t = Regex.Replace(t, @"[ \t]+", " ", RegexOptions.CultureInvariant); t = Regex.Replace(t, @"\s*\n\s*(\n\s*)+", "\n\n", RegexOptions.CultureInvariant);
        return t.Trim();
    }
}
