using Atelier.Core;

namespace Atelier.Api;

/// <param name="Part">Position of the part in the request.</param>
public sealed record PlacementResponse(int Part, Area Area);

public sealed record PanelResponse(IReadOnlyList<PlacementResponse> Placements, IReadOnlyList<CutStep> Steps);

public sealed record PlanResponse(
    IReadOnlyList<PanelResponse> Panels, decimal WasteRate, Area? LargestOffcut)
{
    public static PlanResponse Create(PlanRequest request)
    {
        // Two lines can describe the same part: only the reference tells them apart
        var lines = new Dictionary<Part, int>(ReferenceEqualityComparer.Instance);
        var parts = new List<Part>();
        foreach (var (index, line) in request.Parts!.Index())
        {
            var part = line.ToPart();
            lines[part] = index;
            parts.AddRange(Enumerable.Repeat(part, line.Quantity));
        }

        var plan = Optimizer.Optimize(request.Panel!, parts, request.Kerf, request.Trim);

        return new PlanResponse(
            [.. plan.Panels.Select(panel => new PanelResponse(
                [.. panel.Placements.Select(p => new PlacementResponse(lines[p.Part], p.Area))],
                CuttingOrder.Find(plan, panel)))],
            plan.WasteRate,
            plan.LargestOffcut);
    }
}
