# Plan: páginas de sueldo neto por salario

Fecha: 2026-10-20 · Rama: `dev` · Estado: ejecutado (con la corrección de abajo)

## Objetivo

Crear una página estática por cada salario bruto habitual (p. ej. `/sueldo-neto/30000-euros/`) que
responda a búsquedas como «30000 euros brutos cuánto es neto» o «sueldo neto 30000». Cada página debe
aportar contenido propio y útil (no una copia con otro número), para no caer en contenido masivo de
poco valor, que Google penaliza.

## Decisiones tomadas (no cambiar)

1. **URL:** `/sueldo-neto/<bruto>-euros/`, con el bruto sin puntos ni decimales: `/sueldo-neto/30000-euros/`.
   Sin año en la URL (se conserva el posicionamiento entre ejercicios). Con barra final
   (`trailingSlash: 'always'` ya está en `astro.config.mjs`).
2. **Salarios:** de 14.000 a 60.000 € de 1.000 en 1.000, de 65.000 a 100.000 € de 5.000 en 5.000, y
   el SMI anual del ejercicio (`obtenerParametros().smi.anual`, 17.094 € en 2026) como página propia,
   ordenada en su sitio. En total, 56 páginas en 2026. La lista se define **en un único módulo** y la
   usan la ruta dinámica, la tabla de la página principal y los enlaces entre páginas.
3. **Supuesto por defecto** (el mismo que la tabla de `/sueldo-neto/`): soltero/a, sin hijos, 35 años
   (`ejercicio − 35`), contrato indefinido, grupo de cotización 5, situación familiar 3.
4. **Todas las cifras salen del motor** (`calcularSueldoNeto`) en el build. Ningún importe escrito a
   mano en las plantillas.
5. **Salarios por debajo del SMI** (14.000-17.000 €): se generan, pero con un aviso visible de que a
   jornada completa no se puede cobrar menos que el SMI y de que el cálculo supone jornada completa
   (es lo habitual en jornadas parciales). No se cambia el motor.
6. **Sin textos legales nuevos ni promesas** del tipo «lo mismo que tu nómina». Reutilizar el tono y las
   frases ya aprobadas en `src/pages/sueldo-neto.astro`.

## Archivos

### Nuevo: `src/lib/salarios.ts`

Exporta:
- `salariosPorPagina(ejercicio?: number): number[]`: la lista de la decisión 2, ordenada y sin
  duplicados (si el SMI coincidiera con un múltiplo de 1.000, no se repite).
- `rutaSalario(bruto: number): string`: devuelve `/sueldo-neto/30000-euros/`. Redondea a entero.
- `salarioDesdeSlug(slug: string): number | null`: inversa de la anterior (`'30000-euros'` → 30000);
  `null` si no encaja con `^\d+-euros$`.
- `vecinos(bruto: number, lista: number[]): { anterior?: number; siguiente?: number }`.

TypeScript puro, sin importar nada de Astro.

### Nuevo: `src/pages/sueldo-neto/[salario].astro`

Ruta dinámica con `getStaticPaths()` que recorre `salariosPorPagina()` y usa como parámetro
`salario` el slug `30000-euros`. Usa `Base` y el componente `CalculadoraSueldo` con el bruto
precargado. Contenido, en este orden:

1. **Cabecera** (`.hero`): pill «Vigente desde el {fecha larga}» (igual que `/sueldo-neto/`).
   H1: `Sueldo neto de {bruto} brutos al año en {ejercicio}` (p. ej. «Sueldo neto de 30.000 € brutos
   al año en 2026»), con la parte del importe en `<span class="grad">`.
   Párrafo `.lead` con la respuesta directa: «Son {neto mensual 12} € netos al mes en 12 pagas o
   {neto mensual 14} € en 14 pagas, para una persona soltera, sin hijos y con contrato indefinido.»
2. **Aviso SMI** (solo si `bruto < smi.anual`): bloque `.note` con el texto de la decisión 5.
3. **Desglose** (`table.data` dentro de `.section.prose`), como el ejemplo de `/sueldo-neto/`: bruto,
   Seguridad Social (con tipo), retención IRPF (con tipo), neto anual (fila `.total`), neto mensual en
   12 pagas, neto mensual en 14 pagas.
4. **Según tu situación** (`table.data.data-wide` dentro de `.table-scroll`): mismo bruto en estas
   variantes, columnas «Situación», «IRPF», «Neto al mes (12 pagas)»:
   - Soltero/a sin hijos (supuesto base).
   - Con 1 hijo (nacido en `ejercicio − 5`).
   - Con 2 hijos (nacidos en `ejercicio − 5` y `ejercicio − 8`).
   - Casado/a, cónyuge sin ingresos (situación 2), sin hijos.
   - Contrato temporal (modalidad `temporal`; el tipo IRPF no cambia salvo `inferiorAnio`, no usarlo).
   - Mayor de 65 años (nacido en `ejercicio − 66`).
5. **Calculadora** (`<CalculadoraSueldo brutoInicial={bruto} />`) precedida de un `h2`: «Calcula tu caso».
6. **Preguntas frecuentes** (`.faq` con `<details>`), tres, con cifras del motor:
   - «¿Cuánto es {bruto} brutos al mes?» → bruto/12 y bruto/14 en bruto, y su neto en 12 y 14 pagas.
   - «¿Cuánto IRPF se paga con {bruto} brutos?» → tipo e importe anual, y aclaración de que la
     retención es un pago a cuenta que se ajusta en la renta.
   - «¿Cuánto se paga a la Seguridad Social con {bruto} brutos?» → importe anual y mensual, con el tipo.
