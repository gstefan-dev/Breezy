namespace Breezy.Domain.Shared;

public class ForbiddenException : DomainException
{
    public ForbiddenException(string message) : base(message) { }
}