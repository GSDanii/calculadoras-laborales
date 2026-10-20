# Especificación de cálculo — ejercicio 2026

Fuente de verdad para el motor de cálculo de sueldo neto y retención de IRPF.
Ámbito: trabajadores por cuenta ajena del Régimen General, territorio común
(excluidos País Vasco y Navarra, que tienen tablas forales propias).

## Conceptos

- **Retención en nómina**: pago a cuenta que calcula la empresa con el algoritmo
  oficial de la AEAT. Escala única para todo el territorio común: **no depende
  de la comunidad autónoma**.
- **IRPF real (declaración de la renta)**: escala estatal + escala autonómica +
  deducciones. Sí depende de la comunidad autónoma. Fuera del alcance de la v1.

Neto = bruto − cotizaciones del trabajador a la Seguridad Social − retención IRPF.

## 1. Cotizaciones del trabajador a la Seguridad Social

Norma: Orden PJC/297/2026, de 30 de marzo.

| Concepto                          | Trabajador |
| --------------------------------- | ---------- |
| Contingencias comunes             | 4,70 %     |
| Desempleo, contrato indefinido    | 1,55 %     |
| Desempleo, contrato temporal      | 1,60 %     |
| Formación profesional             | 0,10 %     |
| MEI                               | 0,15 %     |
| **Total indefinido / temporal**   | **6,50 % / 6,55 %** |
| Horas extra normales / fuerza mayor | 4,70 % / 2,00 % |

Desempleo: los contratos temporales con trabajadores con discapacidad ≥ 33 %
cotizan al tipo de indefinido (1,55 %).

Base de cotización mensual = bruto anual / 12 (pagas extra prorrateadas),
acotada entre la base mínima del grupo y la base máxima.

- Base máxima: 5.101,20 €/mes (170,04 €/día).
- Bases mínimas (€/mes): grupo 1: 1.989,30; grupo 2: 1.649,70; grupo 3:
  1.435,20; grupos 4-7: 1.424,40; grupos 8-11: 47,48 €/día.
- SMI 2026 (RD 126/2026): 1.221 €/mes × 14 = 17.094 €/año.

Cotización adicional de solidaridad (parte del salario mensual que supera la
base máxima), parte del trabajador:

| Tramo mensual             | Total  | Trabajador |
| ------------------------- | ------ | ---------- |
| 5.101,21 – 5.611,32 €     | 1,15 % | 0,19 %     |
| 5.611,33 – 7.651,80 €     | 1,25 % | 0,21 %     |
| > 7.651,80 €              | 1,46 % | 0,24 %     |

## 2. Retención de IRPF — algoritmo AEAT 2026

Documento oficial: «Algoritmo de cálculo del tipo de retención a cuenta del
IRPF para los rendimientos del trabajo personal. Ejercicio 2026 (a partir de
10 de septiembre)». Todos los importes son anuales.

### Entradas

- `RETRIB`: retribuciones íntegras anuales (dinerarias y en especie).
- `COTIZACIONES`: cotizaciones anuales a la Seguridad Social.
- Año de nacimiento del perceptor.
- Situación familiar:
  - 1: soltero, viudo, divorciado o separado con hijos a cargo exclusivo.
  - 2: casado, cónyuge con rentas anuales ≤ 1.500 €.
  - 3: resto (incluye «no desea comunicarla»).
- Situación laboral: activo, pensionista, desempleado, otra.
- Contrato: general, inferior a un año (incluye artistas), especial.
- Movilidad geográfica (S/N).
- Discapacidad del perceptor: sin, 33-65 %, ≥ 65 %; movilidad reducida (S/N).
- Descendientes: año de nacimiento, año de adopción, cómputo por entero (S/N),
  discapacidad, movilidad reducida.
- Ascendientes: año de nacimiento, convivencia (nº de descendientes con los que
  convive), discapacidad, movilidad reducida.
- Pensión compensatoria al cónyuge, anualidades por alimentos a hijos.
- Préstamo de vivienda habitual anterior a 2013 (`PRESVIV`).
- Residencia y rendimientos en Ceuta, Melilla o La Palma.
- Rendimientos irregulares (art. 18.2 y 18.3 LIRPF). v1: 0.

