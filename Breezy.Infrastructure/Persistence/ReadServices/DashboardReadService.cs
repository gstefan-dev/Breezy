using Breezy.Application.Dashboard.DTOs;
using Breezy.Application.Interfaces;
using Breezy.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Breezy.Infrastructure.Dashboard;

public class DashboardReadService : IDashboardReadService
{
    private const long StorageLimitBytes = 5L * 1024 * 1024 * 1024; // 5 GB until plans exist (RHY-48)

    private readonly BreezyDbContext _db;

    public DashboardReadService(BreezyDbContext db) => _db = db;

    public async Task<DashboardDto> GetAsync(Guid userId, CancellationToken ct)
    {
        var now = DateTime.UtcNow;
        var weekStart = now.Date.AddDays(-6); // today + 6 days before
        
        var continueProject = await _db.Projects.AsNoTracking()
            .Where(p => p.OwnerUserId == userId && p.Versions.Any())
            .OrderByDescending(p => p.Versions.Max(v => v.UploadedAt))
            .Select(p => new ContinueProjectDto(
                p.Id,
                p.ProjectName,
                p.Versions.Count,
                p.Versions
                    .OrderByDescending(v => v.VersionNumber)
                    .Select(v => new LatestVersionDto(
                        v.VersionNumber,
                        v.UploadedAt,
                        v.Changelog != null ? v.Changelog.Changes : null))
                    .First()))
            .FirstOrDefaultAsync(ct);

        // --- Week: only dates come back from SQL, grouping happens in memory ---
        var versionDates = await _db.Projects.AsNoTracking()
            .Where(p => p.OwnerUserId == userId)
            .SelectMany(p => p.Versions)
            .Where(v => v.UploadedAt >= weekStart)
            .Select(v => v.UploadedAt)
            .ToListAsync(ct);

        var sampleDates = await _db.Sessions.AsNoTracking()
            .SelectMany(s => s.Submissions)
            .Where(x => x.SubmittedByUserId == userId && x.CreatedAt >= weekStart)
            .Select(x => x.CreatedAt)
            .ToListAsync(ct);

        var week = Enumerable.Range(0, 7)
            .Select(i => weekStart.AddDays(i))
            .Select(day => new WeekDayDto(
                DateOnly.FromDateTime(day),
                versionDates.Count(d => d.Date == day),
                sampleDates.Count(d => d.Date == day)))
            .ToList();

        // --- Open sessions where the user is still an active member ---
        var openSessionsQuery = _db.Sessions.AsNoTracking()
            .Where(s => !s.IsClosedByOwner && (s.ExpiresAt == null || s.ExpiresAt > now))
            .Where(s => s.Participants.Any(p => p.UserId == userId && p.LeftAt == null && p.ArchivedAt == null));

        var openSessionCount = await openSessionsQuery.CountAsync(ct);

        var openSessions = await openSessionsQuery
            .OrderByDescending(s => s.UpdatedAt)
            .Take(5)
            .Select(s => new OpenSessionDto(
                s.Code.Value,
                s.Name,
                s.OwnerUserId == userId,
                s.Participants.Count(p => p.LeftAt == null),
                0)) // new/seen status comes in RHY-35
            .ToListAsync(ct);

        // --- Sound packs ---
        var recentPacks = await _db.SoundPacks.AsNoTracking()
            .Where(p => p.OwnerUserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .Take(4)
            .Select(p => new RecentPackDto(p.Id, p.PackName, p.Files.Count, p.CreatedAt))
            .ToListAsync(ct);

        var packsBytes = await _db.SoundPacks.AsNoTracking()
            .Where(p => p.OwnerUserId == userId)
            .SelectMany(p => p.Files)
            .SumAsync(f => (long?)f.FileSize, ct) ?? 0;

        // --- Counts and storage ---
        var projectCount = await _db.Projects.CountAsync(p => p.OwnerUserId == userId, ct);

        var projectsBytes = await _db.Projects.AsNoTracking()
            .Where(p => p.OwnerUserId == userId)
            .SelectMany(p => p.Versions)
            .SumAsync(v => (long?)v.FileSize, ct) ?? 0;
        const long sessionsBytes = 0; // needs file size on SessionSubmission

        return new DashboardDto(
            continueProject,
            new DashboardCountsDto(projectCount, versionDates.Count, openSessionCount),
            new StorageUsageDto(projectsBytes + packsBytes + sessionsBytes, StorageLimitBytes,
                projectsBytes, packsBytes, sessionsBytes),
            week,
            openSessions,
            recentPacks);
    }
}