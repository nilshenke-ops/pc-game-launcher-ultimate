using System.Text.Json;
using Pgl.Core.Hosting;
using Pgl.Core.Infrastructure;
using Pgl.Core.Models;
using Pgl.Core.Platform;
using Pgl.Core.Rpc;
using Pgl.Core.Security;
using Pgl.Core.Services;

namespace Pgl.Core.Api;

/// <summary>Maps every protocol method to a service call. Permissions come from protocol.json (see RpcServer.Register).</summary>
public static class RpcApi
{
    public static void Register(CompanionServices s)
    {
        var rpc = s.Rpc;

        // ------------------------------------------------------------ pairing
        rpc.Register("pairing.create", ctx =>
        {
            // A fresh look for Tailscale/router names in the background – a newly found address reaches the page as "pairing" change.
            if (s.Stable.CheckedAt is not { } at || DateTime.UtcNow - at > TimeSpan.FromSeconds(30)) _ = s.Stable.RefreshAsync();
            var (code, expires) = s.Pairing.CreateCode();
            return new { code, expiresAt = expires, urls = PairingUrls(s, code), pcAddress = PcAddress(s), addresses = DeviceAddresses(s) };
        });
        rpc.Register("pairing.cancel", ctx => { s.Pairing.CancelCode(); return true; });
        // Can a phone in the home network reach the companion at all? (Windows firewall, public network.)
        rpc.Register("network.access", ctx => s.Platform.NetworkAccess.Check(s.Web.Port));
        rpc.Register("network.allowLan", ctx =>
        {
            var error = s.Platform.NetworkAccess.RequestFix(s.Web.Port, ctx.Bool("makePrivate"));
            if (error != null) throw new RpcException("unavailable", error);
            return new { started = true };
        });
        rpc.Register("pairing.pending", ctx =>
        {
            if (s.Stable.CheckedAt is not { } at || DateTime.UtcNow - at > TimeSpan.FromSeconds(30)) _ = s.Stable.RefreshAsync();
            var active = s.Pairing.ActiveCode();
            return new
            {
                code = active?.code,
                expiresAt = active?.expiresAt,
                urls = active == null ? null : PairingUrls(s, active.Value.code),
                pcAddress = PcAddress(s),
                addresses = DeviceAddresses(s),
                pending = s.Pairing.Pending().Select(p => new { requestId = p.RequestId, deviceName = p.DeviceName, platform = p.Platform, ip = p.Ip, createdAt = p.CreatedAt }),
            };
        });
        rpc.Register("pairing.decide", ctx =>
        {
            var perms = ctx.Params.TryGetProperty("permissions", out var pe) && pe.ValueKind == JsonValueKind.Array
                ? pe.EnumerateArray().Select(x => x.GetString() ?? "").ToList() : null;
            if (ctx.Bool("approve") && s.Devices.Full) throw DeviceLimit();
            var p = s.Pairing.Decide(ctx.Str("requestId", 64), ctx.Bool("approve"), perms)
                ?? throw new RpcException("not-found", "Anfrage ist abgelaufen oder wurde bereits entschieden.");
            return new { approved = p.Approved, deviceId = p.DeviceId };
        });
        rpc.Register("pairing.request", ctx =>
        {
            var (error, pending, claim, retry) = s.Pairing.Request(ctx.Str("code", 20), ctx.Str("deviceName", 60, false), ctx.Str("platform", 60, false), ctx.Session.Channel.RemoteIp, ctx.Session.Channel.Id);
            if (error == PairingError.None) return new { state = "awaiting-confirmation", requestId = pending!.RequestId, claimSecret = claim };
            throw error switch
            {
                PairingError.RateLimited => new RpcException("rate-limited", $"Zu viele Versuche. Bitte in {Math.Max(1, (int)Math.Ceiling(retry.TotalMinutes))} Minute(n) erneut versuchen."),
                PairingError.DeviceLimit => DeviceLimit(),
                PairingError.NoActiveCode => new RpcException("no-code", "Am PC ist kein Kopplungscode aktiv. Bitte im Companion „Neuen Code erzeugen“ klicken."),
                PairingError.Expired => new RpcException("code-expired", "Der Code ist abgelaufen. Bitte am PC einen neuen Code erzeugen."),
                PairingError.Locked => new RpcException("code-locked", "Zu viele falsche Eingaben – der Code wurde gesperrt. Bitte am PC einen neuen Code erzeugen."),
                _ => new RpcException("code-invalid", "Code ist ungültig. Bitte genau so eingeben, wie er am PC angezeigt wird."),
            };
        });
        rpc.Register("pairing.claim", ctx =>
        {
            var (state, token, deviceId) = s.Pairing.Claim(ctx.Str("requestId", 64), ctx.Str("claimSecret", 100), ctx.Session.Channel.Id);
            return new { state, token, deviceId };
        });

        // Transfer an existing pairing to a further access of the same person (home-screen app, fixed address, website).
        rpc.Register("devices.handoff", ctx =>
        {
            var dev = ctx.Session.Device ?? throw new RpcException("not-device", "Am PC selbst ist keine Übertragung nötig – dort ist die App immer angemeldet.");
            var (code, expires) = s.Pairing.CreateHandoff(dev.Id);
            return new { code, expiresAt = expires, addresses = DeviceAddresses(s) };
        });
        rpc.Register("pairing.handoff", ctx =>
        {
            var (error, device, token, retry) = s.Pairing.RedeemHandoff(ctx.Str("code", 64), ctx.Str("deviceName", 60, false), ctx.Str("platform", 60, false), ctx.Session.Channel.RemoteIp);
            if (error == PairingError.None) return new { deviceId = device!.Id, token, name = device.Name };
            throw error == PairingError.RateLimited
                ? new RpcException("rate-limited", $"Zu viele Versuche. Bitte in {Math.Max(1, (int)Math.Ceiling(retry.TotalMinutes))} Minute(n) erneut versuchen.")
                : error == PairingError.DeviceLimit ? DeviceLimit()
                : new RpcException("handoff-invalid", "Der Übertragungs-Link ist abgelaufen oder wurde schon benutzt. Auf dem gekoppelten Gerät unter „Geräte & Verbindungen“ einen neuen erzeugen.");
        });

        // Signed in to the same cloud account as this PC: the device gets its own access without a QR code. It proves that it knows the account's data
        // key (which only the account's devices and this PC hold) against the nonce of this connection; the new access is a normal entry in the device
        // list with the standard rights – visible, renameable, removable at any time.
        rpc.Register("pairing.account", ctx =>
        {
            var ip = ctx.Session.Channel.RemoteIp;
            // In the Wi-Fi (LanLink) both sides have proven the account already – that way is independent of the cloud.
            if (ctx.Session.Channel.Transport != "lan" && (!s.Settings.Get().CloudLink || !s.CloudSync.Linked))
                throw new RpcException("account-off", "Dieser PC nimmt keine Anmeldung über das Cloud-Konto an (am PC unter „Cloud“ einschalten oder klassisch koppeln).");
            if (s.AccountPairLimiter.Blocked(ip)) throw new RpcException("rate-limited", "Zu viele Versuche. Bitte kurz warten.");
            if (!s.CloudSync.VerifyAccountProof(ctx.Str("user", 40), ctx.Str("proof", 80), ctx.Session.Nonce))
            {
                s.AccountPairLimiter.TryHit(ip);
                throw new RpcException("account-mismatch", "Dieser PC gehört zu einem anderen Cloud-Konto (oder das Konto-Passwort wurde geändert – dann am PC neu anmelden).");
            }
            if (s.Rpc.Devices.Full) throw DeviceLimit();
            var name = DeviceStore.Sanitize(ctx.OptStr("deviceName", 60), 40, "Gerät") ;
            var (device, token) = s.Rpc.Devices.Create(name, DeviceStore.Sanitize(ctx.OptStr("platform", 60), 40, "Browser"), Permissions.Default, ip);
            s.Notifications.Push("pairing-account", Severity.Info, $"Neuer Zugang über dein Konto: {device.Name}", "Das Gerät ist im selben Cloud-Konto angemeldet und hat einen eigenen Zugang bekommen. Nicht gewollt? Unter „Geräte & Verbindungen“ entfernen und das Konto-Passwort ändern.", "/devices");
            s.Rpc.Changed("devices");
            return new { deviceId = device.Id, token, name = device.Name };
        });

        // Tailscale (only at the PC): status and one click for https in the own tailnet – fixed commands, see TailscaleCli.
        rpc.Register("tailscale.get", async ctx =>
        {
            if (s.Stable.CheckedAt is not { } at || DateTime.UtcNow - at > TimeSpan.FromSeconds(30)) await s.Stable.RefreshAsync();
            var fs = await TailscaleCli.RunAsync(TailscaleCli.Command.FunnelStatus, s.Web.Port);
            return TailscaleInfo(s, TailscaleCli.FunnelIsOn(fs?.output));
        });
        // "Funnel": the same https address, reachable from the internet – for phones/iPads without Tailscale. Only at the PC, only on purpose (it is public);
        // the companion still needs a pairing code that is created at the PC and confirmed there, so the address alone gives no access.
        rpc.Register("tailscale.funnel", async ctx =>
        {
            var on = ctx.Bool("on");
            var r = await TailscaleCli.RunAsync(on ? TailscaleCli.Command.FunnelOn : TailscaleCli.Command.FunnelOff, s.Web.Port)
                ?? throw new RpcException("not-installed", "Tailscale ist auf diesem PC nicht installiert.");
            Log.Info("web", $"Tailscale Funnel {(on ? "ein" : "aus")}: Ergebnis {r.exitCode}");
            for (int i = 0; i < 5; i++) { await s.Stable.RefreshAsync(); if (!on || r.exitCode != 0 || s.Stable.TailscaleHttps) break; await Task.Delay(2000); }
            var fs = await TailscaleCli.RunAsync(TailscaleCli.Command.FunnelStatus, s.Web.Port);
            var isOn = TailscaleCli.FunnelIsOn(fs?.output);
            var output = r.output.Length > 1500 ? r.output[..1500] : r.output;
            return new { ok = r.exitCode == 0 && (on ? isOn : !isOn), exitCode = r.exitCode, output, info = TailscaleInfo(s, isOn) };
        });
        rpc.Register("tailscale.serve", async ctx =>
        {
            var on = ctx.Bool("on");
            var r = await TailscaleCli.RunAsync(on ? TailscaleCli.Command.ServeOn : TailscaleCli.Command.ServeOff, s.Web.Port)
                ?? throw new RpcException("not-installed", "Tailscale ist auf diesem PC nicht installiert.");
            Log.Info("web", $"Tailscale Serve {(on ? "ein" : "aus")}: Ergebnis {r.exitCode}");
            // The https address needs a moment (certificate) – check a few times whether it really reaches this companion.
            for (int i = 0; i < 5; i++) { await s.Stable.RefreshAsync(); if (!on || r.exitCode != 0 || s.Stable.TailscaleHttps) break; await Task.Delay(2000); }
            var output = r.output.Length > 1500 ? r.output[..1500] : r.output;
            return new { ok = r.exitCode == 0 && (!on || s.Stable.TailscaleHttps), exitCode = r.exitCode, output, info = TailscaleInfo(s) };
        });

        // ------------------------------------------------------------ devices
        rpc.Register("devices.list", ctx => new
        {
            devices = s.Devices.List().Select(d => new
            {
                d.Id, d.Name, d.Platform, d.Permissions, d.PairedAt, d.LastSeenAt, d.LastIp,
                online = rpc.Sessions.Any(x => x.Device?.Id == d.Id),
                transport = rpc.Sessions.FirstOrDefault(x => x.Device?.Id == d.Id)?.Channel.Transport,
            }),
            localSessions = rpc.Sessions.Count(x => x.IsLocalAdmin),
            protection = s.Platform.Secrets.Description,
            max = DeviceStore.MaxDevices,
            // The PC itself: it is answering this very request, so "online" is a fact, not a guess.
            pc = new { name = s.Settings.Get().PcName ?? Environment.MachineName, version = UpdateService.CurrentVersion, platform = System.Runtime.InteropServices.RuntimeInformation.OSDescription, online = true, startedAt = System.Diagnostics.Process.GetCurrentProcess().StartTime.ToUniversalTime() },
        });
        rpc.Register("devices.me", ctx => new { isLocal = ctx.Session.IsLocalAdmin, device = ctx.Session.Device == null ? null : new { ctx.Session.Device.Id, ctx.Session.Device.Name }, permissions = ctx.Session.Permissions, transport = ctx.Session.Channel.Transport, addresses = ctx.Session.Device == null ? null : DeviceAddresses(s) });
        rpc.Register("devices.rename", ctx => s.Devices.Rename(ctx.Str("id", 64), ctx.Str("name", 60)) ? Changed(s, "devices") : throw NotFound());
        rpc.Register("devices.revoke", ctx =>
        {
            var id = ctx.Str("id", 64);
            if (ctx.Session.Device?.Id == id) throw new RpcException("invalid", "Das eigene Gerät kann hier nicht entfernt werden. Bitte am PC entfernen oder „Abmelden“ nutzen.");
            return s.Devices.Revoke(id) ? Changed(s, "devices") : throw NotFound();
        });
        rpc.Register("devices.setPermissions", ctx =>
        {
            var perms = ctx.Params.GetProperty("permissions").EnumerateArray().Select(x => x.GetString() ?? "").ToList();
            var id = ctx.Str("id", 64);
            if (!s.Devices.SetPermissions(id, perms)) throw NotFound();
            foreach (var sess in rpc.Sessions.Where(x => x.Device?.Id == id)) sess.Permissions = new HashSet<string>(s.Devices.Get(id)!.Permissions);
            return Changed(s, "devices");
        });

        // ------------------------------------------------------------ state
        rpc.Register("state.get", ctx =>
        {
            var prof = s.Profiles.Get();
            var active = prof.Profiles.FirstOrDefault(p => p.Id == prof.ActiveProfileId);
            var audio = s.Audio.Settings();
            var devices = s.Audio.Devices();
            var set = s.Settings.Get();
            return new
            {
                pcName = set.PcName,
                version = UpdateService.CurrentVersion,
                platform = s.Platform.Name,
                startedAt = s.StartedAt,
                features = s.Features(),
                activeProfile = active == null ? null : new { active.Id, active.Name, active.Color, active.Icon, reason = prof.ActiveReason, since = prof.ActiveSince, active.DashboardLayoutId, active.QuickActionIds, active.Theme },
                autoSwitch = prof.AutoSwitch,
                running = s.RunningList(),
                playing = s.Soundboard.Playing(),
                relay = s.Relay.Status(),
                lanUrls = s.Web.LanUrls(),
                lanAccess = s.Web.LanAccess,
                publicUrl = set.PublicUrl,
                audio = new
                {
                    supported = s.Audio.Engine.Supported,
                    output = audio.OutputDeviceId == null ? "Windows-Standardgerät" : devices.FirstOrDefault(d => d.Id == audio.OutputDeviceId)?.Name ?? "Gerät fehlt",
                    mic = AudioService.MicWanted(audio, devices) ? (s.Audio.Engine.MicPassthroughActive ? "Durchleitung aktiv" : "Durchleitung gestört") : "Nicht durchgeleitet",
                    volume = audio.SoundboardVolume,
                    missing = AudioService.MissingDevices(audio, devices),
                },
                counts = new
                {
                    games = s.Library.List().Count(i => i.Kind == ItemKind.Game),
                    programs = s.Library.List().Count(i => i.Kind == ItemKind.Program),
                    sounds = s.Soundboard.Get().Sounds.Count,
                    devices = s.Devices.List().Count,
                    notifications = s.Notifications.Unread(),
                },
                me = new { isLocal = ctx.Session.IsLocalAdmin, name = ctx.Session.Who, permissions = ctx.Session.Permissions, transport = ctx.Session.Channel.Transport },
                updates = s.Updates.Status(),
            };
        });

        // ------------------------------------------------------------ library
        rpc.Register("library.list", ctx => new { items = s.Library.List(), installed = s.Library.InstallState(), running = s.Sessions.Running().Select(r => r.itemId), coversFromCdn = s.Settings.Get().SteamCoversFromCdn });
        rpc.Register("library.syncApps", _ => s.Launchers.SyncApps());
        rpc.Register("library.detect", ctx => new { items = s.Library.Detect(), detectors = s.Platform.Detectors.Select(d => d.Name).Concat(s.Platform.Desktop.CanListApps ? new[] { "Startmenü / Microsoft Store / Xbox" } : Array.Empty<string>()) });
        rpc.Register("library.addDetected", ctx => s.Library.AddDetected(ctx.Str("key", 400), ParseKind(ctx.OptStr("kind", 20))));
        rpc.Register("library.addSteam", ctx => s.Library.AddSteam(ctx.Str("appId", 12), ctx.OptStr("name", 80)));
        rpc.Register("library.addPath", ctx => s.Library.AddPath(ctx.Str("path", 400), ParseKind(ctx.OptStr("kind", 20)) ?? ItemKind.Program, ctx.OptStr("name", 80), ctx.OptStr("args", 500)));
        rpc.Register("library.pickFile", async ctx =>
        {
            if (!s.Platform.Desktop.CanPickFiles) throw new RpcException("unsupported", "Dateiauswahl ist nur im Windows-Companion verfügbar. Pfad bitte manuell eingeben.");
            return (object?)new { path = await s.Platform.Desktop.PickExecutableAsync() };
        });
        rpc.Register("library.update", ctx => s.Library.UpdateMetadata(ctx.Bind<LibraryService.MetadataUpdate>()));
        rpc.Register("library.updateTarget", ctx => s.Library.UpdateTarget(ctx.Str("id", 64), ctx.OptStr("target", 400), ctx.Str("args", 500, false), ctx.Str("workingDir", 400, false)));
        rpc.Register("library.remove", ctx => s.Library.Remove(ctx.Str("id", 64)) ? true : throw NotFound());
        // Never silent: Steam or the program's own uninstaller opens at the PC and asks there.
        // Everything that is being downloaded on this PC right now, with the speed of the whole connection.
        rpc.Register("downloads.now", _ => new { items = s.DownloadsNow.Read(), downBps = s.NetSpeed.Sample()?.DownBps, at = DateTime.UtcNow });
        // What uninstalling would free: size of the folder and the free space of its drive before and after.
        rpc.Register("library.uninstallInfo", async ctx =>
        {
            var item = s.Library.Get(ctx.Str("id", 64)) ?? throw NotFound(); var dir = item.InstallDir ?? (item.Source == LaunchSource.Exe ? Path.GetDirectoryName(item.Target) : null);
            if (string.IsNullOrEmpty(dir) || !Directory.Exists(dir)) return new { bytes = (long?)null, free = (long?)null, freeAfter = (long?)null, drive = (string?)null };
            long? bytes = item.Source == LaunchSource.Steam ? SteamAppState.ForInstallDir(item.InstallDir, item.Target)?.SizeOnDisk : null;
            // A program picked by hand may lie in a folder with other things: only a folder that is clearly its own is counted.
            if (bytes is null or 0 && (item.Source != LaunchSource.Exe || item.InstallDir != null)) bytes = await Task.Run(() => DownloadsNow.Size(dir, 400_000));
            long? free = null; string? drive = null; try { var d = new DriveInfo(Path.GetPathRoot(Path.GetFullPath(dir))!); free = d.AvailableFreeSpace; drive = d.Name; } catch { /* drive not readable */ }
            return new { bytes, free, freeAfter = free + bytes, drive };
        });
        rpc.Register("library.uninstall", ctx =>
        {
            var item = s.Library.Get(ctx.Str("id", 64)) ?? throw NotFound();
            if (s.Sessions.Running().Any(r => r.itemId == item.Id)) throw new RpcException("running", "Das läuft gerade. Bitte zuerst schließen.");
            var r = s.Platform.Launcher.Uninstall(item);
            if (!r.Ok) throw new RpcException(r.Code ?? "uninstall-failed", r.Message);
            Log.Info("library", $"Deinstallation geöffnet: {item.Name} (von {ctx.Session.Who})");
            return new { message = r.Message };
        });
        // Gentle close of a running game/program from the library (like its X) – never forced, never system processes.
        rpc.Register("library.close", async ctx =>
        {
            var item = s.Library.Get(ctx.Str("id", 64)) ?? throw new RpcException("not-found", "Eintrag nicht gefunden.");
            if (!s.Platform.ProcessControl.Supported) throw new RpcException("unsupported", "Schließen geht nur im Windows-Begleiter.");
            var msg = await s.CloseItemAsync(item);
            return new { ok = !msg.StartsWith("Fehler", StringComparison.Ordinal), message = msg };
        });
        rpc.Register("library.launch", ctx =>
        {
            var r = s.Library.Launch(ctx.Str("id", 64), ctx.Session.Who);
            if (!r.Ok) throw new RpcException(r.Code ?? "launch-failed", r.Message);
            return r;
        });

        // ------------------------------------------------------------ game mode: close chosen programs
        rpc.Register("gamemode.get", _ => s.GameModePrograms.Get());
        rpc.Register("gamemode.candidates", _ => new { names = s.GameModePrograms.RunningCandidates() });
        rpc.Register("gamemode.save", ctx =>
        {
            var p = ctx.Bind<GameModeProgramsFile>();
            bool? B(string n) => ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty(n, out var v) && v.ValueKind is JsonValueKind.True or JsonValueKind.False ? v.GetBoolean() : null;
            var hasPrograms = ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("programs", out _);
            return s.GameModePrograms.Save(B("enabled"), B("restore"), hasPrograms ? p.Programs : null);
        });

        // ------------------------------------------------------------ assistant
        rpc.Register("assistant.status", _ => s.Assistant.Status());
        // JARVIS session: only while the website has JARVIS switched on (this connection, 15 min idle). Without it every action stays a button.
        rpc.Register("jarvis.session", ctx =>
        {
            var on = ctx.Params.TryGetProperty("active", out var a) && a.ValueKind == JsonValueKind.True;
            ctx.Session.JarvisUntil = on ? DateTime.UtcNow + Assistant.Jarvis.Idle : null;
            return new { active = on, idleMinutes = (int)Assistant.Jarvis.Idle.TotalMinutes };
        });
        // ------------------------------------------------------------ JARVIS control centre (3.59): plan → confirm → run → check
        rpc.Register("jarvis.plan", async ctx =>
        {
            var task = await s.Agent.PlanAsync(ctx.Str("text", 2000), ctx.OptStr("page", 80), ctx.Session.PrefsKey, ctx.Session.Who);
            return new { task };
        });
        rpc.Register("jarvis.execute", async ctx =>
        {
            var id = ctx.Str("taskId", 40);
            var selected = ctx.Params.TryGetProperty("steps", out var st) && st.ValueKind == JsonValueKind.Array
                ? st.EnumerateArray().Where(x => x.ValueKind == JsonValueKind.String).Select(x => x.GetString()!).Take(30).ToHashSet() : new HashSet<string>();
            var refs = new Dictionary<string, string>();
            if (ctx.Params.TryGetProperty("refs", out var rf) && rf.ValueKind == JsonValueKind.Object)
                foreach (var p in rf.EnumerateObject().Take(30)) if (p.Value.ValueKind == JsonValueKind.String && p.Value.GetString()!.Length <= 120) refs[p.Name] = p.Value.GetString()!;
            var critical = ctx.Params.TryGetProperty("confirmCritical", out var cc) && cc.ValueKind == JsonValueKind.True;
            var session = ctx.Session;
            // Every step is checked against this device's own permissions – JARVIS never gets more rights than the person.
            // The PC itself (its own windows, e.g. the island) may decide on any task – a task asked from the phone can be confirmed at the PC.
            var owner = session.IsLocalAdmin ? null : session.PrefsKey;
            // "default": run what the plan ticked (the island's "Ausführen" has no step list of its own).
            if (ctx.Params.TryGetProperty("default", out var df) && df.ValueKind == JsonValueKind.True && s.Agent.Get(id) is { } planned)
                selected = planned.Steps.Where(x => x.Selected && (x.Tier != "critical" || critical)).Select(x => x.Id).ToHashSet();
            return await s.Agent.ExecuteAsync(owner, id, selected, refs, critical, perm => session.Has(perm), t => s.Rpc.SendTo(session, "jarvis.task", t));
        });
        rpc.Register("jarvis.cancelTask", ctx => new { cancelled = s.Agent.Cancel(ctx.Session.IsLocalAdmin ? null : ctx.Session.PrefsKey, ctx.Str("taskId", 40)) });
        rpc.Register("jarvis.stop", ctx => new { stopped = s.Agent.StopAll(ctx.Session.IsLocalAdmin ? null : ctx.Session.PrefsKey) });
        rpc.Register("jarvis.current", ctx => new { task = s.Agent.Current(ctx.Session.IsLocalAdmin ? null : ctx.Session.PrefsKey) is { } t ? Assistant.JarvisAgent.Brief(t) : null });
        rpc.Register("jarvis.history", ctx => s.Agent.History(ctx.OptStr("query", 100), ctx.OptStr("kind", 20), ctx.OptStr("state", 20), ctx.Params.TryGetProperty("limit", out var l) && l.TryGetInt32(out var n) ? n : 50));
        rpc.Register("jarvis.historyDelete", ctx => new { deleted = s.Agent.Delete(ctx.Str("taskId", 40)) });
        rpc.Register("jarvis.historyClear", ctx => new { deleted = s.Agent.Clear() });
        rpc.Register("jarvis.historyConfigure", ctx => s.Agent.Configure(
            ctx.Params.TryGetProperty("keep", out var k) && k.ValueKind is JsonValueKind.True or JsonValueKind.False ? k.GetBoolean() : null,
            ctx.Params.TryGetProperty("keepRequests", out var kr) && kr.ValueKind is JsonValueKind.True or JsonValueKind.False ? kr.GetBoolean() : null));
        rpc.Register("assistant.ask", async ctx =>
        {
            var wants = ctx.Params.TryGetProperty("jarvis", out var j) && j.ValueKind == JsonValueKind.True;
            var jarvis = wants && ctx.Session.JarvisUntil is { } until && until > DateTime.UtcNow;
            if (jarvis) ctx.Session.JarvisUntil = DateTime.UtcNow + Assistant.Jarvis.Idle;
            // Cancellable: "assistant.cancel" with the same requestId stops the answer (only from this device).
            var (cts, key) = s.Research.Begin(ctx.Session.PrefsKey, ctx.OptStr("requestId", 64));
            // The JARVIS island on the PC screen shows the same (local sessions only: answers never go to other devices).
            s.Rpc.Broadcast("jarvis.activity", new { phase = "busy" }, Permissions.Local);
            try { var answer = await s.Assistant.AskAsync(ctx.Session.PrefsKey, ctx.Session.Who, ctx.OptStr("conversationId", 64), ctx.Str("text", 2000), cts.Token, jarvis: jarvis, jarvisRequested: wants, engine: ctx.OptStr("engine", 40), direct: ctx.Params.TryGetProperty("direct", out var dr) && dr.ValueKind == JsonValueKind.True, look: !(ctx.Params.TryGetProperty("noWeb", out var nw) && nw.ValueKind == JsonValueKind.True));
                IslandAnswer(s, answer); return answer; }
            catch (OperationCanceledException) { s.Rpc.Broadcast("jarvis.activity", new { phase = "done", ok = false, text = "Abgebrochen." }, Permissions.Local); throw new RpcException("cancelled", "Abgebrochen."); }
            catch (RpcException e) { s.Rpc.Broadcast("jarvis.activity", new { phase = "done", ok = false, text = e.Message }, Permissions.Local); throw; }
            finally { s.Research.End(key); }
        });
        rpc.Register("assistant.bingo", async ctx => await s.Assistant.BingoTasksAsync(ctx.Str("game", 100), ctx.Int("size", 4, 3, 5)));
        // Achievements of a Steam game as bingo tasks – only after the user agreed to look on the internet.
        rpc.Register("bingo.webTasks", async ctx => await s.SteamAchievements.TasksAsync(ctx.Str("game", 100)));
        // Play time: measured (Steam, sessions) and researched averages (IGDB) – the web app calculates and labels estimates.
        rpc.Register("playtime.status", _ => s.Playtime.Status());
        rpc.Register("playtime.lookup", async ctx => await s.Playtime.LookupAsync(ctx.Str("game", 100), ctx.Bool("refresh")));
        rpc.Register("playtime.configure", ctx => s.Playtime.Configure(ctx.Params.TryGetProperty("clientId", out var c) ? c.GetString() : null, ctx.Params.TryGetProperty("clientSecret", out var k) ? k.GetString() : null, ctx.Session.IsLocalAdmin));
        rpc.Register("assistant.summarize", async ctx => await s.Assistant.SummarizeAsync(ctx.Bind<Assistant.SourceAnswer.Request>()));
        // Research with sources (Claude web search, or free official sources + the AI at the PC); progress goes to this connection only.
        rpc.Register("assistant.research", async ctx => await s.Research.RunAsync(ctx.Bind<ResearchService.Request>(), ctx.Session));
        rpc.Register("assistant.cancel", ctx => new { cancelled = s.Research.Cancel(ctx.Session.PrefsKey, ctx.Str("requestId", 64)) });
        rpc.Register("assistant.freeAnswer", async ctx => await s.Assistant.FreeAnswerAsync(ctx.Bind<Assistant.AssistantService.FreeQuestion>()));
        rpc.Register("assistant.bingoPlan", async ctx => await s.Assistant.PlanBingoAsync(ctx.Bind<Assistant.BingoRequest>()));
        rpc.Register("assistant.reset", ctx => { s.Assistant.Reset(ctx.Session.PrefsKey, ctx.OptStr("conversationId", 64)); return true; });
        rpc.Register("assistant.routerModels", async ctx => await s.Assistant.RouterModelsAsync());
        rpc.Register("assistant.ollamaModels", async ctx => await s.Assistant.OllamaModelsAsync());
        rpc.Register("assistant.ollamaPull", ctx => s.Assistant.OllamaPullStart(ctx.Str("model", 80)));
        rpc.Register("assistant.ollamaPullStatus", ctx => s.Assistant.OllamaPullStatus());
        // JARVIS' voice (ElevenLabs): settings (the key only at the PC itself), the stock voices, and text → audio.
        // ------------------------------------------------------------ JARVIS MEMORY (the Markdown vault = long-term memory)
        rpc.Register("memory.status", _ => s.Memory.Status());
        rpc.Register("memory.configure", ctx =>
        {
            bool? B(string n) => ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty(n, out var v) && v.ValueKind is JsonValueKind.True or JsonValueKind.False ? v.GetBoolean() : null;
            return s.Memory.Configure(ctx.OptStr("path", 260), B("enabled"), B("writeEnabled"), B("deleteEnabled"), ctx.OptStr("auto", 10), ctx.Session.IsLocalAdmin);
        });
        rpc.Register("memory.list", ctx => new { notes = s.Memory.List(ctx.OptStr("folder", 60)) });
        rpc.Register("memory.recent", ctx => new { notes = s.Memory.Recent(8) });
        rpc.Register("memory.projects", _ => new { projects = s.Memory.Projects() });
        rpc.Register("memory.health", _ => new { items = s.Memory.Health() });
        rpc.Register("memory.search", ctx => new { hits = s.Memory.Search(ctx.Str("query", 200), 12) });
        rpc.Register("memory.read", ctx =>
        {
            var (path, text, updated) = s.Memory.Read(ctx.Str("path", 160));
            var (links, back) = s.Memory.Related(path);
            return new { path, text, updated, links, backlinks = back };
        });
        rpc.Register("memory.write", ctx =>
        {
            var expected = ctx.OptStr("updated", 40);
            return s.Memory.Write(ctx.Str("path", 160), ctx.Str("content", Assistant.MemoryVault.MaxWriteChars + 10, required: false), DateTime.TryParse(expected, null, System.Globalization.DateTimeStyles.AdjustToUniversal | System.Globalization.DateTimeStyles.AssumeUniversal, out var e) ? e : null, ctx.OptBool("createOnly") == true);
        });
        rpc.Register("memory.remember", ctx => s.Memory.Remember(ctx.Str("text", 700), s.Library.List().Where(i => i.Kind == ItemKind.Game).Select(i => i.Name), ctx.OptStr("resolve", 10) is "replace" or "both" ? ctx.OptStr("resolve", 10) : null));
        rpc.Register("memory.delete", ctx => { s.Memory.Delete(ctx.Str("path", 160), ctx.OptBool("confirm") == true); return true; });
        rpc.Register("voice.status", _ => s.Voice.Status());
        rpc.Register("studio.transcribe", async ctx => new { text = await s.Studio.TranscribeAsync(ctx.OptStr("base64", 4_500_000), ctx.OptStr("mime", 60), ctx.OptStr("lang", 10), default) });
        rpc.Register("studio.status", async _ => await s.Studio.StatusAsync(default));
        rpc.Register("studio.speak", async ctx => await s.Studio.SpeakAsync(ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("text", out var tx) && tx.ValueKind == JsonValueKind.String ? tx.GetString() : null, s.Voice.Volume, default));
        rpc.Register("voice.configure", ctx => { var r = s.Voice.Configure(ctx.Bind<Assistant.VoiceService.Config>(), ctx.Session.IsLocalAdmin); s.Rpc.Changed("voice"); return r; });
        rpc.Register("voice.transcribe", async ctx => new { text = await s.Voice.TranscribeAsync(ctx.OptStr("base64", 4_500_000), ctx.OptStr("mime", 60), ctx.OptStr("lang", 10), default) });
        rpc.Register("voice.voices", async ctx => new { voices = await s.Voice.VoicesAsync(default) });
        rpc.Register("voice.speak", async ctx => await s.Voice.SpeakAsync(ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("text", out var tx) && tx.ValueKind == JsonValueKind.String ? tx.GetString() : null, default));
        // One tap to a second free AI (OpenRouter or Groq with the person's own free key) – the PC picks the models.
        // KI-Verwaltung: the free AIs in one place. A key is only accepted at the PC itself or over an encrypted connection (relay / TLS) – never over plain http in the home network.
        static bool Secure(RpcSession ss) => ss.IsLocalAdmin || ss.Channel.IsLoopback || ss.Channel.Transport == "relay";
        rpc.Register("ai.status", async ctx => await s.Assistant.AiStatusAsync(ctx.Params.ValueKind == System.Text.Json.JsonValueKind.Object && ctx.Params.TryGetProperty("refresh", out var rf) && rf.ValueKind == System.Text.Json.JsonValueKind.True));
        rpc.Register("ai.set", ctx =>
        {
            var p = ctx.Params;
            bool? B(string n) => p.ValueKind == System.Text.Json.JsonValueKind.Object && p.TryGetProperty(n, out var v) && v.ValueKind is System.Text.Json.JsonValueKind.True or System.Text.Json.JsonValueKind.False ? v.GetBoolean() : null;
            string? key = p.ValueKind == System.Text.Json.JsonValueKind.Object && p.TryGetProperty("key", out var kv) && kv.ValueKind == System.Text.Json.JsonValueKind.String ? kv.GetString() : null;
            if (key is { Length: > 300 }) throw new RpcException("invalid-params", "Schlüssel zu lang.");
            var provider = ctx.Str("provider", 20);
            var secure = Secure(ctx.Session);
            // A key typed on a phone/tablet travels sealed with the device key (only opens in this session) – that is as good as an encrypted connection.
            if (p.ValueKind == System.Text.Json.JsonValueKind.Object && p.TryGetProperty("sealed", out var sv) && sv.ValueKind == System.Text.Json.JsonValueKind.Object)
            {
                if (ctx.Session.Device == null) throw new RpcException("forbidden", "Verschlüsselte Schlüssel kann nur ein gekoppeltes Gerät senden.");
                string F(string n) => sv.TryGetProperty(n, out var x) && x.ValueKind == System.Text.Json.JsonValueKind.String ? x.GetString() ?? "" : "";
                key = s.Rpc.Devices.OpenSealed(ctx.Session.Device.Id, ctx.Session.Nonce, "ai.key:" + provider, F("iv"), F("ct"), F("tag"))
                    ?? throw new RpcException("invalid-params", "Der Schlüssel ließ sich nicht entschlüsseln (die Sitzung wurde erneuert?) – bitte noch einmal absenden.");
                secure = true;
            }
            return s.Assistant.AiSet(provider, B("enabled"), key, B("attested"), B("consent"), secure);
        });
        rpc.Register("ai.order", ctx =>
        {
            var o = ctx.Params.TryGetProperty("order", out var ov) && ov.ValueKind == System.Text.Json.JsonValueKind.Array ? ov.EnumerateArray().Select(x => x.GetString() ?? "").Take(8).ToList() : throw new RpcException("invalid-params", "Reihenfolge fehlt.");
            return s.Assistant.AiOrder(o);
        });
        rpc.Register("ai.strategy", ctx => s.Assistant.AiStrategy(ctx.Str("strategy", 20), ctx.OptStr("single", 20)));
        rpc.Register("ai.auto", ctx => s.Assistant.AiAuto(ctx.Params.TryGetProperty("auto", out var av) && av.ValueKind == System.Text.Json.JsonValueKind.True));
        rpc.Register("ai.test", async ctx => await s.Assistant.AiTestAsync(ctx.Str("provider", 20)));
        rpc.Register("ai.models", async ctx => await s.Assistant.AiModelsAsync(ctx.Str("provider", 20)));
        rpc.Register("assistant.configure", ctx => s.Assistant.Configure(ctx.Bind<Assistant.AssistantService.Config>(), ctx.Session.IsLocalAdmin));
        // The home place from the account (the PC's own copy for weather questions) – set on the PC itself, without a dialog.
        rpc.Register("assistant.homePlace", ctx => s.Assistant.SetHomePlace(ctx.OptStr("place", 80)));

        // ------------------------------------------------------------ GameQuest
        rpc.Register("quests.get", _ => s.Quests.Get());
        rpc.Register("quests.saveGoal", ctx => s.Quests.SaveGoal(ctx.Bind<QuestGoal>()));
        rpc.Register("quests.removeGoal", ctx => { s.Quests.RemoveGoal(ctx.Str("id", 64)); return true; });
        rpc.Register("quests.addMatch", ctx => s.Quests.AddMatch(ctx.Bind<MatchRecord>()));
        rpc.Register("quests.configure", ctx => { s.Quests.Configure(ctx.Bool("launcherAchievements")); return s.Quests.Get(); });
        rpc.Register("quests.removeMatch", ctx => { s.Quests.RemoveMatch(ctx.Str("id", 64)); return true; });

        // ------------------------------------------------------------ Deal Radar
        rpc.Register("deals.list", _ => s.Deals.List());
        rpc.Register("deals.configure", ctx =>
        {
            bool? enabled = ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("enabled", out var e) && e.ValueKind is JsonValueKind.True or JsonValueKind.False ? e.GetBoolean() : null;
            bool? B(string n) => ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty(n, out var v) && v.ValueKind is JsonValueKind.True or JsonValueKind.False ? v.GetBoolean() : null;
            return s.Deals.Configure(enabled, ctx.OptStr("country", 2), B("compareMicrosoft"), B("syncSteamWishlist"));
        });
        rpc.Register("deals.addByName", async ctx => await s.Deals.AddByNameAsync(ctx.Str("title", 80),
            ctx.Params.TryGetProperty("targetCents", out var tc) && tc.ValueKind == JsonValueKind.Number ? tc.GetInt32() : null));
        rpc.Register("deals.syncWishlist", async ctx => await s.Deals.SyncWishlistAsync());
        rpc.Register("deals.setWishlistProfile", async ctx => await s.Deals.SetWishlistProfileAsync(ctx.OptStr("profile", 200)));
        rpc.Register("deals.search", async ctx => await s.Deals.SearchAsync(ctx.Str("term", 80)));
        rpc.Register("deals.save", ctx => s.Deals.Save(ctx.Bind<WishItem>()));
        rpc.Register("deals.remove", ctx => { s.Deals.Remove(ctx.Str("id", 64)); return true; });
        // Official patch notes / announcements of a Steam game – only on request (F13 Update-Erklärer).
        // JARVIS: what a game is, its price and how many play it right now – Steam's own store data, only on request.
        // ------------------------------------------------------------ "Meine Spiele": own games with an always-the-same download link
        rpc.Register("owngames.list", _ => new { games = s.OwnGames.List().Select(r => new { r.Game, r.Status, r.Busy, r.Dir }) });
        rpc.Register("owngames.add", ctx => s.OwnGames.Add(ctx.Bind<OwnGamesService.Input>()));
        rpc.Register("owngames.update", ctx => s.OwnGames.Update(ctx.Str("id", 64), ctx.Bind<OwnGamesService.Input>()));
        rpc.Register("owngames.remove", ctx => s.OwnGames.Remove(ctx.Str("id", 64), ctx.Bool("deleteFiles")) ? true : throw NotFound());
        rpc.Register("owngames.check", async ctx => await s.OwnGames.CheckAsync(ctx.Str("id", 64)));
        rpc.Register("owngames.install", async ctx => await s.OwnGames.InstallAsync(ctx.Str("id", 64)));
        // E-mail inbox (read only, IMAP with an app password): linking needs the PC itself, reading the permission "admin".
        rpc.Register("mail.accounts", _ => new { accounts = s.Mail.Accounts(), presets = MailService.Presets.Select(x => new { x.Name, x.Host, x.Hint }) });
        rpc.Register("mail.add", async ctx => await s.Mail.AddAsync(ctx.Bind<MailService.Input>()));
        rpc.Register("mail.remove", ctx => s.Mail.Remove(ctx.Str("id", 64)) ? true : throw NotFound());
        rpc.Register("mail.list", async ctx => await s.Mail.ListAsync(ctx.Str("id", 64), ctx.Int("count", 25, 1, 50)));
        rpc.Register("mail.read", async ctx => await s.Mail.ReadAsync(ctx.Str("id", 64), (uint)ctx.Int("uid", 0, 1, int.MaxValue)));
        rpc.Register("owngames.play", async ctx => await s.OwnGames.PlayAsync(ctx.Str("id", 64), ctx.Session.Who, ctx.Bool("update")));
        rpc.Register("news.epicFree", async _ => await s.News.EpicFreeAsync());
        rpc.Register("media.twitch", async ctx => await s.Playtime.StreamsAsync(ctx.Str("game", 100)));
        rpc.Register("media.youtube", async ctx => await s.Playtime.YouTubeAsync(ctx.Str("query", 150)));
        rpc.Register("media.configureYouTube", ctx => s.Playtime.ConfigureYouTube(ctx.OptStr("key", 60) ?? "", ctx.Session.IsLocalAdmin));
        rpc.Register("games.facts", async ctx => await s.SteamAchievements.FactsAsync(ctx.Str("name", 100)));
        rpc.Register("news.steam", async ctx =>
        {
            var count = ctx.Params.TryGetProperty("count", out var nc) && nc.ValueKind == JsonValueKind.Number && nc.TryGetInt32(out var n) ? n : 8;
            // By name (JARVIS: "Was ist neu in Hades?"): the Steam store search finds the app – only the same game.
            if (ctx.OptStr("name", 100) is { Length: > 0 } name)
            {
                var app = await s.SteamAchievements.FindAppAsync(name) ?? throw new RpcException("not-found", $"„{name}“ habe ich im Steam-Shop nicht eindeutig gefunden.");
                return new { app = new { app.id, app.name, url = $"https://store.steampowered.com/app/{app.id}" }, news = await s.News.SteamAsync(app.id.ToString(), count) };
            }
            return await s.News.SteamAsync(ctx.Str("appId", 10), count);
        });
        // Price comparison from keyforsteam.de – only on request, at most one page every 5 s, cached 6 h.
        rpc.Register("price.lookup", async ctx => await s.PriceLookup.LookupAsync(ctx.Str("url", 600)));
        rpc.Register("deals.keyforsteam", async ctx => await s.Keyforsteam.PricesAsync(ctx.OptStr("name", 200), ctx.OptStr("url", 400)));
        rpc.Register("deals.refresh", async ctx => await s.Deals.CheckAllAsync(force: true));
        // GG.deals key: checked with one real request before it is stored (encrypted like the Steam key); "" removes it.
        rpc.Register("deals.ggKey", async ctx =>
        {
            var key = ctx.OptStr("key", 200)?.Trim() ?? "";
            if (key.Length == 0) { s.Settings.SetGgDealsKey(null); s.Rpc.Changed("deals"); return s.Deals.List(); }
            if (!DealService.GgKey.IsMatch(key)) throw new RpcException("invalid-params", "Das sieht nicht wie ein GG.deals-API-Schlüssel aus (Buchstaben, Ziffern, - und _).");
            if (await s.Deals.TestGgKeyAsync(key, s.Deals.CountryCode) is { } err)
                throw new RpcException("invalid-params", err);
            s.Settings.SetGgDealsKey(s.Platform.Secrets.Protect(key));
            s.Rpc.Changed("deals");
            return s.Deals.List();
        });

        // ------------------------------------------------------------ quick actions
        // ------------------------------------------------------------ deck (Stream-Deck-like keys; keys run the existing commands on the device)
        rpc.Register("deck.list", _ => new { decks = s.Decks.List() });
        rpc.Register("deck.save", ctx => s.Decks.Save(ctx.Bind<Deck>()));
        rpc.Register("deck.remove", ctx => { s.Decks.Remove(ctx.Str("id", 64)); return true; });

        // ------------------------------------------------------------ gaming calendar
        rpc.Register("calendar.list", _ => new { events = s.Calendar.List() });
        rpc.Register("calendar.save", ctx => s.Calendar.Save(ctx.Bind<CalendarEvent>()));
        rpc.Register("calendar.remove", ctx => { s.Calendar.Remove(ctx.Str("id", 64)); return true; });

        // ------------------------------------------------------------ collections (journal): made in the browser, copy on the PC
        rpc.Register("journal.pull", ctx => s.Journal.Pull(ctx.OptLong("since") ?? 0));
        rpc.Register("journal.push", ctx => s.Journal.Push(ctx.Bind<JournalPush>().Changes, ctx.Session.Who));
        rpc.Register("journal.conflicts", _ => new { conflicts = s.Journal.Conflicts() });
        rpc.Register("journal.dismissConflict", ctx => { s.Journal.DismissConflict(ctx.Str("id", 64)); return true; });
        rpc.Register("journal.stats", _ => s.Journal.Stats());
        rpc.Register("journal.hasImages", ctx => new { ids = s.Journal.HasImages(ctx.Bind<JournalIds>().Ids.Take(500)) });
        rpc.Register("journal.putImage", ctx => s.Journal.PutImage(ctx.Str("id", 64), ctx.Str("mime", 20), ctx.Str("data", 1_000_000)));
        rpc.Register("journal.image", ctx => s.Journal.GetImage(ctx.Str("id", 64)));
        rpc.Register("journal.cleanImages", _ => new { removed = s.Journal.CleanImages() });

        // ------------------------------------------------------------ game server status (only on request, documented protocols)
        rpc.Register("servers.query", async ctx => await s.Servers.QueryAsync(ctx.Str("protocol", 20), ctx.Str("host", 255), ctx.OptInt("port"), ctx.Session.Who));

        // ------------------------------------------------------------ activity status (only for the paired devices)
        // "An PC senden": a link or text from a phone/tablet; links can be opened in the PC's browser right away.
        // Cloud sync: this PC keeps the account's cloud copy of its data up to date (see CloudSyncService).
        rpc.Register("cloud.status", _ => s.CloudSync.Status());
        // Every logged-in device gets the PC's account-free cloud link (address + key) – from then on it finds this PC from any network.
        rpc.Register("link.ticket", _ => s.PcLinkTicket());
        rpc.Register("cloud.link", async ctx =>
        {
            var p = ctx.Params;
            string? auth = ctx.OptStr("auth", 80), enc = ctx.OptStr("enc", 80);
            // From a phone/tablet the keys travel sealed with the device key (only open in this session) – plain only from the PC itself.
            if (p.ValueKind == System.Text.Json.JsonValueKind.Object && p.TryGetProperty("sealed", out var sv) && sv.ValueKind == System.Text.Json.JsonValueKind.Object)
            {
                if (ctx.Session.Device == null) throw new RpcException("forbidden", "Versiegelte Schlüssel kann nur ein gekoppeltes Gerät senden.");
                string? Open(string name, string purpose)
                {
                    if (!sv.TryGetProperty(name, out var x) || x.ValueKind != System.Text.Json.JsonValueKind.Object) return null;
                    string F(string n) => x.TryGetProperty(n, out var y) && y.ValueKind == System.Text.Json.JsonValueKind.String ? y.GetString() ?? "" : "";
                    return s.Rpc.Devices.OpenSealed(ctx.Session.Device.Id, ctx.Session.Nonce, purpose, F("iv"), F("ct"), F("tag"));
                }
                auth = Open("auth", "cloud.auth"); enc = Open("enc", "cloud.enc");
                if (auth == null || enc == null) throw new RpcException("invalid-params", "Die Schlüssel ließen sich nicht entschlüsseln (Sitzung erneuert?) – bitte noch einmal versuchen.");
            }
            else if (!ctx.Session.IsLocalAdmin) throw new RpcException("forbidden", "Vom Handy aus nur versiegelt.");
            if (auth == null || enc == null) throw new RpcException("invalid-params", "Schlüssel fehlen.");
            var user = ctx.Str("user", 30);
            // A paired device with "manage" may hand a PC that is not linked yet its account (the usual phone/tablet has no admin right):
            // the PC then only uploads what such a device may see anyway (secrets never leave the PC). Moving a linked PC to another account stays admin-only.
            var admin = ctx.Session.Has(Permissions.Admin);
            if (!admin && s.CloudSync.Linked && !string.Equals(s.CloudSync.LinkedUser, user.Trim(), StringComparison.OrdinalIgnoreCase))
                throw new RpcException("forbidden", "Der PC ist schon mit einem anderen Cloud-Konto verbunden – umstellen kann nur ein Gerät mit Admin-Recht oder der PC selbst.");
            var result = await s.CloudSync.LinkAsync(ctx.OptStr("api", 300), user, auth, enc);
            if (!ctx.Session.IsLocalAdmin) try { s.Platform.Desktop.ShowToast("Mit Cloud-Konto verbunden", $"{ctx.Session.Who} hat diesen PC mit dem Konto „{user.Trim()}“ verbunden. Trennen: Profil → Cloud am PC."); } catch { /* the notice is optional */ }
            return result;
        });
        rpc.Register("cloud.unlink", async _ => await s.CloudSync.UnlinkAsync());
        rpc.Register("cloud.syncNow", async _ => { await s.CloudSync.SyncAsync(force: true); return s.CloudSync.Status(); });
        rpc.Register("inbox.list", _ => new { items = s.Inbox.List() });
        rpc.Register("inbox.send", ctx =>
        {
            var item = s.Inbox.Add(ctx.Str("text", InboxService.MaxText + 10), ctx.Session.Who);
            string? opened = null;
            if (ctx.OptBool("open") == true && item.Kind == "link") opened = s.Inbox.Open(item.Id);
            if (!ctx.Session.IsLocalAdmin) try { s.Platform.Desktop.ShowToast("Vom Handy gesendet", item.Kind == "link" ? item.Text : (item.Text.Length > 80 ? item.Text[..80] + "…" : item.Text)); } catch { /* a missing desktop notification never stops the send */ }
            return new { item, message = opened ?? "Gesendet" };
        });
        rpc.Register("inbox.open", ctx => new { message = s.Inbox.Open(ctx.Str("id", 40)) });
        rpc.Register("inbox.remove", ctx => s.Inbox.Remove(ctx.Str("id", 40)));
        rpc.Register("inbox.clear", _ => { s.Inbox.Clear(); return true; });
        rpc.Register("activity.get", ctx => s.Activity.View(ctx.Session.Has(Permissions.Manage), DateTime.UtcNow));
        rpc.Register("activity.set", ctx => { s.Activity.Set(ctx.Bind<ActivityFile>()); return s.Activity.View(true, DateTime.UtcNow); });
        // What the PC plays right now (Spotify, a video in Firefox …) – read from Windows' media sessions; a short cache so many windows do not all ask Windows.
        rpc.Register("media.now", ctx =>
        {
            var np = s.Platform.NowPlaying;
            if (!np.Supported) return new { supported = false };
            var i = s.NowPlayingCached();
            if (i == null) return (object)new { supported = true, active = false, playing = false, app = "", title = "", artist = "", positionMs = 0L, durationMs = 0L, coverKey = "", cover = (string?)null };
            // The cover goes along only when the asking window does not have this song's cover yet ("have" = its key) – not every few seconds.
            var have = ctx.OptStr("have", 24);
            return new { supported = true, active = true, playing = i.Playing, app = i.App, title = i.Title, artist = i.Artist, positionMs = i.PositionMs, durationMs = i.DurationMs, coverKey = i.CoverKey, cover = have == i.CoverKey ? null : i.Cover };
        });
        rpc.Register("media.key", async ctx =>
        {
            var key = ctx.Str("key", 20);
            if (!ActionRunner.MediaKeys.ContainsKey(key)) throw new RpcException("invalid-params", "Unbekannte Medientaste.");
            var r = await s.Runner.RunAsync(new[] { new ActionStep { Type = StepType.MediaKey, Ref = key } }, ctx.Session.Who);
            if (r.FirstOrDefault() is { } m && m.StartsWith("Fehler: ")) throw new RpcException("media-key", m["Fehler: ".Length..]);
            return true;
        });
        rpc.Register("widgets.list", _ => new { widgets = s.Widgets.List(), desktopSupported = s.Platform.DesktopWidgets.Supported });
        rpc.Register("widgets.save", ctx => s.Widgets.Save(ctx.Bind<CustomWidget>()));
        rpc.Register("widgets.remove", ctx => { s.Widgets.Remove(ctx.Str("id", 64)); return true; });
        rpc.Register("quick.list", ctx => new { actions = s.QuickActions.List() });
        rpc.Register("quick.save", ctx => s.QuickActions.Save(ctx.Bind<QuickAction>()));
        rpc.Register("quick.remove", ctx => { s.QuickActions.Remove(ctx.Str("id", 64)); return true; });
        rpc.Register("compat.check", ctx => s.Compat.CheckAsync(ctx.Str("appId", 12), ctx.OptStr("itemId", 64),
            ctx.Params.TryGetProperty("refresh", out var rf) && rf.ValueKind == JsonValueKind.True));
        // ------------------------------------------------------------ push messages to this device (also while the app is closed)
        string PushDevice(RpcContext ctx) => ctx.Session.Device?.Id ?? throw new RpcException("not-supported", "Am PC selbst kommen Benachrichtigungen von Windows – Push ist für gekoppelte Handys und Tablets.");
        rpc.Register("push.info", ctx => new
        {
            publicKey = s.Push.PublicKey(), categories = WebPushService.Categories,
            subscriptions = ctx.Session.Device == null ? new List<object>() : s.Push.ForDevice(ctx.Session.Device.Id).Select(x => (object)new { x.Endpoint, x.Categories, x.CreatedAt, x.LastSentAt, x.LastError }).ToList(),
        });
        rpc.Register("push.subscribe", ctx =>
        {
            s.Push.Subscribe(PushDevice(ctx), ctx.Str("endpoint", 1000), ctx.Str("p256dh", 120), ctx.Str("auth", 40),
                ctx.Params.TryGetProperty("categories", out var c) && c.ValueKind == JsonValueKind.Array ? c.EnumerateArray().Select(x => x.GetString() ?? "").Take(20).ToList() : null);
            return true;
        });
        rpc.Register("push.subscribeApp", ctx =>
        {
            s.Push.SubscribeApp(PushDevice(ctx), ctx.Str("room", 6), ctx.Str("key", 64),
                ctx.Params.TryGetProperty("categories", out var c) && c.ValueKind == JsonValueKind.Array ? c.EnumerateArray().Select(x => x.GetString() ?? "").Take(20).ToList() : null);
            return true;
        });
        rpc.Register("push.unsubscribe", ctx => { s.Push.Unsubscribe(PushDevice(ctx), ctx.OptStr("endpoint", 1000)); return true; });
        rpc.Register("push.test", async ctx =>
        {
            var subs = s.Push.ForDevice(PushDevice(ctx));
            if (subs.Count == 0) throw new RpcException("not-found", "Auf diesem Gerät sind Push-Benachrichtigungen nicht eingeschaltet.");
            var payload = JsonSerializer.Serialize(new { title = "Test vom PC", body = "Push-Benachrichtigungen funktionieren.", link = "/notifications", tag = "push-test" });
            var errors = new List<string>();
            foreach (var sub in subs) if (await s.Push.SendAsync(sub, payload) is { } e) errors.Add(e);
            return new { sent = subs.Count - errors.Count, errors };
        });
        // ------------------------------------------------------------ mods (folder based, backup before every change)
        rpc.Register("mods.overview", _ => s.Mods.Overview());
        rpc.Register("mods.list", ctx => s.Mods.List(ctx.Str("itemId", 64)));
        rpc.Register("mods.suggest", ctx => new { folders = s.Mods.Suggest(ctx.Str("itemId", 64)) });
        rpc.Register("mods.configure", ctx => { s.Mods.Configure(ctx.Str("itemId", 64), ctx.Str("modsPath", 200)); return true; });
        rpc.Register("mods.toggle", ctx => { s.Mods.Toggle(ctx.Str("itemId", 64), ctx.Str("name", 200), ctx.Params.GetProperty("enabled").GetBoolean()); return true; });
        rpc.Register("mods.preview", ctx => s.Mods.Preview(ctx.Str("itemId", 64), ctx.Str("zip", 260)));
        rpc.Register("mods.install", ctx => { s.GameState.Before(ctx.Str("itemId", 64), "Vor Mod-Installation"); return s.Mods.Install(ctx.Str("itemId", 64), ctx.Str("zip", 260), ctx.Params.TryGetProperty("overwrite", out var ow) && ow.ValueKind == JsonValueKind.True); });
        rpc.Register("mods.remove", ctx => s.Mods.Remove(ctx.Str("itemId", 64), ctx.Str("name", 200)));
        rpc.Register("mods.restore", ctx => { s.GameState.Before(ctx.Str("itemId", 64), "Vor Mod-Wiederherstellung"); return s.Mods.Restore(ctx.Str("itemId", 64), ctx.Str("backup", 40)); });
        // ------------------------------------------------------------ window layouts, controllers, RGB (OpenRGB)
        rpc.Register("layouts.list", _ => s.Layouts.List());
        rpc.Register("layouts.current", _ => s.Layouts.Current());
        rpc.Register("layouts.capture", ctx => s.Layouts.Capture(ctx.Str("id", 48), ctx.Str("name", 40),
            ctx.Params.TryGetProperty("processes", out var pr) && pr.ValueKind == JsonValueKind.Array ? pr.EnumerateArray().Select(x => x.GetString() ?? "").Take(30).ToList() : null));
        rpc.Register("layouts.save", ctx => s.Layouts.Save(ctx.Bind<WindowLayout>()));
        rpc.Register("layouts.remove", ctx => { s.Layouts.Remove(ctx.Str("id", 48)); return true; });
        rpc.Register("layouts.apply", ctx => new { results = s.Layouts.Apply(ctx.Str("id", 48)) });
        rpc.Register("input.list", _ => s.Input.List());
        rpc.Register("input.devices", _ => s.Input.Devices());
        rpc.Register("input.save", ctx => s.Input.Save(ctx.Bind<RemapProfile>()));
        rpc.Register("input.remove", ctx => { s.Input.Remove(ctx.Str("id", 48)); return true; });
        rpc.Register("input.setEnabled", ctx => { s.Input.SetEnabled(ctx.Str("id", 48), ctx.Bool("enabled")); return true; });
        rpc.Register("input.pause", ctx => { s.Input.SetPaused(ctx.Bool("paused")); return true; });
        rpc.Register("input.capture", async _ => await s.Input.CaptureAsync(CancellationToken.None));
        rpc.Register("controllers.list", _ => new { supported = s.Platform.Controllers.Supported, controllers = s.Platform.Controllers.List() });
        rpc.Register("controllers.state", ctx => (object?)s.Platform.Controllers.State(ctx.Params.GetProperty("index").GetInt32()) ?? new { connected = false });
        rpc.Register("controllers.rumble", ctx =>
        {
            var e = s.Platform.Controllers.Rumble(ctx.Params.GetProperty("index").GetInt32(), 400, 0.6);
            if (e != null) throw new RpcException("failed", e);
            return true;
        });
        rpc.Register("rgb.settings", _ => s.Rgb.Settings());
        rpc.Register("rgb.configure", ctx => { s.Rgb.Configure(ctx.Str("host", 64), ctx.Params.TryGetProperty("port", out var p) ? p.GetInt32() : 6742); return true; });
        rpc.Register("rgb.status", async _ => await s.Rgb.StatusAsync());
        rpc.Register("rgb.setColor", async ctx => new { devices = await s.Rgb.SetColorAsync(ctx.Str("color", 7),
            ctx.Params.TryGetProperty("deviceId", out var d) && d.ValueKind == JsonValueKind.Number ? d.GetUInt32() : null) });
        rpc.Register("rgb.loadProfile", async ctx => await s.Rgb.LoadProfileAsync(ctx.Str("name", 60)));
        rpc.Register("runs.list", _ => new { runs = s.Runs.List() });
        rpc.Register("runs.cancel", ctx => { s.Runs.Cancel(ctx.Str("id", 40)); return true; });
        rpc.Register("quick.reorder", ctx => { s.QuickActions.Reorder(ctx.Params.GetProperty("ids").EnumerateArray().Select(x => x.GetString() ?? "").Take(500).ToList()); return true; });
        rpc.Register("quick.run", async ctx =>
        {
            var qa = s.QuickActions.Get(ctx.Str("id", 64)) ?? throw NotFound();
            var by = $"{ctx.Session.Who} (Quick Action {qa.Name})";
            // Every run is followed step by step (runs.list) and can be cancelled (runs.cancel).
            var (run, done) = s.Runs.Start(qa.Name, qa.Id, qa.Steps, by);
            // With waiting the run takes longer than a request may: it continues on the PC, the result comes as a notification.
            if (ActionRunner.TakesLong(qa.Steps))
            {
                _ = done.ContinueWith(t =>
                {
                    var r = t.Result;
                    var title = run.State == "cancelled" ? $"„{qa.Name}“ abgebrochen" : $"Quick Action „{qa.Name}“ fertig";
                    s.Notifications.Push("quick:" + qa.Id, run.State is "failed" or "cancelled" ? Severity.Warning : Severity.Success, title, string.Join(" · ", r), "/quick");
                }, TaskScheduler.Default);
                return new { results = new[] { "Läuft auf dem PC – Fortschritt unter Quick Actions, das Ergebnis kommt als Benachrichtigung." }, background = true, runId = run.Id };
            }
            return (object?)new { results = await done, runId = run.Id };
        });

        // ------------------------------------------------------------ profiles
        rpc.Register("profiles.list", ctx => s.Profiles.Get());
        rpc.Register("profiles.save", ctx =>
        {
            if (ctx.Params.TryGetProperty("autoSwitch", out var a) && a.ValueKind is JsonValueKind.True or JsonValueKind.False && !ctx.Params.TryGetProperty("profile", out _))
            { s.Profiles.SetAutoSwitch(a.GetBoolean()); return true; }
            var saved = s.Profiles.Save(ctx.Params.GetProperty("profile").Deserialize<Profile>(Json.Options) ?? throw new RpcException("invalid-params", "Profil fehlt."));
            s.Hotkeys.RegisterAll(); // the profile's hotkey list may have changed
            return saved;
        });
        rpc.Register("profiles.remove", ctx => { s.Profiles.Remove(ctx.Str("id", 64)); s.Hotkeys.RegisterAll(); return true; });
        rpc.Register("profiles.copy", ctx => s.Profiles.Copy(ctx.Str("id", 64)));
        rpc.Register("profiles.activate", ctx => s.Profiles.Activate(ctx.Str("id", 64), $"Manuell ({ctx.Session.Who})"));
        rpc.Register("profiles.revert", ctx => (object?)s.Profiles.Revert($"Manuell ({ctx.Session.Who})") ?? throw new RpcException("none", "Kein vorheriges Profil gespeichert."));

        // ------------------------------------------------------------ automations
        rpc.Register("automations.list", ctx => new { rules = s.Automations.List() });
        rpc.Register("automations.save", ctx => s.Automations.Save(ctx.Bind<AutomationRule>()));
        rpc.Register("automations.remove", ctx => { s.Automations.Remove(ctx.Str("id", 64)); return true; });
        rpc.Register("automations.copy", ctx => s.Automations.Copy(ctx.Str("id", 64)));
        rpc.Register("automations.test", async ctx =>
        {
            var id = ctx.Str("id", 64);
            var rule = s.Automations.List().FirstOrDefault(r => r.Id == id) ?? throw NotFound();
            if (ActionRunner.TakesLong(rule.Actions)) { _ = s.Automations.Test(id); return new { results = new[] { "Läuft auf dem PC – das Ergebnis steht gleich im Verlauf der Regel." }, background = true }; }
            return (object?)new { results = await s.Automations.Test(id) };
        });

        // ------------------------------------------------------------ hotkeys
        rpc.Register("hotkeys.test", async ctx =>
        {
            var h = s.Hotkeys.List().FirstOrDefault(x => x.Id == ctx.Str("id", 64)) ?? throw NotFound();
            if (h.QuickActionId != null && s.QuickActions.Get(h.QuickActionId) is { } qa && ActionRunner.TakesLong(qa.Steps))
            { _ = s.RunHotkey(h); return new { results = new[] { "Läuft auf dem PC – Fehler kommen als Benachrichtigung." } }; }
            return (object?)new { results = await s.RunHotkey(h) };
        });
        rpc.Register("hotkeys.list", ctx => s.Hotkeys.ListWithStatus());
        rpc.Register("hotkeys.save", ctx => s.Hotkeys.Save(ctx.Bind<Hotkey>()));
        rpc.Register("hotkeys.remove", ctx => { s.Hotkeys.Remove(ctx.Str("id", 64)); return true; });

        // ------------------------------------------------------------ history
        rpc.Register("history.get", ctx => s.History.Get());
        rpc.Register("history.sessions", ctx => s.History.Sessions(
            ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("from", out var hf) && hf.ValueKind == JsonValueKind.String && hf.TryGetDateTime(out var fd) ? fd.ToUniversalTime() : null,
            ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("to", out var ht) && ht.ValueKind == JsonValueKind.String && ht.TryGetDateTime(out var td) ? td.ToUniversalTime() : null));
        rpc.Register("history.startTimes", _ => s.History.StartTimeReport(s.Sessions.PeriodSeconds));
        rpc.Register("history.clear", ctx => { s.History.Clear(); return true; });

        // ------------------------------------------------------------ sounds
        rpc.Register("sounds.list", ctx => new { data = s.Soundboard.Get(), missing = s.Soundboard.Missing(), playing = s.Soundboard.Playing(), supported = s.Audio.Engine.Supported, reason = s.Audio.Engine.UnsupportedReason });
        rpc.Register("sounds.uploadBegin", ctx => new { uploadId = s.Soundboard.UploadBegin(ctx.Str("name", 200), ctx.Params.GetProperty("size").GetInt64()) });
        rpc.Register("sounds.uploadChunk", ctx => { s.Soundboard.UploadChunk(ctx.Str("uploadId", 64), ctx.Str("data", 800_000)); return true; });
        rpc.Register("sounds.uploadEnd", ctx => s.Soundboard.UploadEnd(ctx.Str("uploadId", 64)));
        rpc.Register("sounds.importUrl", async ctx => (object?)await s.Soundboard.ImportUrl(ctx.Str("url", 1000), ctx.OptStr("name", 80)));
        rpc.Register("sounds.update", ctx => s.Soundboard.Update(ctx.Bind<SoundboardService.SoundUpdate>()));
        rpc.Register("sounds.remove", ctx => { s.Soundboard.Remove(ctx.Str("id", 64)); return true; });
        rpc.Register("sounds.play", ctx => s.Soundboard.Play(ctx.Str("id", 64)) is { } err ? throw new RpcException("audio", err) : true);
        rpc.Register("sounds.fetch", ctx => s.Soundboard.ReadChunk(ctx.Str("id", 64), ctx.OptLong("offset") ?? 0, ctx.Int("length", 262_144, 1, 300_000)));
        rpc.Register("sounds.stop", ctx => { s.Soundboard.Stop(ctx.Str("playbackId", 64)); return true; });
        rpc.Register("sounds.stopAll", ctx => { s.Soundboard.StopAll(); return true; });
        rpc.Register("sounds.pause", ctx => { s.Soundboard.Pause(ctx.Str("playbackId", 64), true); return true; });
        rpc.Register("sounds.resume", ctx => { s.Soundboard.Pause(ctx.Str("playbackId", 64), false); return true; });
        rpc.Register("sounds.saveCollection", ctx => s.Soundboard.SaveCollection(ctx.Bind<SoundCollection>()));
        rpc.Register("sounds.removeCollection", ctx => { s.Soundboard.RemoveCollection(ctx.Str("id", 64)); return true; });
        rpc.Register("sounds.setActiveCollection", ctx => { s.Soundboard.SetActiveCollection(ctx.OptStr("id", 64)); return true; });
        rpc.Register("sounds.exportConfig", ctx => s.Soundboard.ExportConfig());
        rpc.Register("sounds.importConfig", ctx => new { applied = s.Soundboard.ImportConfig(ctx.Params.GetProperty("config")) });

        // ------------------------------------------------------------ audio
        rpc.Register("audio.state", ctx => s.Audio.State());
        rpc.Register("audio.save", ctx => s.Audio.Save(ctx.Bind<AudioSettings>()));
        rpc.Register("audio.resetRouting", ctx => s.Audio.ResetRouting((id, flow) => s.Platform.Controls.SetDefaultDevice(id, flow)));
        rpc.Register("audio.testTone", ctx =>
        {
            int? volume = ctx.Params.TryGetProperty("volume", out var v) && v.ValueKind == System.Text.Json.JsonValueKind.Number ? v.GetInt32() : null;
            return s.Audio.TestTone(ctx.Str("target", 20, false), ctx.Params.TryGetProperty("deviceId", out _) ? ctx.OptStr("deviceId", 512) ?? "" : null, volume) is { } err ? throw new RpcException("audio", err) : true;
        });
        rpc.Register("audio.micTest", async ctx => await s.Audio.MicTest(ctx.Session, ctx.OptStr("deviceId", 512)));
        rpc.Register("audio.subscribe", ctx => { lock (ctx.Session.Subscriptions) ctx.Session.Subscriptions.Add(AudioService.LevelTopic); return true; });
        rpc.Register("audio.unsubscribe", ctx => { lock (ctx.Session.Subscriptions) ctx.Session.Subscriptions.Remove(AudioService.LevelTopic); return true; });
        rpc.Register("audio.diagnose", ctx => new { at = DateTime.UtcNow, checks = s.Audio.Diagnose() });

        // ------------------------------------------------------------ monitor / network
        // One look at the values (JARVIS: "Ist meine GPU ausgelastet?"), kept 2 s so several questions measure once.
        rpc.Register("monitor.now", _ => s.MetricsNow());
        rpc.Register("system.topProcesses", async ctx => await s.ProcessUsage.TopAsync());
        rpc.Register("system.closeProgram", async ctx => await s.ProcessUsage.CloseAsync(ctx.Str("name", 120), ctx.Bool("force")));
        rpc.Register("monitor.subscribe", ctx => s.Monitor.Subscribe(ctx.Session));
        rpc.Register("monitor.unsubscribe", ctx => { s.Monitor.Unsubscribe(ctx.Session); return true; });
        // 3.66 – history for the detail views (only what was measured while somebody looked), FPS, the advisor, drive health.
        rpc.Register("monitor.history", ctx => new { points = s.Monitor.History(ctx.Int("seconds", 600, 30, 3600), ctx.Int("points", 120, 10, 600)) });
        rpc.Register("fps.status", _ => s.Fps.Live());
        rpc.Register("fps.sessions", ctx => new { sessions = s.Fps.List(ctx.OptStr("itemId", 80)) });
        rpc.Register("fps.forget", ctx => s.Fps.Forget(ctx.Str("id", 80)));
        rpc.Register("fps.allow", _ => new { message = s.Fps.RequestPermission() });
        rpc.Register("perf.insights", async _ => (object?)await s.Insights());
        rpc.Register("disk.health", async ctx => (object?)new { drives = await s.DriveHealth() });
        rpc.Register("network.diagnose", async ctx => (object?)await s.Network.Run());

        // ------------------------------------------------------------ notifications
        rpc.Register("notifications.list", ctx => new { items = s.Notifications.List(ctx.Bool("history"), ctx.OptStr("category", 20)), unread = s.Notifications.Unread() });
        rpc.Register("notifications.markRead", ctx => { s.Notifications.MarkRead(ctx.OptStr("id", 64)); return true; });
        rpc.Register("notifications.clearHistory", ctx => { s.Notifications.ClearHistory(); return true; });
        rpc.Register("notifications.dismiss", ctx => { s.Notifications.Dismiss(ctx.Str("id", 64)); return true; });
        rpc.Register("notifications.dismissAll", ctx => { s.Notifications.DismissAll(); return true; });

        // ------------------------------------------------------------ settings
        rpc.Register("settings.get", ctx =>
        {
            var set = s.Settings.Get();
            var hasSecret = set.RelaySecretProtected != null;
            set.RelaySecretProtected = null;
            set.SteamApiKeyProtected = null; // secrets never leave the PC
            set.GgDealsKeyProtected = null;
            set.ObsPasswordProtected = null;
            return new { settings = set, relaySecretSet = hasSecret, dataDir = ctx.Session.IsLocalAdmin ? s.Paths.DataDir : null, restartRequired = set.Port != s.Web.Port || set.LanAccess != s.Web.LanAccess, webStartError = s.Web.StartError };
        });
        rpc.Register("library.findCover", async ctx => (object?)new { cover = await s.Covers.FindForAsync(ctx.Str("id", 64)) });
        rpc.Register("launchers.list", ctx => s.Launchers.List(ctx.Str("source", 10)));
        rpc.Register("launchers.sync", ctx => s.Launchers.Sync(ctx.Str("source", 10)));
        rpc.Register("launchers.install", ctx => s.Launchers.Install(ctx.Str("source", 10), ctx.Str("id", 128)) is { } err ? throw new RpcException("unsupported", err) : (object)true);
        rpc.Register("steam.list", _ => s.Steam.List());
        rpc.Register("steam.sync", async _ => await s.Steam.SyncAsync(force: true));
        rpc.Register("steam.link", async ctx => await s.Steam.Link(ctx.Str("profile", 200), ctx.Params.TryGetProperty("apiKey", out var k) ? k.GetString() : null));
        rpc.Register("steam.unlink", _ => s.Steam.Unlink());
        rpc.Register("steam.install", ctx => s.Steam.Install(ctx.Str("appId", 10)) is { } err ? throw new RpcException("unsupported", err) : (object)true);
        rpc.Register("gamepass.list", _ => s.GamePass.List());
        rpc.Register("gamepass.sync", async _ => await s.GamePass.SyncAsync(force: true));
        rpc.Register("gamepass.install", ctx => s.GamePass.OpenInstallPage(ctx.Str("id", 12)) is { } err ? throw new RpcException("unsupported", err) : (object)true);
        rpc.Register("settings.save", ctx =>
        {
            var r = s.Settings.SaveGeneral(ctx.Bind<SettingsService.GeneralUpdate>());
            r.RelaySecretProtected = null; // secrets never leave the PC
            r.SteamApiKeyProtected = null;
            r.GgDealsKeyProtected = null;
            r.ObsPasswordProtected = null;
            return r;
        });
        // The three switches "how is this PC found": also from the owner's own devices (right "manage") – all of them only open ways to a login,
        // never the login itself. Addresses, ports and relay stay at the PC (settings.saveSecurity).
        rpc.Register("settings.reach", ctx =>
        {
            bool? B(string n) => ctx.Params.TryGetProperty(n, out var v) ? v.ValueKind switch { System.Text.Json.JsonValueKind.True => true, System.Text.Json.JsonValueKind.False => false, _ => null } : null;
            var u = new SettingsService.SecurityUpdate { LanAccess = B("lanAccess"), CloudLink = B("cloudLink"), LanLink = B("lanLink") };
            if (u.LanAccess == null && u.CloudLink == null && u.LanLink == null) throw new RpcException("invalid-params", "Keine Änderung.");
            var r = s.Settings.SaveSecurity(u, s.Platform.Secrets);
            if (!ctx.Session.IsLocalAdmin) Log.Info("settings", $"Erreichbarkeit geändert von {ctx.Session.Who}");
            return new { lanAccess = r.LanAccess, cloudLink = r.CloudLink, lanLink = r.LanLink };
        });
        // The account signed in in the PC's own window: from then on phones with the same account find this PC in the Wi-Fi, also without the cloud.
        rpc.Register("account.here", ctx =>
        {
            if (!ctx.Session.IsLocalAdmin) throw new RpcException("forbidden", "Das geht nur am PC selbst.");
            return new { ok = s.CloudSync.RememberLan(ctx.Str("user", 30), ctx.Str("enc", 80), ctx.Bool("move")), user = s.CloudSync.LanAccount()?.user };
        });
        rpc.Register("lan.status", _ => new { link = s.Lan.Status(), user = s.CloudSync.LanAccount()?.user });
        rpc.Register("settings.saveSecurity", ctx =>
        {
            var u = ctx.Bind<SettingsService.SecurityUpdate>();
            // Changing how the PC is reachable is only allowed from the PC itself.
            if (!ctx.Session.IsLocalAdmin && (u.LanAccess != null || u.Port != null || u.CloudLink != null || u.LanLink != null || u.RelayEnabled != null || u.RelayUrl != null || u.RelaySecret != null || u.RelayCompanionId != null))
                throw new RpcException("forbidden", "Verbindungseinstellungen können nur direkt am PC geändert werden.");
            // Where updates and plugins come from and which web pages may connect: only at the PC – a remote device could
            // otherwise switch to an unsigned update source or let a foreign page in.
            if (!ctx.Session.IsLocalAdmin && (u.UpdateManifestUrl != null || u.PluginCatalogUrl != null || u.WebAppUrl != null || u.PublicUrl != null || u.AutoInstallUpdates != null))
                throw new RpcException("forbidden", "Update-Quelle, Plugin-Katalog, erlaubte Web-Adressen und automatisches Installieren können nur direkt am PC geändert werden.");
            var r = s.Settings.SaveSecurity(u, s.Platform.Secrets);
            r.RelaySecretProtected = null;
            r.SteamApiKeyProtected = null;
            r.GgDealsKeyProtected = null;
            r.ObsPasswordProtected = null;
            return r;
        });

        // ------------------------------------------------------------ autostart
        rpc.Register("autostart.get", ctx => new { supported = s.Platform.Autostart.Supported, enabled = s.Platform.Autostart.Supported && s.Platform.Autostart.IsEnabled() });
        rpc.Register("autostart.set", ctx =>
        {
            var err = s.Platform.Autostart.SetEnabled(ctx.Bool("enabled"));
            if (err != null) throw new RpcException("autostart", err);
            Changed(s, "autostart");
            return new { enabled = s.Platform.Autostart.IsEnabled() };
        });

        // ------------------------------------------------------------ updates
        rpc.Register("updates.status", ctx => s.Updates.Status());
        rpc.Register("updates.check", async ctx => await s.Updates.Check());
        rpc.Register("updates.download", async ctx => await s.Updates.Download());
        rpc.Register("updates.install", ctx =>
        {
            // A paired device with the admin right may start the install (the file is signed and SHA-256 checked again right before replacing) –
            // but never while a game runs: the PC restarts the companion and the update must not interrupt a session.
            if (!ctx.Session.IsLocalAdmin && GameActivity.Running) throw new RpcException("update", "Gerade läuft ein Spiel – installiere das Update nach dem Spielen (oder direkt am PC).");
            return s.Updates.Install() is { } err ? throw new RpcException("update", err) : true;
        });
        rpc.Register("updates.rollback", ctx => s.Updates.Rollback() is { } err ? throw new RpcException("update", err) : true);

        // ------------------------------------------------------------ network, storage, power, notes
        rpc.Register("network.subscribe", ctx => s.NetMonitor.Subscribe(ctx.Session));
        rpc.Register("network.unsubscribe", ctx => { s.NetMonitor.Unsubscribe(ctx.Session); return true; });
        rpc.Register("network.history", _ => s.NetMonitor.History());
        rpc.Register("network.targets", _ => new { targets = s.Settings.Get().PingTargets });
        rpc.Register("network.setTargets", ctx =>
        {
            var list = ctx.Params.TryGetProperty("targets", out var t) && t.ValueKind == JsonValueKind.Array ? t.Deserialize<List<PingTarget>>(Json.Options) ?? new() : new();
            var r = s.Settings.SetPingTargets(list).PingTargets;
            s.NetMonitor.RefreshTargets();
            return new { targets = r };
        });
        rpc.Register("storage.get", _ => s.Storage.Get());
        rpc.Register("storage.scan", ctx => s.Storage.Scan(ctx.OptStr("id", 64)));
        rpc.Register("storage.openFolder", ctx => { s.Storage.OpenFolder(ctx.Str("id", 64)); return true; });

        // ------------------------------------------------------------ files between devices and the PC (one folder only)
        rpc.Register("files.list", _ => s.Transfer.List());
        rpc.Register("files.uploadBegin", ctx => new { uploadId = s.Transfer.UploadBegin(ctx.Str("name", 260), ctx.Params.GetProperty("size").GetInt64(), ctx.Session.Who) });
        rpc.Register("files.uploadChunk", ctx => new { received = s.Transfer.UploadChunk(ctx.Str("uploadId", 40), ctx.Str("data", 800_000)) });
        rpc.Register("files.uploadEnd", ctx => s.Transfer.UploadEnd(ctx.Str("uploadId", 40)));
        rpc.Register("files.read", ctx => s.Transfer.Read(ctx.Str("name", 260),
            ctx.Params.TryGetProperty("offset", out var o) ? o.GetInt64() : 0, ctx.Params.TryGetProperty("length", out var l) ? l.GetInt32() : TransferService.MaxChunkBytes));
        rpc.Register("files.remove", ctx => { s.Transfer.Remove(ctx.Str("name", 260)); return true; });
        rpc.Register("files.rename", ctx => s.Transfer.Rename(ctx.Str("name", 260), ctx.Str("newName", 160)));
        rpc.Register("files.openFolder", _ => { s.Transfer.OpenFolder(); return true; });
        rpc.Register("files.setFolder", ctx =>
        {
            var f = ctx.OptStr("folder", 260);
            var set = s.Settings.SetTransferFolder(string.IsNullOrWhiteSpace(f) ? null : TransferService.CheckFolder(f));
            return new { folder = s.Transfer.Folder, custom = set.TransferFolder != null };
        });
        rpc.Register("files.clean", _ => new { removed = s.Transfer.CleanOld(Math.Max(1, s.Settings.Get().ShelfCleanDays)) });

        // ------------------------------------------------------------ file transfer by QR code (3.64): PC side needs "manage"; the phone side
        // needs no account – every call is tied to a share the PC created, the phone proved the QR secret and the PC allowed.
        rpc.Register("share.create", ctx =>
        {
            var names = ctx.Params.TryGetProperty("files", out var fa) && fa.ValueKind == System.Text.Json.JsonValueKind.Array
                ? fa.EnumerateArray().Where(x => x.ValueKind == System.Text.Json.JsonValueKind.String).Select(x => x.GetString()!).Take(50).ToList() : null;
            return s.Shares.Create(ctx.Str("direction", 10), names, ctx.Session.Who);
        });
        rpc.Register("share.approve", ctx => { s.Shares.Approve(ctx.Str("id", 20)); return true; });
        rpc.Register("share.reject", ctx => { s.Shares.Reject(ctx.Str("id", 20)); return true; });
        rpc.Register("share.revoke", ctx => { s.Shares.Revoke(ctx.Str("id", 20)); return true; });
        rpc.Register("share.list", _ => s.Shares.List());
        rpc.Register("share.clearHistory", _ => { s.Shares.ClearHistory(); return true; });
        rpc.Register("share.hello", ctx => s.Shares.Hello(ctx.Str("id", 20), ctx.Session));
        rpc.Register("share.join", ctx => s.Shares.Join(ctx.Str("id", 20), ctx.Str("proof", 100), ctx.OptStr("device", 60) ?? "Gerät", ctx.OptStr("resume", 60), ctx.Session));
        rpc.Register("share.info", ctx => s.Shares.Info(ctx.Str("id", 20), ctx.Session));
        rpc.Register("share.read", ctx => s.Shares.Read(ctx.Str("id", 20), ctx.Str("name", 260),
            ctx.Params.TryGetProperty("offset", out var so) ? so.GetInt64() : 0, ctx.Params.TryGetProperty("length", out var sl) ? sl.GetInt32() : TransferService.MaxChunkBytes, ctx.Session));
        rpc.Register("share.done", ctx => s.Shares.Done(ctx.Str("id", 20), ctx.Str("name", 260), ctx.Session));
        rpc.Register("share.uploadBegin", ctx => { var (uploadId, name) = s.Shares.UploadBegin(ctx.Str("id", 20), ctx.Str("name", 260), ctx.Params.GetProperty("size").GetInt64(), ctx.Session); return new { uploadId, name }; });
        rpc.Register("share.uploadChunk", ctx => new { received = s.Shares.UploadChunk(ctx.Str("id", 20), ctx.Str("uploadId", 40), ctx.Params.GetProperty("offset").GetInt64(), ctx.Str("data", 800_000), ctx.Session) });
        rpc.Register("share.uploadEnd", ctx => s.Shares.UploadEnd(ctx.Str("id", 20), ctx.Str("uploadId", 40), ctx.Session));
        rpc.Register("share.finish", ctx => s.Shares.Finish(ctx.Str("id", 20), ctx.Session));

        // ------------------------------------------------------------ screenshots and clips (only picture/video files of known folders)
        rpc.Register("captures.list", _ => s.Captures.List());
        rpc.Register("captures.scan", ctx => { _ = s.Captures.ScanAsync(); return true; });
        rpc.Register("captures.thumbs", ctx => new { thumbs = s.Captures.Thumbs(ctx.Params.GetProperty("ids").EnumerateArray().Select(x => x.GetString() ?? "").Take(24).ToList()) });
        rpc.Register("captures.read", ctx => s.Captures.Read(ctx.Str("id", 16),
            ctx.Params.TryGetProperty("offset", out var o) ? o.GetInt64() : 0, ctx.Params.TryGetProperty("length", out var l) ? l.GetInt32() : TransferService.MaxChunkBytes));
        rpc.Register("captures.update", ctx => s.Captures.Update(ctx.Str("id", 16),
            ctx.Params.TryGetProperty("favorite", out var f) && f.ValueKind is JsonValueKind.True or JsonValueKind.False ? f.GetBoolean() : null,
            ctx.Params.TryGetProperty("tags", out var tg) && tg.ValueKind == JsonValueKind.Array ? tg.EnumerateArray().Select(x => x.GetString() ?? "").Take(20).ToList() : null,
            ctx.Params.TryGetProperty("category", out var cg) && cg.ValueKind is JsonValueKind.String or JsonValueKind.Null ? (cg.GetString() ?? "") : null));
        rpc.Register("captures.hashes", ctx => new { hashes = s.Captures.Hashes(ctx.Params.GetProperty("ids").EnumerateArray().Select(x => x.GetString() ?? "").Take(40).ToList()) });
        rpc.Register("captures.remove", ctx => { s.Captures.Remove(ctx.Str("id", 16)); return true; });
        rpc.Register("captures.addFolder", ctx => { s.Captures.AddFolder(ctx.Str("path", 400), ctx.OptStr("label", 40)); return true; });
        rpc.Register("captures.removeFolder", ctx => { s.Captures.RemoveFolder(ctx.Str("path", 400)); return true; });
        // ------------------------------------------------------------ overlay + OBS (recording, replays)
        rpc.Register("overlay.status", _ => new { supported = s.Platform.Overlay.Supported, visible = s.Platform.Overlay.Visible, reason = s.Platform.Overlay.Supported ? null : NullOverlay.Instance.Toggle("full") });
        rpc.Register("overlay.toggle", async ctx =>
        {
            var mode = ctx.OptStr("mode", 10) ?? "full";
            if (mode is not ("full" or "mini")) throw new RpcException("invalid-params", "Modus muss „full“ oder „mini“ sein.");
            return await s.Capture.ToggleOverlay(mode) is { } err ? throw new RpcException("unsupported", err) : (object)new { visible = s.Platform.Overlay.Visible };
        });
        rpc.Register("overlay.hide", _ => { s.Platform.Overlay.Hide(); return true; });
        // JARVIS island at the top of the screen (Windows): on/off for desktop & programs, separately for games.
        rpc.Register("island.get", _ => IslandInfo(s));
        // Which well-known app or website is in front (only its short id) – the island takes its colour when set to "auto".
        rpc.Register("island.front", _ => new { brand = s.Platform.Foreground.FrontBrand() });
        rpc.Register("island.configure", ctx =>
        {
            bool? Opt(string k) => ctx.Params.TryGetProperty(k, out var v) && v.ValueKind is JsonValueKind.True or JsonValueKind.False ? v.GetBoolean() : null;
            var desktop = Opt("desktop"); var games = Opt("games");
            var scope = ctx.Params.TryGetProperty("scope", out var sc) && sc.ValueKind == JsonValueKind.String ? sc.GetString() : null;
            s.Settings.SetIsland(desktop, games, scope);
            // The look (template, eyes, widgets, place, opacity) – changed from the PC or from a phone with the right to do so.
            if (ctx.Params.TryGetProperty("look", out var lk) && lk.ValueKind == JsonValueKind.Object)
            {
                var upd = lk.Deserialize<SettingsService.IslandLookUpdate>(Json.Options) ?? new SettingsService.IslandLookUpdate();
                s.Settings.SetIslandLook(upd);
            }
            var err = s.UpdateIsland();
            return new { info = IslandInfo(s), error = err };
        });
        rpc.Register("overlay.layout", _ => new { layout = s.Settings.Get().OverlayLayout });
        rpc.Register("overlay.saveLayout", ctx =>
        {
            var layout = ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("layout", out var l) && l.ValueKind == JsonValueKind.Object
                ? l.Deserialize<OverlayLayout>(Json.Options) : null; // null = back to the default arrangement
            return new { layout = s.Settings.SetOverlayLayout(layout).OverlayLayout };
        });
        rpc.Register("overlay.presets", _ => new { presets = s.Settings.Get().OverlayPresets });
        rpc.Register("overlay.savePreset", ctx =>
        {
            var layout = ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("layout", out var l) && l.ValueKind == JsonValueKind.Object
                ? l.Deserialize<OverlayLayout>(Json.Options) : null;
            if (layout == null) throw new RpcException("invalid-params", "Layout fehlt.");
            return new { presets = s.Settings.SaveOverlayPreset(ctx.Str("id", 48), ctx.Str("name", 40), layout) };
        });
        rpc.Register("overlay.removePreset", ctx => s.Settings.RemoveOverlayPreset(ctx.Str("id", 48)));
        rpc.Register("overlay.applyPreset", ctx => new { layout = s.Settings.ApplyOverlayPreset(ctx.Str("id", 48)).OverlayLayout });
        rpc.Register("obs.status", async _ => await s.Obs.Status());
        rpc.Register("obs.configure", async ctx =>
        {
            // The password is protected on the PC right away and never returned (like the Steam key).
            var hasPw = ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("password", out var pw) && pw.ValueKind == JsonValueKind.String;
            var password = hasPw ? ctx.Str("password", 200, required: false) : null;
            bool? replay = ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("replayWhilePlaying", out var r) && r.ValueKind is JsonValueKind.True or JsonValueKind.False ? r.GetBoolean() : null;
            s.Settings.SetObs(ctx.OptStr("url", 200), string.IsNullOrEmpty(password) ? null : s.Platform.Secrets.Protect(password), keepPassword: !hasPw, replay);
            s.Obs.Reconnect();
            return await s.Obs.Status();
        });
        rpc.Register("capture.status", async _ => await s.Capture.Status());
        rpc.Register("capture.configure", async ctx =>
        {
            var keys = ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("keys", out var k) && k.ValueKind == JsonValueKind.Object
                ? k.EnumerateObject().Take(50).ToDictionary(p => p.Name, p => p.Value.ValueKind == JsonValueKind.String ? p.Value.GetString() : null) : null;
            var perFunction = ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("actionProviders", out var ap) && ap.ValueKind == JsonValueKind.Object
                ? ap.EnumerateObject().Take(10).ToDictionary(p => p.Name, p => p.Value.ValueKind == JsonValueKind.String ? p.Value.GetString() : null) : null;
            s.Capture.Configure(ctx.OptStr("provider", 20), ctx.OptStr("overlayProvider", 20), keys, perFunction);
            return await s.Capture.Status();
        });
        rpc.Register("capture.recordToggle", async _ => (object)new { message = await s.Capture.Run("record") });
        rpc.Register("capture.replaySave", async _ => (object)new { message = await s.Capture.Run("replay") });
        rpc.Register("capture.replayToggle", async _ => (object)new { message = await s.Capture.Run("buffer") });
        // Names of 1.4 (plugin "Game-Overlay" 1.0.0); they now also use the chosen program.
        rpc.Register("obs.recordToggle", async _ => (object)new { message = await s.Capture.Run("record") });
        rpc.Register("obs.replaySave", async _ => (object)new { message = await s.Capture.Run("replay") });
        rpc.Register("obs.replayToggle", async _ => (object)new { message = await s.Capture.Run("buffer") });
        // OBS only: scene on air and the mute buttons of microphone / desktop audio (the overlay and the phone use them).
        rpc.Register("obs.setScene", async ctx => (object)new { message = await s.Obs.SetScene(ctx.Str("scene", 200)) });
        rpc.Register("obs.muteToggle", async ctx => (object)new { message = await s.Obs.MuteToggle(ctx.Str("kind", 10)) });

        // ------------------------------------------------------------ inventory, error reports, plugin test lab
        rpc.Register("wol.info", async ctx => await Task.Run(() => s.Wake.Get(ctx.Params.TryGetProperty("fresh", out var f) && f.ValueKind == System.Text.Json.JsonValueKind.True)));
        // "PC einschalten" set up by the PC itself: FRITZ!Box access, sealed into the account the PC belongs to (see FritzBox.cs, CloudSyncService).
        rpc.Register("wol.setup", async ctx =>
        {
            var p = ctx.Params; string? pass = ctx.OptStr("pass", 128);
            // From a phone the FRITZ!Box password travels sealed with the device key – plain only from the PC itself.
            if (!ctx.Session.IsLocalAdmin)
            {
                string F(System.Text.Json.JsonElement x, string n) => x.TryGetProperty(n, out var y) && y.ValueKind == System.Text.Json.JsonValueKind.String ? y.GetString() ?? "" : "";
                pass = ctx.Session.Device != null && p.TryGetProperty("sealed", out var sv) && sv.ValueKind == System.Text.Json.JsonValueKind.Object
                    ? s.Rpc.Devices.OpenSealed(ctx.Session.Device.Id, ctx.Session.Nonce, "wol.pass", F(sv, "iv"), F(sv, "ct"), F(sv, "tag")) : null;
            }
            if (string.IsNullOrEmpty(pass)) throw new RpcException("invalid-params", "Bitte das FRITZ!Box-Kennwort eintragen.");
            var account = ctx.Str("account", 30); var ticket = ctx.Str("ticket", 64);
            await s.CloudSync.CheckWakeAsync(account);
            var mac = s.Wake.Get(true).suggestedMac ?? throw new RpcException("no-lan", "Dieser PC hat keinen LAN-Anschluss. Ausgeschaltet wecken geht nur über ein LAN-Kabel.");
            var r = await s.Wake.Fritz.SetupAsync(ctx.OptStr("user", 64), pass, ctx.OptStr("email", 120), mac, "nexus-wake-" + mac.Replace(":", "").ToLowerInvariant());
            if (r.access == null) return new { r.state, r.message, r.users, warning = (string?)null };
            await s.CloudSync.StoreWakeAsync(account, ticket, r.access);
            var warning = await s.CloudSync.TestWakeAsync(account, r.access);
            return (object)new { r.state, r.message, r.users, warning };
        });
        // Other devices of the home network, woken by this PC (the list itself lives on the device that uses it).
        rpc.Register("wol.send", async ctx => { var mac = ctx.Str("mac", 20); var addr = ctx.OptStr("addr", 15); var port = ctx.Int("port", 9, 1, 65535); var count = ctx.Int("count", 5, 1, 20); return new { sent = await Task.Run(() => WakeService.Send(mac, addr, port, count)) }; });
        rpc.Register("wol.ping", async ctx => new { ms = await WakeService.PingAsync(ctx.Str("ip", 15), ctx.Params.TryGetProperty("ports", out var ps) && ps.ValueKind == System.Text.Json.JsonValueKind.Array ? ps.EnumerateArray().Where(x => x.TryGetInt32(out var n) && n is > 0 and < 65536).Select(x => x.GetInt32()).Take(8).ToArray() : Array.Empty<int>()) });
        rpc.Register("wol.fix", _ => { var error = s.Platform.RequestWakeFix(); if (error != null) throw new RpcException("unavailable", error); return new { started = true }; });
        rpc.Register("wol.join", async ctx => new { id = await s.CloudSync.AskWakeAsync(ctx.Str("account", 30)) });
        rpc.Register("wol.approve", async ctx =>
        {
            if (!ctx.Session.IsLocalAdmin) throw new RpcException("forbidden", "Das geht nur am PC selbst.");
            await s.CloudSync.ApproveWakeAsync(ctx.Str("account", 30), ctx.Str("id", 24)); return true;
        });
        rpc.Register("inventory.get", async _ => await Task.Run(() => s.Inventory.Get()));
        rpc.Register("crash.list", _ => new { reports = s.Crashes.List() });
        rpc.Register("crash.create", async ctx => { var id = ctx.Str("itemId", 64); return (object?)await Task.Run(() => s.Crashes.Create(id)); });
        rpc.Register("crash.remove", ctx => s.Crashes.Remove(ctx.Str("id", 40)));
        rpc.Register("crash.export", ctx => new { text = s.Crashes.Export(ctx.Str("id", 40), ctx.Bool("redact")) });
        rpc.Register("plugins.check", ctx => s.Plugins.Check(ctx.Str("id", 64)));

        // ------------------------------------------------------------ savegame vault and configuration versions
        rpc.Register("vault.list", _ => s.Vault.Overview());
        rpc.Register("privacy.status", _ => s.Privacy.Status());
        rpc.Register("moves.list", _ => new { jobs = s.Moves.List() });
        rpc.Register("moves.options", async ctx => { var id = ctx.Str("itemId", 64); return (object?)await Task.Run(() => s.Moves.Options(id)); });
        rpc.Register("moves.plan", ctx => s.Moves.Plan(ctx.Str("itemId", 64), ctx.Str("targetLibrary", 400), ctx.Session.Who));
        rpc.Register("moves.start", async ctx => { var id = ctx.Str("id", 40); return (object?)await Task.Run(() => s.Moves.Start(id)); });
        rpc.Register("moves.pause", ctx => s.Moves.Pause(ctx.Str("id", 40)));
        rpc.Register("moves.switch", async ctx => { var id = ctx.Str("id", 40); return (object?)await Task.Run(() => s.Moves.Switch(id)); });
        rpc.Register("moves.finish", async ctx => { var id = ctx.Str("id", 40); var ok = ctx.Bool("confirmed"); return (object?)await Task.Run(() => s.Moves.Finish(id, ok)); });
        rpc.Register("moves.undo", async ctx => { var id = ctx.Str("id", 40); return (object?)await Task.Run(() => s.Moves.Undo(id)); });
        rpc.Register("moves.remove", ctx => s.Moves.Remove(ctx.Str("id", 40)));
        rpc.Register("remote.status", ctx => s.Remote.Status(ctx.Session));
        rpc.Register("remote.configure", ctx => s.Remote.Configure(ctx.OptBool("enabled"), ctx.OptInt("maxMinutes"), ctx.OptInt("idleMinutes")));
        rpc.Register("remote.start", ctx => s.Remote.Start(ctx.Session, ctx.OptInt("screen") ?? 0, ctx.OptStr("preset", 12) ?? "auto", ctx.OptInt("maxWidth"), ctx.OptInt("fps")));
        rpc.Register("remote.tick", ctx => s.Remote.Tick(ctx.Session, ctx.Str("sessionId", 40), ctx.OptLong("ack") ?? 0, ctx.Params.TryGetProperty("events", out var ev) ? ev : default));
        rpc.Register("remote.pause", ctx => s.Remote.Pause(ctx.Session, ctx.Str("sessionId", 40), ctx.Bool("paused")));
        rpc.Register("remote.quality", ctx => s.Remote.SetQuality(ctx.Session, ctx.Str("sessionId", 40), ctx.OptStr("preset", 12) ?? "auto", ctx.OptInt("maxWidth"), ctx.OptInt("fps")));
        rpc.Register("remote.audio", ctx => s.Remote.SetAudio(ctx.Session, ctx.Str("sessionId", 40), ctx.Bool("on")));
        rpc.Register("remote.stop", ctx => s.Remote.Stop(ctx.Session, ctx.Str("sessionId", 40)));
        rpc.Register("remote.end", _ => s.Remote.End("Am PC beendet."));
        rpc.Register("privacy.on", ctx => s.Privacy.On(ctx.Session.Who, ctx.Session.Device?.Id));
        rpc.Register("privacy.off", ctx => s.Privacy.Off(ctx.Session.Who));
        rpc.Register("privacy.configure", ctx => s.Privacy.Configure(ctx.Bind<PrivacyConfig>()));
        rpc.Register("gamestate.list", ctx => new { snapshots = s.GameState.List(ctx.OptStr("itemId", 64)) });
        rpc.Register("gamestate.create", async ctx => { var id = ctx.Str("itemId", 64); var note = ctx.OptStr("note", 80); return (object?)await Task.Run(() => s.GameState.Create(id, note ?? "Von Hand", ctx.Session.Who)); });
        rpc.Register("gamestate.diff", ctx => s.GameState.Diff(ctx.Str("a", 40), ctx.Str("b", 40)));
        rpc.Register("gamestate.preview", ctx => s.GameState.Preview(ctx.Str("id", 40)));
        rpc.Register("gamestate.restore", async ctx => { var id = ctx.Str("id", 40); return (object?)await Task.Run(() => s.GameState.Restore(id, ctx.Session.Who)); });
        rpc.Register("gamestate.remove", ctx => s.GameState.Remove(ctx.Str("id", 40)));
        rpc.Register("vault.suggest", ctx => new { suggestions = s.Vault.Suggest(ctx.Str("itemId", 64)) });
        rpc.Register("vault.add", ctx => s.Vault.Add(ctx.OptStr("itemId", 64), ctx.Str("kind", 10), ctx.Str("path", 400), ctx.OptStr("name", 60), ctx.Session.IsLocalAdmin));
        rpc.Register("vault.configure", ctx => s.Vault.Configure(ctx.Str("id", 48), ctx.OptStr("name", 60), ctx.OptStr("auto", 12),
            ctx.Params.ValueKind == JsonValueKind.Object && ctx.Params.TryGetProperty("keep", out var k) && k.ValueKind == JsonValueKind.Number ? k.GetInt32() : null));
        rpc.Register("vault.remove", ctx => s.Vault.Remove(ctx.Str("id", 48), ctx.Bool("deleteBackups")));
        rpc.Register("vault.backups", ctx => new { backups = s.Vault.Backups(ctx.Str("id", 48)) });
        rpc.Register("vault.backup", async ctx => { var id = ctx.Str("id", 48); var note = ctx.OptStr("note", 60); return (object?)await Task.Run(() => s.Vault.Backup(id, note ?? $"Von Hand ({ctx.Session.Who})")); });
        rpc.Register("vault.deleteBackup", ctx => s.Vault.DeleteBackup(ctx.Str("id", 48), ctx.Str("backup", 40)));
        rpc.Register("vault.verify", async ctx => { var id = ctx.Str("id", 48); var b = ctx.Str("backup", 40); return (object?)await Task.Run(() => s.Vault.Verify(id, b)); });
        rpc.Register("vault.preview", async ctx => { var id = ctx.Str("id", 48); var b = ctx.Str("backup", 40); return await Task.Run(() => s.Vault.Preview(id, b)); });
        rpc.Register("vault.restore", async ctx => { var id = ctx.Str("id", 48); var b = ctx.Str("backup", 40);
            if (s.Vault.Locations().FirstOrDefault(l => l.Id == id) is { ItemId: { } gid, Kind: "config" }) s.GameState.Before(gid, "Vor Tresor-Wiederherstellung");
            return await Task.Run(() => s.Vault.Restore(id, b)); });
        rpc.Register("vault.diff", ctx => s.Vault.Diff(ctx.Str("id", 48), ctx.Str("a", 40), ctx.Str("b", 40)));

        // Quick controls of the island: what this PC can tell and set (volume, mute, brightness, battery, power plan) – null where it cannot.
        object Controls() { var c = s.Platform.Controls.Read(); return new { supported = s.Platform.Controls.Supported, volume = c.Volume, muted = c.Muted, brightness = c.Brightness, battery = c.BatteryPercent, charging = c.Charging, powerMode = c.PowerMode , wifi = s.Platform.Controls.Radios().Wifi, bluetooth = s.Platform.Controls.Radios().Bluetooth }; }
        rpc.Register("controls.get", _ => Controls());
        rpc.Register("controls.set", ctx =>
        {
            int? Num(string n) => ctx.Params.TryGetProperty(n, out var v) && v.ValueKind == System.Text.Json.JsonValueKind.Number && v.TryGetInt32(out var i) ? Math.Clamp(i, 0, 100) : null;
            bool? muted = ctx.Params.TryGetProperty("muted", out var mv) && mv.ValueKind is System.Text.Json.JsonValueKind.True or System.Text.Json.JsonValueKind.False ? mv.GetBoolean() : null;
            var mode = ctx.OptStr("powerMode", 20);
            if (mode != null && mode is not ("saver" or "balanced" or "performance")) throw new RpcException("invalid-params", "Unbekannter Energiemodus.");
            var err = s.Platform.Controls.Set(Num("volume"), muted, Num("brightness"), mode);
            if (err != null) throw new RpcException("controls", err);
            Changed(s, "controls");
            return Controls();
        });
        object Sensors() { var x = s.Platform.Controls.Sensors(); return new { micMuted = x.MicMuted, micInUse = x.MicInUse, micApp = x.MicApp, cameraInUse = x.CameraInUse, cameraApp = x.CameraApp }; }
        rpc.Register("controls.sensors", _ => Sensors());
        rpc.Register("controls.micMute", ctx =>
        {
            var err = s.Platform.Controls.SetMicMuted(ctx.Bool("muted"));
            if (err != null) throw new RpcException("controls", err);
            Changed(s, "controls");
            return Sensors();
        });
        rpc.Register("net.speed", _ => s.NetSpeed.Read());
        // Wi-Fi and Bluetooth like the quick settings of Windows. Wi-Fi may only be switched OFF on the PC itself – from a phone it would cut
        // the very connection the phone uses.
        rpc.Register("controls.setRadio", ctx =>
        {
            var kind = ctx.Str("kind", 12);
            if (kind is not ("wifi" or "bluetooth")) throw new RpcException("invalid-params", "Funk: wifi oder bluetooth.");
            var on = ctx.Bool("on");
            if (kind == "wifi" && !on && !ctx.Session.IsLocalAdmin) throw new RpcException("forbidden", "WLAN lässt sich nur am PC selbst ausschalten – sonst reißt die Verbindung zu diesem Gerät ab.");
            var err = s.Platform.Controls.SetRadio(kind, on);
            if (err != null) throw new RpcException("controls", err);
            Changed(s, "controls");
            return Controls();
        });
        rpc.Register("controls.openSettings", ctx =>
        {
            var page = ctx.Str("page", 20);
            if (page is not ("nightlight" or "bluetooth" or "wifi")) throw new RpcException("invalid-params", "Unbekannte Einstellungsseite.");
            var err = s.Platform.Controls.OpenSettings(page);
            if (err != null) throw new RpcException("controls", err);
            return true;
        });
        // Speaker or microphone as the Windows default (like the sound menu of the taskbar) – only a device the PC lists right now.
        rpc.Register("controls.setDefaultDevice", ctx =>
        {
            var id = ctx.Str("id", 512);
            var flow = ctx.Str("flow", 10);
            if (flow is not ("render" or "capture")) throw new RpcException("invalid-params", "Art des Geräts muss render oder capture sein.");
            if (s.Audio.Devices().All(d => d.Id != id || d.Flow != flow)) throw new RpcException("not-found", "Dieses Gerät ist gerade nicht angeschlossen.");
            var err = s.Platform.Controls.SetDefaultDevice(id, flow);
            if (err != null) throw new RpcException("controls", err);
            Changed(s, "audio");
            return true;
        });
        rpc.Register("power.status", ctx => s.Power.Status(ctx.Session));
        // Locking is harmless (sign in again) – every device that may start games may lock the PC.
        rpc.Register("power.lock", ctx => { s.Power.Run("lock", 0, ctx.Session.Who); return true; });
        rpc.Register("power.run", ctx => { s.Power.Run(ctx.Str("action", 20), ctx.Int("delay", 60, 0, 600), ctx.Session.Who); return s.Power.Status(ctx.Session); });
        rpc.Register("history.setNote", ctx => { s.History.SetNote(ctx.Str("itemId", 64), ctx.Params.GetProperty("startedAt").GetDateTime(), ctx.OptStr("note", 1000)); return true; });
        rpc.Register("backup.points", _ => s.Backup.Points());
        rpc.Register("backup.createPoint", _ => s.Backup.CreatePoint());
        rpc.Register("backup.openPoint", ctx => new { uploadId = s.Backup.OpenPoint(ctx.Str("name", 130)) });

        // ------------------------------------------------------------ plugins
        rpc.Register("plugins.list", _ => s.Plugins.List());
        rpc.Register("plugins.files", ctx => s.Plugins.Files(ctx.Str("id", 64), ctx.Bool("preview")));
        rpc.Register("plugins.catalog", async ctx => await s.Plugins.CatalogInfo(ctx.Bool("refresh")));
        rpc.Register("plugins.installCatalog", async ctx => await s.Plugins.InstallFromCatalog(ctx.Str("id", 64)));
        rpc.Register("plugins.update", async ctx => await s.Plugins.Update(ctx.Str("id", 64)));
        rpc.Register("plugins.importBegin", ctx => new { importId = s.Plugins.ImportBegin(ctx.Params.GetProperty("size").GetInt64()) });
        rpc.Register("plugins.importChunk", ctx => { s.Plugins.ImportChunk(ctx.Str("importId", 64), ctx.Str("data", 800_000)); return true; });
        rpc.Register("plugins.importEnd", ctx => s.Plugins.ImportEnd(ctx.Str("importId", 64), ctx.Bool("check"), ctx.Session.Who));
        rpc.Register("plugins.export", ctx => s.Plugins.Export(ctx.Str("id", 64), ctx.Params.TryGetProperty("offset", out var o) ? o.GetInt64() : 0));
        rpc.Register("plugins.enable", ctx => { s.Plugins.Enable(ctx.Str("id", 64), ctx.Params.GetProperty("grant").EnumerateArray().Select(x => x.GetString() ?? "").ToList()); return true; });
        rpc.Register("plugins.disable", ctx => { s.Plugins.Disable(ctx.Str("id", 64)); return true; });
        rpc.Register("plugins.revoke", ctx => { s.Plugins.Revoke(ctx.Str("id", 64), ctx.Str("permission", 40)); return true; });
        rpc.Register("plugins.uninstall", ctx => { s.Plugins.Uninstall(ctx.Str("id", 64)); return true; });
        rpc.Register("plugins.rollback", ctx => s.Plugins.Rollback(ctx.Str("id", 64)));
        rpc.Register("plugins.setFlags", ctx => { s.Plugins.SetFlags(ctx.Str("id", 64), ctx.Params.TryGetProperty("favorite", out var f) ? f.GetBoolean() : null, ctx.Params.TryGetProperty("autoUpdate", out var a) ? a.GetBoolean() : null); return true; });
        rpc.Register("plugins.setConfig", ctx => s.Plugins.SetConfig(ctx.Str("id", 64), ctx.Params.GetProperty("config")));
        rpc.Register("plugins.runAction", async ctx => new { results = await s.Plugins.RunAction(ctx.Str("id", 64), ctx.Str("actionId", 32), ctx.Session.Who) });
        rpc.Register("plugins.reportError", ctx => { s.Plugins.ReportError(ctx.Str("id", 64), ctx.Str("message", 2000)); return true; });

        // ------------------------------------------------------------ backup
        rpc.Register("backup.export", ctx =>
        {
            var id = ctx.OptStr("exportId", 64);
            return id == null ? s.Backup.ExportBegin(ctx.Bool("includeSounds")) : s.Backup.ExportChunk(id, ctx.Params.GetProperty("offset").GetInt64());
        });
        rpc.Register("backup.validate", ctx =>
        {
            if (ctx.Params.TryGetProperty("size", out var size)) return new { uploadId = s.Backup.UploadBegin(size.GetInt64()) };
            var id = ctx.Str("uploadId", 64);
            if (ctx.OptStr("data", 800_000) is { } data) { s.Backup.UploadChunk(id, data); return true; }
            return BackupService.Summary(s.Backup.Validate(id));
        });
        rpc.Register("backup.restore", ctx =>
        {
            var parts = ctx.Params.GetProperty("parts").EnumerateArray().Select(x => x.GetString() ?? "").ToList();
            return s.Backup.Restore(ctx.Str("uploadId", 64), parts, ctx.Session.IsLocalAdmin);
        });

        // ------------------------------------------------------------ diagnostics
        rpc.Register("diagnostics.run", ctx => Diagnostics(s, ctx.Session));
        rpc.Register("diagnostics.logs", ctx => new { entries = Log.Recent(300) });

        // ------------------------------------------------------------ ui prefs (theme, layouts) per device
        rpc.Register("ui.getPrefs", ctx => new { prefs = s.Devices.GetUiPrefs(ctx.Session.PrefsKey) });
        rpc.Register("ui.savePrefs", ctx =>
        {
            var json = ctx.Params.GetProperty("prefs").GetRawText();
            if (json.Length > 1_500_000) throw new RpcException("too-large", "Design-Daten sind zu groß (Hintergrundbild verkleinern).");
            s.Devices.SaveUiPrefs(ctx.Session.PrefsKey, json);
            return true;
        });

        // ------------------------------------------------------------ design profiles (user name + password, end-to-end encrypted)
        rpc.Register("design.create", ctx => s.DesignAccounts.Create(ctx.Str("user", 40), ctx.Str("key", 64), ctx.Str("blob", DesignAccountService.MaxBlob)));
        rpc.Register("design.load", ctx => s.DesignAccounts.Load(ctx.Str("user", 40), ctx.Str("key", 64), ctx.Session.Channel.RemoteIp));
        rpc.Register("design.save", ctx => s.DesignAccounts.Save(ctx.Str("user", 40), ctx.Str("key", 64), ctx.Str("blob", DesignAccountService.MaxBlob), ctx.Session.Channel.RemoteIp));
        rpc.Register("design.delete", ctx => { s.DesignAccounts.Delete(ctx.Str("user", 40), ctx.Str("key", 64), ctx.Session.Channel.RemoteIp); return true; });
        rpc.Register("design.list", _ => s.DesignAccounts.List());
        rpc.Register("design.remove", ctx => { s.DesignAccounts.Remove(ctx.Str("user", 40)); return true; });

        // ------------------------------------------------------------ installation (only at the PC itself)
        rpc.Register("install.status", _ => s.Platform.Installer.Status());
        rpc.Register("install.run", ctx =>
        {
            bool B(string n, bool d) => ctx.Params.TryGetProperty(n, out var v) ? v.ValueKind == JsonValueKind.True : d;
            var error = s.Platform.Installer.Install(new InstallOptions(B("startMenu", true), B("desktop", false), B("autostart", true)), restart: true);
            if (error != null) throw new RpcException("failed", error);
            return s.Platform.Installer.Status();
        });
        rpc.Register("install.uninstall", ctx =>
        {
            var error = s.Platform.Installer.Uninstall(ctx.Params.TryGetProperty("removeData", out var v) && v.ValueKind == JsonValueKind.True);
            if (error != null) throw new RpcException("failed", error);
            return true;
        });

        rpc.Register("system.openDataFolder", ctx => { s.Platform.Desktop.OpenFolder(s.Paths.DataDir); return true; });

        var missing = rpc.ProtocolPermissions.Keys.Except(rpc.RegisteredMethods).ToList();
        if (missing.Count > 0) throw new InvalidOperationException("Nicht implementierte Protokollmethoden: " + string.Join(", ", missing));
    }

