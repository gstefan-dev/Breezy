using Breezy.Application.Common;
using Breezy.Application.Projects.DTOs;
using MediatR;

namespace Breezy.Application.Projects.Queries;

public record GetProjectsQuery(Guid UserId, string? Search, string? Daw, int Page, int PageSize)
    : IRequest<PagedResult<ProjectListItemDto>>;