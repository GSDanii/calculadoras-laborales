import { describe, expect, it } from 'vitest';
import { calcularSueldoNeto } from '../../src/engine';

// Caso de referencia de docs/spec-calculo-2026.md, sección 3.
describe('caso de referencia: 30.000 € brutos, indefinido, situación 3, sin hijos, 35 años', () => {
  const datos = {
    brutoAnual: 30000,
    modalidadContrato: 'indefinido',
    situacionFamiliar: 3,
    anioNacimiento: 1991,
    grupoCotizacion: 5,
  } as const;

  const r = calcularSueldoNeto(datos);

  it('cotizaciones al 6,50 %', () => {
    expect(r.cotizaciones.tipo).toBeCloseTo(0.065, 10);
    expect(r.cotizaciones.baseMensual).toBe(2500);
    expect(r.cotizaciones.totalAnual).toBe(1950);
  });

  it('pasos intermedios del algoritmo de retención', () => {
    const ret = r.retencion;
    expect(ret.rnt).toBe(28050);
    expect(ret.red20).toBe(0);
    expect(ret.otrosGastos).toBe(2000);
    expect(ret.base).toBe(26050);
    expect(ret.minPerFa).toBe(5550);
    expect(ret.cuota1).toBeCloseTo(5980.5, 6);
    expect(ret.cuota2).toBeCloseTo(1054.5, 6);
    expect(ret.cuota).toBeCloseTo(4926, 6);
  });

  it('tipo e importe de la retención', () => {
    expect(r.retencion.tipo).toBe(16.42);
    expect(r.retencion.importe).toBe(4926);
  });

  it('neto anual y mensual', () => {
    expect(r.netoAnual).toBe(23124);
    expect(r.netoMensual).toBe(1927);
    expect(calcularSueldoNeto({ ...datos, pagas: 14 }).netoMensual).toBe(1651.71);
  });

  it('sin avisos ni deducción SMI', () => {
    expect(r.avisos).toEqual([]);
    expect(r.deduccionSmi).toBe(0);
  });
});
