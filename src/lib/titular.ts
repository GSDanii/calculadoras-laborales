/**
 * Datos del titular de la web para el aviso legal (art. 10 LSSI) y la política de privacidad (RGPD).
 * Los campos vacíos se muestran como «pendiente» en las páginas legales: rellénalos antes de publicar.
 */
export const TITULAR = {
  nombre: 'Daniel González Sierra',
  /** NIF del titular. */
  nif: '',
  /** Domicilio postal (la LSSI pide un domicilio; puede ser un apartado de correos). */
  domicilio: '',
  /** Correo de contacto público. Recomendado uno del dominio, p. ej. hola@nominalab.es. */
  email: '',
  sitio: 'nominalab.es',
} as const;

/** Fecha de la última revisión de los textos legales (AAAA-MM-DD). */
export const REVISION_LEGAL = '2026-10-20';

export const pendiente = (valor: string) => valor || '[pendiente]';
