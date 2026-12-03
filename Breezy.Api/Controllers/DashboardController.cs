using Breezy.Application.Dashboard.DTOs;
using Breezy.Application.Dashboard.Queries;
using Breezy.Controllers;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Breezy.Api.Controllers;

[Route("api/dashboard")]
public class DashboardController : ApiControllerBase
{
    private readonly IMediator _mediator;

    public DashboardController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    public async Task<ActionResult<DashboardDto>> Get(CancellationToken cancellationToken)
    {
        var dashboard = await _mediator.Send(new GetDashboardQuery(CurrentUserId), cancellationToken);
        return Ok(dashboard);
    }
    
    [HttpGet("/api/activity")]
    public async Task<ActionResult<IReadOnlyList<ActivityDayDto>>> GetActivity(
        [FromQuery] int days = 371, CancellationToken cancellationToken = default)
    {
        return Ok(await _mediator.Send(new GetActivityQuery(CurrentUserId, days), cancellationToken));
    }
}