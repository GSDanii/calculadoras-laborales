# nominalab

Free calculator of net salary and income tax withholding (IRPF) for employees in Spain.

**[nominalab.es](https://nominalab.es)** · [Net salary calculator](https://nominalab.es/sueldo-neto/)

Spanish payslips depend on contribution bases, family situation, disability, type of contract and a
withholding algorithm published by the tax agency (AEAT). This project implements those rules in a
calculation engine of its own and shows the result step by step.

## Highlights

- **Checked against the official source.** 13 cases compare the withholding with the results of the
  AEAT simulator, to the cent.
- **Pure calculation engine.** TypeScript with no dependencies on Astro or the DOM, so it runs in the
  browser, in Node and in the tests.
- **Rules as data.** Rates, brackets and limits live in versioned JSON files with the date they take
  effect. A mid-year change is a new file.
- **Private by design.** Calculations run in the browser: what you type in the calculator is never sent.
- **Static site.** 52 salary pages are generated at build time with the same engine.

## Stack

TypeScript · Astro · Vitest · Cloudflare Workers

## How it works

```ts
import { calcularSueldoNeto } from './src/engine';

const result = calcularSueldoNeto({
  brutoAnual: 30000,
  modalidadContrato: 'indefinido',
  situacionFamiliar: 3,
  anioNacimiento: 1991,
});

result.cotizaciones.totalAnual; // 1950
result.retencion.tipo; // 16.42
result.netoMensual; // 1927
```

```text
src/
  engine/       # contributions, withholding, net salary and rounding
    params/     # one JSON file per version of the rules
  components/   # calculator form and results
  scripts/      # client-side logic of the calculator
  pages/        # site pages; years and dates come from the parameters
tests/          # engine, reference case and AEAT cases
docs/           # calculation specification, with its legal sources
```

Names in the code are in Spanish because they are the terms used by the law and the AEAT algorithm.

### Decisions

| Decision | Why |
| -------- | --- |
| Static site, no server | Nothing to maintain, and no salary data to store or protect |
| Engine separate from the UI | It can be tested on its own and reused in other calculators |
| Written specification before the code | Each formula can be traced to its [source](docs/spec-calculo-2026.md) |
| Rounding in its own module | The AEAT algorithm rounds and truncates at specific steps, and floating point breaks it |

## Scope

It covers employees under the general Social Security scheme, except in the Basque Country and Navarre,
which have their own tax tables. It calculates the withholding on the payslip, not the final tax return.
Results are for guidance only.

## Development

Requires Node 22.22 or later (`.nvmrc` pins the version used).

```sh
npm install
npm run dev     # http://localhost:4321
npm test        # 89 tests
npm run build   # type check and static build into dist/
```

## Tax year changeover

URLs never contain the year (`/sueldo-neto/`), so links keep working. Until the new rules are published,
the site shows the ones in force and says since when ("Tablas vigentes desde…").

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

## License

No license is granted. The code is published to be read, not to be reused.
