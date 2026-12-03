using Breezy.Application.Interfaces;
using Breezy.Application.Projects.DTOs;
using Breezy.Domain.Shared;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Breezy.Application.Projects.Queries;

public class GetProjectQueryHandler : IRequestHandler<GetProjectQuery, ProjectResponse>
{
    private readonly IProjectRepository _projectRepository;
    private readonly ILogger<GetProjectQueryHandler> _logger;

    public GetProjectQueryHandler(IProjectRepository projectRepository, ILogger<GetProjectQueryHandler> logger)
    {
        _projectRepository = projectRepository;
        _logger = logger;
    }

    public async Task<ProjectResponse> Handle(GetProjectQuery query, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Getting project {ProjectId}", query.ProjectId);


        var project = await _projectRepository.GetByIdAsync(query.ProjectId);

        if (project == null || project.OwnerUserId != query.UserId)
            throw new NotFoundException("Project not found");
        
        _logger.LogInformation("Project {ProjectId} retrieved successfully", query.ProjectId);

        return new ProjectResponse(project.Id, project.OwnerUserId, project.ProjectName, project.CreatedAt);
    }
}