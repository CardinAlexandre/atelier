namespace Atelier.Core;

/// <summary>A sheet of wood to cut parts from. Dimensions are in millimetres.</summary>
public sealed record Panel(int Length, int Width)
{
    /// <summary>A part that must follow the wood grain cannot be rotated.</summary>
    public bool Fits(Part part) =>
        (part.Length <= Length && part.Width <= Width)
        || (part.CanRotate && part.Width <= Length && part.Length <= Width);
}
