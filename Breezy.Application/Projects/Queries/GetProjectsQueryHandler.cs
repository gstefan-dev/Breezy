using Breezy.Application.Common;
using Breezy.Application.Interfaces;
using Breezy.Application.Projects.DTOs;
using MediatR;

namespace Breezy.Application.Projects.Queries;

public class GetProjectsQueryHandler : IRequestHandler<GetProjectsQuery, PagedResult<ProjectListItemDto>>
{
    private readonly IProjectReadService _readService;

    public GetProjectsQueryHandler(IProjectReadService readService)
    {
        _readService = readService;
    }

    public Task<PagedResult<ProjectListItemDto>> Handle(GetProjectsQuery query, CancellationToken cancellationToken)
    {
        var page = Math.Max(1, query.Page);
        var pageSize = Math.Clamp(query.PageSize, 1, 100);
        return _readService.GetPageAsync(query.UserId, query.Search?.Trim(), query.Daw, page, pageSize, cancellationToken);
    }
}