Nota: las variables intermedias usan el máximo número de decimales, salvo donde
el algoritmo redondea (`REDONDEAR1`: 2 decimales, 0,005 → 0,01) o trunca.

### Paso 1. Gastos deducibles

```
OTROSGASTOS = 2.000
  + 2.000 si movilidad geográfica
  + 7.750 si activo y (discapacidad ≥ 65 % o 33-65 % con movilidad reducida)
  + 3.500 si activo y discapacidad 33-65 % (sin movilidad reducida)
OTROSGASTOS = min(OTROSGASTOS, max(0, RETRIB − COTIZACIONES))
```

### Paso 2. Rendimiento neto y reducción art. 20 LIRPF

```
RNT = max(0, RETRIB − IRREGULAR1 − IRREGULAR2 − COTIZACIONES)

RED20 =
  7.302,00                                    si RNT ≤ 14.852,00
  7.302,00 − 1,75 × (RNT − 14.852,00)         si 14.852,00 < RNT ≤ 17.673,52
  2.364,34 − 1,14 × (RNT − 17.673,52)         si 17.673,52 < RNT < 19.747,50
  0                                           en otro caso
RED20 = REDONDEAR1(RED20)

RNTREDU = max(0, RNT − OTROSGASTOS − RED20)
```

### Paso 3. Reducciones adicionales y base

```
PENSION = 600 si pensionista
HIJOS   = 600 si número de descendientes > 2
DESEM   = 1.200 si desempleado
REDU    = PENSION + HIJOS + DESEM + pensión compensatoria al cónyuge
BASE    = max(0, RNTREDU − REDU)
```

### Paso 4. Mínimo personal y familiar (MINPERFA)

Edad = 2026 − año de nacimiento.

- Contribuyente: 5.550; +1.150 si edad > 64; +1.400 adicionales si edad > 74.
- Descendientes (< 25 años, o cualquier edad con discapacidad), ordenados del
  mayor al menor: 1.º 2.400, 2.º 2.700, 3.º 4.000, 4.º y siguientes 4.500;
  × 0,5 si no se computan por entero.
- Por cada descendiente nacido después de 2023, o adoptado o acogido después de
  2023: +2.800 (× 0,5 si no se computa por entero).
- Ascendientes (> 64 años, o con discapacidad): 1.150 / convivencia;
  > 74 años: +1.400 / convivencia.
- Discapacidad del contribuyente: 3.000 (33-65 %) o 9.000 (≥ 65 %); gastos de
  asistencia +3.000 si ≥ 65 % o 33-65 % con movilidad reducida.
- Discapacidad de descendientes: 3.000 o 9.000 (× entero); asistencia +3.000.
- Discapacidad de ascendientes: 3.000 o 9.000 (/ convivencia); asistencia
  +3.000.

### Paso 5. Límites excluyentes de retención (art. 81 RIRPF)

Si `RETRIB ≤ límite + PENSION + DESEM`, la retención es 0.

| Situación | 0 hijos | 1 hijo | 2 o más |
| --------- | ------- | ------ | ------- |
| 1         | —       | 17.644 | 18.694  |
| 2         | 17.197  | 18.130 | 19.262  |
| 3         | 15.876  | 16.342 | 16.867  |

Aviso: el SMI de 2026 (17.094 €) supera el límite de la situación 3 sin hijos,
así que quien cobra el SMI sí sufre retención en 2026. La recupera en la renta
con la deducción SMI (DA 61.ª LIRPF, RDL 5/2026): 590,89 € si los rendimientos
íntegros del trabajo son ≤ 17.094 €, decreciente linealmente hasta 0 en
20.048,45 €; además, el resto de rentas debe ser ≤ 6.500 €.

### Paso 6. Escala de retención (art. 101 LIRPF)

| Base desde | Cuota acumulada | Tramo     | Tipo |
| ---------- | --------------- | --------- | ---- |
| 0          | 0               | 12.450    | 19 % |
| 12.450     | 2.365,50        | 7.750     | 24 % |
| 20.200     | 4.225,50        | 15.000    | 30 % |
| 35.200     | 8.725,50        | 24.800    | 37 % |
| 60.000     | 17.901,50       | 240.000   | 45 % |
| 300.000    | 125.901,50      | resto     | 47 % |

