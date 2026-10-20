/**
 * Tipos de entrada y salida del motor de cálculo.
 * Ver docs/spec-calculo-2026.md para el significado de cada campo.
 */

export type SituacionFamiliar = 1 | 2 | 3;
export type SituacionLaboral = 'activo' | 'pensionista' | 'desempleado' | 'otra';
/** Modalidad a efectos de cotización por desempleo. */
export type ModalidadContrato = 'indefinido' | 'temporal';
/** Tipo de contrato a efectos del tipo mínimo de retención. */
export type TipoContratoIrpf = 'general' | 'inferiorAnio' | 'especial';
export type GradoDiscapacidad = 'ninguna' | '33a65' | '65';
export type GrupoCotizacion = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export interface Discapacidad {
  grado: GradoDiscapacidad;
  /** Movilidad reducida o necesidad de ayuda de terceras personas. */
  movilidadReducida?: boolean;
}

export interface Descendiente {
  anioNacimiento: number;
  /** Año de adopción o acogimiento, si procede. */
  anioAdopcion?: number;
  /** false si el mínimo se reparte con el otro progenitor (× 0,5). Por defecto true. */
  porEntero?: boolean;
  discapacidad?: Discapacidad;
}

export interface Ascendiente {
  anioNacimiento: number;
  /** Número de descendientes con los que convive (divide el mínimo). Por defecto 1. */
  convivencia?: number;
  discapacidad?: Discapacidad;
}

/** Datos del trabajador para calcular el sueldo neto. Solo `brutoAnual` es obligatorio. */
export interface DatosTrabajador {
  /** Retribución íntegra anual (dineraria y en especie), en euros. */
  brutoAnual: number;
  /** Por defecto: ejercicio − 35. */
  anioNacimiento?: number;
  situacionFamiliar?: SituacionFamiliar;
  situacionLaboral?: SituacionLaboral;
  modalidadContrato?: ModalidadContrato;
  tipoContratoIrpf?: TipoContratoIrpf;
  /** Por defecto: 5. */
  grupoCotizacion?: GrupoCotizacion;
  movilidadGeografica?: boolean;
  discapacidad?: Discapacidad;
  descendientes?: Descendiente[];
  ascendientes?: Ascendiente[];
  /** Pensión compensatoria anual al cónyuge. */
  pensionCompensatoria?: number;
  /** Anualidades por alimentos a favor de los hijos. */
  anualidadesAlimentos?: number;
  /** Pagos por préstamo de vivienda habitual adquirida antes de 2013. */
  prestamoVivienda?: boolean;
  /** Residencia y rendimientos en Ceuta, Melilla o La Palma. */
  ceutaMelillaLaPalma?: boolean;
  /** Número de pagas al año para el reparto del neto. Por defecto 12. */
  pagas?: 12 | 14;
}

export interface ResultadoCotizaciones {
  /** Base de cotización mensual (acotada entre mínima y máxima). */
  baseMensual: number;
  /** Tipo total del trabajador aplicado a la base (p. ej. 0,065). */
  tipo: number;
  /** Cuota mensual por contingencias comunes, desempleo, FP y MEI. */
  cuotaMensual: number;
  /** Cotización adicional de solidaridad mensual (parte del trabajador). */
  solidaridadMensual: number;
  /** Total anual a cargo del trabajador. */
  totalAnual: number;
}

export interface ResultadoRetencion {
  retrib: number;
  cotizaciones: number;
  otrosGastos: number;
  rnt: number;
  red20: number;
  rntRedu: number;
  redu: number;
  base: number;
  minPerFa: number;
  /** Límite excluyente aplicado (tabla del art. 81 RIRPF), sin sumar PENSION ni DESEM. */
  limiteExcluyente: number;
  /** true si la retribución no supera el límite excluyente: retención 0. */
  exento: boolean;
  cuota1: number;
  cuota2: number;
  cuota: number;
  minoPago: number;
  dif: number;
  /** Tipo de retención en porcentaje (16,42 = 16,42 %). */
  tipo: number;
  /** Importe anual de la retención. */
  importe: number;
}

export interface ResultadoSueldoNeto {
  ejercicio: number;
  brutoAnual: number;
  cotizaciones: ResultadoCotizaciones;
  retencion: ResultadoRetencion;
  netoAnual: number;
  pagas: 12 | 14;
  netoMensual: number;
  /** Deducción SMI estimada que se recuperaría en la declaración de la renta. */
  deduccionSmi: number;
  avisos: string[];
}
