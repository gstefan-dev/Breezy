namespace Breezy.Domain.Shared;

public class NotFoundException : DomainException
{
    public NotFoundException(string message) : base(message) { }
}