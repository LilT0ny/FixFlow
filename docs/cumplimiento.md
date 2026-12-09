# FixFlow — Cumplimiento legal, privacidad y calidad web

**Fecha:** 2026-12-09 · **Rama:** `feat/cumplimiento-legal`

Estado de cada punto pedido. ✅ hecho en código · ⏳ falta una acción tuya · ➖ no aplica (con el motivo).

> Los textos legales de `/legal/*` **no son asesoría legal**. Están redactados a partir de
> `docs/terminos-y-condiciones.md` y de lo que el sistema hace realmente. Antes de
> considerarlos definitivos, que los revise un abogado ecuatoriano (LOPDP).

---

## 1. Lo que tenés que hacer vos

| # | Acción | Dónde |
|---|---|---|
| 1 | **Completar los datos legales** (titular, RUC, domicilio, correos, WhatsApp, dominio). Mientras estén vacíos, las páginas muestran "pendiente de completar". | `src/constants/legal.ts` |
| 2 | **Aplicar la migración** `20261209000000_v3_seguridad_y_cumplimiento.sql` **antes** de publicar el frontend (ver §4). | Supabase |
| 3 | Definir `VITE_SITE_URL` (ej. `https://app.tudominio.com`) en Vercel → Settings → Environment Variables. Sin ella no se genera `sitemap.xml` ni la URL canónica. | Vercel |
| 4 | Activar **Web Analytics** en el proyecto de Vercel (Analytics → Enable). El código ya lo carga solo con consentimiento. | Vercel |
| 5 | **Firmar los acuerdos de tratamiento de datos (DPA)**: Supabase (Dashboard → Organization → Legal Documents) y Vercel (vercel.com/legal/dpa). | Proveedores |
| 6 | Si configuraste un **SMTP propio** en Supabase Auth (Resend, SendGrid…), agregarlo a `/legal/proveedores` (`src/pages/legal/content.tsx`). | Código |
| 7 | **Ficha de Google Business Profile**: se crea en business.google.com con tus datos reales; requiere verificación de Google. | Google |
| 8 | Revisión de los textos por un **abogado ecuatoriano** (LOPDP, responsabilidad, jurisdicción). | — |

---

## 2. Checklist pedido

### Legal y privacidad
| Punto | Estado | Detalle |
|---|---|---|
| Aviso legal | ✅ | `/legal/aviso-legal` |
| Política de privacidad | ✅ | `/legal/privacidad` (LOPDP: roles responsable/encargado, datos, bases, plazos, derechos, menores, seguridad) |
| Términos y condiciones | ✅ | `/legal/terminos` (basado en el borrador de `docs/`) |
| Aviso / banner de cookies | ✅ | `CookieBanner`: "Aceptar" y "Rechazar" con el mismo peso, reabrible desde el pie |
| Bloquear rastreadores hasta aceptar | ✅ | `ConsentedAnalytics` no monta Vercel Analytics sin `analitica: true` |
| Política de reembolso | ✅ | `/legal/reembolsos` |
| Cancelar tan fácil como suscribirse | ✅ | Mismo canal (WhatsApp/correo) + botón en Configuración → Privacidad y datos |
| Avisar la renovación automática | ✅ | En Términos §3 y en Reembolsos |
| Quitar cargos ocultos | ✅ | Términos §3: sin alta ni permanencia; extras solo cotizados por escrito |
| Casilla sin marcar para aceptar términos | ✅ | `LegalConsentGate`: obligatoria para usar la app, arranca desmarcada |
| Registrar quién aceptó y cuándo | ✅ | Tabla `aceptaciones_legales` (usuario, email, taller, versiones, fecha, IP, navegador), append-only |
| Permiso aparte para marketing | ✅ | Segunda casilla, opcional y desmarcada; revocable en Configuración |
| Enlace de baja en correos | ✅ / ➖ | FixFlow hoy no envía correos comerciales (solo los técnicos de Supabase Auth). Baja disponible en Configuración; la política obliga a incluir enlace de baja si algún día se envían. |
| Definir cuánto tiempo se guardan los datos | ✅ | Tabla en Privacidad §4 + purga diaria automática (`fn_purgar_datos_vencidos`, pg_cron) |
| Descargar y borrar los datos | ✅ | Descargar: Configuración → Exportar (ya existía). Borrar: solicitud con 30 días de gracia; el master la ve en su panel |
| Publicar qué proveedores procesan datos | ✅ | `/legal/proveedores` (Supabase us-west-2, Vercel) |
| Firmar acuerdo de datos con proveedores | ⏳ | Acción tuya (§1.5) |
| Datos de contacto de la empresa | ✅ / ⏳ | En aviso legal y pie de todas las páginas; **completar** `src/constants/legal.ts` |
| Pedir permiso a los padres para datos de menores | ✅ | Privacidad §7: cuentas solo para mayores de 18; el taller registra al representante legal |
| No entrenar IA con datos de usuarios | ✅ | Declarado en Privacidad §3 y Términos §5. El código no usa IA. |
| Etiquetar contenido hecho con IA | ➖ | No hay contenido generado con IA. Declarado en el aviso legal. |
| No presumir SOC 2 | ✅ | El aviso legal dice explícitamente que **no** hay SOC 2 ni ISO 27001 |
| Disponibilidad realista | ✅ | Términos §6: sin SLA, "mejor esfuerzo" |
| Quitar promesas que no se pueden probar | ✅ | Revisados login, portal y textos legales: solo describen funciones que existen; sin SLA ni certificaciones |
| Canal de reclamos de derechos de autor | ✅ | `/legal/derechos-de-autor` |
| No usar logos de clientes sin permiso | ➖ | La app no muestra logos de clientes con fines promocionales (cada taller ve solo el suyo) |
| Quitar cuentas regresivas falsas / reseñas falsas / patrones engañosos | ➖ / ✅ | No había ninguno. El banner de cookies y la baja se diseñaron sin patrones engañosos |
| No pedir datos que no se necesitan | ✅ | Formulario de ingreso: obligatorios solo documento, nombre y teléfono (necesarios para portal y WhatsApp); email y dirección opcionales |
| Verificar licencias de imágenes, fuentes y código | ✅ | §6 |
| Cumplir licencias open source | ✅ | `public/licencias-terceros.txt` se genera en cada build + página `/legal/licencias` |
| Auditar SDKs, analítica y rastreo | ✅ | §7 |

