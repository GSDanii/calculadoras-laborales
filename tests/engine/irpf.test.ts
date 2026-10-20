import { describe, expect, it } from 'vitest';
import {
  calcularSueldoNeto,
  escala,
  limiteExcluyente,
  obtenerParametros,
  reduccionArt20,
  type DatosTrabajador,
} from '../../src/engine';

const p = obtenerParametros(2026);

/** Caso base: 30.000 €, situación 3, 35 años, grupo 5, indefinido. */
const base: DatosTrabajador = { brutoAnual: 30000, anioNacimiento: 1991 };
const retencion = (extra: Partial<DatosTrabajador>) => calcularSueldoNeto({ ...base, ...extra }).retencion;

describe('escala de retención', () => {
  it.each([
    [0, 0],
    [5550, 1054.5],
    [12450, 2365.5],
    [24000, 5365.5], // ejemplo del propio documento de la AEAT
    [26050, 5980.5],
    [300000, 125901.5],
    [400000, 172901.5],
  ])('ESCALA(%d) = %d', (b, cuota) => {
    expect(escala(p.irpf, b)).toBeCloseTo(cuota, 6);
  });
});

describe('reducción art. 20', () => {
  it.each([
    [10000, 7302],
    [14852, 7302],
    [16000, 5293],
    [17673.52, 2364.34],
    [18000, 1992.15],
    [19747.5, 0],
    [25000, 0],
  ])('RED20(%d) = %d', (rnt, red) => {
    expect(reduccionArt20(p.irpf, rnt)).toBe(red);
  });
});

describe('límites excluyentes', () => {
  it('tabla del art. 81', () => {
    expect(limiteExcluyente(p.irpf, 3, 0)).toBe(15876);
    expect(limiteExcluyente(p.irpf, 2, 1)).toBe(18130);
    expect(limiteExcluyente(p.irpf, 1, 5)).toBe(18694);
  });

  it('situación 1 sin hijos usa la situación 3', () => {
    expect(limiteExcluyente(p.irpf, 1, 0)).toBe(15876);
  });

  it('sin retención por debajo del límite', () => {
    expect(retencion({ brutoAnual: 15000 })).toMatchObject({ exento: true, tipo: 0, importe: 0 });
    expect(retencion({ brutoAnual: 17000, situacionFamiliar: 2 })).toMatchObject({ exento: true, importe: 0 });
  });
});

describe('SMI 2026 (17.094 €): retención con límite del 43 %', () => {
  const r = calcularSueldoNeto({ ...base, brutoAnual: 17094 });

  it('pasos', () => {
    expect(r.cotizaciones.totalAnual).toBe(1111.08);
    expect(r.retencion.red20).toBe(5322.89);
    expect(r.retencion.base).toBeCloseTo(8660.03, 6);
    // Cuota sin límite 590,9057 > (17.094 − 15.876) × 0,43 = 523,74
    expect(r.retencion.cuota).toBeCloseTo(523.74, 6);
    expect(r.retencion.tipo).toBe(3.06);
    expect(r.retencion.importe).toBe(523.08);
    expect(r.netoAnual).toBe(15459.84);
  });

  it('deducción SMI máxima en la renta', () => {
    expect(r.deduccionSmi).toBe(590.89);
  });
});

