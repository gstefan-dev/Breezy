using Breezy.Application.Dashboard.DTOs;
using Breezy.Application.Interfaces;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Breezy.Application.Dashboard.Queries;

public record GetDashboardQuery(Guid UserId) : IRequest<DashboardDto>;

public class GetDashboardQueryHandler : IRequestHandler<GetDashboardQuery, DashboardDto>
{
    private readonly IDashboardReadService _readService;
    private readonly ILogger<GetDashboardQueryHandler> _logger;

    public GetDashboardQueryHandler(IDashboardReadService readService, ILogger<GetDashboardQueryHandler> logger)
    {
        _readService = readService;
        _logger = logger;
    }

    public async Task<DashboardDto> Handle(GetDashboardQuery query, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Getting dashboard for UserId: {UserId}", query.UserId);
        return await _readService.GetAsync(query.UserId, cancellationToken);
    }
}