using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Security;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using Pgl.Core.Rpc;

namespace Pgl.Core.Services;

/// <summary>
/// Sets up "PC einschalten" at the FRITZ!Box of the home network, from this PC: finds the box, signs in once with the password the user typed, lets
/// the box create its own small access just for this app (official TR-064 action RegisterApp – it can be removed in the box under "Apps" at any
/// time) and reads the MyFRITZ address. The user's own password is used only for this moment: never stored, never sent anywhere but to the box
/// itself, and only over its encrypted port.
/// </summary>
public sealed class FritzBox
{
    /// <summary>What the cloud service needs to reach the box – the new access, never the user's own one.</summary>
    public sealed record Access(string host, int port, string fbUser, string fbPass, string mac);
    /// <summary>state: "ok", "user" (name needed), "email" (MyFRITZ is off, an e-mail address is needed) or "mail-sent" (confirm the e-mail, then again).</summary>
    public sealed record Result(string state, string message, Access? access = null, bool certificateReady = true, IReadOnlyList<string>? users = null);

    sealed class Refused(int http, string code) : Exception { public int Http => http; public string Code => code; }

    readonly Func<IEnumerable<string>> _hosts;
    readonly int _port;
    readonly bool _plain;
    readonly TimeSpan _pause;

    public FritzBox() : this(Candidates, 49000, false, TimeSpan.FromSeconds(1.5)) { }
    /// <summary>For tests: a box at a given address without its encrypted port.</summary>
    internal FritzBox(Func<IEnumerable<string>> hosts, int port, bool plain, TimeSpan pause) { _hosts = hosts; _port = port; _plain = plain; _pause = pause; }

    /// <summary>Where a box can be: the gateways of this PC and the usual addresses. Only addresses of the home network are ever asked.</summary>
    static IEnumerable<string> Candidates()
    {
        var list = new List<string>();
        try
        {
            foreach (var n in NetworkInterface.GetAllNetworkInterfaces())
                if (n.OperationalStatus == OperationalStatus.Up)
                    list.AddRange(n.GetIPProperties().GatewayAddresses.Where(g => g.Address.AddressFamily == AddressFamily.InterNetwork).Select(g => g.Address.ToString()));
        }
        catch { /* the usual addresses below */ }
        try { list.AddRange(Dns.GetHostAddresses("fritz.box").Where(a => a.AddressFamily == AddressFamily.InterNetwork).Select(a => a.ToString())); } catch { /* no such name */ }
        list.Add("192.168.178.1");
        return list.Where(IsHome).Distinct();
    }
    internal static bool IsHome(string ip)
    {
        if (!IPAddress.TryParse(ip, out var a) || a.AddressFamily != AddressFamily.InterNetwork) return false;
        var b = a.GetAddressBytes();
        return b[0] == 10 || (b[0] == 172 && b[1] is >= 16 and < 32) || (b[0] == 192 && b[1] == 168);
    }

    static HttpClient Client(NetworkCredential? login)
    {
        // The box signs its certificate itself; the address is one of the home network (see Candidates).
        var h = new SocketsHttpHandler { AllowAutoRedirect = false, UseProxy = false, Credentials = login, ConnectTimeout = TimeSpan.FromSeconds(4) };
        h.SslOptions.RemoteCertificateValidationCallback = (_, _, _, _) => true;
        return new HttpClient(h) { Timeout = TimeSpan.FromSeconds(20) };
    }

    static async Task<string> Call(HttpClient http, string root, string path, string service, string action, params (string name, string value)[] args)
    {
        var xml = "<?xml version=\"1.0\" encoding=\"utf-8\"?><s:Envelope xmlns:s=\"http://schemas.xmlsoap.org/soap/envelope/\" s:encodingStyle=\"http://schemas.xmlsoap.org/soap/encoding/\"><s:Body><u:" + action + " xmlns:u=\"" + service + "\">"
            + string.Concat(args.Select(a => $"<{a.name}>{SecurityElement.Escape(a.value)}</{a.name}>")) + "</u:" + action + "></s:Body></s:Envelope>";
        using var req = new HttpRequestMessage(HttpMethod.Post, root + path) { Content = new StringContent(xml, Encoding.UTF8, "text/xml") };
        req.Headers.TryAddWithoutValidation("SOAPAction", $"\"{service}#{action}\"");
        using var res = await http.SendAsync(req);
        var text = await res.Content.ReadAsStringAsync();
        return res.IsSuccessStatusCode ? text : throw new Refused((int)res.StatusCode, Tag(text, "errorCode"));
    }
    internal static string Tag(string xml, string name)
    {
        var m = Regex.Match(xml, "<" + Regex.Escape(name) + ">([^<]*)</");
        return m.Success ? WebUtility.HtmlDecode(m.Groups[1].Value).Trim() : "";
    }

