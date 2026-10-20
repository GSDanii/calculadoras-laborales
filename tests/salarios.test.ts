import { describe, expect, it } from 'vitest';
import { rutaSalario, salarioDesdeSlug, salariosPorPagina, vecinos } from '../src/lib/salarios';

describe('salariosPorPagina', () => {
  const lista = salariosPorPagina(2026);

  it('tiene 56 elementos, ordenados y sin duplicados', () => {
    expect(lista).toHaveLength(56);
    expect(lista).toEqual([...new Set(lista)].sort((a, b) => a - b));
  });

  it('empieza en 14.000, termina en 100.000 e incluye el SMI', () => {
    expect(lista[0]).toBe(14000);
    expect(lista.at(-1)).toBe(100000);
    expect(lista).toContain(17094);
  });
});

describe('rutas', () => {
  it('rutaSalario y salarioDesdeSlug son inversas', () => {
    expect(rutaSalario(30000)).toBe('/sueldo-neto/30000-euros/');
    expect(salarioDesdeSlug('30000-euros')).toBe(30000);
  });

  it('salarioDesdeSlug rechaza slugs que no encajan', () => {
    expect(salarioDesdeSlug('abc')).toBeNull();
    expect(salarioDesdeSlug('30000')).toBeNull();
  });
});

describe('vecinos', () => {
  const lista = salariosPorPagina(2026);

  it('el primero no tiene anterior y el último no tiene siguiente', () => {
    expect(vecinos(lista[0]!, lista)).not.toHaveProperty('anterior');
    expect(vecinos(lista[0]!, lista).siguiente).toBe(lista[1]);
    expect(vecinos(lista.at(-1)!, lista)).not.toHaveProperty('siguiente');
  });
});
