namespace Breezy.Application.Dashboard.DTOs;

public record ActivityDayDto(DateOnly Date, int Versions, int Samples, int PackFiles);