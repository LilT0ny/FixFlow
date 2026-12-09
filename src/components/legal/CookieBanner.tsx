import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Analytics, type BeforeSendEvent } from '@vercel/analytics/react';
import { onOpenCookiePreferences, setConsent, useConsent } from '../../lib/consent';

/**
 * Banner de cookies. "Rechazar" y "Aceptar" tienen el mismo peso visual
 * (sin patrones engañosos) y el banner no bloquea el uso de la app.
 * Las cookies técnicas (sesión, tema) no dependen de esta decisión.
 */
export const CookieBanner = () => {
  const consent = useConsent();
  const [forcedOpen, setForcedOpen] = useState(false);

  useEffect(() => onOpenCookiePreferences(() => setForcedOpen(true)), []);

  if (consent && !forcedOpen) return null;

  const decide = (analitica: boolean) => {
    setConsent(analitica);
    setForcedOpen(false);
  };

  return (
    <section
      role="region"
      aria-label="Preferencias de cookies"
      className="fixed inset-x-0 bottom-0 z-[300] p-3 sm:p-4 print:hidden"
    >
      <div className="mx-auto max-w-3xl rounded-xl border border-surface-200 bg-white p-4 sm:p-5 shadow-lg dark:border-gray-700 dark:bg-gray-900">
        <p className="text-sm text-surface-700 dark:text-gray-300">
          Usamos almacenamiento técnico necesario para que inicies sesión y recordemos tus preferencias.
          Con tu permiso, también medimos visitas de forma anónima con Vercel Analytics (sin cookies
          publicitarias) para mejorar FixFlow. Podés cambiar tu decisión cuando quieras desde
          “Preferencias de cookies” al pie de cada página.{' '}
          <Link to="/legal/cookies" className="font-medium text-primary-700 underline underline-offset-2 dark:text-blue-400">
            Más información
          </Link>
        </p>
        {consent && (
          <p className="mt-2 text-xs text-surface-500 dark:text-gray-400">
            Decisión actual: analítica {consent.analitica ? 'aceptada' : 'rechazada'}.
          </p>
        )}
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => decide(false)}
            className="h-10 rounded-lg border border-surface-300 px-5 text-sm font-medium text-surface-900 hover:bg-surface-50 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-800"
          >
            Rechazar analítica
          </button>
          <button
            type="button"
            onClick={() => decide(true)}
            className="h-10 rounded-lg border border-surface-300 px-5 text-sm font-medium text-surface-900 hover:bg-surface-50 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-800"
          >
            Aceptar analítica
          </button>
        </div>
      </div>
    </section>
  );
};

/** Quita datos de la URL que identifican a una persona antes de enviarla. */
function redact(event: BeforeSendEvent): BeforeSendEvent {
  const url = new URL(event.url);
  url.search = '';
  url.hash = '';
  url.pathname = url.pathname.replace(/^\/status\/[^/]+/, '/status/[orden]');
  return { ...event, url: url.toString() };
}

/** Vercel Analytics solo se monta si el usuario aceptó explícitamente. */
export const ConsentedAnalytics = () => {
  const consent = useConsent();
  if (!consent?.analitica) return null;
  return <Analytics beforeSend={redact} />;
};
