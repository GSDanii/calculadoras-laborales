import { EJERCICIO_ACTUAL, obtenerParametros } from '../engine';

/**
 * Salarios brutos con página propia: el SMI, de ahí a 60.000 de 1.000 en 1.000 y de 65.000 a 100.000
 * de 5.000 en 5.000. No se generan páginas por debajo del SMI: serían jornadas parciales y el motor aún
 * no las calcula (aplicaría la base mínima de cotización de jornada completa).
 */
export function salariosPorPagina(ejercicio: number = EJERCICIO_ACTUAL): number[] {
  const smi = Math.round(obtenerParametros(ejercicio).smi.anual);
  const lista = new Set<number>([smi]);
  for (let b = Math.ceil(smi / 1000) * 1000; b <= 60000; b += 1000) lista.add(b);
  for (let b = 65000; b <= 100000; b += 5000) lista.add(b);
  return [...lista].sort((a, b) => a - b);
}

export function rutaSalario(bruto: number): string {
  return `/sueldo-neto/${Math.round(bruto)}-euros/`;
}

export function salarioDesdeSlug(slug: string): number | null {
  const m = /^(\d+)-euros$/.exec(slug);
  return m?.[1] ? Number(m[1]) : null;
}

export function vecinos(bruto: number, lista: number[]): { anterior?: number; siguiente?: number } {
  const i = lista.indexOf(bruto);
  const res: { anterior?: number; siguiente?: number } = {};
  const anterior = i > 0 ? lista[i - 1] : undefined;
  const siguiente = i >= 0 ? lista[i + 1] : undefined;
  if (anterior !== undefined) res.anterior = anterior;
  if (siguiente !== undefined) res.siguiente = siguiente;
  return res;
}
