/**
 * Retención de IRPF: algoritmo de la AEAT para rendimientos del trabajo.
 * Cada paso sigue la numeración de docs/spec-calculo-2026.md, sección 2.
 */
import type { ParametrosEjercicio } from './parametros';
import { redondear2, truncar2 } from './redondeo';
import type {
  Ascendiente,
  Descendiente,
  Discapacidad,
  ResultadoRetencion,
  SituacionFamiliar,
  SituacionLaboral,
  TipoContratoIrpf,
} from './tipos';

export interface DatosRetencion {
  retrib: number;
  cotizaciones: number;
  anioNacimiento: number;
  situacionFamiliar: SituacionFamiliar;
  situacionLaboral: SituacionLaboral;
  tipoContrato: TipoContratoIrpf;
  movilidadGeografica: boolean;
  discapacidad: Discapacidad;
  descendientes: Descendiente[];
  ascendientes: Ascendiente[];
  pensionCompensatoria: number;
  anualidadesAlimentos: number;
  prestamoVivienda: boolean;
  ceutaMelillaLaPalma: boolean;
}

type ParamsIrpf = ParametrosEjercicio['irpf'];

const esGrave = (d?: Discapacidad) =>
  d !== undefined && (d.grado === '65' || (d.grado === '33a65' && d.movilidadReducida === true));

/** Escala de retención (art. 101 LIRPF). */
export function escala(p: ParamsIrpf, base: number): number {
  if (base <= 0) return 0;
  let tramo = p.escala[0]!;
  for (const t of p.escala) {
    if (base >= t.desde) tramo = t;
  }
  return tramo.cuota + (base - tramo.desde) * tramo.tipo;
}

/** Paso 2: reducción por obtención de rendimientos del trabajo (art. 20 LIRPF). */
export function reduccionArt20(p: ParamsIrpf, rnt: number): number {
  const r = p.reduccionArt20;
  let red: number;
  if (rnt <= r.umbral1) red = r.maxima;
  else if (rnt <= r.umbral2) red = r.maxima - r.pendiente1 * (rnt - r.umbral1);
  else if (rnt < r.umbral3) red = r.valorTramo2 - r.pendiente2 * (rnt - r.umbral2);
  else red = 0;
  return redondear2(red);
}

/** Descendientes que dan derecho a mínimo: menores de 25 años o con discapacidad. */
export function descendientesComputables(
  p: ParamsIrpf,
  ejercicio: number,
  descendientes: Descendiente[],
): Descendiente[] {
  return descendientes.filter(
    (d) =>
      ejercicio - d.anioNacimiento < p.minimos.descendienteEdadMaxima ||
      (d.discapacidad !== undefined && d.discapacidad.grado !== 'ninguna'),
  );
}

function minimoDiscapacidad(m: ParamsIrpf['minimos'], d?: Discapacidad): number {
  if (d === undefined || d.grado === 'ninguna') return 0;
  const base = d.grado === '65' ? m.discapacidad65 : m.discapacidad33a65;
  return base + (esGrave(d) ? m.gastosAsistencia : 0);
}

/** Paso 4: mínimo personal y familiar. */
export function minimoPersonalFamiliar(
  p: ParamsIrpf,
  ejercicio: number,
  d: Pick<DatosRetencion, 'anioNacimiento' | 'discapacidad' | 'descendientes' | 'ascendientes'>,
): number {
  const m = p.minimos;
  const edad = ejercicio - d.anioNacimiento;

  let total = m.contribuyente;
  if (edad > 64) total += m.contribuyenteMayor64;
  if (edad > 74) total += m.contribuyenteMayor74;
  total += minimoDiscapacidad(m, d.discapacidad);

  // Descendientes, del mayor al menor.
  const hijos = [...descendientesComputables(p, ejercicio, d.descendientes)].sort(
    (a, b) => a.anioNacimiento - b.anioNacimiento,
  );
  hijos.forEach((h, i) => {
    const factor = h.porEntero === false ? 0.5 : 1;
    const ordinal = m.descendientes[Math.min(i, m.descendientes.length - 1)]!;
    let minimo = ordinal;
    const posterior = m.descendienteMenorDe3AnioPosterior;
    if (h.anioNacimiento > posterior || (h.anioAdopcion ?? 0) > posterior) {
      minimo += m.descendienteMenorDe3;
    }
    minimo += minimoDiscapacidad(m, h.discapacidad);
    total += minimo * factor;
  });

  for (const a of d.ascendientes) {
    const edadA = ejercicio - a.anioNacimiento;
    const conDiscapacidad = a.discapacidad !== undefined && a.discapacidad.grado !== 'ninguna';
    if (edadA <= 64 && !conDiscapacidad) continue;
    let minimo = m.ascendienteMayor64;
    if (edadA > 74) minimo += m.ascendienteMayor74;
    minimo += minimoDiscapacidad(m, a.discapacidad);
    total += minimo / Math.max(1, a.convivencia ?? 1);
  }

  return total;
}

