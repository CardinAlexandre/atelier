namespace Atelier.Core.Tests;

public class OptimizerTests
{
    private static readonly Panel Panel = new(Length: 2500, Width: 1250);

    [Theory]
    [InlineData(1248, 1)] // 2 × 1248 + 4 = 2500: just enough room for the blade
    [InlineData(1249, 2)]
    public void Counts_the_wood_lost_to_the_blade(int length, int expectedPanels)
    {
        var parts = Enumerable.Repeat(new Part("Door", length, 623, CanRotate: false), 4).ToList();

        Assert.Equal(expectedPanels, Optimizer.Optimize(Panel, parts, kerf: 4).Panels.Count);
    }

    [Fact]
    public void Rotates_a_part_only_when_allowed()
    {
        var part = new Part("Side", 1200, 2000);

        var area = Optimizer.Optimize(Panel, [part], kerf: 3).Panels.Single().Placements.Single().Area;

        Assert.Equal(new Area(0, 0, 2000, 1200), area);
        Assert.Throws<ArgumentException>(() => Optimizer.Optimize(Panel, [part with { CanRotate = false }], kerf: 3));
    }

    [Fact]
    public void Measures_waste()
    {
        var plan = Optimizer.Optimize(Panel, [new Part("Half", 1250, 1250)], kerf: 0);

        Assert.Equal(0.5m, plan.WasteRate);
        Assert.Equal(1250 * 1250, plan.LargestOffcut?.Surface);
    }

    [Fact]
    public void Needs_no_panel_without_parts()
    {
        var plan = Optimizer.Optimize(Panel, [], kerf: 3);

        Assert.Empty(plan.Panels);
        Assert.Equal(0, plan.WasteRate);
    }

    // Random lists: whatever the parts, the plan must be feasible in a real workshop
    [Theory]
    [MemberData(nameof(Seeds))]
    public void Every_plan_can_be_cut_with_a_panel_saw(int seed)
    {
        const decimal kerf = 3.2m;
        var random = new Random(seed);
        var parts = Enumerable.Range(0, random.Next(1, 60))
            .Select(i => new Part($"Part {i}", random.Next(50, 1250), random.Next(50, 1250), random.Next(2) == 0))
            .ToList();

        var plan = Optimizer.Optimize(Panel, parts, kerf);

        var placements = plan.Panels.SelectMany(p => p.Placements).ToList();
        Assert.Equal(parts.OrderBy(p => p.Name), placements.Select(p => p.Part).OrderBy(p => p.Name));
        Assert.All(placements, p =>
        {
            Assert.True(p.Area.X >= 0 && p.Area.X + p.Area.Length <= Panel.Length);
            Assert.True(p.Area.Y >= 0 && p.Area.Y + p.Area.Width <= Panel.Width);
            var sameWay = p.Area.Length == p.Part.Length && p.Area.Width == p.Part.Width;
            var turned = p.Area.Length == p.Part.Width && p.Area.Width == p.Part.Length;
            Assert.True(sameWay || (turned && p.Part.CanRotate));
        });
        Assert.All(plan.Panels, p => Assert.True(CanBeSawn([.. p.Placements.Select(x => x.Area)], kerf)));
    }

    public static TheoryData<int> Seeds => [.. Enumerable.Range(1, 50)];

    /// <summary>
    /// True if full straight cuts, as wide as the blade, can separate all the parts. This also proves that no parts
    /// overlap.
    /// </summary>
    private static bool CanBeSawn(List<Area> parts, decimal kerf) =>
        parts.Count <= 1
        || CanSplit(parts, kerf, a => a.X, a => a.X + a.Length)
        || CanSplit(parts, kerf, a => a.Y, a => a.Y + a.Width);

    private static bool CanSplit(List<Area> parts, decimal kerf, Func<Area, decimal> start, Func<Area, decimal> end)
    {
        foreach (var cut in parts.Select(end).Distinct())
        {
            var before = parts.Where(p => end(p) <= cut).ToList();
            var after = parts.Where(p => start(p) >= cut + kerf).ToList();
            if (after.Count > 0 && before.Count + after.Count == parts.Count)
            {
                // Any valid cut will do: it never prevents the next ones
                return CanBeSawn(before, kerf) && CanBeSawn(after, kerf);
            }
        }

        return false;
    }
}
