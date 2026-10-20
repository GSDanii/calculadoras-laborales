import { describe, expect, it } from 'vitest';
import { redondear2, truncar2 } from '../../src/engine';

describe('redondeos', () => {
  it('REDONDEAR1: 0,005 sube', () => {
    expect(redondear2(1.005)).toBe(1.01);
    expect(redondear2(92.5925)).toBe(92.59);
    expect(redondear2(1992.1528)).toBe(1992.15);
    expect(redondear2(2.675)).toBe(2.68);
    expect(redondear2(0)).toBe(0);
  });

  it('TRUNCAR no redondea y resiste errores de coma flotante', () => {
    expect(truncar2(16.4299)).toBe(16.42);
    expect(truncar2((4926 / 30000) * 100)).toBe(16.42);
    expect(truncar2(0.1 + 0.2)).toBe(0.3);
    expect(truncar2(3.0638)).toBe(3.06);
  });
});
