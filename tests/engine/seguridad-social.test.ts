import { describe, expect, it } from 'vitest';
import {
  calcularCotizaciones,
  obtenerParametros,
  solidaridadMensual,
  tipoTrabajador,
} from '../../src/engine';

const p = obtenerParametros(2026);

describe('tipos del trabajador', () => {
  it('indefinido 6,50 %, temporal 6,55 %', () => {
    expect(tipoTrabajador(p, 'indefinido')).toBeCloseTo(0.065, 10);
    expect(tipoTrabajador(p, 'temporal')).toBeCloseTo(0.0655, 10);
  });

  it('temporal con discapacidad ≥ 33 % cotiza desempleo como indefinido', () => {
    expect(tipoTrabajador(p, 'temporal', { grado: '33a65' })).toBeCloseTo(0.065, 10);
  });
});

describe('base de cotización', () => {
  it('temporal 30.000 €', () => {
    const r = calcularCotizaciones(p, { brutoAnual: 30000, grupoCotizacion: 5, modalidadContrato: 'temporal' });
    expect(r.cuotaMensual).toBe(163.75);
    expect(r.totalAnual).toBe(1965);
  });

  it('se eleva a la base mínima del grupo', () => {
    const r = calcularCotizaciones(p, { brutoAnual: 18000, grupoCotizacion: 1, modalidadContrato: 'indefinido' });
    expect(r.baseMensual).toBe(1989.3);
  });

  it('se acota a la base máxima y aplica solidaridad', () => {
    const r = calcularCotizaciones(p, { brutoAnual: 120000, grupoCotizacion: 1, modalidadContrato: 'indefinido' });
    expect(r.baseMensual).toBe(5101.2);
    expect(r.cuotaMensual).toBe(331.58);
    expect(r.solidaridadMensual).toBe(10.89);
    expect(r.totalAnual).toBe(4109.64);
  });
});

describe('cotización de solidaridad', () => {
  it('0 por debajo de la base máxima', () => {
    expect(solidaridadMensual(p, 5101.2)).toBe(0);
  });

  it('primer tramo', () => {
    // (5.500 − 5.101,20) × 0,19 % = 0,757720
    expect(solidaridadMensual(p, 5500)).toBe(0.76);
  });

  it('tres tramos', () => {
    // 510,12 × 0,19 % + 2.040,48 × 0,21 % + 2.348,20 × 0,24 % = 10,889916
    expect(solidaridadMensual(p, 10000)).toBe(10.89);
  });
});
