using Breezy.Application.Interfaces;
using Breezy.Application.Projects.DTOs;
using Breezy.Domain.Projects.Entities;
using Breezy.Domain.Projects.ValueObjects;
using Breezy.Domain.Shared;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Breezy.Application.Projects.Commands;

public class CreateProjectCommandHandler : IRequestHandler<CreateProjectCommand, ProjectResponse>
{
    private readonly IProjectRepository _projectRepository;
    private readonly IUserRepository _userRepository;
    private readonly IAzureBlobService _azureBlobService;
    private readonly ILogger<CreateProjectCommandHandler> _logger;

    public CreateProjectCommandHandler(IProjectRepository projectRepository, IUserRepository userRepository,IAzureBlobService azureBlobService, ILogger<CreateProjectCommandHandler> logger)
    {
        _projectRepository = projectRepository;
        _userRepository = userRepository;
        _azureBlobService = azureBlobService;
        _logger = logger;
    }

    public async Task<ProjectResponse> Handle(CreateProjectCommand request, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Creating project {ProjectName} for OwnerId: {OwnerId}", request.ProjectName, request.OwnerId);
        
        var projectName = string.IsNullOrWhiteSpace(request.ProjectName)
            ? Path.GetFileNameWithoutExtension(request.FileName).Trim()
            : request.ProjectName.Trim();

        if (string.IsNullOrEmpty(projectName))
            projectName = "Untitled project";
        
        var user = await _userRepository.GetUserByIdAsync(request.OwnerId);
        if (user == null)
        {
            _logger.LogWarning("User with {OwnerId} not found", request.OwnerId);
            throw new NotFoundException("User not found");
        }
        
        if (!user.HasAvailableStorage(request.FileSize))
        {
            _logger.LogWarning("User {OwnerId} has insufficient storage", request.OwnerId);
            throw new DomainException("Not enough storage. Delete some files or upgrade your plan.");
        }
        
        var extension = Path.GetExtension(request.FileName);
        var blobName = $"{request.OwnerId}/{Guid.NewGuid()}{extension}";
        await _azureBlobService.UploadAsync(blobName, request.FileContent, request.FileType);

        var url = await _azureBlobService.GetUrlAsync(blobName);

        if (url == null)
        {
            _logger.LogWarning("Url is null");
            throw new InvalidOperationException("Url is null");
        }
        
        var projectHash = new ProjectHash(request.Hash);
        
        var project = DawProject.Create(request.OwnerId, projectName, request.LocalPath,
            projectHash, url, request.FileSize, DawTypes.FromFileName(request.FileName));
        await _projectRepository.AddAsync(project);
        
        user.UseStorage(request.FileSize);
        await _userRepository.UpdateAsync(user);
          
        _logger.LogInformation("Project {ProjectName} created successfully for OwnerId: {OwnerId}",
            projectName, request.OwnerId);
        
        return new ProjectResponse(project.Id, project.OwnerUserId, project.ProjectName, project.CreatedAt);
    }
}