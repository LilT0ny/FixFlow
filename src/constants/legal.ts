/**
 * Datos legales de quien opera FixFlow y versiones de los documentos.
 *
 * ⚠️ COMPLETAR ANTES DE PUBLICAR: todo campo vacío se muestra en las páginas
 * legales como "pendiente de completar". No inventar datos: si un campo no
 * aplica (por ejemplo no hay razón social porque operás como persona
 * natural), poné tu nombre completo.
 *
 * Al cambiar el contenido de Términos o Privacidad, subí la versión
 * correspondiente: todos los usuarios tendrán que volver a aceptarla.
 */
export const LEGAL_INFO = {
  /** Nombre comercial */
  marca: 'FixFlow',
  /** Razón social o nombre completo de la persona natural titular */
  titular: '',
  /** RUC del titular */
  ruc: '',
  /** Dirección completa del domicilio (calle, número, ciudad, provincia) */
  direccion: '',
  /** Correo para contacto general, soporte y notificaciones formales */
  emailContacto: '',
  /** Correo para ejercer derechos de datos personales (puede ser el mismo) */
  emailPrivacidad: '',
  /** Correo para reclamos de derechos de autor (puede ser el mismo) */
  emailDerechosAutor: '',
  /** WhatsApp de soporte en formato internacional, solo dígitos. Ej: 593991234567 */
  whatsappSoporte: '',
  /** Dominio público de la app, sin barra final. Ej: https://app.fixflow.ec */
  sitioWeb: '',
  /** País cuya ley rige los documentos */
  pais: 'Ecuador',
} as const;

/** Versión vigente de cada documento (fecha de la última modificación). */
export const LEGAL_VERSIONS = {
  terminos: '2026-12-09',
  privacidad: '2026-12-09',
  cookies: '2026-12-09',
} as const;

/** Plazos de conservación declarados en la Política de Privacidad. */
export const RETENCION = {
  cuentaTrasBaja: '30 días',
  intentosLogin: '90 días',
  bitacoraAuditoria: '1 año',
  consultasPortal: '24 horas',
  contableTaller: '7 años (obligación tributaria del taller)',
} as const;

export const LEGAL_ROUTES = [
  { slug: 'aviso-legal', label: 'Aviso legal' },
  { slug: 'privacidad', label: 'Privacidad' },
  { slug: 'terminos', label: 'Términos' },
  { slug: 'cookies', label: 'Cookies' },
  { slug: 'reembolsos', label: 'Cancelación y reembolsos' },
  { slug: 'proveedores', label: 'Proveedores de datos' },
  { slug: 'derechos-de-autor', label: 'Derechos de autor' },
  { slug: 'licencias', label: 'Licencias' },
] as const;

export type LegalSlug = (typeof LEGAL_ROUTES)[number]['slug'];

export const whatsappLink = (texto?: string) =>
  LEGAL_INFO.whatsappSoporte
    ? `https://wa.me/${LEGAL_INFO.whatsappSoporte}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`
    : null;
