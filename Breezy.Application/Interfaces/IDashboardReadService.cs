using Breezy.Application.Dashboard.DTOs;

namespace Breezy.Application.Interfaces;

public interface IDashboardReadService
{
    Task<DashboardDto> GetAsync(Guid userId, CancellationToken cancellationToken);
}