using Xunit;

namespace Pgl.Core.Tests;

/// <summary>Tests that measure real time or talk over real sockets. They run one after the other, with nothing beside them: a busy build machine must not decide the result.</summary>
[CollectionDefinition(Name, DisableParallelization = true)]
public sealed class RealTime { public const string Name = "real time"; }

static class EnoughThreads
{
    /// <summary>Many tests wait in a thread while others need one. With the few a build machine starts with, new ones come only every half second and everything stands still for minutes.</summary>
    [System.Runtime.CompilerServices.ModuleInitializer] internal static void Init() => ThreadPool.SetMinThreads(128, 128);
}
