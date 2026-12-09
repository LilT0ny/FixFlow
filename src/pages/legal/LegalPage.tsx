import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { LEGAL_ROUTES, type LegalSlug } from '../../constants/legal';
import { LegalFooter } from '../../components/legal/LegalFooter';
import { usePageMeta } from '../../hooks/usePageMeta';
import { NotFound } from '../NotFound';
import { LEGAL_DOCS } from './content';

export const LegalPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const doc = slug && slug in LEGAL_DOCS ? LEGAL_DOCS[slug as LegalSlug] : null;
  const label = LEGAL_ROUTES.find(r => r.slug === slug)?.label;

  usePageMeta(doc ? doc.title : 'Página no encontrada', doc?.description);
  useEffect(() => { window.scrollTo(0, 0); }, [slug]);

  if (!doc) return <NotFound />;

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-gray-950">
      <header className="border-b border-surface-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/login" className="flex items-center gap-2.5" aria-label="FixFlow, ir al inicio de sesión">
            <img src="/logo-isologo.webp" alt="" width={32} height={32} className="h-8 w-8" />
            <span className="text-base font-semibold tracking-tight text-surface-900 dark:text-gray-100">FixFlow</span>
          </Link>
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? window.history.back() : (window.location.href = '/login'))}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-surface-600 hover:bg-surface-100 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver
          </button>
        </div>
      </header>

      <main id="contenido" className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-xs font-medium uppercase tracking-wider text-surface-500 dark:text-gray-400">{label}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-surface-900 sm:text-3xl dark:text-gray-100">
          {doc.title}
        </h1>
        <p className="mt-2 text-sm text-surface-500 dark:text-gray-400">Última actualización: {doc.updated}</p>

        <article className="legal-prose mt-8 rounded-xl border border-surface-200 bg-white p-5 sm:p-8 dark:border-gray-800 dark:bg-gray-900">
          {doc.body}
        </article>
      </main>

      <LegalFooter className="mx-auto max-w-3xl px-4 pb-10 sm:px-6" />
    </div>
  );
};