    static object Changed(CompanionServices s, string topic) { s.Rpc.Changed(topic); return true; }
    static RpcException NotFound() => new("not-found", "Eintrag nicht gefunden.");
    static RpcException DeviceLimit() => new("device-limit", $"Es sind schon {DeviceStore.MaxDevices} Geräte gekoppelt (Höchstzahl). Am PC unter Geräte & Verbindungen ein altes Gerät entfernen.");

    static ItemKind? ParseKind(string? k) => k switch { "game" => ItemKind.Game, "program" => ItemKind.Program, null => null, _ => throw new RpcException("invalid-params", "Typ muss game oder program sein.") };

    /// <summary>
    /// Every address under which devices reach this PC, best first. The browser keeps a pairing per address, so a fixed
    /// name (own https address, router name, Tailscale name) comes before the Wi-Fi IP, which can change.
    /// kind: public | tailscale-https | router | mdns | tailscale | lan.
    /// </summary>
    public static List<(string url, string kind)> Addresses(CompanionServices s)
    {
        var set = s.Settings.Get();
        var port = s.Web.Port;
        var list = new List<(string url, string kind)>();
        if (set.PublicUrl is { } pub) list.Add((pub.TrimEnd('/'), "public"));
        if (s.Stable.TailscaleName is { } ts && s.Stable.TailscaleHttps) list.Add(($"https://{ts}", "tailscale-https"));
        if (set.LanAccess && s.Stable.RouterName is { } router) list.Add(($"http://{router}:{port}", "router"));
        // The plain address before ".local": Android browsers often cannot open .local names, every phone opens the IP.
        list.AddRange(s.Web.LanUrls().Select(u => (u, "lan")));
        if (set.LanAccess && s.Mdns.Running) list.Add(($"http://{s.Mdns.Name}:{port}", "mdns"));
        if (set.LanAccess && s.Stable.TailscaleName is { } ts2) list.Add(($"http://{ts2}:{port}", "tailscale"));
        return list.DistinctBy(a => a.url).ToList();
    }

