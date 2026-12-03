using Breezy.Application.Common;
using Breezy.Application.Projects.Commands;
using Breezy.Application.Projects.DTOs;
using Breezy.Application.Projects.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Breezy.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ProjectsController : ApiControllerBase
{
    private readonly IMediator _mediator;

    public ProjectsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("{id}")]
    public async Task<ActionResult> GetProject(Guid id)
    {
        var query = new GetProjectQuery(id, CurrentUserId);
        var result = await _mediator.Send(query);

        return Ok(result);
    }

    [HttpPost]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult> CreateProject(
        [FromForm] string projectName,
        [FromForm] string hash,
        IFormFile file)
    {
        try
        {
            await using var stream = file.OpenReadStream();
        
            var command = new CreateProjectCommand(
                CurrentUserId,
                projectName,
                null,
                hash,
                stream,
                file.ContentType,
                file.Length,
                file.FileName
                
            );
        
            var result = await _mediator.Send(command);
            return CreatedAtAction(nameof(GetProject), new { id = result.Id }, result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message, innerError = ex.InnerException?.Message });
        }
    }
    
    [HttpGet]
    public async Task<ActionResult<PagedResult<ProjectListItemDto>>> GetProjects(
        [FromQuery] string? search,
        [FromQuery] string? daw,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken cancellationToken = default)
    {
        var result = await _mediator.Send(
            new GetProjectsQuery(CurrentUserId, search, daw, page, pageSize), cancellationToken);
        return Ok(result);
    }

    [HttpPost("{id}/versions")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult> CreateNewVersion(Guid id, [FromForm] string hash, IFormFile file)
    {
        await using var stream = file.OpenReadStream();
        var command = new CreateProjectVersionCommand(id, CurrentUserId, hash, stream,
            file.ContentType, file.Length);
        var result = await _mediator.Send(command);

        return Ok(result);
    }

    [HttpPut("{id}/versions/{versionNumber}/changelog")]
    public async Task<ActionResult> AddChangelog(Guid id, int versionNumber,
        [FromBody] AddChangelogRequest request)
    {
        var command = new AddChangelogToVersionCommand(id, CurrentUserId, versionNumber, request.Changelog);
        var result = await _mediator.Send(command);

        return Ok(result);
    }

    [HttpGet("{id}/versions")]
    public async Task<ActionResult> GetAllVersions(Guid id)
    {
        var query = new GetProjectVersionsQuery(id, CurrentUserId);
        var result = await _mediator.Send(query);

        return Ok(result);
    }

    [HttpGet("{id}/versions/latest")]
    public async Task<ActionResult> GetLatestProjectVersion(Guid id)
    {
        var query = new GetProjectVersionQuery(id, CurrentUserId);
        var result = await _mediator.Send(query);

        return Ok(result);
    }
    
    [HttpGet("user")]
    public async Task<ActionResult> GetUserProjects()
    {
        var result = await _mediator.Send(new GetUserProjectsQuery(CurrentUserId));
        return Ok(result);
    }
}