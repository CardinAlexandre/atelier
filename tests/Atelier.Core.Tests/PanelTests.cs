namespace Atelier.Core.Tests;

public class PanelTests
{
    private static readonly Panel Panel = new(Length: 2500, Width: 1250);

    [Theory]
    [InlineData(2500, 1250, false, true)]
    [InlineData(2501, 300, false, false)]
    [InlineData(1200, 2000, true, true)]
    [InlineData(1200, 2000, false, false)]
    public void Fits_respects_size_and_wood_grain(int length, int width, bool canRotate, bool expected)
    {
        Assert.Equal(expected, Panel.Fits(new Part("Shelf", length, width, canRotate)));
    }
}
