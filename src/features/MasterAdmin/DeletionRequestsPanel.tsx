import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { LegalService, type SolicitudEliminacion } from '../../services/LegalService';
import { useToast } from '../../store/ToastContext';

type Row = SolicitudEliminacion & { tenants: { nombre_empresa: string } | null };

const fmt = (iso: string) => new Date(iso).toLocaleDateString('es-EC', { dateStyle: 'medium' });

/**
 * Solicitudes de eliminación pendientes. La eliminación de datos es manual
 * (a propósito: irreversible). Al vencer el plazo, el master exporta si el
 * taller lo pidió, borra el tenant y marca la solicitud como completada.
 */
export const DeletionRequestsPanel = () => {
  const { showToast } = useToast();
  const [rows, setRows] = useState<Row[]>([]);

  const load = useCallback(() => {
    LegalService.solicitudesPendientes().then(setRows).catch(err => showToast(err.message, 'error'));
  }, [showToast]);

  useEffect(load, [load]);

  if (rows.length === 0) return null;

  const completar = async (id: string) => {
    try {
      await LegalService.marcarEliminacionCompletada(id);
      showToast('Solicitud marcada como completada', 'success');
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error', 'error');
    }
  };

  return (
    <section
      aria-labelledby="titulo-eliminaciones"
      className="rounded-xl border border-amber-200 bg-amber-50 p-4 sm:p-5 dark:border-amber-900 dark:bg-amber-950/40"
    >
      <h2 id="titulo-eliminaciones" className="flex items-center gap-2 text-sm font-semibold text-amber-900 dark:text-amber-200">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        Solicitudes de eliminación de cuenta ({rows.length})
      </h2>
      <ul className="mt-3 space-y-2">
        {rows.map(r => {
          const vencida = new Date(r.eliminar_desde) <= new Date();
          return (
            <li key={r.id} className="flex flex-col gap-2 rounded-lg bg-white p-3 text-sm sm:flex-row sm:items-center sm:justify-between dark:bg-gray-900">
              <div className="text-surface-700 dark:text-gray-200">
                <strong className="text-surface-900 dark:text-gray-100">{r.tenants?.nombre_empresa ?? r.tenant_id}</strong>
                {' · '}pedida por {r.email_solicitante} el {fmt(r.created_at)}
                {' · '}
                <span className={vencida ? 'font-semibold text-danger-700 dark:text-red-400' : ''}>
                  {vencida ? 'plazo vencido: eliminar' : `eliminar desde ${fmt(r.eliminar_desde)}`}
                </span>
                {r.motivo && <p className="mt-1 text-surface-600 dark:text-gray-400">Motivo: {r.motivo}</p>}
              </div>
              <button
                type="button"
                onClick={() => completar(r.id)}
                disabled={!vencida}
                title={vencida ? undefined : 'Disponible cuando venza el plazo de 30 días'}
                className="h-9 shrink-0 rounded-lg border border-surface-300 px-3 text-xs font-medium text-surface-900 hover:bg-surface-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-100"
              >
                Marcar como eliminada
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-amber-900 dark:text-amber-200">
        Antes de marcarla: borrá el taller y sus datos (base de datos y fotos en Storage). Ver docs/cumplimiento.md.
      </p>
    </section>
  );
};
