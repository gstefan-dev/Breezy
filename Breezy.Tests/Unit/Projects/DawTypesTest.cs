using Breezy.Domain.Projects.ValueObjects;
using FluentAssertions;
using Xunit;

public class DawTypesTests
{
    [Theory]
    [InlineData("beat.flp", DawType.FlStudio)]
    [InlineData("Mix.ALS", DawType.AbletonLive)]
    [InlineData("song.mp3", DawType.Other)]
    [InlineData("noextension", DawType.Other)]
    public void FromFileName_DetectsDaw(string fileName, DawType expected)
    {
        DawTypes.FromFileName(fileName).Should().Be(expected);
    }
}