### Técnico / SEO / accesibilidad
| Punto | Estado | Detalle |
|---|---|---|
| Forzar HTTPS | ✅ | Vercel redirige HTTP→HTTPS siempre; además HSTS 2 años en `vercel.json` |
| Meta títulos y descripciones | ✅ | `index.html` + `usePageMeta` por pantalla |
| Datos estructurados | ✅ | JSON-LD `SoftwareApplication` (sin valoraciones ni reseñas inventadas) |
| Sitemap y robots.txt | ✅ / ⏳ | Generados en el build; sitemap requiere `VITE_SITE_URL` |
| Ficha de Google | ⏳ | Acción tuya |
| Favicon | ✅ | PNG 32/192/512, apple-touch-icon, `site.webmanifest`, imagen para compartir 1200×630 |
| Texto alternativo en imágenes | ✅ | Logos, fotos de evidencia; imágenes decorativas con `alt=""` e iconos con `aria-hidden` |
| Imágenes comprimidas | ✅ | Logos 830 KB → 16 KB c/u. Fotos de evidencia se reducen a 1600 px JPEG antes de subir; logo del taller a 512 px WebP |
| Velocidad de carga | ✅ | JS inicial 2,09 MB → 0,51 MB (590 → 153 KB gzip); carga diferida por pantalla; Excel y gráficos solo cuando se usan; fuente propia; caché inmutable de assets |
| Contraste de colores | ✅ | Textos grises claros (2,6:1) → tonos que cumplen WCAG AA 4,5:1, en modo claro y oscuro |
| Navegación con teclado | ✅ | Enlace "Saltar al contenido", foco visible global, foco atrapado/restaurado en modales, botones de solo icono con `aria-label`, menú móvil `inert` al cerrarse, botón mostrar contraseña accesible |
| Se ve bien en el móvil | ✅ | Páginas nuevas probadas a 375 px; la app ya era responsive |
| Página 404 personalizada | ✅ | `NotFound` (antes las rutas inválidas quedaban en blanco). Lleva `<meta name="robots" content="noindex">` porque Vercel responde 200 a toda ruta de la SPA: así Google no indexa URLs inexistentes |
| Enlaces rotos | ✅ | `/master` sin subruta quedaba vacío → redirige a `/master/dashboard`; `/privacidad` y `/terminos` redirigen a `/legal/*` |
| Formularios protegidos contra spam | ✅ | Login: bloqueo tras 5 intentos (**estaba roto**, ver §3). Portal público: 5 intentos / 15 min por orden. No hay formularios públicos de contacto ni registro. |
| Botón de WhatsApp visible | ➖ | Es para una web de ventas; FixFlow no tiene landing pública. El WhatsApp de soporte aparece en las páginas legales al completarlo |
| Analítica instalada | ✅ | Vercel Analytics, con consentimiento, sin cookies, con los números de orden quitados de las URLs |
| Una sola llamada a la acción | ✅ | Login: "Ingresar". Portal: "Consultar". 404: "Ir al inicio" |

