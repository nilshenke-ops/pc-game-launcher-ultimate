using Pgl.Core.Models;
using Pgl.Core.Platform;
using Xunit;

namespace Pgl.Core.Tests;

public class UninstallTests
{
    static LibraryItem Game(string name, string target, string? dir = null) => new() { Id = "g", Name = name, Source = LaunchSource.Exe, Target = target, InstallDir = dir };

    [Fact]
    public void Finds_the_uninstaller_by_folder_first_and_never_guesses()
    {
        var all = new[] { new UninstallEntry("Launcher", @"C:\Games", null, "a.exe"), new UninstallEntry("Hades", @"C:\Games\Hades\", null, "b.exe"), new UninstallEntry("Doppelt", null, null, "c.exe"), new UninstallEntry("Doppelt", null, null, "d.exe"), new UninstallEntry("Celeste", null, null, "e.exe") };
        Assert.Equal("b.exe", UninstallMatch.Find(all, Game("x", @"C:\Games\Hades\bin\hades.exe"))!.Command);
        Assert.Equal("e.exe", UninstallMatch.Find(all, Game("celeste", @"D:\c\Celeste.exe"))!.Command);
        Assert.Null(UninstallMatch.Find(all, Game("Doppelt", @"D:\d\d.exe")));
        Assert.Null(UninstallMatch.Find(all, Game("Hades II", @"D:\h\h.exe")));
    }

    [Fact]
    public void Splits_commands_and_refuses_command_lines()
    {
        Assert.Equal((@"C:\Program Files\G\unins000.exe", "/x"), UninstallMatch.Split("\"C:\\Program Files\\G\\unins000.exe\" /x"));
        Assert.Equal((@"C:\Program Files\G\unins.exe", ""), UninstallMatch.Split(@"C:\Program Files\G\unins.exe"));
        Assert.Equal(("MsiExec.exe", "/X{AB}"), UninstallMatch.Split("MsiExec.exe /I{AB}"));
        Assert.Null(UninstallMatch.Split("cmd.exe /c del x"));
        Assert.Null(UninstallMatch.Split("irgendwas"));
    }

    [Fact]
    public async Task Needs_the_manage_right()
    {
        using var dir = new TempDir();
        await using var s = Fixtures.Services(dir);
        var admin = await Fixtures.Admin(s);
        var (viewer, _, _) = await Fixtures.PairedDevice(s, admin, new[] { "view", "launch" });
        Assert.Equal("forbidden", await viewer.Error("library.uninstall", new { id = "x" }));
        Assert.Equal("not-found", await admin.Error("library.uninstall", new { id = "x" }));
    }
}
