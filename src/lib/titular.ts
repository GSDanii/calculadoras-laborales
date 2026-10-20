/**
 * Datos del titular de la web para el aviso legal (art. 10 LSSI) y la política de privacidad (RGPD).
 * Las páginas legales solo muestran los campos rellenos.
 *
 * NIF y domicilio se dejan vacíos mientras la web no tenga anuncios: completarlos (con un apartado de
 * correos como domicilio) justo antes de activar la publicidad, sin subirlos al repo.
 */
export const TITULAR = {
  nombre: 'Daniel González Sierra',
  /** NIF del titular. */
  nif: '',
  /** Domicilio postal (puede ser un apartado de correos). */
  domicilio: '',
  /** Correo de contacto público (Cloudflare Email Routing lo reenvía al buzón personal). */
  email: 'hola@nominalab.es',
  sitio: 'nominalab.es',
} as const;

/** Fecha de la última revisión de los textos legales (AAAA-MM-DD). */
export const REVISION_LEGAL = '2026-10-20';
