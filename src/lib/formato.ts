/** Formato de importes y porcentajes para las páginas (es-ES). */
export const eur = (x: number, decimales = 2) =>
  new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    useGrouping: 'always',
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(x);

export const pct = (x: number) =>
  `${x.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`;
