import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { LegalService } from '../../services/LegalService';
import { LEGAL_VERSIONS } from '../../constants/legal';
import { LegalFooter } from './LegalFooter';

type Estado = 'cargando' | 'aceptado' | 'pendiente' | 'error';

/**
 * Antes de usar la app, cada usuario acepta la versión vigente de los
 * Términos y la Política de privacidad. Las casillas arrancan sin marcar,
 * y el consentimiento de marketing es aparte y opcional. El servidor
 * registra quién aceptó, qué versión, cuándo, desde qué IP y con qué navegador.
 */
export const LegalConsentGate = ({
  userId,
  onLogout,
  children,
}: {
  userId: string;
  onLogout: () => void;
  children: ReactNode;
}) => {
  const [estado, setEstado] = useState<Estado>('cargando');
  const [esActualizacion, setEsActualizacion] = useState(false);
  const [acepta, setAcepta] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const verificar = useCallback(async () => {
    setEstado('cargando');
    try {
      const ultima = await LegalService.ultimaAceptacion(userId);
      if (ultima === 'sin-migracion') return setEstado('aceptado');
      setEsActualizacion(!!ultima);
      setMarketing(ultima?.marketing ?? false);
      setEstado(LegalService.estaVigente(ultima) ? 'aceptado' : 'pendiente');
    } catch {
      setEstado('error');
    }
  }, [userId]);

  useEffect(() => { verificar(); }, [verificar]);

  useEffect(() => {
    if (estado !== 'pendiente') return;
    document.title = 'Aceptar términos · FixFlow';
    return () => { document.title = 'FixFlow'; };
  }, [estado]);

  if (estado === 'aceptado') return <>{children}</>;

  if (estado === 'cargando') {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status" aria-live="polite">
        <Loader2 className="h-6 w-6 animate-spin text-surface-500" aria-hidden="true" />
        <span className="sr-only">Cargando…</span>
      </div>
    );
  }

  if (estado === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div>
          <p className="font-semibold text-surface-900 dark:text-gray-100">No pudimos verificar tu sesión</p>
          <p className="mt-1 text-sm text-surface-600 dark:text-gray-300">Revisá tu conexión e intentá de nuevo.</p>
          <div className="mt-4 flex justify-center gap-3">
            <button onClick={verificar} className="h-10 rounded-lg bg-surface-900 px-5 text-sm font-medium text-white dark:bg-gray-100 dark:text-gray-900">
              Reintentar
            </button>
            <button onClick={onLogout} className="h-10 rounded-lg border border-surface-300 px-5 text-sm font-medium text-surface-900 dark:border-gray-600 dark:text-gray-100">
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acepta) return;
    setEnviando(true);
    setError('');
    try {
      await LegalService.aceptar(marketing);
      setEstado('aceptado');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-50 flex flex-col dark:bg-gray-950">
      <main id="contenido" className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <form
          onSubmit={enviar}
          className="w-full max-w-lg rounded-xl border border-surface-200 bg-white p-6 sm:p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          aria-labelledby="titulo-consentimiento"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-700 dark:bg-blue-950 dark:text-blue-300">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 id="titulo-consentimiento" className="mt-4 text-xl font-semibold tracking-tight text-surface-900 dark:text-gray-100">
            {esActualizacion ? 'Actualizamos nuestros términos' : 'Antes de empezar'}
          </h1>
          <p className="mt-2 text-sm text-surface-600 dark:text-gray-300">
            {esActualizacion
              ? `Cambiamos los Términos y condiciones o la Política de privacidad (versión del ${LEGAL_VERSIONS.terminos}). Leelos y aceptalos para seguir usando FixFlow.`
              : 'Para usar FixFlow necesitamos que leas y aceptes los documentos que regulan el servicio y el tratamiento de datos.'}
          </p>

          <ul className="mt-4 space-y-1 text-sm">
            <li><Link to="/legal/terminos" target="_blank" rel="noopener" className="font-medium text-primary-700 underline underline-offset-2 dark:text-blue-400">Términos y condiciones</Link> <span className="text-surface-500 dark:text-gray-400">(se abre en otra pestaña)</span></li>
            <li><Link to="/legal/privacidad" target="_blank" rel="noopener" className="font-medium text-primary-700 underline underline-offset-2 dark:text-blue-400">Política de privacidad</Link> <span className="text-surface-500 dark:text-gray-400">(se abre en otra pestaña)</span></li>
          </ul>

          <fieldset className="mt-6 space-y-4">
            <legend className="sr-only">Consentimientos</legend>
            <label className="flex items-start gap-3 text-sm text-surface-800 dark:text-gray-200">
              <input
                type="checkbox"
                checked={acepta}
                onChange={e => setAcepta(e.target.checked)}
                required
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-surface-400 accent-primary-600"
              />
              <span>
                <strong>Leí y acepto</strong> los Términos y condiciones y la Política de privacidad.{' '}
                <span className="text-surface-500 dark:text-gray-400">(Obligatorio)</span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm text-surface-800 dark:text-gray-200">
              <input
                type="checkbox"
                checked={marketing}
                onChange={e => setMarketing(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-surface-400 accent-primary-600"
              />
              <span>
                Quiero recibir novedades y promociones de FixFlow por correo o WhatsApp.{' '}
                <span className="text-surface-500 dark:text-gray-400">(Opcional, podés darte de baja cuando quieras)</span>
              </span>
            </label>
          </fieldset>

          {error && (
            <p role="alert" className="mt-4 flex items-center gap-2 rounded-lg border border-danger-100 bg-danger-50 p-3 text-sm text-danger-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" /> {error}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onLogout}
              className="h-11 rounded-lg border border-surface-300 px-5 text-sm font-medium text-surface-900 hover:bg-surface-50 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-800"
            >
              No acepto, salir
            </button>
            <button
              type="submit"
              disabled={!acepta || enviando}
              className="flex h-11 items-center justify-center gap-2 rounded-lg bg-surface-900 px-6 text-sm font-medium text-white hover:bg-surface-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
            >
              {enviando && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Continuar
            </button>
          </div>
        </form>
      </main>
      <LegalFooter className="mx-auto w-full max-w-lg px-4 pb-8" />
    </div>
  );
};
