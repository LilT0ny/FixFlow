import { supabase } from '../lib/supabase';
import { LEGAL_VERSIONS } from '../constants/legal';

export interface Aceptacion {
  terminos_version: string;
  privacidad_version: string;
  marketing: boolean;
  created_at: string;
}

export interface SolicitudEliminacion {
  id: string;
  estado: 'pendiente' | 'cancelada' | 'completada';
  eliminar_desde: string;
  created_at: string;
  email_solicitante: string;
  motivo: string | null;
  tenant_id: string;
}

/** Error de PostgREST cuando la tabla todavía no existe (migración sin aplicar). */
const isMissingTable = (code?: string) => code === '42P01' || code === 'PGRST205';

export const LegalService = {
  /**
   * Última aceptación del usuario. Devuelve `'sin-migracion'` si la tabla
   * no existe todavía, para no dejar a todos afuera de la app si se publica
   * el frontend antes de aplicar la migración.
   */
  async ultimaAceptacion(userId: string): Promise<Aceptacion | null | 'sin-migracion'> {
    const { data, error } = await supabase
      .from('aceptaciones_legales')
      .select('terminos_version, privacidad_version, marketing, created_at')
      .eq('usuario_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      if (isMissingTable(error.code)) {
        console.error('[LegalService] Falta aplicar la migración v3_seguridad_y_cumplimiento');
        return 'sin-migracion';
      }
      throw new Error('No se pudo verificar la aceptación de los términos');
    }
    return data;
  },

  estaVigente(a: Aceptacion | null): boolean {
    return !!a
      && a.terminos_version === LEGAL_VERSIONS.terminos
      && a.privacidad_version === LEGAL_VERSIONS.privacidad;
  },

  /** Registra la aceptación (el servidor guarda usuario, fecha, IP y navegador). */
  async aceptar(marketing: boolean): Promise<void> {
    const { data, error } = await supabase.rpc('registrar_aceptacion_legal', {
      p_terminos_version: LEGAL_VERSIONS.terminos,
      p_privacidad_version: LEGAL_VERSIONS.privacidad,
      p_marketing: marketing,
    });
    if (error || !data?.ok) {
      throw new Error('No se pudo registrar la aceptación. Intentá de nuevo.');
    }
  },

  async solicitudPendiente(): Promise<SolicitudEliminacion | null> {
    const { data, error } = await supabase
      .from('solicitudes_eliminacion')
      .select('id, estado, eliminar_desde, created_at, email_solicitante, motivo, tenant_id')
      .eq('estado', 'pendiente')
      .maybeSingle();
    if (error) throw new Error('No se pudo consultar la solicitud de eliminación');
    return data as SolicitudEliminacion | null;
  },

  async solicitarEliminacion(motivo: string): Promise<void> {
    const { data, error } = await supabase.rpc('solicitar_eliminacion_cuenta', { p_motivo: motivo });
    if (error || !data?.ok) throw new Error('No se pudo registrar la solicitud. Intentá de nuevo.');
  },

  async cancelarEliminacion(): Promise<void> {
    const { data, error } = await supabase.rpc('cancelar_eliminacion_cuenta');
    if (error || !data?.ok) throw new Error('No se pudo cancelar la solicitud. Intentá de nuevo.');
  },

  /** Para el panel master: todas las solicitudes pendientes. */
  async solicitudesPendientes(): Promise<(SolicitudEliminacion & { tenants: { nombre_empresa: string } | null })[]> {
    const { data, error } = await supabase
      .from('solicitudes_eliminacion')
      .select('id, estado, eliminar_desde, created_at, email_solicitante, motivo, tenant_id, tenants(nombre_empresa)')
      .eq('estado', 'pendiente')
      .order('eliminar_desde', { ascending: true });
    if (error) {
      if (isMissingTable(error.code)) return [];
      throw new Error('No se pudieron cargar las solicitudes de eliminación');
    }
    return (data ?? []) as unknown as (SolicitudEliminacion & { tenants: { nombre_empresa: string } | null })[];
  },

  async marcarEliminacionCompletada(id: string): Promise<void> {
    const { error } = await supabase
      .from('solicitudes_eliminacion')
      .update({ estado: 'completada', resuelto_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw new Error('No se pudo actualizar la solicitud');
  },
};
