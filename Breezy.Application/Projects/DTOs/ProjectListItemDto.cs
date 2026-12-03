namespace Breezy.Application.Projects.DTOs;

public record ProjectListItemDto(
    Guid Id,
    string Name,
    string Daw,
    int VersionCount,
    LatestVersionSummaryDto? LatestVersion,
    long TotalBytes,
    DateTime CreatedAt);

public record LatestVersionSummaryDto(int Number, DateTime CreatedAt);