    /// <summary>The newest answer for the island: its text and – if JARVIS waits for a yes – that one action.</summary>
    static void IslandAnswer(CompanionServices s, object answer)
    {
        var reply = answer.GetType().GetProperty("reply")?.GetValue(answer) as Assistant.AssistantReply;
        if (reply == null) return;
        var ask = reply.Actions.FirstOrDefault(a => a.Confirm && !a.Auto && !string.IsNullOrEmpty(a.Method));
        // Which AI answered (and why, when another one was skipped) – shown under the answer in the island.
        var via = reply.Mode switch { "openrouter" => $"OpenRouter{(string.IsNullOrEmpty(reply.Model) ? "" : " · " + reply.Model)}", "groq" => $"Groq{(string.IsNullOrEmpty(reply.Model) ? "" : " · " + reply.Model)}", "cerebras" => $"Cerebras{(string.IsNullOrEmpty(reply.Model) ? "" : " · " + reply.Model)}", "mistral" => $"Mistral{(string.IsNullOrEmpty(reply.Model) ? "" : " · " + reply.Model)}", "sambanova" => $"SambaNova{(string.IsNullOrEmpty(reply.Model) ? "" : " · " + reply.Model)}", "pollinations" => "Pollinations", "router" => $"KI-Router{(string.IsNullOrEmpty(reply.Model) ? "" : " · " + reply.Model)}", "ollama" => "lokale KI", "claude" => "Claude", _ => "eingebaut" };
        var note = string.Join(" · ", reply.Sources.Where(x => x.StartsWith("Automatisch:") || x.StartsWith("Websuche:") || x.StartsWith("Sportdaten:") || x.StartsWith("Wetterdaten:")));
        if (note.Length == 0) note = null;
        // Something that runs right away is shown as what is being done ("Among Us starten"), not as a question.
        var runNow = reply.Actions.Where(a => a.Auto && a.Kind != "navigate" && !string.IsNullOrEmpty(a.Method)).Select(a => a.Label).ToList();
        var shown = runNow.Count > 0 ? string.Join(", ", runNow) + " …" : reply.Text;
        s.Rpc.Broadcast("jarvis.activity", new { phase = "done", ok = !reply.Failed, via, note, text = shown.Length > 280 ? shown[..280] : shown,
            ask = ask == null ? null : new { kind = ask.Kind, label = ask.Label, method = ask.Method, @params = ask.Params, confirm = true } }, Permissions.Local);
    }

