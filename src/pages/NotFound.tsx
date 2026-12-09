import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { LegalFooter } from '../components/legal/LegalFooter';

export const NotFound = () => {
  usePageMeta('Página no encontrada', 'La página que buscás no existe o fue movida.', true);

  return (
    <div className="min-h-screen bg-surface-50 flex flex-col dark:bg-gray-950">
      <main id="contenido" className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md text-center">
          <img src="/logo-isologo.webp" alt="" width={64} height={64} className="mx-auto h-16 w-16" />
          <p className="mt-6 text-sm font-semibold text-primary-700 dark:text-blue-400">Error 404</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-surface-900 dark:text-gray-100">
            No encontramos esta página
          </h1>
          <p className="mt-3 text-sm text-surface-600 dark:text-gray-300">
            Puede que el enlace esté mal escrito o que la página ya no exista. Si buscabas el estado de una
            reparación, usá el enlace que te envió el taller por WhatsApp.
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex h-11 items-center justify-center rounded-lg bg-surface-900 px-6 text-sm font-medium text-white hover:bg-surface-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
          >
            Ir al inicio
          </Link>
        </div>
      </main>
      <LegalFooter className="mx-auto w-full max-w-3xl px-6 pb-8" />
    </div>
  );
};
