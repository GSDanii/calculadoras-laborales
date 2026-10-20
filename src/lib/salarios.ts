import { EJERCICIO_ACTUAL, obtenerParametros } from '../engine';

/** Salarios brutos con página propia: 14.000-60.000 de 1.000 en 1.000, 65.000-100.000 de 5.000 en 5.000 y el SMI. */
export function salariosPorPagina(ejercicio: number = EJERCICIO_ACTUAL): number[] {
  const lista = new Set<number>();
  for (let b = 14000; b <= 60000; b += 1000) lista.add(b);
  for (let b = 65000; b <= 100000; b += 5000) lista.add(b);
  lista.add(Math.round(obtenerParametros(ejercicio).smi.anual));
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
