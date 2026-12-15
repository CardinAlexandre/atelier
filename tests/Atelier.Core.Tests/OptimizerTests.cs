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

    [Fact]
    public void Frees_the_big_offcut_before_cutting_the_parts()
    {
        var parts = Enumerable.Repeat(new Part("Side", 1200, 300, CanRotate: false), 4).ToList();
        var plan = Optimizer.Optimize(Panel, parts, kerf: 3, trim: 10);

        var steps = CuttingOrder.Find(plan, plan.Panels.Single());

        Assert.Equal([CutKind.Crosscut, CutKind.Rip], steps.Select(s => s.Kind));
        Assert.Equal([new Cut(1200)], steps[0].Cuts);
        Assert.Equal(Enumerable.Repeat(new Cut(300), 4), steps[1].Cuts);
    }

    // Random lists: whatever the parts, the plan must be feasible in a real workshop
    [Theory]
    [MemberData(nameof(Seeds))]
    public void Every_plan_can_be_cut_with_a_panel_saw(int seed)
    {
        const decimal kerf = 3.2m;
        const decimal trim = 10;
        var random = new Random(seed);
        var parts = Enumerable.Range(0, random.Next(1, 60))
            .Select(i => new Part($"Part {i}", random.Next(50, 1230), random.Next(50, 1230), random.Next(2) == 0))
            .ToList();

        var plan = Optimizer.Optimize(Panel, parts, kerf, trim);

        var placements = plan.Panels.SelectMany(p => p.Placements).ToList();
        Assert.Equal(parts.OrderBy(p => p.Name), placements.Select(p => p.Part).OrderBy(p => p.Name));
        Assert.All(placements, p =>
        {
            Assert.True(p.Area.X >= trim && p.Area.X + p.Area.Length <= Panel.Length - trim);
            Assert.True(p.Area.Y >= trim && p.Area.Y + p.Area.Width <= Panel.Width - trim);
            var sameWay = p.Area.Length == p.Part.Length && p.Area.Width == p.Part.Width;
            var turned = p.Area.Length == p.Part.Width && p.Area.Width == p.Part.Length;
            Assert.True(sameWay || (turned && p.Part.CanRotate));
        });
        Assert.All(plan.Panels, panel => Saw(plan, panel));
    }

    public static TheoryData<int> Seeds => [.. Enumerable.Range(1, 200)];

    /// <summary>Follows the cutting order step by step, and checks that it really produces every part.</summary>
    private static void Saw(CuttingPlan plan, CutPanel panel)
    {
        List<Area> pieces = [plan.Usable];

        foreach (var step in CuttingOrder.Find(plan, panel))
        {
            Assert.True(pieces.Remove(step.Piece), "The piece to cut does not exist yet.");
            var (x, y) = (step.Piece.X, step.Piece.Y);
            foreach (var (size, isOffcut) in step.Cuts)
            {
                var piece = step.Kind == CutKind.Rip
                    ? step.Piece with { Y = y, Width = size }
                    : step.Piece with { X = x, Length = size };
                Assert.True(size > 0);
                Assert.True(piece.X + piece.Length <= step.Piece.X + step.Piece.Length);
                Assert.True(piece.Y + piece.Width <= step.Piece.Y + step.Piece.Width);
                if (!isOffcut)
                {
                    pieces.Add(piece);
                }

                (x, y) = step.Kind == CutKind.Rip ? (x, y + size + plan.Kerf) : (x + size + plan.Kerf, y);
            }
        }

        Assert.All(panel.Placements, p => Assert.True(pieces.Remove(p.Area), $"{p.Part.Name} is never cut."));
        Assert.Empty(pieces);
    }
}
