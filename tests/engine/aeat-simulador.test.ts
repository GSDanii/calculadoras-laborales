import { describe, expect, it } from 'vitest';
import { calcularRetencion, obtenerParametros, type DatosRetencion } from '../../src/engine';

/**
 * Casos contrastados con el Servicio de Cálculo de Retenciones de la AEAT
 * (versión «a partir del 10 de septiembre de 2026») el 20-10-2026.
 * El simulador recibe las cotizaciones como dato, así que aquí se valida
 * solo la retención de IRPF. Los valores esperados son los que mostró la AEAT.
 */
const p = obtenerParametros(2026);

const base: DatosRetencion = {
  retrib: 30000,
  cotizaciones: 1950,
  anioNacimiento: 1991,
  situacionFamiliar: 3,
  situacionLaboral: 'activo',
  tipoContrato: 'general',
  movilidadGeografica: false,
  discapacidad: { grado: 'ninguna' },
  descendientes: [],
  ascendientes: [],
  pensionCompensatoria: 0,
  anualidadesAlimentos: 0,
  prestamoVivienda: false,
  ceutaMelillaLaPalma: false,
};

interface Esperado {
  base: number;
  minPerFa: number;
  tipo: number;
  importe: number;
}

const casos: [string, Partial<DatosRetencion>, Esperado][] = [
  ['30.000 €, soltero, 35 años', {}, { base: 26050, minPerFa: 5550, tipo: 16.42, importe: 4926 }],
  ['SMI 17.094 €', { retrib: 17094, cotizaciones: 1111.08 }, { base: 8660.03, minPerFa: 5550, tipo: 3.06, importe: 523.08 }],
  ['15.500 €, bajo el límite excluyente', { retrib: 15500, cotizaciones: 1111.08 }, { base: 5086.92, minPerFa: 5550, tipo: 0, importe: 0 }],
  ['21.000 €, tramo de la reducción art. 20', { retrib: 21000, cotizaciones: 1365 }, { base: 17506.75, minPerFa: 5550, tipo: 10.49, importe: 2202.9 }],
  [
    'dos hijos (2015, 2020)',
    { descendientes: [{ anioNacimiento: 2015 }, { anioNacimiento: 2020 }] },
    { base: 26050, minPerFa: 10650, tipo: 13.19, importe: 3957 },
  ],
  [
    'hijo de 2025 no computado por entero',
    { descendientes: [{ anioNacimiento: 2025, porEntero: false }] },
    { base: 26050, minPerFa: 8150, tipo: 14.77, importe: 4431 },
  ],
  [
    'situación 1, tres hijos, 40.000 €',
    {
      retrib: 40000,
      cotizaciones: 2600.04,
      anioNacimiento: 1984,
      situacionFamiliar: 1,
      descendientes: [{ anioNacimiento: 2010 }, { anioNacimiento: 2014 }, { anioNacimiento: 2019 }],
    },
    { base: 34799.96, minPerFa: 14650, tipo: 14.27, importe: 5708 },
  ],
  ['nacido en 1956', { anioNacimiento: 1956 }, { base: 26050, minPerFa: 6700, tipo: 15.69, importe: 4707 }],
  [
    'contrato inferior a un año, 16.200 €',
    { retrib: 16200, cotizaciones: 1119.6, anioNacimiento: 2000, tipoContrato: 'inferiorAnio' },
    { base: 6178.1, minPerFa: 5550, tipo: 2, importe: 324 },
  ],
  ['discapacidad 33-65 %', { discapacidad: { grado: '33a65' } }, { base: 22550, minPerFa: 8550, tipo: 11.02, importe: 3306 }],
  ['movilidad geográfica', { movilidadGeografica: true }, { base: 24050, minPerFa: 5550, tipo: 14.42, importe: 4326 }],
  ['préstamo de vivienda anterior a 2013', { prestamoVivienda: true }, { base: 26050, minPerFa: 5550, tipo: 14.42, importe: 4326 }],
  ['120.000 €', { retrib: 120000, cotizaciones: 4109.64 }, { base: 113890.36, minPerFa: 5550, tipo: 34.24, importe: 41088 }],
];

describe('contraste con el simulador oficial de la AEAT', () => {
  it.each(casos)('%s', (_nombre, datos, esperado) => {
    const r = calcularRetencion(p, { ...base, ...datos });
    expect(r.base).toBeCloseTo(esperado.base, 2);
    expect(r.minPerFa).toBeCloseTo(esperado.minPerFa, 2);
    expect(r.tipo).toBe(esperado.tipo);
    expect(r.importe).toBe(esperado.importe);
  });
});