    static object IslandInfo(CompanionServices s)
    {
        var set = s.Settings.Get();
        return new
        {
            supported = s.Platform.Island.Supported, visible = s.Platform.Island.Visible, desktop = set.IslandDesktop, games = set.IslandInGames, scope = SettingsService.ScopeOf(set), front = s.Platform.Foreground.Kind.ToString().ToLowerInvariant(), foregroundSupported = s.Platform.Foreground.Supported, gameRunning = s.GameRunning(), frontProgram = s.Platform.Foreground.FrontProgram,
            why = CompanionServices.IslandWhyHidden(set, s.GameRunning(), s.Platform.Foreground.GameInFront, s.Platform.Foreground.GameReason, s.Platform.Foreground.Kind),
            look = new { style = set.IslandStyle, eye = set.IslandEye, eyeSize = set.IslandEyeSize, widgets = set.IslandWidgets ?? SettingsService.IslandLook.DefaultWidgets.ToList(), position = set.IslandPosition, opacity = set.IslandOpacity, layout = set.IslandLayout, accent = set.IslandAccent, effect = set.IslandEffect },
        };
    }

    static object TailscaleInfo(CompanionServices s, bool funnel = false) => new
    {
        installed = TailscaleCli.Runner != null || TailscaleCli.Exe() != null,
        running = s.Stable.TailscaleName != null,
        name = s.Stable.TailscaleName,
        https = s.Stable.TailscaleHttps,
        url = s.Stable.TailscaleHttps ? $"https://{s.Stable.TailscaleName}" : null,
        funnel,
    };

