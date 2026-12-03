using Breezy.Application.Dashboard.DTOs;
using Breezy.Application.Interfaces;
using MediatR;

namespace Breezy.Application.Dashboard.Queries;

public record GetActivityQuery(Guid UserId, int Days) : IRequest<IReadOnlyList<ActivityDayDto>>;

public class GetActivityQueryHandler : IRequestHandler<GetActivityQuery, IReadOnlyList<ActivityDayDto>>
{
    private readonly IActivityReadService _readService;

    public GetActivityQueryHandler(IActivityReadService readService) => _readService = readService;

    public Task<IReadOnlyList<ActivityDayDto>> Handle(GetActivityQuery query, CancellationToken cancellationToken)
    {
        var days = Math.Clamp(query.Days, 1, 400); // never let the client ask for 10 years
        var fromUtc = DateTime.UtcNow.Date.AddDays(-(days - 1));
        return _readService.GetAsync(query.UserId, fromUtc, cancellationToken);
    }
}