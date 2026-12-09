-- ════════════════════════════════════════════════════════════
-- FixFlow v3 — Seguridad y cumplimiento (2026-12-09)
--
--  1. CRÍTICO: un usuario autenticado podía editar su propia fila de
--     `usuarios` (rol, tenant_id, email...) y hacerse master. Se restringe
--     por columnas + trigger. Mismo problema en `tenants` (un owner podía
--     cambiarse el plan, el grupo o reactivar un taller suspendido).
--  2. Bloqueo por intentos fallidos de login: la función guardaba el
--     intento y luego hacía RAISE, lo que revertía la escritura → el
--     contador nunca subía y el bloqueo nunca se activaba.
--  3. Portal público /status: límite de intentos por número de orden
--     (antes se podía probar cédulas sin límite).
--  4. Registro de aceptación de Términos/Privacidad (quién, qué versión,
--     cuándo, IP, user agent) y consentimiento de marketing separado.
--  5. Solicitudes de eliminación de cuenta (30 días de gracia).
--  6. Retención: purga diaria de datos técnicos vencidos (pg_cron).
--  7. Storage: límites de tamaño/tipo y bucket `evidencias` PRIVADO
--     (la app guarda la ruta y muestra las fotos con URLs firmadas).
--
-- Todas las funciones nuevas que escriben NO hacen RAISE después de
-- escribir: devuelven el resultado como jsonb.
-- ════════════════════════════════════════════════════════════


-- ────────────────────────────────────────────────────────────
-- 1a. usuarios: solo se pueden actualizar columnas operativas
-- ────────────────────────────────────────────────────────────
revoke update on public.usuarios from anon, authenticated;
grant  update (nombre, activo, debe_cambiar_password) on public.usuarios to authenticated;

create or replace function public.fn_guard_usuarios_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rol    rol_usuario := app_rol();
  v_tenant uuid        := app_tenant_id();
  v_admin  boolean;
begin
  -- service_role (Edge Functions) y SQL directo no tienen auth.uid()
  if auth.uid() is null then
    return new;
  end if;

  -- coalesce: app_rol() es NULL para usuarios desactivados, y NULL en un
  -- IF NOT ... no dispara el raise.
  v_admin := coalesce(v_rol = 'master', false)
          or coalesce(v_rol = 'owner' and old.tenant_id = v_tenant, false);

  if new.rol is distinct from old.rol
     or new.tenant_id is distinct from old.tenant_id
     or new.id is distinct from old.id
     or new.email is distinct from old.email
     or new.created_at is distinct from old.created_at then
    raise exception 'No autorizado a modificar rol, taller o email del usuario'
      using errcode = '42501';
  end if;

  if new.activo is distinct from old.activo then
    if old.id = auth.uid() then
      raise exception 'No podés activar o desactivar tu propia cuenta' using errcode = '42501';
    end if;
    if not v_admin then
      raise exception 'No autorizado' using errcode = '42501';
    end if;
  end if;

  -- Cada uno apaga su propio flag al cambiar la contraseña; owner/master
  -- pueden forzar el cambio a otros.
  if new.debe_cambiar_password is distinct from old.debe_cambiar_password
     and old.id <> auth.uid() and not v_admin then
    raise exception 'No autorizado' using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_usuarios_update on public.usuarios;
create trigger trg_guard_usuarios_update
  before update on public.usuarios
  for each row execute function public.fn_guard_usuarios_update();


-- ────────────────────────────────────────────────────────────
-- 1b. tenants: el owner solo edita sus datos de empresa
-- ────────────────────────────────────────────────────────────
create or replace function public.fn_guard_tenants_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or app_rol() = 'master' then
    return new;
  end if;

  if new.plan       is distinct from old.plan
     or new.activo     is distinct from old.activo
     or new.grupo_id   is distinct from old.grupo_id
     or new.slug       is distinct from old.slug
     or new.email      is distinct from old.email
     or new.id         is distinct from old.id
     or new.created_at is distinct from old.created_at then
    raise exception 'Solo el administrador de FixFlow puede cambiar plan, estado, grupo, slug o email del taller'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_tenants_update on public.tenants;
create trigger trg_guard_tenants_update
  before update on public.tenants
  for each row execute function public.fn_guard_tenants_update();


