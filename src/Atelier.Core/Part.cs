namespace Atelier.Core;

/// <summary>A rectangular piece to cut. Dimensions are in millimetres.</summary>
public sealed record Part(string Name, int Length, int Width, bool CanRotate = true);
