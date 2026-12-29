using Xunit;

namespace Pgl.Core.Tests;

/// <summary>Tests that measure real time or talk over real sockets. They run one after the other, with nothing beside them: a busy build machine must not decide the result.</summary>
[CollectionDefinition(Name, DisableParallelization = true)]
public sealed class RealTime { public const string Name = "real time"; }