    static object DeviceAddresses(CompanionServices s) => Addresses(s).Select(a => new { a.url, a.kind });

    /// <summary>What a person types as "PC-Adresse" on the hosted web app (see <see cref="PickPcAddress"/>).</summary>
    static string? PcAddress(CompanionServices s) => PickPcAddress(Addresses(s));

    /// <summary>
    /// An https address (own address, Tailscale https) first – the website needs it. Otherwise the Wi-Fi IP: names like
    /// gaming.fritz.box or the Tailscale name without https do not resolve on many phones (Android "Privates DNS", a VPN,
    /// Tailscale off); the IP always opens in the same network.
    /// </summary>
    public static string? PickPcAddress(IReadOnlyList<(string url, string kind)> all)
    {
        var url = all.FirstOrDefault(a => a.kind is "public" or "tailscale-https").url ?? all.FirstOrDefault(a => a.kind == "lan").url ?? all.FirstOrDefault().url;
        if (url == null || !Uri.TryCreate(url, UriKind.Absolute, out var u)) return null;
        // https is implied by the hosted page; keep the scheme only for plain http (home network/testing).
        return u.Scheme == "https" ? u.Authority : $"{u.Scheme}://{u.Authority}";
    }

    static List<string> PairingUrls(CompanionServices s, string code) => OrderPairingUrls(Addresses(s), s.Settings.Get().WebAppUrl, code);

