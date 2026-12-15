using Atelier.Core;

namespace Atelier.Api;

public sealed record PartRequest(string? Name, decimal Length, decimal Width, int Quantity = 1, bool CanRotate = true)
{
    public Part ToPart() => new(Name ?? "", Length, Width, CanRotate);
}

public sealed record PlanRequest(Panel? Panel, decimal Kerf, IReadOnlyList<PartRequest>? Parts, decimal Trim = 0)
{
    private const int MaxSize = 10_000;
    private const int MaxParts = 500;

    public Dictionary<string, string[]> Validate()
    {
        var errors = new Dictionary<string, string[]>();

        if (Panel is null || !IsSize(Panel.Length) || !IsSize(Panel.Width))
        {
            errors["panel"] = [$"The panel must measure between 1 and {MaxSize} mm."];
        }

        if (Kerf is < 0 or > 20)
        {
            errors["kerf"] = ["The blade must be between 0 and 20 mm thick."];
        }

        if (Trim is < 0 or > 100 || (Panel is not null && 2 * Trim >= Math.Min(Panel.Length, Panel.Width)))
        {
            errors["trim"] = ["The trim must be between 0 and 100 mm, and leave some wood."];
        }

        if (Parts is null || Parts.Any(part => part is null || part.Quantity < 1 || part.Quantity > MaxParts)
            || Parts.Sum(part => part.Quantity) > MaxParts)
        {
            errors["parts"] = [$"Each part needs a quantity of at least 1, for {MaxParts} parts at most in total."];
            return errors;
        }

        for (var i = 0; i < Parts.Count; i++)
        {
            if (!IsSize(Parts[i].Length) || !IsSize(Parts[i].Width))
            {
                errors[$"parts[{i}]"] = [$"The part must measure between 1 and {MaxSize} mm."];
            }
            else if (Panel is not null && !errors.ContainsKey("panel") && !errors.ContainsKey("trim")
                && !Panel.Trim(Trim).Fits(Parts[i].ToPart()))
            {
                errors[$"parts[{i}]"] = ["The part does not fit on the panel."];
            }
        }

        return errors;
    }

    private static bool IsSize(decimal value) => value is >= 1 and <= MaxSize;
}