---

## 3. Fallos de seguridad encontrados y corregidos

1. **Escalada de privilegios (crítico).** La política `usuarios_update` dejaba a cualquier
   usuario autenticado editar su propia fila completa: un empleado podía hacer
   `update usuarios set rol='master'` y ver **todos** los talleres. Ahora solo se pueden
   actualizar `nombre`, `activo` y `debe_cambiar_password`, y un trigger valida quién cambia qué.
2. **Tenants.** Un owner podía cambiarse el `plan`, el `grupo_id` o reactivar su taller
   suspendido. Ahora solo el master puede cambiar esos campos.
3. **Bloqueo de login inoperante.** `fn_record_login_attempt` hacía `RAISE` después de
   guardar el intento, lo que revertía la escritura: el contador nunca subía (verificado en
   producción). Además, cualquiera podía resetear el contador de otro. Ahora devuelve jsonb y
   solo el propio usuario autenticado puede limpiar su contador.
4. **Portal público sin límite.** Se podían probar cédulas sin límite para un número de orden.

## 4. Despliegue

1. Revisar y aplicar la migración en Supabase (SQL Editor o `supabase db push`).
2. Publicar el frontend.

El frontend tolera la migración sin aplicar (no bloquea a nadie si la tabla de
aceptaciones no existe), pero sin ella **no** se registran aceptaciones ni rigen las
correcciones de seguridad.

Al completar una solicitud de eliminación (pasados 30 días), el master debe borrar los
datos del taller (filas del tenant y carpeta `{tenant_id}/` en Storage) y luego pulsar
"Marcar como eliminada".

## 5. Storage: fotos de evidencia privadas

Antes el bucket `evidencias` era **público**: quien tuviera la URL exacta de una foto
podía verla sin iniciar sesión, y las fotos pueden mostrar datos personales.

Ahora:
- La migración vuelve **privado** el bucket `evidencias`. Solo se puede leer con la
  policy `evidencias_select` (carpeta del propio taller).
- La app guarda la **ruta** del archivo (`{tenant_id}/...`) en `fotos_evidencia.url_foto`
  y muestra cada foto con una URL firmada que vence en 1 hora (`getPhotoDisplayUrls`).
- Las referencias antiguas con URL pública siguen funcionando: `photoPath` extrae la
  ruta de ellas. Al aplicar la migración no había ninguna foto referenciada en órdenes.
- `logos` sigue público a propósito: es la marca del taller y se imprime en comprobantes.

El código funciona con el bucket público o privado, así que el orden de despliegue no
rompe nada.

## 6. Licencias

`npm run licenses:check` revisa todas las dependencias de producción (177 paquetes):
MIT, ISC, Apache-2.0, BSD, 0BSD, OFL-1.1 (Inter), Unlicense y MPL-2.0 (`lightningcss`, solo
de compilación, sin modificar). Ninguna copyleft fuerte (GPL/AGPL).

- **Excepción revisada:** `buffers@0.1.1` (dependencia de `exceljs → unzipper → binary`) no
  declara licencia, pero **no se distribuye**: la app importa el build de navegador de
  exceljs (`dist/exceljs.min.js`), que no lo incluye. Verificado buscando su código en
  `dist/assets` tras el build. Solo existe en `node_modules` durante la compilación.
- **Imágenes:** el logo es propio (originales en `docs/brand/`). No hay fotos de stock.
- **Fuentes:** Inter, OFL-1.1, servida desde el propio dominio (antes se cargaba de Google
  Fonts, que recibía la IP de cada visitante sin consentimiento).

## 7. Auditoría de SDKs y rastreo

| Qué | Dónde se ejecuta | Datos que recibe | Consentimiento |
|---|---|---|---|
| `@supabase/supabase-js` | Navegador → Supabase | Todo el servicio | Necesario (contrato) |
| `@vercel/analytics` | Navegador → Vercel | Ruta (sin número de orden ni query), país, dispositivo | **Sí, previo** |
| Google Fonts | — | — | Eliminado |
| WhatsApp (`wa.me` / `api.whatsapp.com`) | Solo abre un enlace en el dispositivo del taller | El mensaje que el taller decide enviar | Acción del usuario |

No hay píxeles publicitarios, Google Analytics, Meta Pixel, Hotjar ni SDKs de terceros adicionales.