    /// <summary>The links for the QR code, best first (the QR shows the first; the others are selectable).</summary>
    public static List<string> OrderPairingUrls(IReadOnlyList<(string url, string kind)> addresses, string? webAppUrl, string code)
    {
        var urls = new List<string>();
        // The hosted web app (online even while the PC is off) with code and PC address filled in – only with an https
        // PC address (own address or Tailscale Serve): an https page cannot connect to plain http.
        var webIsHttps = webAppUrl?.StartsWith("https://", StringComparison.OrdinalIgnoreCase) == true;
        var pcIsHttps = addresses.FirstOrDefault().url?.StartsWith("https://", StringComparison.OrdinalIgnoreCase) == true;
        // "lan" carries the home-network address along: a phone/iPad that cannot reach the https (Tailscale) name – e.g.
        // because Tailscale is not running on it – is then offered the PC's own page in the Wi-Fi with one tap.
        var lanUrl = addresses.Where(a => a.kind == "lan").Select(a => a.url).FirstOrDefault();
        var lanPart = lanUrl != null ? $"&lan={Uri.EscapeDataString(lanUrl)}" : "";
        string? hosted = webAppUrl is { } web && PickPcAddress(addresses) is { } pc && (!webIsHttps || pcIsHttps) ? $"{web}/#/pair?code={code}&pc={Uri.EscapeDataString(pc)}{lanPart}" : null;
        // A Tailscale https name only resolves on phones that run Tailscale themselves. The phone that scans the code
        // stands next to the PC – in the same Wi-Fi the plain IP always opens, so it comes first (the Tailscale link stays
        // selectable for "unterwegs"). Only an own public address (Funnel, domain) works from anywhere and may lead.
        var lanFirst = addresses.FirstOrDefault().kind == "tailscale-https" && addresses.Any(a => a.kind == "lan");
        if (hosted != null && !lanFirst) urls.Add(hosted);
        // Otherwise the plain home-network IP first – every phone opens it (also Android, also with "Privates DNS"),
        // as long as both are in the same network.
        var order = addresses.OrderBy(a => a.kind switch { "public" => 0, "lan" => lanFirst ? 0 : 1, "tailscale-https" => lanFirst ? 2 : 0, "router" => 3, "mdns" => 4, _ => 5 });
        var direct = order.Select(a => $"{a.url}/#/pair?code={code}").ToList();
        if (hosted != null && lanFirst) direct.Insert(Math.Min(1, direct.Count), hosted);
        urls.AddRange(direct);
        return urls;
    }

