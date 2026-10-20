# calculadoras-laborales

Personal project: free Spanish payroll tools (net salary and IRPF withholding
calculators), monetized with ads. Provisional name.

## Decisions

- Single site, one page per tool, shared calculation engine.
- Static site (Astro + TypeScript); calculations run client-side.
- Hosting: Cloudflare Pages/Workers (free plan allows commercial use).
- Tax/contribution parameters versioned per year in JSON.
- v1 scope: common territory only (no Basque Country / Navarre).

## Docs

- [docs/spec-calculo-2026.md](docs/spec-calculo-2026.md): calculation spec for 2026 (Social Security + AEAT withholding algorithm).

## Development

Requires Node ≥ 22.22 (`.nvmrc` pins 24.18.0: run `nvm use`).

```sh
npm install
npm run dev     # http://localhost:4321
npm test        # engine tests (Vitest)
npm run build   # astro check + static build into dist/
```

## Structure

- `src/engine/`: calculation engine, pure TypeScript with no Astro/DOM dependencies.
  - `params/2026.json`: 2026 parameters (Social Security, IRPF withholding, SMI).
  - `seguridad-social.ts`, `irpf.ts` (AEAT algorithm, steps 1-9), `neto.ts` (entry point `calcularSueldoNeto`).
- `src/pages/sueldo-neto.astro`: net salary calculator (runs the engine client-side).
- `tests/engine/`: engine tests, including the 30,000 € reference case from the spec.

To add a new tax year: create `src/engine/params/<year>.json` and register it in `src/engine/parametros.ts`.
