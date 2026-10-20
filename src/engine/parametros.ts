import p2026 from './params/2026.json';

export type ParametrosEjercicio = typeof p2026;

const PARAMETROS: Record<number, ParametrosEjercicio> = {
  2026: p2026,
};

export const EJERCICIO_ACTUAL = 2026;

export function ejerciciosDisponibles(): number[] {
  return Object.keys(PARAMETROS).map(Number);
}

export function obtenerParametros(ejercicio: number = EJERCICIO_ACTUAL): ParametrosEjercicio {
  const p = PARAMETROS[ejercicio];
  if (!p) {
    throw new Error(`No hay parámetros para el ejercicio ${ejercicio}`);
  }
  return p;
}
