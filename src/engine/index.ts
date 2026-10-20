/**
 * Motor de cálculo de nóminas (territorio común). TypeScript puro, sin
 * dependencias de Astro ni del DOM: se puede usar en navegador, Node o tests.
 */
export * from './tipos';
export {
  obtenerParametros,
  ejerciciosDisponibles,
  versionesDisponibles,
  formatearFecha,
  EJERCICIO_ACTUAL,
} from './parametros';
export type { ParametrosEjercicio } from './parametros';
export { redondear2, truncar2 } from './redondeo';
export { calcularCotizaciones, tipoTrabajador, solidaridadMensual } from './seguridad-social';
export {
  calcularRetencion,
  escala,
  reduccionArt20,
  minimoPersonalFamiliar,
  limiteExcluyente,
  descendientesComputables,
} from './irpf';
export type { DatosRetencion } from './irpf';
export { calcularSueldoNeto, deduccionSmi } from './neto';
