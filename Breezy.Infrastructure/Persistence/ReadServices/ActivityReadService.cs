using Breezy.Application.Dashboard.DTOs;
using Breezy.Application.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Breezy.Infrastructure.Persistence.ReadServices;

public class ActivityReadService : IActivityReadService
{
    private readonly BreezyDbContext _db;

    public ActivityReadService(BreezyDbContext db) => _db = db;

    public async Task<IReadOnlyList<ActivityDayDto>> GetAsync(Guid userId, DateTime fromUtc, CancellationToken ct)
    {
        // Each query groups by day in SQL and returns at most one row per day.
        var versions = await _db.Projects.AsNoTracking()
            .Where(p => p.OwnerUserId == userId)
            .SelectMany(p => p.Versions)
            .Where(v => v.UploadedAt >= fromUtc)
            .GroupBy(v => v.UploadedAt.Date)
            .Select(g => new { Day = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Day, x => x.Count, ct);

        var samples = await _db.Sessions.AsNoTracking()
            .SelectMany(s => s.Submissions.Where(x => s.OwnerUserId == userId || x.SubmittedByUserId == userId))
            .Where(x => x.CreatedAt >= fromUtc)
            .GroupBy(x => x.CreatedAt.Date)
            .Select(g => new { Day = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Day, x => x.Count, ct);

        var packFiles = await _db.SoundPacks.AsNoTracking()
            .Where(p => p.OwnerUserId == userId)
            .SelectMany(p => p.Files)
            .Where(f => f.CreatedAt >= fromUtc)
            .GroupBy(f => f.CreatedAt.Date)
            .Select(g => new { Day = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Day, x => x.Count, ct);

        return versions.Keys.Union(samples.Keys).Union(packFiles.Keys)
            .OrderBy(day => day)
            .Select(day => new ActivityDayDto(
                DateOnly.FromDateTime(day),
                versions.GetValueOrDefault(day),
                samples.GetValueOrDefault(day),
                packFiles.GetValueOrDefault(day)))
            .ToList();
    }
}