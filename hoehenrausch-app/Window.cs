using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Hoehenrausch;

/// <summary>The window of the game. F11 switches to the whole screen and back.</summary>
sealed class Window : Form
{
    readonly string? _report;
    readonly WebView2 _web = new() { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(37, 71, 92) };
    bool _full; FormWindowState _before;
    public int Code;
    static string Sizes => Path.Combine(Program.Data, "fenster.txt");

    public Window(string? report)
    {
        _report = report;
        Text = Program.Title;
        BackColor = Color.FromArgb(37, 71, 92);
        MinimumSize = new Size(640, 400);
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(1280, 720);
        KeyPreview = true;
        using (var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("HOEHENRAUSCH.ico")!) Icon = new Icon(s);
        try { var p = File.ReadAllText(Sizes).Split(','); ClientSize = new Size(int.Parse(p[0]), int.Parse(p[1])); if (p[2] == "1") WindowState = FormWindowState.Maximized; } catch { WindowState = FormWindowState.Maximized; }
        Controls.Add(_web);
    }

    protected override async void OnLoad(EventArgs e)
    {
        base.OnLoad(e);
        int dark = 1; try { DwmSetWindowAttribute(Handle, 20, ref dark, sizeof(int)); } catch { }
        try { await StartAsync(); }
        catch (Exception ex) when (ex is WebView2RuntimeNotFoundException)
        {
            if (_report != null) { Finish(7, "keine WebView2-Runtime"); return; }
            MessageBox.Show("Für das eigene Fenster fehlt die kostenlose WebView2-Runtime von Microsoft. Das Spiel öffnet sich jetzt in deinem Browser.", Program.Title, MessageBoxButtons.OK, MessageBoxIcon.Information);
            Open(Program.Site + "#/spiele/hoehenrausch"); Close();
        }
        catch (Exception ex)
        {
            if (_report != null) { Finish(6, ex.ToString()); return; }
            MessageBox.Show("Das Fenster konnte nicht starten:\n" + ex.Message, Program.Title, MessageBoxButtons.OK, MessageBoxIcon.Error); Close();
        }
    }

    async Task StartAsync()
    {
        CoreWebView2Environment.SetLoaderDllFolderPath(Program.Home);
        var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Program.Data, "Browser"), new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required"));
        await _web.EnsureCoreWebView2Async(env);
        var core = _web.CoreWebView2;
        var origin = Program.Site.TrimEnd('/');
        core.Settings.IsStatusBarEnabled = false; core.Settings.AreDevToolsEnabled = false; core.Settings.IsZoomControlEnabled = false; core.Settings.AreDefaultContextMenusEnabled = false;
        await core.AddScriptToExecuteOnDocumentCreatedAsync($"if (location.origin === '{origin}') window.__HOEHENRAUSCH_APP__ = '{Program.Current.ToString(3)}';");
        core.NavigationStarting += (_, a) => { if (a.Uri.StartsWith(origin + "/", StringComparison.OrdinalIgnoreCase)) return; a.Cancel = true; Open(a.Uri); };
        core.NewWindowRequested += (_, a) => { a.Handled = true; Open(a.Uri); };
        core.WindowCloseRequested += (_, _) => Close();
        core.ContainsFullScreenElementChanged += (_, _) => { if (core.ContainsFullScreenElement != _full) Full(core.ContainsFullScreenElement); };
        core.ProcessFailed += (_, a) => { if (a.ProcessFailedKind != CoreWebView2ProcessFailedKind.GpuProcessExited) try { core.Reload(); } catch { } };
        _web.KeyDown += (_, k) => { if (k.KeyCode == Keys.F11) { Full(!_full); k.Handled = true; } };
        core.Navigate(Program.Site + "#/spiele/hoehenrausch");
        if (_report != null) await CheckAsync(core);
        else { Program.Tidy(); try { await Program.UpdateAsync(); } catch { /* no network: next time */ } }
    }

    /// <summary>The automatic check: does the real game open in this window, and does the update service answer?</summary>
    async Task CheckAsync(CoreWebView2 core)
    {
        for (int i = 0; i < 60; i++)
        {
            await Task.Delay(1000);
            var r = await core.ExecuteScriptAsync("JSON.stringify([!!document.querySelector('.hr'), document.body ? document.body.innerText.length : 0, window.__HOEHENRAUSCH_APP__ || ''])");
            if (!r.Contains(Program.Current.ToString(3)) || r.Contains(",0,")) continue; // our page, and something to read on it
            string u; try { u = await Program.UpdateAsync(); } catch (Exception ex) { u = "Update-Abfrage: " + ex.Message; }
            Finish(0, $"OK {r} | {u}"); return;
        }
        Finish(5, "die Seite kam nicht");
    }
    void Finish(int code, string text) { Code = code; File.WriteAllText(_report!, text); Close(); }

    void Full(bool on)
    {
        if (on == _full) return; _full = on;
        if (on) { _before = WindowState; WindowState = FormWindowState.Normal; FormBorderStyle = FormBorderStyle.None; WindowState = FormWindowState.Maximized; }
        else { FormBorderStyle = FormBorderStyle.Sizable; WindowState = _before; }
    }
    protected override void OnFormClosing(FormClosingEventArgs e)
    {
        if (_report == null && !_full) try { Directory.CreateDirectory(Program.Data); var s = WindowState == FormWindowState.Normal ? ClientSize : RestoreBounds.Size; File.WriteAllText(Sizes, $"{s.Width},{s.Height},{(WindowState == FormWindowState.Maximized ? 1 : 0)}"); } catch { }
        base.OnFormClosing(e);
    }
    static void Open(string uri) { if (Uri.TryCreate(uri, UriKind.Absolute, out var u) && u.Scheme == "https") Process.Start(new ProcessStartInfo(u.AbsoluteUri) { UseShellExecute = true })?.Dispose(); }

    /// <summary>Started twice: the window that is already there comes to the front.</summary>
    public static void Raise()
    {
        var h = FindWindow(null, Program.Title); if (h == IntPtr.Zero) return;
        if (IsIconic(h)) ShowWindow(h, 9); SetForegroundWindow(h);
    }
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr FindWindow(string? c, string t);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int n);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h, int a, ref int v, int s);
}
