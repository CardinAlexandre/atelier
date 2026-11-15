namespace Atelier.Core;

/// <summary>A sheet of wood to cut parts from. Dimensions are in millimetres.</summary>
public sealed record Panel(decimal Length, decimal Width)
{
    public bool Fits(Part part) =>
        (part.Length <= Length && part.Width <= Width)
        || (part.CanRotate && part.Width <= Length && part.Length <= Width);
}
