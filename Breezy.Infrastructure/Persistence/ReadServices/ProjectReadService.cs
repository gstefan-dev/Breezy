using Breezy.Application.Common;
using Breezy.Application.Interfaces;
using Breezy.Application.Projects.DTOs;
using Breezy.Domain.Projects.ValueObjects;
using Microsoft.EntityFrameworkCore;

namespace Breezy.Infrastructure.Persistence.ReadServices;

public class ProjectReadService : IProjectReadService
{
    private readonly BreezyDbContext _db;

    public ProjectReadService(BreezyDbContext db) => _db = db;

    public async Task<PagedResult<ProjectListItemDto>> GetPageAsync(
        Guid userId, string? search, string? daw, int page, int pageSize, CancellationToken ct)
    {
        var query = _db.Projects.AsNoTracking().Where(p => p.OwnerUserId == userId);

        if (!string.IsNullOrEmpty(search))
            query = query.Where(p => EF.Functions.ILike(p.ProjectName, $"%{search}%"));

        if (Enum.TryParse<DawType>(daw, ignoreCase: true, out var dawType))
            query = query.Where(p => p.Daw == dawType);

        var total = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(p => p.Versions.Max(v => (DateTime?)v.UploadedAt) ?? p.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new ProjectListItemDto(
                p.Id,
                p.ProjectName,
                p.Daw.ToString(),
                p.Versions.Count,
                p.Versions
                    .OrderByDescending(v => v.VersionNumber)
                    .Select(v => new LatestVersionSummaryDto(v.VersionNumber, v.UploadedAt))
                    .FirstOrDefault(),          
                p.Versions.Sum(v => v.FileSize),
                p.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<ProjectListItemDto>(items, total, page, pageSize);
    }
}