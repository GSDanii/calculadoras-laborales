/**
 * Registro de parámetros normativos. Cada archivo de params/ es una versión
 * con su fecha de entrada en vigor (`vigencia.desde`); un mismo ejercicio
 * puede tener varias si la normativa cambia a mitad de año.
 *
 * Cambio de ejercicio: ver «Cambio de ejercicio» en el README.
 */
import p2026 from './params/2026.json';

export type ParametrosEjercicio = typeof p2026;

/** Todas las versiones disponibles. Añadir aquí cada nuevo archivo de params/. */
const VERSIONES: ParametrosEjercicio[] = [p2026].sort((a, b) =>
  a.vigencia.desde.localeCompare(b.vigencia.desde),
);

/** Último ejercicio con parámetros publicados. */
export const EJERCICIO_ACTUAL = Math.max(...VERSIONES.map((v) => v.ejercicio));

/** Todas las versiones, ordenadas por fecha de entrada en vigor. */
export function versionesDisponibles(): readonly ParametrosEjercicio[] {
  return VERSIONES;
}

export function ejerciciosDisponibles(): number[] {
  return [...new Set(VERSIONES.map((v) => v.ejercicio))];
}

/**
 * Parámetros de un ejercicio. Sin `fecha` (AAAA-MM-DD) devuelve la última
 * versión del ejercicio; con `fecha`, la vigente en ese día.
 */
export function obtenerParametros(
  ejercicio: number = EJERCICIO_ACTUAL,
  fecha?: string,
): ParametrosEjercicio {
  const delEjercicio = VERSIONES.filter((v) => v.ejercicio === ejercicio);
  if (delEjercicio.length === 0) {
    throw new Error(`No hay parámetros para el ejercicio ${ejercicio}`);
  }
  if (fecha === undefined) return delEjercicio.at(-1)!;

  const vigente = delEjercicio.filter((v) => v.vigencia.desde <= fecha).at(-1);
  if (!vigente) {
    throw new Error(`No hay parámetros de ${ejercicio} vigentes el ${fecha}`);
  }
  return vigente;
}

/** Fecha AAAA-MM-DD como «10 de septiembre de 2026» (larga) o «10/09/2026» (corta). */
export function formatearFecha(fecha: string, formato: 'larga' | 'corta' = 'larga'): string {
  const [a, m, d] = fecha.split('-').map(Number);
  return new Date(Date.UTC(a!, m! - 1, d!)).toLocaleDateString('es-ES', {
    day: formato === 'corta' ? '2-digit' : 'numeric',
    month: formato === 'corta' ? '2-digit' : 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