    static object Diagnostics(CompanionServices s, RpcSession session)
    {
        var checks = new List<object>();
        void Add(string area, string label, string status, string detail, string? fix = null) => checks.Add(new { area, label, status, detail, fix });
        var set = s.Settings.Get();
        Add("companion", "PC-Begleiter", "ok", $"Version {UpdateService.CurrentVersion} auf {s.Platform.Name}, läuft seit {s.StartedAt:u}");

        // Web server + WebSocket endpoint (what every browser, also the iPad, connects to).
        if (s.Web.StartError != null)
            Add("web", "WebSocket-Endpunkt", "error", s.Web.StartError, "Ein anderes Programm belegt den Port, oder der Begleiter läuft doppelt. Doppelte Instanz beenden oder unter Einstellungen → Verbindung einen anderen Port wählen und neu starten.");
        else
            Add("web", "WebSocket-Endpunkt", "ok", $"Lauscht auf Port {s.Web.Port} ({(s.Web.LanAccess ? "alle Netzwerkadressen" : "nur dieser PC")}), Endpunkt /ws");
        Add("web", "Web-App-Dateien", s.Web.Assets.Available ? "ok" : "error", s.Web.Assets.Available ? "Vorhanden" : "Fehlen – Web-App wurde nicht mitgebaut.", s.Web.Assets.Available ? null : "Offizielle EXE verwenden oder mit scripts/publish-companion.sh neu bauen.");

