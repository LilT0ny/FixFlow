import { useEffect } from 'react';

const DEFAULT_DESCRIPTION =
  'FixFlow: sistema de gestión para talleres de reparación. Ingreso de equipos, seguimiento de órdenes, avisos por WhatsApp, caja y reportes.';

/**
 * Título y meta descripción por pantalla (la app es una SPA: un solo index.html).
 * `noindex`: para la 404. Vercel responde 200 a cualquier ruta de la SPA, así que
 * sin esta etiqueta Google podría indexar URLs inexistentes ("soft 404").
 */
export function usePageMeta(title: string, description: string = DEFAULT_DESCRIPTION, noindex = false) {
  useEffect(() => {
    document.title = title ? `${title} · FixFlow` : 'FixFlow';
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = description;
    // Al salir de la pantalla se restauran los valores por defecto: las
    // pantallas internas no definen título propio y si no heredarían, por
    // ejemplo, "Iniciar sesión".
    return () => {
      document.title = 'FixFlow';
      meta!.content = DEFAULT_DESCRIPTION;
    };
  }, [title, description]);

  useEffect(() => {
    if (!noindex) return;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.appendChild(robots);
    return () => robots.remove();
  }, [noindex]);
}
