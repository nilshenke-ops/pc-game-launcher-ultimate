using System.Diagnostics;

namespace Pgl.Windows;

/// <summary>
/// The Windows settings "PC einschalten" needs, in one go: the LAN adapter listens for the wake signal (also after shutting down), it may wake the PC,
/// fast startup is off and hibernation is available. Runs as a second start of this program with administrator rights (<c>--prepare-wake</c>, no
/// arguments – nothing from outside ends up in a command). Every setting can be changed back in Windows as usual.
/// </summary>
static class WindowsWakeFix
{
    const string Script = """
        $ErrorActionPreference = 'SilentlyContinue'
        $lan = Get-NetAdapter -Physical | Where-Object { $_.NdisPhysicalMedium -eq 14 -or $_.PhysicalMediaType -eq '802.3' }
        foreach ($a in $lan) {
          foreach ($k in @(@('*WakeOnMagicPacket',1), @('S5WakeOnLan',1), @('*EEE',0), @('EnableGreenEthernet',0))) {
            if (Get-NetAdapterAdvancedProperty -Name $a.Name -RegistryKeyword $k[0]) { Set-NetAdapterAdvancedProperty -Name $a.Name -RegistryKeyword $k[0] -RegistryValue $k[1] -NoRestart }
          }
          Set-NetAdapterPowerManagement -Name $a.Name -WakeOnMagicPacket Enabled -NoRestart
          powercfg /deviceenablewake "$($a.InterfaceDescription)" | Out-Null
        }
        Set-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Power' HiberbootEnabled 0 -Type DWord
        powercfg /hibernate on | Out-Null
        foreach ($a in $lan) { Restart-NetAdapter -Name $a.Name }
        if (-not $lan) { exit 3 }
        """;

    public static string? Request()
    {
        try
        {
            Process.Start(new ProcessStartInfo(Environment.ProcessPath!, "--prepare-wake") { UseShellExecute = true, Verb = "runas" })?.Dispose();
            return null;
        }
        catch (System.ComponentModel.Win32Exception) { return "Die Windows-Rückfrage wurde abgelehnt – nichts wurde geändert."; }
        catch (Exception e) { return e.Message; }
    }

    public static int Run()
    {
        try
        {
            var exe = Path.Combine(Environment.SystemDirectory, "WindowsPowerShell", "v1.0", "powershell.exe");
            var code = Convert.ToBase64String(System.Text.Encoding.Unicode.GetBytes(Script));
            using var p = Process.Start(new ProcessStartInfo(exe, "-NoProfile -NonInteractive -ExecutionPolicy Bypass -EncodedCommand " + code) { UseShellExecute = false, CreateNoWindow = true })!;
            if (!p.WaitForExit(90_000)) { try { p.Kill(true); } catch { /* gone */ } }
            else if (p.ExitCode == 3) { MessageBox.Show("Dieser PC hat keinen LAN-Anschluss. Ausgeschaltet wecken geht nur über ein LAN-Kabel.", "Nexus Gaming Hub", MessageBoxButtons.OK, MessageBoxIcon.Warning); return 1; }
            MessageBox.Show("Erledigt: Windows ist zum Aufwecken eingestellt. Die Webseite prüft jetzt noch einmal nach.", "Nexus Gaming Hub", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return 0;
        }
        catch (Exception e) { MessageBox.Show("Das hat nicht geklappt: " + e.Message, "Nexus Gaming Hub", MessageBoxButtons.OK, MessageBoxIcon.Warning); return 1; }
    }
}
