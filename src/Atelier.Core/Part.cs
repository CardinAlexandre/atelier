namespace Atelier.Core;

/// <summary>A rectangular piece to cut. Dimensions are in millimetres.</summary>
/// <param name="CanRotate">False when the part must follow the wood grain, which runs along the panel length.</param>
public sealed record Part(string Name, decimal Length, decimal Width, bool CanRotate = true);
