import { Link } from 'react-router-dom';
import { LEGAL_INFO, LEGAL_ROUTES } from '../../constants/legal';
import { openCookiePreferences } from '../../lib/consent';
import { cn } from '../../lib/cn';

/** Enlaces legales + preferencias de cookies. Se muestra en todas las pantallas. */
export const LegalFooter = ({ className }: { className?: string }) => (
  <footer className={cn('text-xs text-surface-500 dark:text-gray-400 print:hidden', className)}>
    <nav aria-label="Información legal">
      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        {LEGAL_ROUTES.map(r => (
          <li key={r.slug}>
            <Link
              to={`/legal/${r.slug}`}
              className="underline-offset-2 hover:text-surface-900 hover:underline dark:hover:text-gray-100"
            >
              {r.label}
            </Link>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={openCookiePreferences}
            className="underline-offset-2 hover:text-surface-900 hover:underline dark:hover:text-gray-100"
          >
            Preferencias de cookies
          </button>
        </li>
      </ul>
    </nav>
    <p className="mt-3">
      © {new Date().getFullYear()} {LEGAL_INFO.titular || LEGAL_INFO.marca}
      {LEGAL_INFO.ruc && <> · RUC {LEGAL_INFO.ruc}</>}
      {LEGAL_INFO.emailContacto && (
        <>
          {' · '}
          <a href={`mailto:${LEGAL_INFO.emailContacto}`} className="hover:underline">
            {LEGAL_INFO.emailContacto}
          </a>
        </>
      )}
    </p>
  </footer>
);
