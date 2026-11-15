namespace Atelier.Core;

/// <summary>
/// Places parts on as few panels as possible, with cuts a panel saw can do: straight, and from edge to edge.
/// </summary>
/// <remarks>
/// Finding the best plan for sure would take far too long, even with a few dozen parts. Instead, a fast method
/// is run with every combination of the strategies below, and the best result is kept.
/// </remarks>
public static class Optimizer
{
    // Which parts to place first. Big parts are the hardest to fit.
    private static readonly Func<Part, decimal>[] Orders =
    [
        part => part.Length * part.Width,
        part => Math.Max(part.Length, part.Width),
        part => part.Length,
        part => part.Width,
    ];

    // Where to place a part: the free area with the lowest score
    private static readonly Func<Area, Area, decimal>[] Fits =
    [
        (free, part) => free.Surface - part.Surface,
        (free, part) => Math.Min(free.Length - part.Length, free.Width - part.Width),
    ];

    // Which cut to make first around a part: true for the one along the panel length
    private static readonly Func<Area, Area, bool>[] Splits =
    [
        (_, _) => true,
        (_, _) => false,
        (free, part) => free.Length - part.Length < free.Width - part.Width,
        (free, part) => free.Length - part.Length >= free.Width - part.Width,
    ];

    /// <param name="kerf">Width of wood turned into sawdust by the blade, in millimetres.</param>
    public static CuttingPlan Optimize(Panel panel, IReadOnlyCollection<Part> parts, decimal kerf)
    {
        if (parts.FirstOrDefault(part => !panel.Fits(part)) is { } tooBig)
        {
            throw new ArgumentException($"'{tooBig.Name}' does not fit on the panel.", nameof(parts));
        }

        var plans =
            from order in Orders
            let sorted = parts.OrderByDescending(order).ThenByDescending(part => part.Length).ToList()
            from fit in Fits
            from split in Splits
            select Place(panel, sorted, kerf, fit, split);

        return plans
            .OrderBy(plan => plan.Panels.Count)
            .ThenByDescending(plan => plan.LargestOffcut?.Surface ?? 0)
            .First();
    }

    private static CuttingPlan Place(
        Panel panel, List<Part> parts, decimal kerf, Func<Area, Area, decimal> fit, Func<Area, Area, bool> split)
    {
        var panels = new List<(List<Placement> Placements, List<Area> Free)>();

        foreach (var part in parts)
        {
            var best = FindBest(part, panels.SelectMany(p => p.Free.Select(free => (p.Free, free))), fit);
            if (best is null)
            {
                List<Area> free = [new Area(0, 0, panel.Length, panel.Width)];
                panels.Add(([], free));
                best = FindBest(part, [(free, free[0])], fit)!;
            }

            var (freeAreas, target, placed) = best.Value;
            panels.First(p => p.Free == freeAreas).Placements.Add(new Placement(part, placed));
            freeAreas.Remove(target);
            freeAreas.AddRange(Cut(target, placed, kerf, split(target, placed)));
        }

        return new CuttingPlan(panel, [.. panels.Select(p => new CutPanel(p.Placements, p.Free))]);
    }

    private static (List<Area> Free, Area Target, Area Placed)? FindBest(
        Part part, IEnumerable<(List<Area> List, Area Area)> candidates, Func<Area, Area, decimal> fit)
    {
        (List<Area>, Area, Area)? best = null;
        var bestScore = decimal.MaxValue;

        foreach (var (list, free) in candidates)
        {
            Try(part.Length, part.Width);
            if (part.CanRotate)
            {
                Try(part.Width, part.Length);
            }

            void Try(decimal length, decimal width)
            {
                if (length > free.Length || width > free.Width)
                {
                    return;
                }

                var placed = new Area(free.X, free.Y, length, width);
                var score = fit(free, placed);
                if (score < bestScore)
                {
                    (best, bestScore) = ((list, free, placed), score);
                }
            }
        }

        return best;
    }

    /// <summary>Returns what is left of a free area once a part is cut from its corner.</summary>
    private static IEnumerable<Area> Cut(Area free, Area part, decimal kerf, bool lengthFirst)
    {
        var beside = new Area(
            free.X + part.Length + kerf, free.Y,
            free.Length - part.Length - kerf, lengthFirst ? part.Width : free.Width);
        var below = new Area(
            free.X, free.Y + part.Width + kerf,
            lengthFirst ? free.Length : part.Length, free.Width - part.Width - kerf);

        return new[] { beside, below }.Where(area => area.Length > 0 && area.Width > 0);
    }
}
