using Pgl.Core.Models;

namespace Pgl.Core.Platform;

/// <summary>One entry of "Apps &amp; Features" as Windows keeps it.</summary>
public sealed record UninstallEntry(string Name, string? Location, string? Icon, string Command);

/// <summary>Finds the uninstaller that belongs to a library entry. Only a clear match counts – never a guess.</summary>
public static class UninstallMatch
{
    static string Folder(string? p) => (p ?? "").Trim().Trim('"').Replace('/', '\\').TrimEnd('\\').ToLowerInvariant();
    static bool Inside(string path, string folder) => folder.Length > 3 && (path == folder || path.StartsWith(folder + "\\", StringComparison.Ordinal));

    public static UninstallEntry? Find(IEnumerable<UninstallEntry> entries, LibraryItem item)
    {
        var target = item.Source == LaunchSource.Exe ? Folder(item.Target) : ""; var dir = Folder(item.InstallDir);
        var list = entries.Where(e => !string.IsNullOrWhiteSpace(e.Command)).ToList();
        // the folder the program says it lives in; the longest one wins (a launcher's folder may contain its games)
        var byFolder = list.Where(e => { var l = Folder(e.Location); return l.Length > 3 && ((target.Length > 0 && Inside(target, l)) || (dir.Length > 0 && Inside(dir, l))); }).OrderByDescending(e => Folder(e.Location).Length).FirstOrDefault();
        if (byFolder != null) return byFolder;
        var byName = list.Where(e => string.Equals(e.Name.Trim(), item.Name.Trim(), StringComparison.OrdinalIgnoreCase)).ToList();
        return byName.Count == 1 ? byName[0] : null;
    }

    /// <summary>Splits the stored command into program and arguments; null when it is not a plain program.</summary>
    public static (string exe, string args)? Split(string command)
    {
        var c = command.Trim(); string exe, args;
        if (c.StartsWith('"')) { var end = c.IndexOf('"', 1); if (end < 2) return null; exe = c[1..end]; args = c[(end + 1)..].Trim(); }
        else { var end = c.IndexOf(".exe", StringComparison.OrdinalIgnoreCase); if (end < 0) return null; exe = c[..(end + 4)]; args = c[(end + 4)..].Trim(); }
        var name = exe.Replace('/', '\\').Split('\\')[^1].ToLowerInvariant();
        if (!name.EndsWith(".exe", StringComparison.Ordinal) || name is "cmd.exe" or "powershell.exe" or "pwsh.exe" or "wscript.exe" or "cscript.exe" or "mshta.exe") return null;
        if (name == "msiexec.exe") args = System.Text.RegularExpressions.Regex.Replace(args, @"/i(?=\s*\{)", "/X", System.Text.RegularExpressions.RegexOptions.IgnoreCase); // many entries say "change" instead of "remove"
        return (exe, args);
    }
}
