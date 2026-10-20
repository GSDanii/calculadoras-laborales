import type { ParametrosEjercicio } from './parametros';
import { redondear2 } from './redondeo';
import type {
  Discapacidad,
  GrupoCotizacion,
  ModalidadContrato,
  ResultadoCotizaciones,
} from './tipos';

export interface DatosCotizacion {
  brutoAnual: number;
  grupoCotizacion: GrupoCotizacion;
  modalidadContrato: ModalidadContrato;
  discapacidad?: Discapacidad | undefined;
}

/** Tipo total a cargo del trabajador sobre la base de contingencias comunes. */
export function tipoTrabajador(
  p: ParametrosEjercicio,
  modalidad: ModalidadContrato,
  discapacidad?: Discapacidad,
): number {
  const t = p.seguridadSocial.tiposTrabajador;
  // Temporales con discapacidad ≥ 33 % cotizan desempleo al tipo de indefinido.
  const conDiscapacidad = discapacidad !== undefined && discapacidad.grado !== 'ninguna';
  const desempleo =
    modalidad === 'temporal' && !conDiscapacidad ? t.desempleoTemporal : t.desempleoIndefinido;
  return t.contingenciasComunes + desempleo + t.formacionProfesional + t.mei;
}

/** Cotización adicional de solidaridad mensual sobre lo que excede la base máxima. */
export function solidaridadMensual(p: ParametrosEjercicio, salarioMensual: number): number {
  const ss = p.seguridadSocial;
  let desde = ss.baseMaximaMensual;
  let cuota = 0;
  for (const tramo of ss.solidaridadTrabajador) {
    if (salarioMensual <= desde) break;
    const hasta = tramo.hasta ?? Infinity;
    cuota += (Math.min(salarioMensual, hasta) - desde) * tramo.tipo;
    desde = hasta;
  }
  return redondear2(cuota);
}

/**
 * Cotizaciones del trabajador. Pagas extra prorrateadas: base mensual =
 * bruto anual / 12, acotada entre la base mínima del grupo y la máxima.
 */
export function calcularCotizaciones(
  p: ParametrosEjercicio,
  d: DatosCotizacion,
): ResultadoCotizaciones {
  const ss = p.seguridadSocial;
  const salarioMensual = d.brutoAnual / 12;
  const baseMinima = ss.basesMinimasMensuales[String(d.grupoCotizacion) as keyof typeof ss.basesMinimasMensuales];
  const baseMensual = redondear2(
    Math.min(Math.max(salarioMensual, baseMinima), ss.baseMaximaMensual),
  );
  const tipo = tipoTrabajador(p, d.modalidadContrato, d.discapacidad);
  const cuotaMensual = redondear2(baseMensual * tipo);
  const solidaridad = solidaridadMensual(p, salarioMensual);
  return {
    baseMensual,
    tipo,
    cuotaMensual,
    solidaridadMensual: solidaridad,
    totalAnual: redondear2((cuotaMensual + solidaridad) * 12),
  };
}
