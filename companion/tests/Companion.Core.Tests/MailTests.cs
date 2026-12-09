using System.Text.Json;
using MailKit.Security;
using Pgl.Core.Infrastructure;
using Pgl.Core.Platform;
using Pgl.Core.Rpc;
using Pgl.Core.Services;
using Xunit;

namespace Pgl.Core.Tests;

public class MailTests
{
    sealed class Hub : IHub
    {
        public int Changes;
        public void Broadcast(string ev, object? data, string permission = Security.Permissions.View) { if (ev == "changed") Changes++; }
        public void SendTo(RpcSession session, string ev, object? data) { }
        public void BroadcastTo(Func<RpcSession, bool> filter, string ev, object? data) { }
    }
    sealed class Session(Func<uint, MailBody>? read = null) : IMailSession
    {
        public Task<MailList> ListAsync(int count, CancellationToken ct) => Task.FromResult(new MailList(new() { new MailItem(7, "Anna <a@x.de>", "Hallo", new DateTime(2026, 12, 8, 10, 0, 0, DateTimeKind.Utc), true) }, 1, 1));
        public Task<MailBody> ReadAsync(uint uid, CancellationToken ct) => Task.FromResult(read?.Invoke(uid) ?? new MailBody(uid, "Anna", "Ich", "Hallo", null, "Text", false, new(), false));
        public void Dispose() { }
    }
    static (MailService svc, Hub hub, TempDir dir, List<string> pws) Make(Func<MailAccount, string, Task<IMailSession>>? connect = null)
    {
        var dir = new TempDir(); var hub = new Hub(); var pws = new List<string>();
        var svc = new MailService(new AppPaths(Path.Combine(dir.Path, "data")), hub, new PlainSecretProtector(),
            (a, pw, ct) => { pws.Add(pw); return connect?.Invoke(a, pw) ?? Task.FromResult<IMailSession>(new Session()); });
        return (svc, hub, dir, pws);
    }
    static MailService.Input In(string host = "imap.gmx.net", string pw = "geheim-123") => new() { Email = "me@gmx.net", Host = host, Password = pw };

    [Fact]
    public async Task Linking_logs_in_once_stores_the_password_protected_and_never_lists_it()
    {
        var (svc, hub, dir, pws) = Make(); using var _ = dir;
        await svc.AddAsync(In());
        Assert.Equal(new[] { "geheim-123" }, pws);
        Assert.Equal(1, hub.Changes);
        var json = JsonSerializer.Serialize(svc.Accounts(), Json.Options);
        Assert.DoesNotContain("geheim-123", json); Assert.DoesNotContain("assword", json);
        Assert.Contains("me@gmx.net", json);
    }

    [Theory]
    [InlineData("192.168.1.5")] [InlineData("localhost")] [InlineData("mail.local")] [InlineData("nas.home")] [InlineData("127.0.0.1")] [InlineData("imap.gmx.net/evil")] [InlineData("")] [InlineData("http://imap.gmx.net")]
    public async Task Servers_in_the_home_network_or_with_odd_names_are_refused_before_any_connection(string host)
    {
        var (svc, _, dir, pws) = Make(); using var _d = dir;
        await Assert.ThrowsAsync<RpcException>(() => svc.AddAsync(In(host)));
        Assert.Empty(pws);
    }

    [Fact]
    public async Task A_failed_login_stores_nothing_and_the_message_never_contains_the_password()
    {
        var (svc, _, dir, _) = Make((a, pw) => throw new AuthenticationException("bad geheim-123")); using var _d = dir;
        var ex = await Assert.ThrowsAsync<RpcException>(() => svc.AddAsync(In()));
        Assert.DoesNotContain("geheim-123", ex.Message); Assert.Contains("App", ex.Message);
        Assert.Empty(svc.Accounts());
    }

    [Fact]
    public async Task At_most_five_mailboxes_and_bad_input_is_refused()
    {
        var (svc, _, dir, _) = Make(); using var _d = dir;
        for (var i = 0; i < MailService.MaxAccounts; i++) await svc.AddAsync(In());
        await Assert.ThrowsAsync<RpcException>(() => svc.AddAsync(In()));
        var (s2, _, d2, _) = Make(); using var _d2 = d2;
        await Assert.ThrowsAsync<RpcException>(() => s2.AddAsync(new() { Email = "kein-at", Host = "imap.gmx.net", Password = "x" }));
        await Assert.ThrowsAsync<RpcException>(() => s2.AddAsync(In(pw: "")));
    }

    [Fact]
    public async Task Listing_reading_and_removing_work_through_the_stored_login()
    {
        var (svc, _, dir, pws) = Make(); using var _d = dir;
        var id = (string)svc.Accounts().Count.ToString(); _ = id;
        await svc.AddAsync(In());
        var accId = JsonSerializer.SerializeToElement(svc.Accounts()[0], Json.Options).GetProperty("id").GetString()!;
        var list = await svc.ListAsync(accId, 25);
        Assert.Single(list.Items); Assert.Equal("Hallo", list.Items[0].Subject);
        Assert.Equal("Text", (await svc.ReadAsync(accId, 7)).Text);
        Assert.Equal("geheim-123", pws[^1]);
        Assert.True(svc.Remove(accId)); Assert.False(svc.Remove(accId)); Assert.Empty(svc.Accounts());
        await Assert.ThrowsAsync<RpcException>(() => svc.ListAsync(accId, 5));
    }

    [Fact]
    public void Html_mails_become_plain_text_without_scripts_styles_tags_or_remote_content()
    {
        var t = MailService.HtmlToText("<html><head><style>p{color:red}</style></head><body><script>alert(1)</script><p>Hallo&nbsp;<b>Welt</b> &amp; Co</p><img src=\"https://tracker.example/p.gif\"><div>Zeile 2<br>Zeile 3</div></body></html>");
        Assert.DoesNotContain("<", t); Assert.DoesNotContain("alert", t); Assert.DoesNotContain("color", t); Assert.DoesNotContain("tracker", t);
        Assert.Contains("Hallo Welt & Co", t); Assert.Contains("Zeile 2\nZeile 3", t);
    }

    [Fact] public void Presets_point_to_public_imap_servers() { foreach (var p in MailService.Presets) Assert.Null(MailService.ValidateHost(p.Host)); }
}
