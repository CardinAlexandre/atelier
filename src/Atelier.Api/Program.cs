using Atelier.Api;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/api/health", () => Results.Ok());

app.MapPost("/api/plans", (PlanRequest request) =>
    request.Validate() is { Count: > 0 } errors
        ? Results.ValidationProblem(errors)
        : Results.Ok(PlanResponse.Create(request)));

app.Run();
