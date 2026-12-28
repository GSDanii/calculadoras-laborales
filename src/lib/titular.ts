/**
 * Datos del titular de la web para el aviso legal (art. 10 LSSI) y la política de privacidad (RGPD).
 * Las páginas legales solo muestran los campos rellenos.
 */
export const TITULAR = {
  nombre: 'Daniel',
  /** NIF del titular. */
  nif: '',
  /** Domicilio postal (puede ser un apartado de correos). */
  domicilio: '',
  /** Correo de contacto público (Cloudflare Email Routing lo reenvía al buzón personal). */
  email: 'info@nominalab.es',
  sitio: 'nominalab.es',
} as const;

/** Fecha de la última revisión de los textos legales (AAAA-MM-DD). */
export const REVISION_LEGAL = '2026-10-20';
