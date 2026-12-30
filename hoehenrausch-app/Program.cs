// HÖHENRAUSCH as a program of its own: one small EXE that sets itself up for the current user (no administrator), puts its icon on the
// desktop and in the start menu, shows the game in its own window and keeps itself up to date. The game itself always comes
// from the website, so it is the newest one at every start; without a network the stored copy opens.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Net;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Win32;

namespace Hoehenrausch;

static class Program
{
    public const string Site = "https://pc-game-launcher-ultimate.nilshenke.workers.dev/";
    public const string Title = "HÖHENRAUSCH";
    const string RegKey = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\HOEHENRAUSCH";
    static readonly string[] Parts = { "Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll", "WebView2Loader.dll" };

    public static string Home = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "HOEHENRAUSCH");
    public static string Data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "HOEHENRAUSCH");
    public static string Exe => Path.Combine(Home, "HOEHENRAUSCH.exe");
    static string Me => Assembly.GetExecutingAssembly().Location;
    public static Version Current => Assembly.GetExecutingAssembly().GetName().Version;
    static string Desktop => Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "HÖHENRAUSCH.lnk");
    static string StartMenu => Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "HÖHENRAUSCH.lnk");

    [STAThread]
    static int Main(string[] args)
    {
        ServicePointManager.SecurityProtocol |= SecurityProtocolType.Tls12;
        AppDomain.CurrentDomain.AssemblyResolve += (_, e) =>
        {
            var f = Path.Combine(Home, new AssemblyName(e.Name).Name + ".dll");
            return File.Exists(f) ? Assembly.LoadFrom(f) : null;
        };
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        try
        {
            if (args.Length > 0 && args[0] == "--uninstall") return Uninstall(args.Contains("--quiet"));
            var test = args.Length > 1 && args[0] == "--selftest"; // used by the automatic check on Windows
            if (test) Data = Path.Combine(Path.GetTempPath(), "hoehenrausch-selftest");
            if (!string.Equals(Path.GetFullPath(Me), Path.GetFullPath(Exe), StringComparison.OrdinalIgnoreCase))
            {
                SetUp();
                using var p = Process.Start(new ProcessStartInfo(Exe, test ? $"--selftest \"{args[1]}\"" : "") { UseShellExecute = false });
                if (!test) return 0;
                p!.WaitForExit(120000);
                return p.HasExited ? p.ExitCode : 9;
            }
            using var only = new Mutex(true, "Local\\HOEHENRAUSCH-Spiel", out var first);
            if (!first) { Window.Raise(); return 0; }
            Unpack();
            return Run(test ? args[1] : null);
        }
        catch (Exception ex)
        {
            if (args.Contains("--selftest")) { File.WriteAllText(args[1], "FEHLER " + ex); return 8; }
            MessageBox.Show("HÖHENRAUSCH konnte nicht starten:\n" + ex.Message, Title, MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }

    [MethodImpl(MethodImplOptions.NoInlining)] // the browser parts are only found once they are unpacked
    static int Run(string? report)
    {
        var w = new Window(report);
        Application.Run(w);
        return w.Code;
    }

    // ───── setting up and taking away ─────
    static void SetUp()
    {
        Directory.CreateDirectory(Home);
        foreach (var p in Process.GetProcessesByName("HOEHENRAUSCH"))
            using (p) try { if (p.Id != Process.GetCurrentProcess().Id && string.Equals(p.MainModule!.FileName, Exe, StringComparison.OrdinalIgnoreCase)) { p.CloseMainWindow(); if (!p.WaitForExit(4000)) p.Kill(); p.WaitForExit(3000); } } catch { /* already gone */ }
        File.Copy(Me, Exe, true);
        try { File.Delete(Exe + ":Zone.Identifier"); } catch { /* the mark of the download stays: harmless */ }
        Unpack();
        Shortcut(Desktop);
        Shortcut(StartMenu);
        using var k = Registry.CurrentUser.CreateSubKey(RegKey);
        k.SetValue("DisplayName", Title);
        k.SetValue("DisplayIcon", Exe);
        k.SetValue("DisplayVersion", Current.ToString(3));
        k.SetValue("Publisher", "Nexus Gaming Hub");
        k.SetValue("InstallLocation", Home);
        k.SetValue("UninstallString", $"\"{Exe}\" --uninstall");
        k.SetValue("QuietUninstallString", $"\"{Exe}\" --uninstall --quiet");
        k.SetValue("NoModify", 1); k.SetValue("NoRepair", 1);
    }

    static void Unpack()
    {
        Directory.CreateDirectory(Home);
        foreach (var name in Parts)
        {
            using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name)!;
            var to = Path.Combine(Home, name);
            if (File.Exists(to) && new FileInfo(to).Length == s.Length) continue;
            using var f = File.Create(to);
            s.CopyTo(f);
        }
    }

    static void Shortcut(string file)
    {
        var t = Type.GetTypeFromProgID("WScript.Shell"); if (t == null) return;
        var shell = Activator.CreateInstance(t)!;
        var l = t.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { file })!;
        void Set(string n, object v) => l.GetType().InvokeMember(n, BindingFlags.SetProperty, null, l, new[] { v });
        Set("TargetPath", Exe); Set("WorkingDirectory", Home); Set("IconLocation", Exe + ",0"); Set("Description", "Ein Kasinodampfer sinkt. Ihr spielt weiter.");
        l.GetType().InvokeMember("Save", BindingFlags.InvokeMethod, null, l, null);
    }

    static int Uninstall(bool quiet)
    {
        if (!quiet && MessageBox.Show("HÖHENRAUSCH von diesem PC entfernen? Deine Spielstände auf diesem Gerät werden mit gelöscht.", Title, MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return 0;
        foreach (var f in new[] { Desktop, StartMenu }) try { File.Delete(f); } catch { }
        try { Registry.CurrentUser.DeleteSubKeyTree(RegKey, false); } catch { }
        // The running program cannot delete itself: a hidden command does it two seconds later, in exactly these two folders.
        Process.Start(new ProcessStartInfo("cmd.exe", $"/c ping -n 3 127.0.0.1 >nul & rmdir /s /q \"{Home}\" & rmdir /s /q \"{Data}\"") { CreateNoWindow = true, UseShellExecute = false, WorkingDirectory = Path.GetTempPath() })?.Dispose();
        return 0;
    }

    // ───── updates of this program (the game updates itself with the website) ─────
    /// <summary>Fetches a newer EXE in the background, checks its fingerprint and puts it in place; it is used from the next start on.</summary>
    public static async Task<string> UpdateAsync()
    {
        using var web = new WebClient { CachePolicy = new System.Net.Cache.RequestCachePolicy(System.Net.Cache.RequestCacheLevel.NoCacheNoStore) };
        var json = await web.DownloadStringTaskAsync(Site + "hoehenrausch/app/app.json");
        string Field(string n) => Regex.Match(json, $"\"{n}\"\\s*:\\s*\"([^\"]*)\"").Groups[1].Value;
        if (!Version.TryParse(Field("version"), out var v)) return "keine Angabe";
        var have = new Version(Current.Major, Current.Minor, Current.Build);
        if (v <= have) return "aktuell";
        var file = Field("file"); if (!Regex.IsMatch(file, @"^[A-Za-z0-9.\-]+\.exe$")) return "falscher Name";
        var bytes = await web.DownloadDataTaskAsync(Site + "hoehenrausch/app/" + file);
        using var sha = SHA256.Create();
        if (!string.Equals(BitConverter.ToString(sha.ComputeHash(bytes)).Replace("-", ""), Field("sha256"), StringComparison.OrdinalIgnoreCase)) return "Prüfsumme falsch";
        string fresh = Exe + ".neu", old = Exe + ".alt";
        File.WriteAllBytes(fresh, bytes);
        try { File.Delete(old); } catch { }
        File.Move(Exe, old); // Windows allows renaming a running program
        try { File.Move(fresh, Exe); } catch { File.Move(old, Exe); throw; }
        using (var k = Registry.CurrentUser.OpenSubKey(RegKey, true)) k?.SetValue("DisplayVersion", v.ToString(3));
        return "neu " + v;
    }
    public static void Tidy() { foreach (var f in new[] { Exe + ".alt", Exe + ".neu" }) try { File.Delete(f); } catch { } }
}