        // Address that an iPad/phone in the same Wi-Fi uses. Never 127.0.0.1 (that is the iPad itself).
        var lan = s.Web.LanUrls();
        if (!s.Web.LanAccess)
            Add("address", "Adresse für iPad/Handy (WLAN)", "error", "„Im WLAN erreichbar“ ist ausgeschaltet – nur dieser PC selbst kann die App öffnen.", "Einstellungen → Verbindung → „Im WLAN erreichbar“ einschalten (Neustart des Begleiters nötig).");
        else if (lan.Count == 0)
            Add("address", "Adresse für iPad/Handy (WLAN)", "error", "Keine Adresse im Heimnetz gefunden (kein aktiver WLAN-/LAN-Adapter).", "PC mit dem Router verbinden (WLAN oder Kabel) und Diagnose erneut ausführen.");
        else
            Add("address", "Adresse für iPad/Handy (WLAN)", "ok", string.Join("  ", lan), "Am iPad im selben WLAN genau diese Adresse öffnen oder den QR-Code unter „Gerät koppeln“ scannen. Fragt Windows nach der Firewall: „Private Netzwerke“ erlauben.");
        var access = s.Platform.NetworkAccess.Check(s.Web.Port);
        if (access.Supported)
            Add("address", "Windows-Firewall für Handys im Heimnetz", access.State is "allowed" or "firewall-off" ? "ok" : "error", access.Detail,
                access.CanFix ? "Am PC unter „Gerät koppeln“ auf „Für Handys im Heimnetz freigeben“ tippen – Windows fragt einmal nach Erlaubnis." : null);

        // Fixed name: the pairing is kept per address, a changing Wi-Fi IP means pairing again.
        if (s.Web.LanAccess)
        {
            var st = s.Stable;
            if (s.Mdns.Running)
                Add("address", "Feste Adresse", "ok", $"http://{s.Mdns.Name}:{s.Web.Port} (Name im WLAN, automatisch){(st.RouterName != null ? $"  http://{st.RouterName}:{s.Web.Port} (Router)" : "")}{(st.TailscaleName != null ? $"  {(st.TailscaleHttps ? "https://" + st.TailscaleName : $"http://{st.TailscaleName}:{s.Web.Port}")} (Tailscale)" : "")}",
                    "Der QR-Code nutzt diesen Namen – iPhone und iPad finden den PC auch, wenn der Router ihm eine neue IP gibt. Nichts einzurichten.");
            else if (st.RouterName != null || st.TailscaleName != null)
                Add("address", "Feste Adresse", "ok", string.Join("  ", new[] { st.RouterName != null ? $"http://{st.RouterName}:{s.Web.Port} (Router)" : null, st.TailscaleName != null ? $"{(st.TailscaleHttps ? "https://" + st.TailscaleName : $"http://{st.TailscaleName}:{s.Web.Port}")} (Tailscale)" : null }.Where(x => x != null)),
                    "Der QR-Code nutzt diesen Namen – die Kopplung bleibt, auch wenn der Router dem PC eine andere IP gibt.");
            else
                Add("address", "Feste Adresse", st.CheckedAt == null ? "info" : "warn", st.CheckedAt == null ? "Wird gerade geprüft …" : "Kein fester Name gefunden – Geräte nutzen die WLAN-IP. Ändert der Router sie, muss neu gekoppelt werden.",
                    "Im Router dem PC immer dieselbe IP geben (FRITZ!Box: Heimnetz → Netzwerk → Gerät → „Immer die gleiche IPv4-Adresse“), oder Tailscale auf PC und iPad installieren.");
        }

        // Hosted web app (https) needs an https address of the PC – browsers block https → ws:// (mixed content).
        var webHttps = set.WebAppUrl?.StartsWith("https://", StringComparison.OrdinalIgnoreCase) == true;
        var pubHttps = set.PublicUrl?.StartsWith("https://", StringComparison.OrdinalIgnoreCase) == true || s.Stable.TailscaleHttps;
        if (set.WebAppUrl == null)
            Add("address", "Webseite → PC", "info", "Keine gehostete Webseite eingetragen. Das iPad nutzt die WLAN-Adresse.");
        else if (webHttps && !pubHttps)
            Add("address", "Webseite → PC", "warn", $"{set.WebAppUrl} ist eine https-Seite und darf den PC nur über eine https-Adresse erreichen. Eine öffentliche https-Adresse ist nicht eingetragen.",
                "Im WLAN: QR-Code unter „Gerät koppeln“ scannen (öffnet die App direkt vom PC über http). Für die Webseite und unterwegs: Tailscale auf PC und iPad, am PC einmal „tailscale serve --bg " + s.Web.Port + "“ (nur in deinem Tailscale-Netz) – der Begleiter erkennt die https-Adresse dann selbst. Ohne Tailscale am iPad: „tailscale funnel --bg " + s.Web.Port + "“ (öffentlich) und die https://…ts.net-Adresse unter Einstellungen → Verbindung → „Öffentliche Adresse“ eintragen.");
        else
            Add("address", "Webseite → PC", "ok", $"{set.WebAppUrl} verbindet sich mit {set.PublicUrl ?? (s.Stable.TailscaleHttps ? "https://" + s.Stable.TailscaleName : lan.FirstOrDefault())}");

        // Relay (optional).
        var relayProblem = set.RelayEnabled && set.RelayUrl != null ? AddressRules.RelayProblem(set.RelayUrl, set.Port) : null;
        if (!set.RelayEnabled)
            Add("relay", "Relay-Dienst", "info", "Ausgeschaltet – im WLAN und mit Tailscale Funnel nicht nötig.");
        else if (relayProblem != null)
            Add("relay", "Relay-Dienst", "error", relayProblem, "Einstellungen → Verbindung → Relay-Adresse korrigieren oder „Mit eigenem Relay verbinden“ ausschalten.");
        else if (s.Relay.State == "connected")
            Add("relay", "Relay-Dienst", "ok", $"Verbunden mit {s.Relay.Url} seit {s.Relay.ConnectedAt:u}");
        else
            Add("relay", "Relay-Dienst", "error", $"{s.Relay.State}: {s.Relay.LastError ?? "noch keine Verbindung"}", "Läuft der Relay-Server und stimmen Adresse, Companion-ID und Schlüssel mit relay.config.json überein? Ohne eigenen Server: Relay ausschalten und Tailscale Funnel nutzen.");

        // Pairing and connected devices.
        var active = s.Pairing.ActiveCode();
        var devices = s.Devices.List();
        var connected = s.Rpc.Sessions.Where(x => x.Authenticated && !x.IsLocalAdmin).ToList();
        Add("pairing", "Kopplung", "info", (active != null ? $"Code aktiv bis {active.Value.expiresAt:HH:mm:ss} UTC. " : "Kein Kopplungscode aktiv. ") + $"{devices.Count} Gerät(e) gekoppelt.",
            devices.Count == 0 ? "Am PC „Gerät koppeln → Neuen Code erzeugen“, QR-Code mit dem iPad scannen und am PC „Erlauben“ klicken." : null);
        Add("devices", "Verbundene Geräte (iPad/Handy)", connected.Count > 0 ? "ok" : "info",
            connected.Count > 0 ? string.Join(", ", connected.Select(x => $"{x.Who} ({(x.Channel.Transport == "relay" ? "über Relay" : x.Channel.RemoteIp)})")) : "Gerade ist kein gekoppeltes Gerät verbunden.",
            connected.Count > 0 ? null : "Am iPad die App öffnen. Wenn sie keine Verbindung bekommt: dieselbe WLAN-Adresse wie oben verwenden und die Firewall-Freigabe prüfen.");

        // Permissions of the session that runs the diagnosis.
        var perms = string.Join(", ", session.Permissions.OrderBy(p => p));
        var missing = new[] { Permissions.View, Permissions.Launch, Permissions.Soundboard, Permissions.Manage }.Where(p => !session.Has(p)).ToList();
        Add("permissions", "Berechtigungen dieser Sitzung", missing.Count == 0 ? "ok" : "warn", $"{session.Who}: {perms}",
            missing.Count == 0 ? null : $"Es fehlt: {string.Join(", ", missing)}. Am PC unter Geräte → Gerät → Berechtigungen freigeben.");

        Add("devices", "Gekoppelte Geräte", "info", $"{devices.Count} gekoppelt, {s.Rpc.Sessions.Count(x => x.Authenticated)} Sitzung(en) angemeldet");
        SecurityChecks(s, set, devices, session.Has(Permissions.Admin), Add);
        try { foreach (var c in ConsistencyCheck.Run(s)) Add(c.area, c.label, c.status, c.detail, c.fix); }
        catch (Exception ex) { Add("check", "Prüfung: Einstellungen", "warn", "Konnte nicht prüfen: " + ex.Message); }
        Add("audio", "Audio", s.Audio.Engine.Supported ? "ok" : "unsupported", s.Audio.Engine.Supported ? $"{s.Audio.Devices().Count} Geräte" : s.Audio.Engine.UnsupportedReason ?? "");
        var hk = s.Hotkeys.List();
        Add("hotkeys", "Hotkeys", !s.Platform.Hotkeys.Supported ? "unsupported" : "ok", s.Platform.Hotkeys.Supported ? $"{hk.Count} konfiguriert" : "Nur im Windows-Companion");
        if (!s.Platform.Autostart.Supported) Add("autostart", "Autostart", "unsupported", "Nur im Windows-Begleiter.");
        else if (s.Platform.Autostart.IsEnabled()) Add("autostart", "Autostart", "ok", "Aktiv – der Begleiter startet mit Windows, das iPad kann sich nach dem Einschalten des PCs sofort verbinden.");
        else Add("autostart", "Autostart", "warn", "Aus – nach einem PC-Neustart ist der Begleiter nicht erreichbar, bis er von Hand gestartet wird.", "Einstellungen → Installation & Autostart → „Mit Windows starten“ einschalten.");
        Add("sessions", "Spielerkennung", "ok", $"Prüft alle {s.Sessions.PeriodSeconds} s, {s.Sessions.Running().Count} Spiel(e) laufen");
        try
        {
            var drive = new DriveInfo(Path.GetPathRoot(s.Paths.DataDir)!);
            Add("storage", "Speicherplatz Datenordner", drive.AvailableFreeSpace > 500_000_000 ? "ok" : "warn", $"{drive.AvailableFreeSpace / 1_000_000_000.0:F1} GB frei");
        }
        catch { }
        var errors = Log.Recent(300).Where(e => e.Level >= LogLevel.Warn).Take(15).ToList();
        Add("log", "Letzte Warnungen/Fehler", errors.Count == 0 ? "ok" : "warn", errors.Count == 0 ? "Keine" : $"{errors.Count} Einträge (siehe Protokoll)");
        return new { at = DateTime.UtcNow, checks, recentErrors = session.Has(Permissions.Admin) ? errors : null };
    }

    /// <summary>Security check: only facts read from the current configuration – nothing is guessed.</summary>
    internal static void SecurityChecks(CompanionServices s, Settings set, IReadOnlyList<PairedDevice> devices, bool showNames, Action<string, string, string, string, string?> add)
    {
        string Names(List<PairedDevice> l) => showNames ? string.Join(", ", l.Select(d => d.Name)) : $"{l.Count} Gerät(e)"; // names only for admins (like devices.list)
        SecurityChecksInner(s, set, devices, Names, add);
    }

    static void SecurityChecksInner(CompanionServices s, Settings set, IReadOnlyList<PairedDevice> devices, Func<List<PairedDevice>, string> names, Action<string, string, string, string, string?> add)
    {
        var dpapi = s.Platform.Secrets is not Pgl.Core.Platform.PlainSecretProtector;
        add("sec-secrets", "Sicherheit: Schlüssel-Speicher", dpapi ? "ok" : "warn", s.Platform.Secrets.Description,
            dpapi ? null : "Nur der Windows-Begleiter verschlüsselt Schlüssel mit dem Benutzerkonto. Datenordner nicht weitergeben.");
        add("sec-lan", "Sicherheit: Erreichbarkeit", "info", set.LanAccess
            ? "Im WLAN erreichbar – Zugriff nur mit Kopplung (Code + Bestätigung am PC). Router-Ports werden nicht geöffnet."
            : "Nur auf diesem PC erreichbar.", null);
        if (!string.IsNullOrWhiteSpace(set.PublicUrl))
        {
            var https = set.PublicUrl.StartsWith("https://", StringComparison.OrdinalIgnoreCase);
            add("sec-public", "Sicherheit: Öffentliche Adresse", https ? "ok" : "error", https ? $"{set.PublicUrl} (verschlüsselt über https)" : $"{set.PublicUrl} ist nicht verschlüsselt.",
                https ? null : "Nur https-Adressen verwenden (z. B. Tailscale Funnel) – sonst lassen sich Anmeldedaten mitlesen.");
        }
        if (set.RelayEnabled && set.RelayUrl is { } relay && relay.StartsWith("ws://", StringComparison.OrdinalIgnoreCase) && !AddressRules.IsLoopbackHost(new Uri(relay).Host))
            add("sec-relay", "Sicherheit: Relay", "warn", $"{relay} ist unverschlüsselt (ws://).", "Relay hinter https betreiben und wss:// eintragen.");
        var admins = devices.Where(d => d.Permissions.Contains(Permissions.Admin)).ToList();
        add("sec-admin", "Sicherheit: Geräte mit Admin-Recht", admins.Count == 0 ? "ok" : "warn",
            admins.Count == 0 ? "Kein gekoppeltes Gerät hat Admin-Rechte." : $"{names(admins)} – darf Einstellungen, Geräte, Protokoll und Backups verwalten.",
            admins.Count == 0 ? null : "Nur behalten, wenn nötig: am PC unter Geräte → Berechtigungen „Admin“ entfernen.");
        var cutoff = DateTime.UtcNow.AddDays(-60);
        var stale = devices.Where(d => (d.LastSeenAt ?? d.PairedAt) < cutoff).ToList();
        add("sec-stale", "Sicherheit: Lange nicht genutzte Geräte", stale.Count == 0 ? "ok" : "warn",
            stale.Count == 0 ? "Alle gekoppelten Geräte waren in den letzten 60 Tagen verbunden." : $"{names(stale)} – seit über 60 Tagen nicht verbunden.",
            stale.Count == 0 ? null : "Unter Geräte widerrufen, wenn das Gerät nicht mehr genutzt wird (verloren, verkauft, ersetzt).");
        var src = set.UpdateManifestUrl;
        if (string.IsNullOrEmpty(src)) add("sec-updates", "Sicherheit: Updates", "info", "Update-Prüfung ist ausgeschaltet.", "Einstellungen → Updates: Quelle eintragen, um Sicherheitskorrekturen zu bekommen.");
        else add("sec-updates", "Sicherheit: Updates", src == new Settings().UpdateManifestUrl ? "ok" : "warn",
            src == new Settings().UpdateManifestUrl ? (set.AutoInstallUpdates ? "Offizielle Quelle, Signatur und SHA-256 werden geprüft; Installieren geschieht automatisch, wenn kein Spiel läuft und niemand das Fenster benutzt (abschaltbar unter Updates)." : "Offizielle Quelle, Download wird per SHA-256 geprüft und nie automatisch installiert.") : $"Eigene Quelle: {src}",
            src == new Settings().UpdateManifestUrl ? null : "Nur Quellen eintragen, denen du vertraust – sie bestimmen, welche EXE installiert werden kann.");
    }
}
