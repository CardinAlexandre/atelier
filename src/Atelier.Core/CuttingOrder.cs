namespace Atelier.Core;

public enum CutKind
{
    /// <summary>Along the panel length, to get strips.</summary>
    Rip,

    /// <summary>Across the panel length.</summary>
    Crosscut,
}

/// <summary>Cuts made in a row on one piece, without turning it.</summary>
/// <param name="Cuts">What each cut gives, in order. What remains after the last one is an offcut.</param>
public sealed record CutStep(Area Piece, CutKind Kind, IReadOnlyList<Cut> Cuts);

/// <param name="Size">Width of a strip, or length of a crosscut piece.</param>
public sealed record Cut(decimal Size, bool IsOffcut = false);

/// <summary>Finds in which order to make the cuts: first the panel, then the pieces it gave, and so on.</summary>
public static class CuttingOrder
{
    private sealed record Item(Area Area, bool IsOffcut);

    private sealed record Group(decimal Start, decimal End, List<Item> Items)
    {
        public decimal Size => End - Start;
        public bool IsOffcut => Items.All(item => item.IsOffcut);
    }

    public static IReadOnlyList<CutStep> Find(CuttingPlan plan, CutPanel panel)
    {
        var steps = new List<CutStep>();
        var pieces = new Queue<(Area Piece, List<Item> Items)>();

        // Offcuts are kept whole, like parts: cut into strips, they could not be used again
        pieces.Enqueue((plan.Usable,
        [
            .. panel.Placements.Select(p => new Item(p.Area, IsOffcut: false)),
            .. panel.Offcuts.Select(area => new Item(area, IsOffcut: true)),
        ]));

        while (pieces.TryDequeue(out var current))
        {
            var (piece, items) = current;
            if (items is [var only] && only.Area == piece)
            {
                continue;
            }

            var strips = Split(items, plan.Kerf, a => a.Y, a => a.Y + a.Width);
            var columns = Split(items, plan.Kerf, a => a.X, a => a.X + a.Length);

            // With a single group, the piece is barely too big: what is left is thinner than the blade
            var rip = strips.Count > 1 || (columns.Count == 1 && strips[0].Size < piece.Width);
            var groups = rip ? strips : columns;
            var last = groups.FindLastIndex(group => !group.IsOffcut);

            steps.Add(new CutStep(
                piece,
                rip ? CutKind.Rip : CutKind.Crosscut,
                [.. groups.Take(last + 1).Select(group => new Cut(group.Size, group.IsOffcut))]));

            foreach (var group in groups.Where(group => !group.IsOffcut))
            {
                pieces.Enqueue((
                    rip ? piece with { Y = group.Start, Width = group.Size } : piece with { X = group.Start, Length = group.Size },
                    group.Items));
            }
        }

        return steps;
    }

    /// <summary>Groups the items that no straight cut can separate in this direction.</summary>
    private static List<Group> Split(List<Item> items, decimal kerf, Func<Area, decimal> start, Func<Area, decimal> end)
    {
        var groups = new List<Group>();
        foreach (var item in items.OrderBy(item => start(item.Area)))
        {
            if (groups is [.., var last] && start(item.Area) < last.End + kerf)
            {
                last.Items.Add(item);
                groups[^1] = last with { End = Math.Max(last.End, end(item.Area)) };
            }
            else
            {
                groups.Add(new Group(start(item.Area), end(item.Area), [item]));
            }
        }

        return groups;
    }
}
