using Breezy.Application.Dashboard.DTOs;

namespace Breezy.Application.Interfaces;

public interface IActivityReadService
{
    Task<IReadOnlyList<ActivityDayDto>> GetAsync(Guid userId, DateTime fromUtc, CancellationToken cancellationToken);
}