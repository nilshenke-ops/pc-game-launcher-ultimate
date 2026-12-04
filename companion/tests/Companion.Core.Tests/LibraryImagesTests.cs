using System.Text.Json;
using Pgl.Core.Infrastructure;
using Pgl.Core.Models;

namespace Pgl.Core.Tests;

/// <summary>Icons and uploaded covers live in their own files instead of inside library.json (3.70.3).</summary>
public class LibraryImagesTests
{
    static string Png(int bytes) => "data:image/png;base64," + Convert.ToBase64String(Enumerable.Range(0, bytes).Select(i => (byte)i).ToArray());

    static string ImagesDir(TempDir dir) => Path.Combine(dir.Path, "library-images");

    [Fact]
    public void Images_go_to_own_files_and_come_back_unchanged()
    {
        using var dir = new TempDir();
        var s = Fixtures.Services(dir);
        var icon = Png(30_000);
        var cover = Png(90_000);
        s.Library.Import(new LibraryFile { Items = { new LibraryItem { Id = "item_a", Name = "A", Source = LaunchSource.Steam, Target = "1", IconData = icon, CoverUrl = cover } } });

        var json = File.ReadAllText(Path.Combine(dir.Path, "library.json"));
        Assert.DoesNotContain("base64", json);
        Assert.True(json.Length < 2_000, $"library.json ist {json.Length} Zeichen groß");
        Assert.Equal(2, Directory.GetFiles(ImagesDir(dir)).Length);

        var a = s.Library.List().Single();
        Assert.Equal(icon, a.IconData);
        Assert.Equal(cover, a.CoverUrl);
        Assert.Equal(icon, s.Library.Get("item_a")!.IconData);
        Assert.Equal(cover, s.Library.Export().Items.Single().CoverUrl);

        // After a restart the images are read from their files.
        var again = Fixtures.Services(dir);
        Assert.Equal(icon, again.Library.List().Single().IconData);
        Assert.Equal(cover, again.Library.List().Single().CoverUrl);
    }

    [Fact]
    public void Old_library_with_inline_images_is_moved_once()
    {
        using var dir = new TempDir();
        var icon = Png(20_000);
        var old = new LibraryFile { Items = { new LibraryItem { Id = "item_old", Name = "Alt", Source = LaunchSource.Steam, Target = "2", IconData = icon, CoverUrl = "https://cdn/x.jpg" } } };
        File.WriteAllText(Path.Combine(dir.Path, "library.json"), JsonSerializer.Serialize(old, Json.Pretty));

        var s = Fixtures.Services(dir);
        Assert.DoesNotContain("base64", File.ReadAllText(Path.Combine(dir.Path, "library.json")));
        var item = s.Library.List().Single();
        Assert.Equal(icon, item.IconData);
        Assert.Equal("https://cdn/x.jpg", item.CoverUrl); // links stay in library.json
        Assert.Single(Directory.GetFiles(ImagesDir(dir)));
    }

    [Fact]
    public void Changing_or_removing_images_and_entries_cleans_up_files()
    {
        using var dir = new TempDir();
        var s = Fixtures.Services(dir);
        s.Library.Import(new LibraryFile { Items =
        {
            new LibraryItem { Id = "item_a", Name = "A", Source = LaunchSource.Steam, Target = "1", IconData = Png(1_000) },
            new LibraryItem { Id = "item_b", Name = "B", Source = LaunchSource.Steam, Target = "2", IconData = Png(1_000), CoverUrl = Png(2_000) },
        } });
        Assert.Equal(3, Directory.GetFiles(ImagesDir(dir)).Length);

        // New own icon: returned in full and stored in the file.
        var newIcon = Png(1_500);
        var updated = s.Library.UpdateMetadata(new() { Id = "item_a", IconData = newIcon });
        Assert.Equal(newIcon, updated.IconData);
        Assert.Equal(newIcon, s.Library.Get("item_a")!.IconData);
        Assert.Equal(newIcon, File.ReadAllText(Path.Combine(ImagesDir(dir), "item_a.icon.txt")));

        // Other changes keep the images (and return them).
        Assert.Equal(newIcon, s.Library.UpdateMetadata(new() { Id = "item_a", Rating = 4 }).IconData);

        // Icon removed, cover replaced by a link, entry removed: their files go.
        s.Library.UpdateMetadata(new() { Id = "item_a", IconData = "" });
        Assert.Null(s.Library.Get("item_a")!.IconData);
        s.Library.UpdateMetadata(new() { Id = "item_b", CoverUrl = "https://cdn/b.jpg" });
        Assert.Equal("https://cdn/b.jpg", s.Library.Get("item_b")!.CoverUrl);
        Assert.Equal(new[] { "item_b.icon.txt" }, Directory.GetFiles(ImagesDir(dir)).Select(Path.GetFileName).ToArray());
        s.Library.Remove("item_b");
        Assert.Empty(Directory.GetFiles(ImagesDir(dir)));
    }

