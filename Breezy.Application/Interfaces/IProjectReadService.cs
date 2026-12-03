using Breezy.Application.Common;
using Breezy.Application.Projects.DTOs;

namespace Breezy.Application.Interfaces;

public interface IProjectReadService
{
    Task<PagedResult<ProjectListItemDto>> GetPageAsync(
        Guid userId, string? search, string? daw, int page, int pageSize, CancellationToken cancellationToken);
}