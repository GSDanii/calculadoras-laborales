import { calcularRetencion } from './irpf';
import { obtenerParametros, type ParametrosEjercicio } from './parametros';
import { redondear2 } from './redondeo';
import { calcularCotizaciones } from './seguridad-social';
import type { DatosTrabajador, ResultadoSueldoNeto } from './tipos';

/**
 * Deducción SMI estimada (DA 61.ª LIRPF). Supone que el resto de rentas no
 * supera el máximo permitido; se recupera en la declaración, no en nómina.
 */
export function deduccionSmi(p: ParametrosEjercicio, rendimientosIntegros: number): number {
  const s = p.deduccionSmi;
  if (rendimientosIntegros <= s.rendimientosHastaMaximo) return s.importeMaximo;
  if (rendimientosIntegros >= s.rendimientosHastaCero) return 0;
  const tramo = s.rendimientosHastaCero - s.rendimientosHastaMaximo;
  return redondear2((s.importeMaximo * (s.rendimientosHastaCero - rendimientosIntegros)) / tramo);
}

export function calcularSueldoNeto(
  datos: DatosTrabajador,
  params: ParametrosEjercicio = obtenerParametros(),
): ResultadoSueldoNeto {
  if (!Number.isFinite(datos.brutoAnual) || datos.brutoAnual < 0) {
    throw new RangeError('El bruto anual debe ser un número mayor o igual que 0');
  }

  const avisos: string[] = [];
  const brutoAnual = redondear2(datos.brutoAnual);
  const pagas = datos.pagas ?? 12;
  const situacionFamiliar = datos.situacionFamiliar ?? 3;
  const descendientes = datos.descendientes ?? [];

  const cotizaciones = calcularCotizaciones(params, {
    brutoAnual,
    grupoCotizacion: datos.grupoCotizacion ?? 5,
    modalidadContrato: datos.modalidadContrato ?? 'indefinido',
    discapacidad: datos.discapacidad,
  });

  const retencion = calcularRetencion(params, {
    retrib: brutoAnual,
    cotizaciones: cotizaciones.totalAnual,
    anioNacimiento: datos.anioNacimiento ?? params.ejercicio - 35,
    situacionFamiliar,
    situacionLaboral: datos.situacionLaboral ?? 'activo',
    tipoContrato: datos.tipoContratoIrpf ?? 'general',
    movilidadGeografica: datos.movilidadGeografica ?? false,
    discapacidad: datos.discapacidad ?? { grado: 'ninguna' },
    descendientes,
    ascendientes: datos.ascendientes ?? [],
    pensionCompensatoria: datos.pensionCompensatoria ?? 0,
    anualidadesAlimentos: datos.anualidadesAlimentos ?? 0,
    prestamoVivienda: datos.prestamoVivienda ?? false,
    ceutaMelillaLaPalma: datos.ceutaMelillaLaPalma ?? false,
  });

  if (situacionFamiliar === 1 && descendientes.length === 0) {
    avisos.push('La situación familiar 1 requiere hijos a cargo; se han aplicado los límites de la situación 3.');
  }
  if (brutoAnual > 0 && brutoAnual < params.smi.anual) {
    avisos.push('El bruto anual es inferior al SMI a jornada completa: el cálculo supone jornada completa.');
  }
  if (cotizaciones.baseMensual > brutoAnual / 12 + 0.005 && brutoAnual > 0) {
    avisos.push('El salario mensual es inferior a la base mínima del grupo: se cotiza por la base mínima.');
  }

  const netoAnual = redondear2(brutoAnual - cotizaciones.totalAnual - retencion.importe);

  return {
    ejercicio: params.ejercicio,
    brutoAnual,
    cotizaciones,
    retencion,
    netoAnual,
    pagas,
    netoMensual: redondear2(netoAnual / pagas),
    deduccionSmi: deduccionSmi(params, brutoAnual),
    avisos,
  };
}
