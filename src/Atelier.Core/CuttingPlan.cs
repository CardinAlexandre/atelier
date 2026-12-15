namespace Atelier.Core;

/// <summary>A rectangle on a panel, from its corner closest to the origin.</summary>
public sealed record Area(decimal X, decimal Y, decimal Length, decimal Width)
{
    public decimal Surface => Length * Width;
}

/// <summary>Where a part is cut. The area is turned when the part is rotated.</summary>
public sealed record Placement(Part Part, Area Area);

public sealed record CutPanel(IReadOnlyList<Placement> Placements, IReadOnlyList<Area> Offcuts);

/// <param name="Usable">The part of each panel left after trimming its edges.</param>
public sealed record CuttingPlan(Panel Panel, Area Usable, decimal Kerf, IReadOnlyList<CutPanel> Panels)
{
    /// <summary>Share of the wood that does not end up in a part, from 0 to 1.</summary>
    public decimal WasteRate => Panels.Count == 0
        ? 0
        : 1 - Panels.SelectMany(p => p.Placements).Sum(p => p.Area.Surface)
            / (Panels.Count * Panel.Length * Panel.Width);

    /// <summary>The biggest piece left, the most likely to be used again.</summary>
    public Area? LargestOffcut => Panels.SelectMany(p => p.Offcuts).MaxBy(o => o.Surface);
}
