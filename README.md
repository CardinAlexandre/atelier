# Atelier

[![CI](https://github.com/CardinAlexandre/atelier/actions/workflows/ci.yml/badge.svg)](https://github.com/CardinAlexandre/atelier/actions/workflows/ci.yml)

**A cut list optimizer for woodworkers.** Enter your panels and your parts, and get a cutting plan that wastes as little wood as possible.

> Early stage: the project is set up, the optimizer is not written yet.

I was a cabinetmaker before becoming a software engineer. Planning cuts by hand takes time and wastes material: this project starts from that real need.

## Roadmap

**Version 1: a plan on screen**
- [x] Parts and panels, with wood grain (a part that cannot be rotated)
- [ ] Place rectangular parts on identical panels, taking the saw blade width (kerf) into account
- [ ] Only allow plans a panel saw can do: straight cuts, edge to edge (guillotine cuts)
- [ ] `POST /api/plans`: parts in, cutting plan and waste rate out
- [ ] Enter parts and see the plan drawn in SVG

**Later**
- [ ] Several panel sizes, and reuse of offcuts
- [ ] PDF export for the workshop
- [ ] `docker compose up` and an online demo

## Run it

Requires the .NET 10 SDK and Node 24.

```bash
dotnet run --project src/Atelier.Api     # http://localhost:5100
cd web && npm install && npm run dev     # http://localhost:5173
```

```bash
dotnet test
```

## Structure

```
src/Atelier.Core/   Domain and optimizer, no dependency
src/Atelier.Api/    HTTP API
web/                React app
tests/              Unit tests
```

## License

[MIT](LICENSE)
