import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, ShieldCheck, Trash2, Download, Undo2 } from 'lucide-react';
import { Card } from '../../../components/atoms/Card';
import { useAppContext } from '../../../store/AppContext';
import { useToast } from '../../../store/ToastContext';
import { LegalService, type Aceptacion, type SolicitudEliminacion } from '../../../services/LegalService';
import { LEGAL_INFO, RETENCION } from '../../../constants/legal';
import { openCookiePreferences } from '../../../lib/consent';

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('es-EC', { dateStyle: 'long', timeStyle: 'short' });

const CONFIRMACION = 'ELIMINAR';

export const PrivacyTab = ({ onGoToExport }: { onGoToExport?: () => void }) => {
  const { authUser } = useAppContext();
  const { showToast } = useToast();
  const isOwner = authUser?.role === 'owner';

  const [aceptacion, setAceptacion] = useState<Aceptacion | null>(null);
  const [solicitud, setSolicitud] = useState<SolicitudEliminacion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [confirmacion, setConfirmacion] = useState('');

  const cargar = useCallback(async () => {
    if (!authUser) return;
    setCargando(true);
    try {
      const a = await LegalService.ultimaAceptacion(authUser.id);
      setAceptacion(a === 'sin-migracion' ? null : a);
      if (isOwner) setSolicitud(await LegalService.solicitudPendiente());
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al cargar', 'error');
    } finally {
      setCargando(false);
    }
  }, [authUser, isOwner, showToast]);

  useEffect(() => { cargar(); }, [cargar]);

  const run = async (fn: () => Promise<void>, ok: string) => {
    setGuardando(true);
    try {
      await fn();
      showToast(ok, 'success');
      await cargar();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error inesperado', 'error');
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <div className="flex justify-center py-12" role="status">
        <Loader2 className="h-6 w-6 animate-spin text-surface-500" aria-hidden="true" />
        <span className="sr-only">Cargando…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <Card className="p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-surface-900 dark:text-gray-100">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" /> Tus consentimientos
        </h2>
        {aceptacion ? (
          <p className="mt-2 text-sm text-surface-600 dark:text-gray-300">
            Aceptaste los Términos (versión {aceptacion.terminos_version}) y la Política de privacidad
            (versión {aceptacion.privacidad_version}) el {fmt(aceptacion.created_at)}.
          </p>
        ) : (
          <p className="mt-2 text-sm text-surface-600 dark:text-gray-300">No hay un registro de aceptación disponible.</p>
        )}

        <div className="mt-4 flex flex-col gap-3 rounded-lg border border-surface-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-gray-700">
          <div>
            <p className="text-sm font-medium text-surface-900 dark:text-gray-100">Novedades y promociones</p>
            <p className="text-sm text-surface-600 dark:text-gray-300">
              {aceptacion?.marketing ? 'Aceptaste recibirlas.' : 'No las recibís.'}
            </p>
          </div>
          {aceptacion && (
            <button
              type="button"
              disabled={guardando}
              onClick={() => run(() => LegalService.aceptar(!aceptacion.marketing),
                aceptacion.marketing ? 'Te diste de baja de las comunicaciones comerciales' : 'Te suscribiste a las novedades')}
              className="h-10 shrink-0 rounded-lg border border-surface-300 px-4 text-sm font-medium text-surface-900 hover:bg-surface-50 disabled:opacity-60 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-800"
            >
              {aceptacion.marketing ? 'Darme de baja' : 'Suscribirme'}
            </button>
          )}
        </div>

        <p className="mt-4 text-sm text-surface-600 dark:text-gray-300">
          <button type="button" onClick={openCookiePreferences} className="font-medium text-primary-700 underline underline-offset-2 dark:text-blue-400">
            Cambiar preferencias de cookies
          </button>
          {' · '}
          <Link to="/legal/privacidad" className="font-medium text-primary-700 underline underline-offset-2 dark:text-blue-400">
            Política de privacidad
          </Link>
        </p>
      </Card>

      {isOwner ? (
        <>
          <Card className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-surface-900 dark:text-gray-100">
              <Download className="h-5 w-5" aria-hidden="true" /> Descargar los datos del taller
            </h2>
            <p className="mt-2 text-sm text-surface-600 dark:text-gray-300">
              Clientes, órdenes, transacciones y notas de venta en un archivo Excel.
            </p>
            {onGoToExport && (
              <button
                type="button"
                onClick={onGoToExport}
                className="mt-4 h-10 rounded-lg border border-surface-300 px-4 text-sm font-medium text-surface-900 hover:bg-surface-50 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-800"
              >
                Ir a Exportar datos
              </button>
            )}
          </Card>

          <Card className="p-5 sm:p-6 border-danger-100 dark:border-red-900/60">
            <h2 className="flex items-center gap-2 text-base font-semibold text-danger-700 dark:text-red-400">
              <Trash2 className="h-5 w-5" aria-hidden="true" /> Eliminar la cuenta del taller
            </h2>

            {solicitud ? (
              <>
                <p className="mt-2 text-sm text-surface-700 dark:text-gray-200">
                  Solicitaste la eliminación el {fmt(solicitud.created_at)}. La cuenta y todos sus datos se
                  eliminarán de forma definitiva a partir del <strong>{fmt(solicitud.eliminar_desde)}</strong>.
                  Hasta entonces podés seguir usando FixFlow, descargar tus datos o arrepentirte.
                </p>
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => run(() => LegalService.cancelarEliminacion(), 'Cancelaste la solicitud de eliminación')}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-surface-300 px-4 text-sm font-medium text-surface-900 hover:bg-surface-50 disabled:opacity-60 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-800"
                >
                  <Undo2 className="h-4 w-4" aria-hidden="true" /> Cancelar la solicitud
                </button>
              </>
            ) : (
              <form
                className="mt-2 space-y-4"
                onSubmit={e => {
                  e.preventDefault();
                  if (confirmacion !== CONFIRMACION) return;
                  run(async () => {
                    await LegalService.solicitarEliminacion(motivo);
                    setMotivo('');
                    setConfirmacion('');
                  }, 'Solicitud registrada');
                }}
              >
                <p className="text-sm text-surface-700 dark:text-gray-200">
                  Se eliminarán el taller, sus usuarios, clientes, órdenes, fotos y registros de caja. Tenés{' '}
                  {RETENCION.cuentaTrasBaja} para arrepentirte. También cancela la suscripción: no se renueva ni se
                  cobra nada más. <strong>Descargá antes tus datos</strong>: conservar los registros contables es
                  tu obligación tributaria.
                </p>
                <div>
                  <label htmlFor="motivo-baja" className="block text-sm font-medium text-surface-700 dark:text-gray-300">
                    Motivo (opcional)
                  </label>
                  <textarea
                    id="motivo-baja"
                    value={motivo}
                    onChange={e => setMotivo(e.target.value)}
                    maxLength={1000}
                    rows={2}
                    className="mt-1.5 block w-full rounded-lg border border-surface-300 bg-white px-3 py-2 text-sm text-surface-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label htmlFor="confirmar-baja" className="block text-sm font-medium text-surface-700 dark:text-gray-300">
                    Escribí <strong>{CONFIRMACION}</strong> para confirmar
                  </label>
                  <input
                    id="confirmar-baja"
                    value={confirmacion}
                    onChange={e => setConfirmacion(e.target.value.toUpperCase())}
                    autoComplete="off"
                    className="mt-1.5 block w-full max-w-xs rounded-lg border border-surface-300 bg-white px-3 py-2 text-sm text-surface-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                  />
                </div>
                <button
                  type="submit"
                  disabled={guardando || confirmacion !== CONFIRMACION}
                  className="h-10 rounded-lg bg-danger-600 px-4 text-sm font-medium text-white hover:bg-danger-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Solicitar eliminación
                </button>
              </form>
            )}
          </Card>
        </>
      ) : (
        <Card className="p-5 sm:p-6">
          <p className="text-sm text-surface-600 dark:text-gray-300">
            Para descargar o eliminar los datos del taller, pedíselo al dueño del taller.
            {LEGAL_INFO.emailPrivacidad && (
              <> Por tus datos personales también podés escribir a{' '}
                <a className="font-medium text-primary-700 underline dark:text-blue-400" href={`mailto:${LEGAL_INFO.emailPrivacidad}`}>
                  {LEGAL_INFO.emailPrivacidad}
                </a>.
              </>
            )}
          </p>
        </Card>
      )}
    </div>
  );
};
