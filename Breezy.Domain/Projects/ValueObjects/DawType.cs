namespace Breezy.Domain.Projects.ValueObjects;

public enum DawType
{
    Other,
    FlStudio,
    AbletonLive,
    LogicPro,
    ProTools,
    Cubase,
    Reaper
}

public static class DawTypes
{
    private static readonly Dictionary<string, DawType> ByExtension = new(StringComparer.OrdinalIgnoreCase)
    {
        [".flp"] = DawType.FlStudio,
        [".als"] = DawType.AbletonLive,
        [".logicx"] = DawType.LogicPro,
        [".ptx"] = DawType.ProTools,
        [".cpr"] = DawType.Cubase,
        [".rpp"] = DawType.Reaper,
    };

    public static DawType FromFileName(string fileName) =>
        ByExtension.GetValueOrDefault(Path.GetExtension(fileName), DawType.Other);
}