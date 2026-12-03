using System.IO.Compression;
using Breezy.Application.Interfaces;
using Breezy.Application.SoundPacks.DTOs;
using Breezy.Domain.Shared;
using Breezy.Domain.SoundPacks.Entities;
using Breezy.Domain.SoundPacks.ValueObjects;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Breezy.Application.SoundPacks.Commands;

public class ExportSoundPackCommandHandler : IRequestHandler<ExportSoundPackCommand, SoundPackResponse>
{
    private readonly ISoundPackRepository _soundPackRepository;
    private readonly IUserRepository _userRepository;
    private readonly IAzureBlobService _azureBlobService;
    private readonly ILogger<ExportSoundPackCommandHandler> _logger;

    public ExportSoundPackCommandHandler(ISoundPackRepository soundPackRepository, IUserRepository userRepository,
        IAzureBlobService azureBlobService, ILogger<ExportSoundPackCommandHandler> logger)
    {
        _soundPackRepository = soundPackRepository;
        _userRepository = userRepository;
        _azureBlobService = azureBlobService;
        _logger = logger;
    }

    public async Task<SoundPackResponse> Handle(ExportSoundPackCommand request, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Exporting SoundPack {SoundPackId} for UserId: {UserId}", request.SoundPackId, request.UserId);

        var soundPack = await _soundPackRepository.GetByIdAsync(request.SoundPackId);
        if (soundPack == null)
        {
            _logger.LogWarning("SoundPack {SoundPackId} not found", request.SoundPackId);
            throw new NotFoundException("SoundPack dont exist");
        }

        var user = await _userRepository.GetUserByIdAsync(request.UserId);
        if (user == null)
        {
            _logger.LogWarning("User with {OwnerId} not found", request.UserId);
            throw new NotFoundException("User not found");
        }

        if (soundPack.OwnerUserId != user.Id)
        {
            _logger.LogWarning("User {UserId} is not owner of SoundPack {SoundPackId}", request.UserId,
                request.SoundPackId);
            throw new NotFoundException("User is not the soundpack's Owner");
        }

        if (!soundPack.IsReadyToExport())
        {
            _logger.LogWarning("SoundPack {SoundPackId} has no files to export", request.SoundPackId);
            throw new DomainException("Add at least one sound before exporting.");
        }

        if (request.ExportFormat != ExportFormatEnum.Zip)
            throw new DomainException("Only ZIP export is supported for now");

        var blobName = $"{request.UserId}/exports/{Guid.NewGuid()}_{soundPack.PackName}.zip";

        await using var archiveStream = new MemoryStream();
        using (var archive = new ZipArchive(archiveStream, ZipArchiveMode.Create, leaveOpen: true))
        {
            foreach (var file in soundPack.Files)
            {
                await using var fileStream = await _azureBlobService.DownloadAsync(file.BlobUrl);
                var entry = archive.CreateEntry(file.FileName);
                await using var entryStream = entry.Open();
                await fileStream.CopyToAsync(entryStream, cancellationToken);
            }
        }

        archiveStream.Position = 0;
        await _azureBlobService.UploadAsync(blobName, archiveStream, "application/zip");

        var url = await _azureBlobService.GetUrlAsync(blobName);
        if (url == null)
        {
            _logger.LogWarning("Failed to get URL for export {BlobName}", blobName);
            throw new InvalidOperationException("Failed to get export URL");
        }

        var export = new SoundPackExport(soundPack.Id, request.ExportFormat, url);
        soundPack.SetExport(export);

        await _soundPackRepository.UpdateAsync(soundPack);

        _logger.LogInformation("SoundPack {SoundPackId} exported successfully", request.SoundPackId);

        return new SoundPackResponse(soundPack.Id, soundPack.PackName, soundPack.OwnerName,
            soundPack.Genre, soundPack.PackCategory, soundPack.CreatedAt);
    }
}