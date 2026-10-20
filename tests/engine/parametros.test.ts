import { describe, expect, it } from 'vitest';
import {
  EJERCICIO_ACTUAL,
  ejerciciosDisponibles,
  formatearFecha,
  obtenerParametros,
  versionesDisponibles,
} from '../../src/engine';

describe('registro de parámetros', () => {
  it('el ejercicio actual es el último disponible', () => {
    expect(EJERCICIO_ACTUAL).toBe(Math.max(...ejerciciosDisponibles()));
  });

  it('sin fecha devuelve la última versión del ejercicio', () => {
    expect(obtenerParametros(2026).vigencia.desde).toBe('2026-09-10');
  });

  it('con fecha devuelve la versión vigente ese día', () => {
    expect(obtenerParametros(2026, '2026-10-20').vigencia.desde).toBe('2026-09-10');
  });

  it('error si no hay versión vigente en la fecha o no existe el ejercicio', () => {
    expect(() => obtenerParametros(2026, '2026-03-01')).toThrow();
    expect(() => obtenerParametros(1999)).toThrow();
  });

  it('formatea fechas en español', () => {
    expect(formatearFecha('2026-09-10')).toBe('10 de septiembre de 2026');
    expect(formatearFecha('2026-09-10', 'corta')).toBe('10/09/2026');
  });
});

// Comprobaciones internas de cada archivo de params/: detectan erratas al
// preparar un ejercicio nuevo.
describe.each(versionesDisponibles().map((p) => [`${p.ejercicio} (desde ${p.vigencia.desde})`, p] as const))(
  'coherencia de parámetros %s',
  (_nombre, p) => {
    it('la vigencia empieza dentro del ejercicio', () => {
      expect(p.vigencia.desde).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.vigencia.desde.slice(0, 4)).toBe(String(p.ejercicio));
    });

    it('SMI anual = mensual × pagas', () => {
      expect(p.smi.anual).toBeCloseTo(p.smi.mensual * p.smi.pagas, 2);
    });

    it('la deducción SMI arranca en el SMI anual', () => {
      expect(p.deduccionSmi.rendimientosHastaMaximo).toBe(p.smi.anual);
    });

    it('la cuota acumulada de cada tramo de la escala cuadra con el anterior', () => {
      const e = p.irpf.escala;
      expect(e[0]).toMatchObject({ desde: 0, cuota: 0 });
      for (let i = 1; i < e.length; i++) {
        const prev = e[i - 1]!;
        expect(e[i]!.cuota).toBeCloseTo(prev.cuota + (e[i]!.desde - prev.desde) * prev.tipo, 2);
      }
    });

    it('la reducción art. 20 es continua en sus umbrales', () => {
      const r = p.irpf.reduccionArt20;
      expect(r.maxima - r.pendiente1 * (r.umbral2 - r.umbral1)).toBeCloseTo(r.valorTramo2, 1);
      expect(r.valorTramo2 - r.pendiente2 * (r.umbral3 - r.umbral2)).toBeCloseTo(0, 1);
    });

    it('el año de referencia de hijos menores de 3 años es ejercicio − 3', () => {
      expect(p.irpf.minimos.descendienteMenorDe3AnioPosterior).toBe(p.ejercicio - 3);
    });

    it('los límites excluyentes crecen con el número de hijos', () => {
      for (const fila of Object.values(p.irpf.limitesExcluyentes)) {
        const valores = (fila as (number | null)[]).filter((v): v is number => v !== null);
        expect([...valores].sort((a, b) => a - b)).toEqual(valores);
      }
    });

    it('bases de cotización: mínimas por debajo de la máxima, tramos de solidaridad crecientes', () => {
      const ss = p.seguridadSocial;
      for (const b of Object.values(ss.basesMinimasMensuales)) expect(b).toBeLessThan(ss.baseMaximaMensual);
      const limites = ss.solidaridadTrabajador.map((t) => t.hasta ?? Infinity);
      expect(limites[0]).toBeGreaterThan(ss.baseMaximaMensual);
      expect([...limites].sort((a, b) => a - b)).toEqual(limites);
    });
  },
);
