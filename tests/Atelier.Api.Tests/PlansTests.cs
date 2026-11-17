using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Atelier.Api.Tests;

public class PlansTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    private static readonly object Panel = new { length = 2500, width = 1250 };

    private async Task<(HttpStatusCode Status, JsonElement Body)> Post(object request)
    {
        using var client = factory.CreateClient();
        using var response = await client.PostAsJsonAsync("/api/plans", request);
        return (response.StatusCode, await response.Content.ReadFromJsonAsync<JsonElement>());
    }

    [Fact]
    public async Task Returns_a_plan_that_points_to_the_requested_parts()
    {
        var shelf = new { name = "Shelf", length = 800, width = 300, quantity = 2 };

        var (status, body) = await Post(new { panel = Panel, kerf = 3.2, parts = new[] { shelf, shelf } });

        Assert.Equal(HttpStatusCode.OK, status);
        var placements = body.GetProperty("panels")[0].EnumerateArray().Select(p => p.GetProperty("part").GetInt32());
        Assert.Equal([0, 0, 1, 1], placements.Order());
        Assert.InRange(body.GetProperty("wasteRate").GetDouble(), 0.69, 0.70);
    }

    [Theory]
    [InlineData(3000, 300, 1, 3, "parts[0]")]
    [InlineData(0, 300, 1, 3, "parts[0]")]
    [InlineData(800, 300, 501, 3, "parts")]
    [InlineData(800, 300, 0, 3, "parts")]
    [InlineData(800, 300, 1, -1, "kerf")]
    public async Task Explains_what_is_wrong(int length, int width, int quantity, int kerf, string expected)
    {
        var (status, body) = await Post(new { panel = Panel, kerf, parts = new[] { new { length, width, quantity } } });

        Assert.Equal(HttpStatusCode.BadRequest, status);
        Assert.Equal([expected], body.GetProperty("errors").EnumerateObject().Select(e => e.Name));
    }

    [Fact]
    public async Task Rejects_an_empty_request()
    {
        var (status, _) = await Post(new { });

        Assert.Equal(HttpStatusCode.BadRequest, status);
    }
}
