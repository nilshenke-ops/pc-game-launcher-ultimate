using System.Runtime.CompilerServices;

namespace Pgl.Core.Tests;

/// <summary>Tests never switch on the free AI by themselves and never ask public video services: the app does that at start, tests set it up themselves.</summary>
static class TestDefaults
{
    [ModuleInitializer]
    internal static void Init()
    {
        Environment.SetEnvironmentVariable("PGL_KEYLESS_DEFAULTS", "0");
        Environment.SetEnvironmentVariable("PGL_INVIDIOUS_BASES", "http://127.0.0.1:9");
    }
}
