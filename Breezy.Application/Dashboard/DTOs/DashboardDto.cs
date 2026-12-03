namespace Breezy.Application.Dashboard.DTOs;

public record DashboardDto(
    ContinueProjectDto? ContinueProject,
    DashboardCountsDto Counts,
    StorageUsageDto Storage,
    IReadOnlyList<WeekDayDto> Week,
    IReadOnlyList<OpenSessionDto> OpenSessions,
    IReadOnlyList<RecentPackDto> RecentPacks);

public record ContinueProjectDto(Guid Id, string Name, int VersionCount, LatestVersionDto LatestVersion);

public record LatestVersionDto(int Number, DateTime CreatedAt, string? Changelog);

public record DashboardCountsDto(int Projects, int VersionsThisWeek, int OpenSessions);

public record StorageUsageDto(long UsedBytes, long LimitBytes, long ProjectsBytes, long PacksBytes, long SessionsBytes);

public record WeekDayDto(DateOnly Date, int Versions, int Samples);

public record OpenSessionDto(string Code, string Name, bool IsOwner, int ProducerCount, int NewSamples);

public record RecentPackDto(Guid Id, string Name, int FileCount, DateTime CreatedAt);