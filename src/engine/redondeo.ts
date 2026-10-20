/**
 * Redondeos del algoritmo de la AEAT.
 *
 * Se trabaja en céntimos pasando por `toFixed(8)` para absorber el error de
 * coma flotante (p. ej. 16,42 × 100 = 1641,9999999999998).
 */

function centimos(x: number): number {
  return Number((Math.abs(x) * 100).toFixed(8));
}

/** REDONDEAR1: 2 decimales, 0,005 → 0,01 (mitad hacia arriba, alejándose de 0). */
export function redondear2(x: number): number {
  return (Math.sign(x) * Math.round(centimos(x))) / 100 || 0;
}

/** TRUNCAR a 2 decimales. */
export function truncar2(x: number): number {
  return (Math.sign(x) * Math.floor(centimos(x))) / 100 || 0;
}