```
Si ANUALIDADES > 0 y BASE − ANUALIDADES > 0:
  CUOTA1 = ESCALA(BASE − ANUALIDADES) + ESCALA(ANUALIDADES)
  CUOTA2 = ESCALA(MINPERFA + 1.980)
Si no:
  CUOTA1 = ESCALA(BASE)
  CUOTA2 = ESCALA(MINPERFA)
CUOTA = max(0, CUOTA1 − CUOTA2)
```

### Paso 7. Límite del 43 % (art. 85.3 RIRPF)

Si `RETRIB ≤ 35.200`:
`CUOTA = min(CUOTA, (RETRIB − límite de la tabla del paso 5 − PENSION − DESEM) × 0,43)`.

### Paso 8. Ceuta, Melilla, La Palma y préstamo de vivienda

```
MINOPAGO = TRUNCAR(2 % × RETRIB) si PRESVIV y RETRIB < 33.007,20; si no, 0
DIF = (CUOTA × 0,40 si Ceuta/Melilla/La Palma; si no, CUOTA) − MINOPAGO
DIF = max(0, DIF)
```

### Paso 9. Tipo e importe

```
TIPO = TRUNCAR(DIF / RETRIB × 100, 2 decimales)    // truncar, no redondear
Mínimos: contrato < 1 año → 2 % (0,80 % en Ceuta/Melilla/La Palma)
         relación especial → 15 % (6 % en Ceuta/Melilla/La Palma)
IMPORTE = REDONDEAR1(RETRIB × TIPO / 100)
```

Regularización a mitad de año: fuera del alcance de la v1.

## 3. Caso de referencia (test)

Bruto anual 30.000 €, indefinido, situación 3, sin hijos, 35 años, grupo 5.

| Concepto                    | Valor      |
| --------------------------- | ---------- |
| Cotizaciones (6,50 %)       | 1.950,00   |
| RNT                         | 28.050,00  |
| RED20                       | 0,00       |
| BASE                        | 26.050,00  |
| CUOTA1 = ESCALA(26.050)     | 5.980,50   |
| CUOTA2 = ESCALA(5.550)      | 1.054,50   |
| CUOTA                       | 4.926,00   |
| TIPO                        | 16,42 %    |
| Retención anual             | 4.926,00   |
| Neto anual                  | 23.124,00  |
| Neto mensual en 12 pagas    | 1.927,00   |
| Neto mensual en 14 pagas    | 1.651,71   |

Contrastado el 20-10-2026 con el Servicio de Cálculo de Retenciones de la AEAT
(versión a partir del 10-09-2026): 13 casos idénticos en base, mínimo, tipo e
importe (hijos, SMI y límite del 43 %, contrato inferior a un año, discapacidad,
movilidad, préstamo de vivienda, situación 1 y 120.000 €). Ver
`tests/engine/aeat-simulador.test.ts`. Pendiente: situación 2 (el simulador pide
el NIF del cónyuge). Las cotizaciones a la Seguridad Social no se validan ahí: el
simulador las recibe como dato.

## 4. Fuera de alcance de la v1

- País Vasco (Álava, Bizkaia, Gipuzkoa) y Navarra: tablas forales propias.
- Simulador de la declaración de la renta por comunidad autónoma.
- Regularizaciones, rendimientos irregulares y horas extra.

## Fuentes

- AEAT, algoritmo de retenciones 2026 (10-09-2026):
  https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2026/Algoritmo%20Retenciones-2026_10sept.pdf
- Bases y tipos de cotización 2026 (Orden PJC/297/2026), resumen de Unión de Mutuas:
  https://www.uniondemutuas.es/wp-content/uploads/2026/04/Bases-y-tipos-de-cotizacion-2026-DO-115-ES_2026-01.pdf
- SMI 2026, RD 126/2026:
  https://www.cuestioneslaborales.es/cuantia-smi-2026-diario-mensual-y-anual/
- Deducción SMI 2026:
  https://www.idealista.com/news/node/885453