    const string Info = "urn:dslforum-org:service:DeviceInfo:1", Security = "urn:dslforum-org:service:LANConfigSecurity:1", Hosts = "urn:dslforum-org:service:Hosts:1",
        Remote = "urn:dslforum-org:service:X_AVM-DE_RemoteAccess:1", MyFritz = "urn:dslforum-org:service:X_AVM-DE_MyFritz:1", Apps = "urn:dslforum-org:service:X_AVM-DE_AppSetup:1";

    async Task<string?> Find(HttpClient http)
    {
        // All at once; the first real answer wins.
        var tasks = _hosts().Select(async h =>
        {
            try
            {
                using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(4));
                var text = await http.GetStringAsync($"http://{h}:{_port}/tr64desc.xml", cts.Token);
                return text.Contains("InternetGatewayDevice") && text.Contains("FRITZ!", StringComparison.OrdinalIgnoreCase) ? h : null;
            }
            catch { return null; }
        }).ToList();
        while (tasks.Count > 0) { var t = await Task.WhenAny(tasks); tasks.Remove(t); if (await t is { } hit) return hit; }
        return null;
    }

    public async Task<Result> SetupAsync(string? user, string password, string? email, string mac, string appId)
    {
        using var open = Client(null);
        var host = await Find(open) ?? throw new RpcException("fritz-missing", "Im Heimnetz wurde keine FRITZ!Box gefunden. Hängt der PC an der FRITZ!Box, und ist dort unter Heimnetz → Netzwerk → Netzwerkeinstellungen „Zugriff für Anwendungen zulassen“ eingeschaltet?");
        var root = $"http://{host}:{_port}";
        try
        {
            if (!_plain)
            {
                var sec = Tag(await Call(open, root, "/upnp/control/deviceinfo", Info, "GetSecurityPort"), "NewSecurityPort");
                root = $"https://{host}:{(int.TryParse(sec, out var sp) && sp is > 0 and < 65536 ? sp : 49443)}";
            }
            if (string.IsNullOrWhiteSpace(user))
            {
                var names = await Users(open, root);
                if (names.Count == 0) return new("user", "Bitte auch den Benutzernamen der FRITZ!Box eintragen (steht auf ihrer Anmeldeseite).");
                user = names[0];
            }
            using var me = Client(new NetworkCredential(user.Trim(), password));
            return await Setup(me, root, email, mac, appId);
        }
        catch (Refused e) when (e.Http == 401)
        {
            var names = await Users(open, root);
            return new("user", "Die FRITZ!Box hat Benutzer oder Kennwort nicht angenommen. Bitte prüfen – nach mehreren falschen Versuchen wartet sie von selbst einige Sekunden.", users: names);
        }
        catch (Refused e) when (e.Code is "866" or "867" or "868")
        { throw new RpcException("fritz-confirm", "Die FRITZ!Box verlangt für diesen Schritt eine zusätzliche Bestätigung. Bitte unten „Von Hand eintragen“ nutzen."); }
        catch (Refused e) when (e.Code is "606" or "840" or "838")
        { throw new RpcException("fritz-rights", "Dieser FRITZ!Box-Benutzer darf keine Einstellungen ändern. Bitte den Benutzer nehmen, mit dem du dich an der FRITZ!Box anmeldest."); }
        catch (Refused e) { throw new RpcException("fritz-error", $"Die FRITZ!Box hat abgelehnt ({(e.Code != "" ? "Fehler " + e.Code : "HTTP " + e.Http)})."); }
        catch (Exception e) when (e is HttpRequestException or TaskCanceledException) { throw new RpcException("fritz-error", "Die FRITZ!Box antwortet gerade nicht. Bitte noch einmal versuchen."); }
    }

    /// <summary>The names on the sign-in page of the box, the last used one first.</summary>
    static async Task<List<string>> Users(HttpClient open, string root)
    {
        try
        {
            var list = Tag(await Call(open, root, "/upnp/control/lanconfigsecurity", Security, "X_AVM-DE_GetUserList"), "NewX_AVM-DE_UserList");
            return Regex.Matches(list, "<Username(?<a>[^>]*)>(?<n>[^<]+)</Username>").OrderByDescending(m => m.Groups["a"].Value.Contains("last_user=\"1\"")).Select(m => WebUtility.HtmlDecode(m.Groups["n"].Value)).Take(10).ToList();
        }
        catch (Exception e) when (e is Refused or HttpRequestException or TaskCanceledException) { return new(); }
    }

    async Task<Result> Setup(HttpClient me, string root, string? email, string mac, string appId)
    {
        // 1 the address on the internet
        var my = await Call(me, root, "/upnp/control/x_myfritz", MyFritz, "GetInfo");
        var name = Tag(my, "NewDynDNSName").ToLowerInvariant();
        if (Tag(my, "NewEnabled") != "1" || !Regex.IsMatch(name, @"^[a-z0-9-]+\.myfritz\.(net|link)$"))
        {
            if (Tag(my, "NewEnabled") == "1") return new("mail-sent", "MyFRITZ! ist eingeschaltet, aber noch nicht fertig. Bitte den Link in der E-Mail von MyFRITZ! antippen und dann noch einmal auf „Automatisch einrichten“.");
            if (string.IsNullOrWhiteSpace(email)) return new("email", "MyFRITZ! ist noch aus. Darüber ist die FRITZ!Box von unterwegs erreichbar. Trag deine E-Mail-Adresse ein, dann schalte ich es ein.");
            await Call(me, root, "/upnp/control/x_myfritz", MyFritz, "SetMyFRITZ", ("NewEnabled", "1"), ("NewEmail", email.Trim()));
            return new("mail-sent", "MyFRITZ! ist eingeschaltet. Du bekommst gleich eine E-Mail: Link antippen, dann hier noch einmal auf „Automatisch einrichten“.");
        }

        // 2 an own access for this app, with as few rights as the box accepts – tried out right away (the PC is on, so the signal changes nothing)
        string? appUser = null, appPass = null;
        foreach (var right in new[] { "RO", "RW" })
        {
            appUser = "nexus" + Convert.ToHexString(RandomNumberGenerator.GetBytes(5)).ToLowerInvariant();
            appPass = "Aa1-" + Convert.ToHexString(RandomNumberGenerator.GetBytes(12)).ToLowerInvariant();
            try
            {
                await Call(me, root, "/upnp/control/x_appsetup", Apps, "RegisterApp", ("NewAppId", appId), ("NewAppDisplayName", "Nexus – PC einschalten"), ("NewAppDeviceMAC", ""), ("NewAppUsername", appUser), ("NewAppPassword", appPass),
                    ("NewAppRight", right), ("NewNasRight", "NO"), ("NewPhoneRight", "NO"), ("NewHomeautoRight", "NO"), ("NewAppInternetRights", "1"));
            }
            catch (Refused e) when (e.Code == "841") { /* created; the internet access is switched on below */ }
            catch (Refused e) when (e.Code == "836" && right == "RO") { continue; }
            if (await Works(root, appUser, appPass, mac)) break;
            if (right == "RW") throw new RpcException("fritz-rights", "Der neue Zugang wurde angelegt, aber die FRITZ!Box lässt ihn den PC nicht wecken. Bitte „Von Hand eintragen“ nutzen.");
        }

        // 3 reachable from the internet, with a proper certificate
        var ra = await Call(me, root, "/upnp/control/x_remote", Remote, "GetInfo");
        var port = int.TryParse(Tag(ra, "NewPort"), out var p) ? p : 0;
        if (Tag(ra, "NewEnabled") != "1" || port is < 1 or > 65535)
            port = int.TryParse(Tag(await Call(me, root, "/upnp/control/x_remote", Remote, "SetEnable", ("NewEnabled", "1")), "NewPort"), out p) ? p : 0;
        if (port is < 1 or > 65535) throw new RpcException("fritz-error", "Der Internetzugriff der FRITZ!Box ließ sich nicht einschalten. Bitte in der FRITZ!Box unter Internet → Freigaben → FRITZ!Box-Dienste einschalten und noch einmal versuchen.");
        var ready = Tag(ra, "NewLetsEncryptEnabled") == "1" && Tag(ra, "NewLetsEncryptState") == "valid";
        if (Tag(ra, "NewLetsEncryptEnabled") == "0")
            try { await Call(me, root, "/upnp/control/x_remote", Remote, "SetLetsEncryptEnable", ("NewLetsEncryptEnabled", "1")); } catch (Refused) { /* the cloud test says what is missing */ }
        return new("ok", "Fertig eingerichtet.", new Access(name, port, appUser!, appPass!, mac), ready);
    }

    async Task<bool> Works(string root, string user, string pass, string mac)
    {
        using var app = Client(new NetworkCredential(user, pass));
        for (var i = 0; ; i++)
        {
            try { await Call(app, root, "/upnp/control/hosts", Hosts, "X_AVM-DE_WakeOnLANByMACAddress", ("NewMACAddress", mac)); return true; }
            catch (Refused e) when (e.Http == 401 && i < 4) { await Task.Delay(_pause); }                // the box needs a moment to know its new user
            catch (Refused e) when (e.Code == "714") { throw new RpcException("fritz-unknown-device", "Die FRITZ!Box kennt den LAN-Anschluss dieses PCs noch nicht. Bitte den PC einmal per LAN-Kabel mit der FRITZ!Box verbinden."); }
            catch (Refused) { return false; }
        }
    }
}
