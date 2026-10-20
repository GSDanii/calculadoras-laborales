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
  - `params/*.json`: one file per parameter version (Social Security, IRPF withholding, SMI), each with
    its `ejercicio` and `vigencia.desde` (date it takes effect).
  - `parametros.ts`: version registry. `obtenerParametros(year?, date?)` returns the latest version of a
    year, or the one in force on a given date. `EJERCICIO_ACTUAL` is the latest year available.
  - `seguridad-social.ts`, `irpf.ts` (AEAT algorithm, steps 1-9), `neto.ts` (entry point `calcularSueldoNeto`).
- `src/components/CalculadoraSueldo.astro` + `src/scripts/calculadora-sueldo.ts`: calculator UI and client logic.
- `src/pages/`: pages. Years and validity dates in texts come from the parameters, never hardcoded.
- `tests/engine/`: engine tests, including the 30,000 € reference case, cases checked against the
  official AEAT simulator (`aeat-simulador.test.ts`) and consistency checks run on every params file
  (`parametros.test.ts`).

## Tax year changeover

URLs never contain the year (`/sueldo-neto/`), so rankings carry over. Until the new year's rules are
published, the site keeps showing the rules in force and says since when ("Tablas vigentes desde…").
Don't announce a year whose tables we don't have.

What to watch (dates vary; they are often published weeks or months into the year):

| Rule | Typical source | Affects |
| ---- | -------------- | ------- |
| SMI | Real Decreto (BOE) | `smi`, `deduccionSmi`, often the AEAT exclusion limits |
| Social Security bases and rates | Orden de cotización (BOE) | `seguridadSocial` |
| IRPF withholding algorithm | AEAT, [Retenciones](https://sede.agenciatributaria.gob.es/Sede/Retenciones.shtml) | `irpf` |
| PGE / RDL changes to LIRPF | BOE | `irpf` (scale, reductions, minimums) |

Steps:

1. Copy the latest params file to `src/engine/params/<year>.json` (or `<year>-<mm>.json` for a mid-year
   version) and update `ejercicio`, `vigencia` and `fuentes`.
2. Update every value from the new rules. `descendienteMenorDe3AnioPosterior` is `ejercicio − 3`.
3. Register the file in `VERSIONES` in `src/engine/parametros.ts`.
4. Read the new AEAT algorithm PDF looking for *formula* changes, not just numbers (e.g. a new
   bracket in the art. 20 reduction). Those need code changes in `irpf.ts`.
5. Write `docs/spec-calculo-<year>.md` with the changes and a reference case.
6. Run the official AEAT simulator for the cases in `aeat-simulador.test.ts` and add them for the new
   year. Keep the old year's tests.
7. `npm test` (the consistency checks catch most typos) and `npm run build`.
8. Merge to `main` once the simulator cases match.
