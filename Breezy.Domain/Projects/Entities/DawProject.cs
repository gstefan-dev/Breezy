using Breezy.Domain.Projects.ValueObjects;
using Breezy.Domain.Shared;

namespace Breezy.Domain.Projects.Entities;

public class DawProject : Entity
{
    public Guid OwnerUserId { get; private set; }
    public string ProjectName { get; private set; }
    public string? LocalPath { get; private set; }
    public ProjectHash CurrentHash { get; private set; }
    public int CurrentVersionNumber { get; private set; }

    private readonly List<ProjectVersion> _versions = new();
    public IReadOnlyList<ProjectVersion> Versions => _versions;
    
    public DawType Daw { get; private set; }
    
    private DawProject() { }

    public DawProject(
        Guid ownerUserId,
        string projectName,
        string? localPath,
        ProjectHash initialHash,
        int currentVersionNumber,
        string blobUrl,
        long fileSize,
        DawType daw = DawType.Other) : base(Guid.NewGuid())
    {
        if (ownerUserId == Guid.Empty)
            throw new DomainException("OwnerUserId cannot be empty");

        if (string.IsNullOrWhiteSpace(projectName))
            throw new DomainException("ProjectName cannot be empty");

        // if (string.IsNullOrWhiteSpace(localPath))
        //     throw new DomainException("LocalPath cannot be empty");

        if (initialHash == null)
            throw new DomainException("InitialHash cannot be empty");

        if (string.IsNullOrWhiteSpace(blobUrl))
            throw new DomainException("BlobUrl cannot be empty");

        var initialVersion = new ProjectVersion(Id, 1, initialHash, blobUrl, fileSize);
        _versions.Add(initialVersion);
        OwnerUserId = ownerUserId;    
        ProjectName = projectName;    
        LocalPath = localPath;        
        CurrentHash = initialHash;    
        CurrentVersionNumber = 1;
        Daw = daw;

    }

    public void CreateNewVersionIfChanged(ProjectHash newHash, string blobUrl, long fileSize)
    {
        if (newHash == null)
            throw new DomainException("NewHash cannot be null");

        if (newHash.Value == CurrentHash.Value)
            throw new DomainException("Hash not changed - new version not needed");

        if (string.IsNullOrWhiteSpace(blobUrl))
            throw new DomainException("BlobUrl cannot be empty");

        CurrentVersionNumber++;
        _versions.Add(new ProjectVersion(Id, CurrentVersionNumber, newHash, blobUrl, fileSize));
        CurrentHash = newHash;
        UpdatedAt = DateTime.UtcNow;
    }

    public static DawProject Create(
        Guid ownerUserId,
        string projectName,
        string? localPath,
        ProjectHash initialHash,
        string blobUrl,
        long fileSize,
        DawType daw = DawType.Other)
    {
        return new DawProject(ownerUserId, projectName, localPath, initialHash, 1, blobUrl, fileSize, daw);
    }

    public ProjectVersion GetVersion(int versionNumber)
    {
        var version = _versions.FirstOrDefault(v => v.VersionNumber == versionNumber);
        if (version == null)
            throw new NotFoundException($"Version {versionNumber} not found");
        return version;
    }

    public ProjectVersion GetLatestVersion()
    {
        return _versions.OrderByDescending(v => v.VersionNumber).FirstOrDefault()
               ?? throw new DomainException("Project has no versions");
        
    }

    public void AddChangeLogToVersion(int versionNumber, string changes)
    {
        var version = GetVersion(versionNumber);
        version.SetChangelog(changes);
        UpdatedAt = DateTime.UtcNow;
    }

    public int GetVersionCount() => _versions.Count;

    public string GetDisplayName() => $"{ProjectName} (v{CurrentVersionNumber})";

    


}