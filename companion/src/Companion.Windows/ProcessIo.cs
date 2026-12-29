using System.Diagnostics;
using System.Net;
using System.Runtime.InteropServices;
using System.Text.Json;
using Pgl.Core.Infrastructure;

namespace Pgl.Windows;

/// <summary>What programs read, write and send, from counters every user may read (no administrator rights, no driver).</summary>
static class ProcessIo
{
    [StructLayout(LayoutKind.Sequential)] struct Counters { public ulong ReadOps, WriteOps, OtherOps, ReadBytes, WriteBytes, OtherBytes; }
    [DllImport("kernel32.dll", SetLastError = true)] static extern bool GetProcessIoCounters(IntPtr process, out Counters c);
    [DllImport("iphlpapi.dll")] static extern uint GetExtendedTcpTable(IntPtr table, ref int size, bool order, int family, int kind, uint reserved);

    public static (ulong write, ulong other)? Read(Process p)
    {
        try { return GetProcessIoCounters(p.Handle, out var c) ? (c.WriteBytes, c.OtherBytes) : null; } catch { return null; }   // a protected process
    }

    /// <summary>Programs with a connection to the internet (established, not to this PC itself).</summary>
    public static HashSet<int> Online()
    {
        var pids = new HashSet<int>();
        foreach (var (family, row, pidAt, stateAt, addrAt, len) in new[] { (2, 24, 20, 0, 12, 4), (23, 56, 52, 48, 24, 16) })
        {
            var size = 0; GetExtendedTcpTable(IntPtr.Zero, ref size, false, family, 5, 0); if (size <= 0) continue;
            var mem = Marshal.AllocHGlobal(size + 4096); size += 4096;
            try
            {
                if (GetExtendedTcpTable(mem, ref size, false, family, 5, 0) != 0) continue;
                var n = Marshal.ReadInt32(mem);
                for (var i = 0; i < n; i++)
                {
                    var at = mem + 4 + i * row; if (Marshal.ReadInt32(at + stateAt) != 5) continue;                  // 5 = established
                    var b = new byte[len]; Marshal.Copy(at + addrAt, b, 0, len); var ip = new IPAddress(b);
                    if (!IPAddress.IsLoopback(ip.IsIPv4MappedToIPv6 ? ip.MapToIPv4() : ip)) pids.Add(Marshal.ReadInt32(at + pidAt));
                }
            }
            finally { Marshal.FreeHGlobal(mem); }
        }
        return pids;
    }

    static readonly (string proc, string source)[] Launchers =
    {
        ("EABackgroundService", "EA app"), ("EADesktop", "EA app"), ("upc", "Ubisoft Connect"), ("UbisoftConnect", "Ubisoft Connect"), ("GalaxyClient", "GOG Galaxy"), ("GalaxyClientService", "GOG Galaxy"),
        ("Agent", "Battle.net"), ("Battle.net", "Battle.net"), ("RiotClientServices", "Riot Client"), ("LeagueClient", "Riot Client"), ("Launcher", "Rockstar Games"), ("RobloxPlayerInstaller", "Roblox"),
    };
    static readonly Dictionary<int, (ulong write, DateTime at)> Before = new();
    static List<(string, string, string, long?, long?, long?)> _store = new(); static DateTime _storeAt; static bool _storeBusy;

    public static IEnumerable<(string id, string source, string name, long? done, long? total, long? bps)> Downloads()
    {
        var list = new List<(string, string, string, long?, long?, long?)>();
        // Launchers without a readable state: known is only that they are writing a lot right now.
        var sums = new Dictionary<string, double>();
        foreach (var (proc, source) in Launchers) foreach (var p in Process.GetProcessesByName(proc)) using (p)
        {
            if (Read(p) is not { } c) continue; var now = DateTime.UtcNow;
            if (Before.TryGetValue(p.Id, out var b) && c.write >= b.write && (now - b.at).TotalSeconds is > 0.5 and < 60) sums[source] = sums.GetValueOrDefault(source) + (c.write - b.write) / (now - b.at).TotalSeconds;
            Before[p.Id] = (c.write, now);
        }
        foreach (var (s, v) in sums) if (v > 1_000_000) list.Add(("run:" + s, s, "Download läuft", null, null, (long)v));
        if (!_storeBusy && DateTime.UtcNow - _storeAt > TimeSpan.FromSeconds(8)) { _storeBusy = true; _ = Task.Run(Store); }   // asking Windows takes a moment: the answer is there next time
        lock (Before) list.AddRange(_store);
        return list;
    }

    /// <summary>Microsoft Store and Xbox: Windows loads them itself ("Übermittlungsoptimierung") and says how far they are.</summary>
    static void Store()
    {
        try
        {
            using var p = Process.Start(new ProcessStartInfo(Path.Combine(Environment.SystemDirectory, @"WindowsPowerShell\v1.0\powershell.exe"),
                "-NoProfile -NonInteractive -Command \"Get-DeliveryOptimizationStatus | Where-Object { $_.Status -eq 'Downloading' -and $_.FileSize -gt 5MB } | Select-Object FileId,FileSize,TotalBytesDownloaded,PredefinedCallerApplication | ConvertTo-Json -Compress\"")
            { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true, RedirectStandardError = true })!;
            var read = p.StandardOutput.ReadToEndAsync(); if (!p.WaitForExit(12_000)) { p.Kill(true); return; }
            var text = read.GetAwaiter().GetResult().Trim(); var found = new List<(string, string, string, long?, long?, long?)>();
            if (text.Length > 1)
            {
                var j = JsonDocument.Parse(text).RootElement; long done = 0, total = 0; var update = true;
                foreach (var x in j.ValueKind == JsonValueKind.Array ? j.EnumerateArray().ToList() : new List<JsonElement> { j })
                {
                    total += x.GetProperty("FileSize").GetInt64(); done += x.GetProperty("TotalBytesDownloaded").GetInt64();
                    if (!(x.TryGetProperty("PredefinedCallerApplication", out var a) && a.ToString().Contains("WU", StringComparison.OrdinalIgnoreCase))) update = false;
                }
                if (total > 0) found.Add(("store", update ? "Windows Update" : "Xbox / Microsoft Store", update ? "Windows-Updates" : "Spiel oder App", done, total, null));
            }
            lock (Before) _store = found;
        }
        catch (Exception ex) { Log.Warn("downloads", "Store/Xbox: " + ex.Message); }
        finally { _storeAt = DateTime.UtcNow; _storeBusy = false; }
    }
}
