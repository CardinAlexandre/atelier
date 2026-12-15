# Atelier

[![CI](https://github.com/CardinAlexandre/atelier/actions/workflows/ci.yml/badge.svg)](https://github.com/CardinAlexandre/atelier/actions/workflows/ci.yml)

**A cut list optimizer for woodworkers.** Enter your panels and your parts, and get a cutting plan that wastes as little wood as possible.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/plan-dark.png">
  <img src="docs/plan-light.png" alt="The list of parts on the left, the cutting plan of two panels on the right">
</picture>

In French and English, with a light and a dark theme.

I was a cabinetmaker before becoming a software engineer. Planning cuts by hand takes time and wastes material: this project starts from that real need.

## What it takes into account

- **The blade**: each cut turns about 3 mm of wood into sawdust. Ignore it, and the last part is too small.
- **The wood grain**: a door must follow it, so it cannot be turned to fill a gap.
- **The saw**: a panel saw only cuts straight, from edge to edge. A plan that needs an L-shaped cut is useless.
- **The offcuts**: with the same number of panels, it prefers the plan that leaves the biggest piece to use again.

## How it works

Finding the best plan for sure is an NP-hard problem: the time needed explodes with the number of parts. Atelier takes a faster road:

1. Sort the parts, biggest first.
2. Place each one in the corner of a free area, then split what is left with a full straight cut.
3. Do it again with 32 combinations of strategies (which part first, where, which cut), and keep the best plan.

On random lists of 200 parts, this takes less than 0.2 s and uses on average 0.6 panel more than the theoretical minimum, which assumes no waste at all.

The tests do not only check known cases: they generate 200 random lists, and verify that each plan can really be sawn, blade included.

## Roadmap

- [x] **Version 1**: one panel size, rectangular parts, plan on screen
- [ ] Trim the panel edges before cutting
- [ ] Order of the cuts, step by step
- [ ] Edge banding: remove its thickness from the parts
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

The [Hanken Grotesk](web/src/fonts/OFL-HankenGrotesk.txt) font is under the SIL Open Font License.