describe('mínimo personal y familiar', () => {
  it('dos hijos', () => {
    const r = retencion({ descendientes: [{ anioNacimiento: 2015 }, { anioNacimiento: 2020 }] });
    expect(r.minPerFa).toBe(10650);
    expect(r.tipo).toBe(13.19);
    expect(r.importe).toBe(3957);
  });

  it('hijo nacido después de 2023', () => {
    const r = retencion({ descendientes: [{ anioNacimiento: 2025 }] });
    expect(r.minPerFa).toBe(10750);
    expect(r.tipo).toBe(13.12);
  });

  it('hijo adoptado después de 2023', () => {
    expect(retencion({ descendientes: [{ anioNacimiento: 2018, anioAdopcion: 2024 }] }).minPerFa).toBe(10750);
  });

  it('hijo no computado por entero', () => {
    const r = retencion({ descendientes: [{ anioNacimiento: 2015, porEntero: false }] });
    expect(r.minPerFa).toBe(6750);
    expect(r.tipo).toBe(15.66);
  });

  it('hijos de 25 años o más no computan salvo discapacidad', () => {
    expect(retencion({ descendientes: [{ anioNacimiento: 2001 }] }).minPerFa).toBe(5550);
    expect(
      retencion({ descendientes: [{ anioNacimiento: 2001, discapacidad: { grado: '33a65' } }] }).minPerFa,
    ).toBe(5550 + 2400 + 3000);
  });

  it('tres hijos: reducción de 600 € y orden del mayor al menor', () => {
    const r = retencion({
      descendientes: [{ anioNacimiento: 2018 }, { anioNacimiento: 2010 }, { anioNacimiento: 2014 }],
    });
    expect(r.redu).toBe(600);
    expect(r.base).toBe(25450);
    expect(r.minPerFa).toBe(14650);
    expect(r.tipo).toBe(9.69);
  });

  it('contribuyente mayor de 64', () => {
    const r = retencion({ anioNacimiento: 1956 });
    expect(r.minPerFa).toBe(6700);
    expect(r.tipo).toBe(15.69);
  });

  it('contribuyente mayor de 74', () => {
    expect(retencion({ anioNacimiento: 1950 }).minPerFa).toBe(8100);
  });

  it('ascendiente mayor de 74 que convive con dos descendientes', () => {
    const r = retencion({ ascendientes: [{ anioNacimiento: 1945, convivencia: 2 }] });
    expect(r.minPerFa).toBe(6825);
    expect(r.tipo).toBe(15.61);
  });

  it('ascendiente de 64 años sin discapacidad no computa', () => {
    expect(retencion({ ascendientes: [{ anioNacimiento: 1962 }] }).minPerFa).toBe(5550);
  });

  it('discapacidad del contribuyente 33-65 % en activo', () => {
    const r = retencion({ discapacidad: { grado: '33a65' } });
    expect(r.otrosGastos).toBe(5500);
    expect(r.minPerFa).toBe(8550);
    expect(r.tipo).toBe(11.02);
  });

  it('discapacidad ≥ 65 %: gastos de asistencia', () => {
    const r = retencion({ discapacidad: { grado: '65' } });
    expect(r.otrosGastos).toBe(9750);
    expect(r.minPerFa).toBe(5550 + 9000 + 3000);
  });
});

describe('otros supuestos', () => {
  it('movilidad geográfica', () => {
    expect(retencion({ movilidadGeografica: true }).otrosGastos).toBe(4000);
  });

  it('Ceuta, Melilla o La Palma: cuota × 0,40', () => {
    const r = retencion({ ceutaMelillaLaPalma: true });
    expect(r.dif).toBeCloseTo(1970.4, 6);
    expect(r.tipo).toBe(6.56);
  });

  it('préstamo de vivienda anterior a 2013: minoración del 2 %', () => {
    const r = retencion({ prestamoVivienda: true });
    expect(r.minoPago).toBe(600);
    expect(r.tipo).toBe(14.42);
    expect(retencion({ prestamoVivienda: true, brutoAnual: 34000 }).minoPago).toBe(0);
  });

  it('contrato inferior a un año: tipo mínimo del 2 %', () => {
    const general = retencion({ brutoAnual: 16200 });
    expect(general.tipo).toBeGreaterThan(0);
    expect(general.tipo).toBeLessThan(2);
    expect(retencion({ brutoAnual: 16200, tipoContratoIrpf: 'inferiorAnio' }).tipo).toBe(2);
  });

  it('relación especial: tipo mínimo del 15 %', () => {
    expect(retencion({ brutoAnual: 20000, tipoContratoIrpf: 'especial' }).tipo).toBe(15);
  });

  it('pensión compensatoria reduce la base', () => {
    expect(retencion({ pensionCompensatoria: 3000 }).base).toBe(23050);
  });

  it('anualidades por alimentos', () => {
    const r = retencion({ anualidadesAlimentos: 6000, descendientes: [{ anioNacimiento: 2015 }] });
    // ESCALA(20.050) + ESCALA(6.000) − ESCALA(7.950 + 1.980)
    expect(r.cuota1).toBeCloseTo(4189.5 + 1140, 6);
    expect(r.cuota2).toBeCloseTo(1886.7, 6);
  });

  it('salario alto', () => {
    const r = calcularSueldoNeto({ ...base, brutoAnual: 120000 });
    expect(r.retencion.base).toBeCloseTo(113890.36, 6);
    expect(r.retencion.tipo).toBe(34.24);
    expect(r.retencion.importe).toBe(41088);
  });

  it('bruto 0 no retiene ni falla', () => {
    expect(calcularSueldoNeto({ brutoAnual: 0 }).retencion.importe).toBe(0);
  });

  it('bruto negativo lanza error', () => {
    expect(() => calcularSueldoNeto({ brutoAnual: -1 })).toThrow(RangeError);
  });
});

describe('deducción SMI', () => {
  it('decrece linealmente hasta 0 en 20.048,45 €', () => {
    expect(calcularSueldoNeto({ brutoAnual: 19000 }).deduccionSmi).toBe(209.69);
    expect(calcularSueldoNeto({ brutoAnual: 20048.45 }).deduccionSmi).toBe(0);
  });
});