7. **Navegación**: enlaces al salario anterior y siguiente de la lista (`vecinos`), con el texto
   «Sueldo neto de {x} brutos», y enlace a `/sueldo-neto/` («Calculadora de sueldo neto»).

`title` para `Base`: `{bruto} brutos son {neto mensual 12} netos al mes ({ejercicio})`.
`description`: `Sueldo neto de {bruto} brutos al año en {ejercicio}: {neto 12 pagas} al mes en 12
pagas o {neto 14 pagas} en 14. Desglose de IRPF y Seguridad Social y calculadora gratuita.`

`jsonLd` para `Base`: un `BreadcrumbList` (Inicio → Calculadora de sueldo neto → {bruto} brutos) y un
`FAQPage` con las tres preguntas (mismo texto que el visible).

Formato de importes: el mismo helper que en `src/pages/sueldo-neto.astro` (`Intl.NumberFormat`
`es-ES`, EUR, `useGrouping: 'always'`). En el H1, `title` y textos, el bruto sin decimales
(«30.000 €»); los netos con dos decimales. Si hace falta, extraer `eur` y `pct` a
`src/lib/formato.ts` y usarlos también en `sueldo-neto.astro`.

### Cambiar: `src/components/CalculadoraSueldo.astro`

Añadir la prop opcional `brutoInicial?: number` (por defecto `30000`) y usarla en el `value` del
input `#bruto`. Nada más.

### Cambiar: `src/pages/sueldo-neto.astro`

- La tabla «Tabla de sueldo neto {ejercicio} por salario bruto»: cada celda del bruto pasa a ser un
  enlace a su página (`rutaSalario`). Mantener los salarios actuales de la tabla.
- Debajo de la tabla, un bloque con enlaces a **todas** las páginas por salario («Sueldo neto por
  salario»), en una cuadrícula compacta (clase nueva `.chips`: enlaces en línea con borde redondeado,
  `gap` de 8 px, estilo coherente con `.pill`). Texto de cada enlace: «30.000 €».

### Cambiar: `src/styles/global.css`

Solo añadir lo que haga falta (`.chips`, navegación anterior/siguiente). No modificar estilos
existentes.

### Nuevo: `tests/salarios.test.ts`

- La lista de 2026 tiene 56 elementos, está ordenada, sin duplicados, empieza en 14.000, termina en
  100.000 e incluye 17.094.
- `rutaSalario(30000) === '/sueldo-neto/30000-euros/'` y `salarioDesdeSlug('30000-euros') === 30000`;
  `salarioDesdeSlug('abc')` y `salarioDesdeSlug('30000')` devuelven `null`.
- `vecinos` en el primer elemento no tiene `anterior` y en el último no tiene `siguiente`.

Añadir `tests/salarios.test.ts` a la configuración de Vitest si el `include` actual
(`tests/**/*.test.ts`) no lo cubre (sí lo cubre).

## Fuera de alcance

- Cambiar el motor de cálculo, los parámetros o los tests existentes.
- Páginas por salario mensual, por comunidad o por número de hijos.
- Cambios de diseño fuera de los estilos nuevos indicados.

## Criterios de aceptación (comprobables)

1. `npm test` pasa (los 83 tests actuales más los nuevos).
2. `npm run build` termina sin errores ni avisos de `astro check` y genera 59 páginas
   (3 actuales + 56).
3. `dist/sueldo-neto/30000-euros/index.html` existe y contiene: «1.927,00 €» (neto mensual 12 pagas),
   «1.651,71 €» (14 pagas), «4.926,00 €» (IRPF) y `<link rel="canonical" href="https://nominalab.es/sueldo-neto/30000-euros/">`.
4. `dist/sueldo-neto/17094-euros/index.html` existe y no muestra el aviso SMI;
   `dist/sueldo-neto/14000-euros/index.html` sí lo muestra.
5. `dist/sitemap-0.xml` contiene las 56 URLs nuevas.
6. En `/sueldo-neto/30000-euros/` el input `#bruto` tiene `value="30000"`; en `/sueldo-neto/` sigue
   en 30000.
7. Ningún importe escrito a mano en `[salario].astro` (todo viene del motor o de `obtenerParametros`).
8. En móvil (375 px) ninguna de las páginas nuevas tiene scroll horizontal de página.

## Al terminar

Commit en `dev` (sin push) con un mensaje que resuma el cambio, y un informe breve: archivos tocados,
resultado de cada criterio de aceptación y cualquier desviación del plan con su motivo.

## Corrección tras la revisión (2026-10-20)

La decisión 5 era errónea: por debajo del SMI el motor aplica la base mínima de cotización de jornada
completa (1.424,40 €/mes en el grupo 5), así que en esas páginas la Seguridad Social salía inflada
(p. ej. 1.111,08 € en lugar de ~910 € a 14.000 €) y el neto, unos 200 € por debajo del real. Se
retiran las páginas por debajo del SMI: la lista empieza en el SMI y sigue en 18.000 €, **52 páginas**
en 2026 (55 en el build con las 3 existentes). Se elimina el aviso SMI. Las páginas por debajo del SMI
volverán cuando el motor soporte jornada parcial (tarea aparte).