-- ────────────────────────────────────────────────────────────
-- 2. Login: bloqueo por intentos que sí persiste
-- ────────────────────────────────────────────────────────────
alter table public.login_intentos
  add column if not exists actualizado_at timestamptz not null default now();

drop function if exists public.fn_record_login_attempt(text, boolean);

create function public.fn_record_login_attempt(p_email text, p_exito boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_max_intentos    constant int := 5;
  v_bloqueo_minutos constant int := 15;
  v_email           text := lower(trim(p_email));
  v_intentos        int;
begin
  if p_exito then
    -- Solo el propio usuario recién autenticado puede limpiar su contador
    -- (antes cualquiera podía resetear el contador de otro).
    delete from login_intentos
     where email = v_email
       and v_email = (select lower(email) from auth.users where id = auth.uid());
    return jsonb_build_object('ok', true);
  end if;

  insert into login_intentos (email, intentos, actualizado_at)
  values (v_email, 1, now())
  on conflict (email) do update
     set intentos = login_intentos.intentos + 1,
         actualizado_at = now()
  returning intentos into v_intentos;

  if v_intentos >= v_max_intentos then
    update login_intentos
       set bloqueado_hasta = now() + make_interval(mins => v_bloqueo_minutos),
           intentos = 0
     where email = v_email;
    return jsonb_build_object('ok', false, 'bloqueado', true, 'minutos', v_bloqueo_minutos);
  end if;

  return jsonb_build_object('ok', false, 'bloqueado', false,
                            'restantes', v_max_intentos - v_intentos);
end;
$$;

revoke execute on function public.fn_record_login_attempt(text, boolean) from public;
grant  execute on function public.fn_record_login_attempt(text, boolean) to anon, authenticated;


-- ────────────────────────────────────────────────────────────
-- 3. Portal público: límite de intentos por número de orden
-- ────────────────────────────────────────────────────────────
create table if not exists public.consulta_publica_intentos (
  numero_orden    text primary key,
  intentos        int not null default 0,
  bloqueado_hasta timestamptz,
  actualizado_at  timestamptz not null default now()
);
alter table public.consulta_publica_intentos enable row level security;
-- Sin policies: solo la función security definer de abajo la toca.

create or replace function public.consultar_orden_publica(p_numero text, p_cedula text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_max_intentos    constant int := 5;
  v_bloqueo_minutos constant int := 15;
  v_clave           text := left(coalesce(p_numero, ''), 40);
  v_hasta           timestamptz;
  v_intentos        int;
  v_res             jsonb;
begin
  select bloqueado_hasta into v_hasta
    from consulta_publica_intentos where numero_orden = v_clave;

  if v_hasta is not null and v_hasta > now() then
    return jsonb_build_object(
      'error', 'bloqueado',
      'minutos', greatest(1, ceil(extract(epoch from (v_hasta - now())) / 60)::int));
  end if;

  select jsonb_build_object(
    'numero_orden', o.numero_orden,
    'estado',       o.estado,
    'taller',       t.nombre_empresa,
    'dispositivo',  d.marca || ' ' || d.modelo,
    'creado',       o.created_at,
    'historial', (
      select jsonb_agg(jsonb_build_object('estado', h.estado_nuevo, 'fecha', h.created_at)
                       order by h.created_at)
      from historial_estado_orden h where h.orden_id = o.id
    )
  )
  into v_res
  from ordenes_servicio o
  join dispositivos d on d.id = o.dispositivo_id
  join clientes     c on c.id = d.cliente_id
  join tenants      t on t.id = o.tenant_id
  where o.numero_orden = p_numero
    and c.cedula = p_cedula
    and o.deleted_at is null
  limit 1;

  if v_res is not null then
    delete from consulta_publica_intentos where numero_orden = v_clave;
    return v_res;
  end if;

  insert into consulta_publica_intentos (numero_orden, intentos, actualizado_at)
  values (v_clave, 1, now())
  on conflict (numero_orden) do update
     set intentos = consulta_publica_intentos.intentos + 1,
         actualizado_at = now()
  returning intentos into v_intentos;

  if v_intentos >= v_max_intentos then
    update consulta_publica_intentos
       set bloqueado_hasta = now() + make_interval(mins => v_bloqueo_minutos),
           intentos = 0
     where numero_orden = v_clave;
  end if;

  return null;
end;
$$;

grant execute on function public.consultar_orden_publica(text, text) to anon, authenticated;


-- ────────────────────────────────────────────────────────────
-- 4. Aceptación de documentos legales (append-only)
-- ────────────────────────────────────────────────────────────
create table if not exists public.aceptaciones_legales (
  id                  bigint generated always as identity primary key,
  usuario_id          uuid references auth.users(id) on delete set null,
  email               text not null,          -- copia: la evidencia sobrevive al usuario
  tenant_id           uuid references public.tenants(id) on delete set null,
  terminos_version    text not null,
  privacidad_version  text not null,
  marketing           boolean not null default false,
  ip                  text,
  user_agent          text,
  created_at          timestamptz not null default now()
);
create index if not exists aceptaciones_legales_usuario_idx
  on public.aceptaciones_legales (usuario_id, created_at desc);

alter table public.aceptaciones_legales enable row level security;

drop policy if exists aceptaciones_select on public.aceptaciones_legales;
create policy aceptaciones_select on public.aceptaciones_legales for select
  using (usuario_id = auth.uid()
         or app_rol() = 'master'
         or (app_rol() = 'owner' and tenant_id = app_tenant_id()));
-- Sin policies de insert/update/delete: solo vía la función de abajo.

create or replace function public.registrar_aceptacion_legal(
  p_terminos_version   text,
  p_privacidad_version text,
  p_marketing          boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_headers json;
  v_email   text;
  v_tenant  uuid;
  v_fecha   timestamptz;
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'error', 'no_autenticado');
  end if;
  if coalesce(trim(p_terminos_version), '') = '' or coalesce(trim(p_privacidad_version), '') = '' then
    return jsonb_build_object('ok', false, 'error', 'version_invalida');
  end if;

  select u.email, u.tenant_id into v_email, v_tenant
    from usuarios u where u.id = auth.uid() and u.activo;
  if v_email is null then
    return jsonb_build_object('ok', false, 'error', 'usuario_inactivo');
  end if;

  begin
    v_headers := current_setting('request.headers', true)::json;
  exception when others then
    v_headers := null;
  end;

  insert into aceptaciones_legales
    (usuario_id, email, tenant_id, terminos_version, privacidad_version, marketing, ip, user_agent)
  values (
    auth.uid(), v_email, v_tenant,
    left(p_terminos_version, 40), left(p_privacidad_version, 40), coalesce(p_marketing, false),
    left(trim(split_part(coalesce(v_headers->>'x-forwarded-for', v_headers->>'x-real-ip', ''), ',', 1)), 64),
    left(v_headers->>'user-agent', 400)
  )
  returning created_at into v_fecha;

  return jsonb_build_object('ok', true, 'fecha', v_fecha);
end;
$$;

revoke execute on function public.registrar_aceptacion_legal(text, text, boolean) from public, anon;
grant  execute on function public.registrar_aceptacion_legal(text, text, boolean) to authenticated;


-- ────────────────────────────────────────────────────────────
-- 5. Solicitudes de eliminación de cuenta del taller
-- ────────────────────────────────────────────────────────────
create table if not exists public.solicitudes_eliminacion (
  id                 uuid primary key default gen_random_uuid(),
  tenant_id          uuid not null references public.tenants(id) on delete cascade,
  solicitado_por     uuid references auth.users(id) on delete set null,
  email_solicitante  text not null,
  motivo             text,
  estado             text not null default 'pendiente'
                     check (estado in ('pendiente', 'cancelada', 'completada')),
  eliminar_desde     timestamptz not null default now() + interval '30 days',
  created_at         timestamptz not null default now(),
  resuelto_at        timestamptz
);
create unique index if not exists solicitudes_eliminacion_una_pendiente
  on public.solicitudes_eliminacion (tenant_id) where estado = 'pendiente';

alter table public.solicitudes_eliminacion enable row level security;

drop policy if exists solicitudes_select on public.solicitudes_eliminacion;
create policy solicitudes_select on public.solicitudes_eliminacion for select
  using (app_rol() = 'master' or (app_rol() = 'owner' and tenant_id = app_tenant_id()));

drop policy if exists solicitudes_update_master on public.solicitudes_eliminacion;
create policy solicitudes_update_master on public.solicitudes_eliminacion for update
  using (app_rol() = 'master');

create or replace function public.solicitar_eliminacion_cuenta(p_motivo text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant uuid := app_tenant_id();
  v_email  text;
  v_row    solicitudes_eliminacion;
begin
  if app_rol() is distinct from 'owner' or v_tenant is null then
    return jsonb_build_object('ok', false, 'error', 'solo_owner');
  end if;

  select * into v_row from solicitudes_eliminacion
   where tenant_id = v_tenant and estado = 'pendiente';
  if found then
    return jsonb_build_object('ok', true, 'id', v_row.id, 'eliminar_desde', v_row.eliminar_desde);
  end if;

  select email into v_email from usuarios where id = auth.uid();

  insert into solicitudes_eliminacion (tenant_id, solicitado_por, email_solicitante, motivo)
  values (v_tenant, auth.uid(), v_email, left(nullif(trim(p_motivo), ''), 1000))
  returning * into v_row;

  return jsonb_build_object('ok', true, 'id', v_row.id, 'eliminar_desde', v_row.eliminar_desde);
end;
$$;

create or replace function public.cancelar_eliminacion_cuenta()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if app_rol() is distinct from 'owner' or app_tenant_id() is null then
    return jsonb_build_object('ok', false, 'error', 'solo_owner');
  end if;

  update solicitudes_eliminacion
     set estado = 'cancelada', resuelto_at = now()
   where tenant_id = app_tenant_id() and estado = 'pendiente';

  return jsonb_build_object('ok', true);
end;
$$;

revoke execute on function public.solicitar_eliminacion_cuenta(text) from public, anon;
revoke execute on function public.cancelar_eliminacion_cuenta()      from public, anon;
grant  execute on function public.solicitar_eliminacion_cuenta(text) to authenticated;
grant  execute on function public.cancelar_eliminacion_cuenta()      to authenticated;


-- ────────────────────────────────────────────────────────────
-- 6. Retención de datos técnicos (ver /legal/privacidad)
--    - login_intentos: 90 días sin actividad
--    - consulta_publica_intentos: 1 día sin actividad
--    - bitacora_auditoria: 1 año
--    Los datos operativos del taller NO se purgan acá: se conservan
--    mientras la cuenta esté activa y se eliminan a mano al completar
--    una solicitud de eliminación (30 días después).
-- ────────────────────────────────────────────────────────────
create or replace function public.fn_purgar_datos_vencidos()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_login     int;
  v_consultas int;
  v_auditoria int;
begin
  delete from login_intentos
   where actualizado_at < now() - interval '90 days'
     and (bloqueado_hasta is null or bloqueado_hasta < now());
  get diagnostics v_login = row_count;

  delete from consulta_publica_intentos
   where actualizado_at < now() - interval '1 day'
     and (bloqueado_hasta is null or bloqueado_hasta < now());
  get diagnostics v_consultas = row_count;

  delete from bitacora_auditoria
   where created_at < now() - interval '1 year';
  get diagnostics v_auditoria = row_count;

  return jsonb_build_object('login_intentos', v_login,
                            'consulta_publica_intentos', v_consultas,
                            'bitacora_auditoria', v_auditoria);
end;
$$;

revoke execute on function public.fn_purgar_datos_vencidos() from public, anon, authenticated;

create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;

select cron.unschedule(jobid) from cron.job where jobname = 'fixflow-purga-diaria';
select cron.schedule('fixflow-purga-diaria', '30 7 * * *', 'select public.fn_purgar_datos_vencidos()');


-- ────────────────────────────────────────────────────────────
-- 7. Storage: solo imágenes y con tamaño máximo.
--    (Las fotos se comprimen en el navegador a ~200–400 KB; el límite
--    es una red de seguridad del lado del servidor.)
--    `evidencias` pasa a privado: las fotos pueden mostrar datos
--    personales. Lectura solo con la policy `evidencias_select` (carpeta
--    del propio taller) vía URLs firmadas. `logos` sigue público: es la
--    marca del taller y se imprime en comprobantes.
-- ────────────────────────────────────────────────────────────
update storage.buckets
   set public = false,
       file_size_limit = 10 * 1024 * 1024,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
 where id = 'evidencias';

update storage.buckets
   set file_size_limit = 2 * 1024 * 1024,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
 where id = 'logos';
