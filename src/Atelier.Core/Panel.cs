namespace Atelier.Core;

/// <summary>A sheet of wood to cut parts from. Dimensions are in millimetres.</summary>
public sealed record Panel(decimal Length, decimal Width)
{
    /// <summary>What is left once the edges, often damaged, are cut off on each side.</summary>
    public Panel Trim(decimal trim) => new(Length - (2 * trim), Width - (2 * trim));

    public bool Fits(Part part) =>
        (part.Length <= Length && part.Width <= Width)
        || (part.CanRotate && part.Width <= Length && part.Length <= Width);
}
