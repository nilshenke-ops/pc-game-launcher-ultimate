namespace Pgl.Windows;

/// <summary>
/// A window that stays hidden for a long time (in the tray, during a game) gives its browser engine back completely instead of
/// only pausing it: a suspended WebView2 still keeps its renderer process and memory. After <see cref="After"/> hidden the
/// window's owner closes the WebView (or the whole window); showing it again builds it anew where it was. Shorter breaks
/// keep the quick suspend/resume.
/// </summary>
sealed class HiddenRelease(Func<bool> release) : IDisposable
{
    /// <summary>How long a hidden window keeps its (suspended) browser engine.</summary>
    public static readonly TimeSpan After = TimeSpan.FromMinutes(5);
    /// <summary>A release that is not possible right now (e.g. the page plays sound) is tried again after this.</summary>
    static readonly TimeSpan Retry = TimeSpan.FromMinutes(1);

    System.Windows.Forms.Timer? _timer;

    /// <summary>The window was hidden: counts down (once – hiding again while counting does not start over). UI thread only.</summary>
    public void Arm()
    {
        if (_timer == null)
        {
            _timer = new System.Windows.Forms.Timer();
            _timer.Tick += (_, _) =>
            {
                _timer.Stop();
                bool done;
                try { done = release(); }
                catch (Exception ex) { Pgl.Core.Infrastructure.Log.Warn("ui", "Verstecktes Fenster freigeben: " + ex.Message); done = true; }
                if (!done) { _timer.Interval = (int)Retry.TotalMilliseconds; _timer.Start(); }
            };
        }
        if (_timer.Enabled) return;
        _timer.Interval = (int)After.TotalMilliseconds;
        _timer.Start();
    }

    /// <summary>The window is shown again: nothing is released.</summary>
    public void Cancel() => _timer?.Stop();

    public void Dispose() { _timer?.Dispose(); _timer = null; }
}
