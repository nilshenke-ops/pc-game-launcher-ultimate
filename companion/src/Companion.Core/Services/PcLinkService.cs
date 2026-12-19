using System.Security.Cryptography;
using Pgl.Core.Infrastructure;
using Pgl.Core.Platform;

namespace Pgl.Core.Services;

public sealed class PcLinkFile
{
    /// <summary>Random name of this PC at the cloud link (32 hex characters). Says nothing about the PC or its owner.</summary>
    public string? Id { get; set; }
    /// <summary>Proves at the link that this PC owns the name (the link keeps only its SHA-256).</summary>
    public string? SecretProtected { get; set; }
    /// <summary>Key the paired devices present at the link to be put through to this PC (the link keeps only its SHA-256).</summary>
    public string? KeyProtected { get; set; }
}

/// <summary>
/// Cloud link without an account: the PC keeps an outbound connection to the cloud under a random name. Every device paired with this PC
/// gets a ticket (name + key) after its login and from then on finds the PC through the cloud from any network – no Tailscale, no open port,
/// no cloud account. The cloud only forwards; the device still logs in end to end with its own pairing (removed devices cannot log in).
/// </summary>
public sealed class PcLinkService
{
    /// <summary>The project's cloud (same Worker as the account sync, see cloud-account-worker/src/link.js).</summary>
    public const string DefaultApi = "https://pc-game-launcher-ultimate.nilshenke.workers.dev";

    readonly JsonStore<PcLinkFile> _store;
    readonly ISecretProtector _secrets;

    public PcLinkService(AppPaths paths, ISecretProtector secrets)
    {
        _store = new JsonStore<PcLinkFile>(paths.File("pclink.json"));
        _secrets = secrets;
    }

    static string Hex(int bytes) => Convert.ToHexString(RandomNumberGenerator.GetBytes(bytes)).ToLowerInvariant();

    /// <summary>Name, secret and device key – created once, kept across restarts.</summary>
    public (string id, string secret, string key) Credentials()
    {
        return _store.Update(f =>
        {
            var secret = f.SecretProtected == null ? null : _secrets.Unprotect(f.SecretProtected);
            var key = f.KeyProtected == null ? null : _secrets.Unprotect(f.KeyProtected);
            if (f.Id == null || f.Id.Length != 32 || secret == null || key == null)
            {
                f.Id = Hex(16); secret = Ids.Token(32); key = Ids.Token(32);
                f.SecretProtected = _secrets.Protect(secret); f.KeyProtected = _secrets.Protect(key);
            }
            return (f.Id!, secret!, key!);
        });
    }

    public static string? WsBase(string api) =>
        api.StartsWith("https://", StringComparison.OrdinalIgnoreCase) ? "wss://" + api[8..].TrimEnd('/')
        : api.StartsWith("http://", StringComparison.OrdinalIgnoreCase) ? "ws://" + api[7..].TrimEnd('/') : null;

    public static string CompanionEndpoint(string api, string id) => WsBase(api) + "/api/link/companion?pc=" + id;
    public static string DeviceEndpoint(string api, string id) => WsBase(api) + "/api/link/ws?pc=" + id;
}