    [Fact]
    public void Image_file_deleted_by_hand_means_no_image()
    {
        using var dir = new TempDir();
        var s = Fixtures.Services(dir);
        s.Library.Import(new LibraryFile { Items = { new LibraryItem { Id = "item_a", Name = "A", Source = LaunchSource.Steam, Target = "1", IconData = Png(1_000) } } });
        File.Delete(Path.Combine(ImagesDir(dir), "item_a.icon.txt"));
        var again = Fixtures.Services(dir);
        Assert.Null(again.Library.List().Single().IconData);
        Assert.DoesNotContain("file:icon", File.ReadAllText(Path.Combine(dir.Path, "library.json"))); // may be looked up again
    }

    [Fact]
    public void Import_does_not_change_the_callers_objects()
    {
        using var dir = new TempDir();
        var s = Fixtures.Services(dir);
        var icon = Png(1_000);
        var item = new LibraryItem { Id = "item_a", Name = "A", Source = LaunchSource.Steam, Target = "1", IconData = icon };
        s.Library.Import(new LibraryFile { Items = { item } });
        Assert.Equal(icon, item.IconData);
    }

    [Fact]
    public void Detection_list_follows_changes_of_the_library()
    {
        using var dir = new TempDir();
        var s = Fixtures.Services(dir);
        s.Library.Import(new LibraryFile { Items = { new LibraryItem { Id = "item_a", Name = "A", Source = LaunchSource.Steam, Target = "1", ProcessNames = { "a" } } } });
        Assert.Equal(new[] { "a" }, s.Library.RunTargets().Single().ProcessNames);
        Assert.Same(s.Library.RunTargets(), s.Library.RunTargets()); // built once, not per scan
        s.Library.UpdateMetadata(new() { Id = "item_a", ProcessNames = new() { "b" } });
        Assert.Equal(new[] { "b" }, s.Library.RunTargets().Single().ProcessNames);
        s.Library.Remove("item_a");
        Assert.Empty(s.Library.RunTargets());
    }

    [Fact]
    public void Store_snapshot_is_a_fresh_copy_and_follows_writes()
    {
        using var dir = new TempDir();
        var store = new JsonStore<LibraryFile>(Path.Combine(dir.Path, "x.json"));
        store.Update(f => f.Items.Add(new LibraryItem { Id = "1", Name = "Eins" }));
        var a = store.Snapshot();
        a.Items[0].Name = "geändert"; // a copy: the store does not change
        Assert.Equal("Eins", store.Snapshot().Items[0].Name);
        Assert.NotSame(store.Snapshot(), store.Snapshot());
        store.Update(f => f.Items[0].Name = "Zwei");
        Assert.Equal("Zwei", store.Snapshot().Items[0].Name);
        store.UpdateIfChanged(f => { f.Items[0].Name = "Drei"; return (0, false); });
        Assert.Equal("Drei", store.Snapshot().Items[0].Name);
        store.Replace(new LibraryFile());
        Assert.Empty(store.Snapshot().Items);
        Assert.Throws<InvalidOperationException>(() => store.Update(f => { f.Items.Add(new LibraryItem { Id = "x" }); throw new InvalidOperationException(); }));
        Assert.Single(store.Snapshot().Items); // a write that failed half-way is still seen, as before
    }

    [Fact]
    public void Failed_save_keeps_the_images_the_saved_library_refers_to()
    {
        using var dir = new TempDir();
        var s = Fixtures.Services(dir);
        var icon = Png(1_000);
        s.Library.Import(new LibraryFile { Items = { new LibraryItem { Id = "item_a", Name = "A", Source = LaunchSource.Steam, Target = "1", IconData = icon } } });
        var json = Path.Combine(dir.Path, "library.json");
        var saved = File.ReadAllText(json);

        // library.json cannot be replaced (a folder in its place): removing the entry fails to save.
        File.Delete(json);
        Directory.CreateDirectory(json);
        Assert.ThrowsAny<Exception>(() => s.Library.Remove("item_a")); // IOException on Linux, UnauthorizedAccessException on Windows
        Assert.True(File.Exists(Path.Combine(ImagesDir(dir), "item_a.icon.txt"))); // still there for the saved library

        // The old library.json comes back: after a restart the entry still has its icon.
        Directory.Delete(json);
        File.WriteAllText(json, saved);
        Assert.Equal(icon, Fixtures.Services(dir).Library.List().Single().IconData);
    }
}