/**
 * Paso 5: límite excluyente (art. 81 RIRPF). La situación 1 exige hijos;
 * sin ellos no hay límite en la tabla y se aplica el de la situación 3.
 */
export function limiteExcluyente(
  p: ParamsIrpf,
  situacion: SituacionFamiliar,
  numHijos: number,
): number {
  const col = Math.min(numHijos, 2);
  const tabla = p.limitesExcluyentes;
  return tabla[String(situacion) as keyof typeof tabla][col] ?? tabla['3'][col]!;
}

export function calcularRetencion(
  params: ParametrosEjercicio,
  d: DatosRetencion,
): ResultadoRetencion {
  const p = params.irpf;
  const ejercicio = params.ejercicio;
  const { retrib, cotizaciones } = d;
  const activo = d.situacionLaboral === 'activo';

  // Paso 1. Gastos deducibles.
  let otrosGastos = p.gastos.general;
  if (d.movilidadGeografica) otrosGastos += p.gastos.movilidadGeografica;
  if (activo && esGrave(d.discapacidad)) otrosGastos += p.gastos.discapacidadActivoGrave;
  else if (activo && d.discapacidad.grado === '33a65') otrosGastos += p.gastos.discapacidadActivo33a65;
  otrosGastos = Math.min(otrosGastos, Math.max(0, retrib - cotizaciones));

  // Paso 2. Rendimiento neto y reducción art. 20. Rendimientos irregulares: 0 en v1.
  const rnt = Math.max(0, retrib - cotizaciones);
  const red20 = reduccionArt20(p, rnt);
  const rntRedu = Math.max(0, rnt - otrosGastos - red20);

  // Paso 3. Reducciones adicionales y base.
  const hijos = descendientesComputables(p, ejercicio, d.descendientes);
  const pension = d.situacionLaboral === 'pensionista' ? p.reducciones.pensionista : 0;
  const desem = d.situacionLaboral === 'desempleado' ? p.reducciones.desempleado : 0;
  const masDeDos = hijos.length > 2 ? p.reducciones.masDeDosDescendientes : 0;
  const redu = pension + masDeDos + desem + d.pensionCompensatoria;
  const base = Math.max(0, rntRedu - redu);

  // Paso 4. Mínimo personal y familiar.
  const minPerFa = minimoPersonalFamiliar(p, ejercicio, d);

  // Paso 5. Límite excluyente.
  const limite = limiteExcluyente(p, d.situacionFamiliar, hijos.length);
  const exento = retrib <= limite + pension + desem;

  // Paso 6. Cuota.
  const anualidades = d.anualidadesAlimentos;
  let cuota1: number;
  let cuota2: number;
  if (anualidades > 0 && base - anualidades > 0) {
    cuota1 = escala(p, base - anualidades) + escala(p, anualidades);
    cuota2 = escala(p, minPerFa + p.minimos.incrementoAnualidades);
  } else {
    cuota1 = escala(p, base);
    cuota2 = escala(p, minPerFa);
  }
  let cuota = Math.max(0, cuota1 - cuota2);

  // Paso 7. Límite del 43 %.
  if (retrib <= p.limiteCuota.retribucionMaxima) {
    cuota = Math.min(cuota, Math.max(0, (retrib - limite - pension - desem) * p.limiteCuota.porcentaje));
  }

  // Paso 8. Ceuta, Melilla, La Palma y préstamo de vivienda.
  const minoPago =
    d.prestamoVivienda && retrib < p.prestamoVivienda.retribucionMaxima
      ? truncar2(retrib * p.prestamoVivienda.porcentaje)
      : 0;
  const cuotaTerritorial = d.ceutaMelillaLaPalma ? cuota * p.ceutaMelillaLaPalma.factorCuota : cuota;
  const dif = Math.max(0, cuotaTerritorial - minoPago);

  // Paso 9. Tipo e importe.
  let tipo = 0;
  if (!exento && retrib > 0) {
    tipo = truncar2((dif / retrib) * 100);
    const cml = d.ceutaMelillaLaPalma;
    if (d.tipoContrato === 'inferiorAnio') {
      tipo = Math.max(tipo, cml ? p.ceutaMelillaLaPalma.tipoMinimoContratoInferiorAnio : p.tiposMinimos.contratoInferiorAnio);
    } else if (d.tipoContrato === 'especial') {
      tipo = Math.max(tipo, cml ? p.ceutaMelillaLaPalma.tipoMinimoRelacionEspecial : p.tiposMinimos.relacionEspecial);
    }
  }
  const importe = redondear2((retrib * tipo) / 100);

  return {
    retrib,
    cotizaciones,
    otrosGastos,
    rnt,
    red20,
    rntRedu,
    redu,
    base,
    minPerFa,
    limiteExcluyente: limite,
    exento,
    cuota1,
    cuota2,
    cuota,
    minoPago,
    dif,
    tipo,
    importe,
  };
}
