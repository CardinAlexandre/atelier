using System.Text.Json;
using System.Text.Json.Serialization;
using Atelier.Api;

var builder = WebApplication.CreateBuilder(args);
builder.Services.ConfigureHttpJsonOptions(options =>
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase)));

var app = builder.Build();

app.MapGet("/api/health", () => Results.Ok());

app.MapPost("/api/plans", (PlanRequest request) =>
    request.Validate() is { Count: > 0 } errors
        ? Results.ValidationProblem(errors)
        : Results.Ok(PlanResponse.Create(request)));

app.Run();
