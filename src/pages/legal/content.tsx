import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LEGAL_INFO, LEGAL_VERSIONS, RETENCION, type LegalSlug } from '../../constants/legal';
import { Dato, Titular } from './Dato';

/**
 * Textos legales de FixFlow.
 *
 * Redactados a partir de docs/terminos-y-condiciones.md y del
 * funcionamiento real del sistema (verificado en código y base de datos el
 * 2026-12-09). NO son asesoría legal: deben ser revisados por un abogado
 * ecuatoriano antes de considerarse definitivos (ver docs/cumplimiento.md).
 */

const contacto = (preferido: string) => preferido || LEGAL_INFO.emailContacto;

const fecha = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' });

interface LegalDoc {
  title: string;
  description: string;
  updated: string;
  body: ReactNode;
}

export const LEGAL_DOCS: Record<LegalSlug, LegalDoc> = {
  // ────────────────────────────────────────────────────────
  'aviso-legal': {
    title: 'Aviso legal',
    description: 'Datos del titular de FixFlow, condiciones de uso del sitio y contacto.',
    updated: fecha(LEGAL_VERSIONS.terminos),
    body: (
      <>
        <h2>Titular del servicio</h2>
        <ul>
          <li><strong>Nombre comercial:</strong> {LEGAL_INFO.marca}</li>
          <li><strong>Titular (razón social o persona natural):</strong> <Titular /></li>
          <li><strong>RUC:</strong> <Dato v={LEGAL_INFO.ruc} /></li>
          <li><strong>Domicilio:</strong> <Dato v={LEGAL_INFO.direccion} /></li>
          <li><strong>Correo de contacto:</strong> <Dato v={LEGAL_INFO.emailContacto} mail /></li>
          <li>
            <strong>WhatsApp de soporte:</strong>{' '}
            {LEGAL_INFO.whatsappSoporte ? `+${LEGAL_INFO.whatsappSoporte}` : <Dato v="" />}
          </li>
        </ul>

        <h2>Objeto</h2>
        <p>
          FixFlow es un software como servicio (SaaS) para la gestión de talleres de reparación. Este sitio
          da acceso a la aplicación únicamente a talleres con cuenta contratada y a los clientes finales que
          consultan el estado de su reparación.
        </p>

        <h2>Propiedad intelectual</h2>
        <p>
          El código, el diseño y la marca FixFlow pertenecen a su titular. Los componentes de código abierto
          que usa FixFlow se rigen por sus propias licencias (ver <Link to="/legal/licencias">Licencias</Link>).
          Los logos, textos y fotografías que cada taller carga son de ese taller.
        </p>

        <h2>Certificaciones</h2>
        <p>
          FixFlow <strong>no</strong> cuenta con certificaciones de seguridad como SOC&nbsp;2 o ISO/IEC&nbsp;27001.
          Las medidas de seguridad que sí aplicamos se describen en la{' '}
          <Link to="/legal/privacidad">Política de privacidad</Link>.
        </p>

        <h2>Contenido generado con inteligencia artificial</h2>
        <p>
          FixFlow no genera contenido con inteligencia artificial para los talleres ni para sus clientes. Si
          en el futuro se incorpora una función de este tipo, el contenido se etiquetará como tal.
        </p>

        <h2>Ley aplicable</h2>
        <p>
          Este sitio se rige por las leyes de la República del {LEGAL_INFO.pais}. Ver también los{' '}
          <Link to="/legal/terminos">Términos y condiciones</Link>.
        </p>
      </>
    ),
  },

  // ────────────────────────────────────────────────────────
  privacidad: {
    title: 'Política de privacidad',
    description: 'Qué datos trata FixFlow, para qué, cuánto tiempo los guarda y cómo ejercer tus derechos.',
    updated: fecha(LEGAL_VERSIONS.privacidad),
    body: (
      <>
        <p>
          Esta política explica cómo FixFlow trata datos personales conforme a la Ley Orgánica de Protección
          de Datos Personales (LOPDP) del Ecuador.
        </p>

        <h2>1. Quién es responsable</h2>
        <ul>
          <li>
            <strong>Datos de las cuentas de usuario</strong> (talleres y su personal): el responsable es{' '}
            <Titular />, titular de FixFlow.
          </li>
          <li>
            <strong>Datos de los clientes finales de cada taller</strong> (personas que dejan un equipo a
            reparar): el responsable es <strong>el taller</strong>. FixFlow actúa como{' '}
            <strong>encargado del tratamiento</strong>: guarda y procesa esos datos solo por cuenta y bajo
            instrucciones del taller.
          </li>
        </ul>

        <h2>2. Qué datos tratamos</h2>
        <h3>Usuarios de la aplicación (talleres)</h3>
        <ul>
          <li>Nombre, correo electrónico, rol y taller al que pertenecen.</li>
          <li>Contraseña: se guarda solo como hash irreversible. Nadie, ni siquiera FixFlow, puede leerla.</li>
          <li>
            Registro de aceptación de estos documentos: versión aceptada, fecha y hora, dirección IP y
            navegador. Sirve como prueba del consentimiento.
          </li>
          <li>Intentos fallidos de inicio de sesión por correo, para bloquear ataques de fuerza bruta.</li>
          <li>Bitácora de auditoría: qué usuario creó, modificó o borró registros del taller y cuándo.</li>
        </ul>
        <h3>Clientes finales de los talleres</h3>
        <ul>
          <li>
            Obligatorios: documento de identidad (cédula, RUC o pasaporte), nombres, apellidos y teléfono.
            El documento permite que el cliente consulte su orden en el portal público; el teléfono permite
            avisarle por WhatsApp.
          </li>
          <li>Opcionales: correo electrónico y dirección.</li>
          <li>Datos del equipo, la falla, los presupuestos, los pagos y las fotos de evidencia.</li>
        </ul>
        <h3>Portal público de consulta</h3>
        <ul>
          <li>
            El número de orden consultado y la cantidad de intentos fallidos, para limitar a 5 intentos
            cada 15 minutos.
          </li>
        </ul>
        <h3>Analítica (solo si la aceptás)</h3>
        <ul>
          <li>
            Páginas visitadas, país, tipo de dispositivo y navegador, mediante Vercel Analytics, que no usa
            cookies. Antes de enviar los datos quitamos de la dirección los números de orden.
          </li>
        </ul>
        <p>No pedimos ni guardamos datos que no sean necesarios para estas finalidades.</p>

        <h2>3. Para qué y con qué base legal</h2>
        <ul>
          <li><strong>Prestar el servicio contratado</strong> (ejecución del contrato con el taller).</li>
          <li>
            <strong>Seguridad de las cuentas y prevención de fraude</strong> (interés legítimo y obligación de
            aplicar medidas de seguridad).
          </li>
          <li><strong>Prueba de la aceptación de los términos</strong> (interés legítimo y obligación legal).</li>
          <li><strong>Analítica</strong> (tu consentimiento, que podés retirar en cualquier momento).</li>
          <li>
            <strong>Comunicaciones comerciales</strong> (solo con consentimiento separado y expreso, que se
            pide aparte y viene desmarcado).
          </li>
        </ul>
        <p>
          <strong>No vendemos datos personales, no los usamos para publicidad y no los usamos para entrenar
          modelos de inteligencia artificial.</strong> Tampoco tomamos decisiones automatizadas que te
          afecten.
        </p>

        <h2>4. Cuánto tiempo los guardamos</h2>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr><th scope="col">Dato</th><th scope="col">Plazo</th></tr>
            </thead>
            <tbody>
              <tr><td>Datos del taller y de sus clientes finales</td><td>Mientras la cuenta esté activa, y {RETENCION.cuentaTrasBaja} después de solicitar la baja</td></tr>
              <tr><td>Registros contables del taller (transacciones y notas de venta)</td><td>Mientras la cuenta esté activa. Conservarlos {RETENCION.contableTaller} es obligación del taller: antes de borrar la cuenta le entregamos una exportación</td></tr>
              <tr><td>Bitácora de auditoría</td><td>{RETENCION.bitacoraAuditoria}</td></tr>
              <tr><td>Intentos fallidos de inicio de sesión</td><td>{RETENCION.intentosLogin} sin actividad</td></tr>
              <tr><td>Intentos de consulta en el portal público</td><td>{RETENCION.consultasPortal} sin actividad</td></tr>
              <tr><td>Registro de aceptación de términos</td><td>Mientras exista la relación contractual y el plazo de prescripción de acciones legales</td></tr>
            </tbody>
          </table>
        </div>
        <p>La eliminación de los datos técnicos vencidos se ejecuta de forma automática todos los días.</p>

        <h2>5. Con quién compartimos datos</h2>
        <p>
          Solo con los proveedores que alojan y hacen funcionar el servicio. La lista completa, con su
          ubicación, está en <Link to="/legal/proveedores">Proveedores que procesan datos</Link>. Algunos están
          en Estados Unidos, por lo que hay transferencia internacional de datos. Además, compartiremos
          datos con autoridades cuando una norma o una orden judicial lo exija.
        </p>

        <h2>6. Tus derechos</h2>
        <p>
          Podés ejercer tus derechos de acceso, rectificación y actualización, eliminación, oposición,
          portabilidad y suspensión del tratamiento:
        </p>
        <ul>
          <li>
            <strong>Si sos usuario de un taller:</strong> el dueño del taller puede descargar todos los datos
            desde <em>Configuración → Exportar datos</em> y solicitar la eliminación de la cuenta desde{' '}
            <em>Configuración → Privacidad y datos</em>. También podés escribirnos a{' '}
            <Dato v={contacto(LEGAL_INFO.emailPrivacidad)} mail />.
          </li>
          <li>
            <strong>Si sos cliente de un taller:</strong> dirigite primero al taller, que es el responsable de
            tus datos. Si no responde, escribinos a <Dato v={contacto(LEGAL_INFO.emailPrivacidad)} mail /> y lo
            gestionamos con el taller.
          </li>
        </ul>
        <p>
          Respondemos dentro de los plazos de la LOPDP. Si considerás que no atendimos tu solicitud, podés
          presentar un reclamo ante la Superintendencia de Protección de Datos Personales.
        </p>

        <h2>7. Menores de edad</h2>
        <p>
          FixFlow está dirigido a talleres y no a menores de edad: las cuentas de usuario son solo para
          mayores de 18 años. Cuando un taller recibe un equipo de un menor de edad, el taller debe registrar
          los datos del padre, madre o representante legal, o contar con su autorización, en los casos que
          exija la LOPDP.
        </p>

        <h2>8. Seguridad</h2>
        <p>Las medidas que aplicamos hoy son:</p>
        <ul>
          <li>Conexión cifrada (HTTPS obligatorio, con HSTS).</li>
          <li>Aislamiento de datos por taller a nivel de base de datos (Row Level Security).</li>
          <li>Contraseñas con hash y bloqueo temporal tras 5 intentos fallidos.</li>
          <li>Bitácora de auditoría de cambios.</li>
          <li>Acceso al portal público solo con número de orden más documento, y con límite de intentos.</li>
        </ul>
        <p>
          Ningún sistema es 100&nbsp;% seguro. Si detectamos una brecha que afecte tus datos, te avisaremos a
          vos y a la autoridad según exige la LOPDP.
        </p>

        <h2>9. Comunicaciones comerciales</h2>
        <p>
          Solo te enviaremos novedades o promociones si lo autorizaste expresamente en una casilla separada.
          Podés retirar ese permiso cuando quieras desde <em>Configuración → Privacidad y datos</em>, y todo
          correo comercial incluirá un enlace para darte de baja. Los correos técnicos, como la recuperación
          de contraseña, no son comerciales y no requieren ese consentimiento.
        </p>

        <h2>10. Cambios</h2>
        <p>
          Si cambiamos esta política, actualizaremos la fecha de arriba y te pediremos que la aceptes de nuevo
          al iniciar sesión.
        </p>
      </>
    ),
  },

  // ────────────────────────────────────────────────────────
  terminos: {
    title: 'Términos y condiciones',
    description: 'Condiciones de contratación y uso de FixFlow.',
    updated: fecha(LEGAL_VERSIONS.terminos),
    body: (
      <>
        <h2>1. Partes y objeto</h2>
        <p>
          Estos términos regulan el uso de FixFlow, software como servicio para la gestión de talleres de
          reparación, prestado por <Titular /> (“el Proveedor”) al taller que lo contrata (“el Cliente”) y a
          las personas que el Cliente habilita como usuarios.
        </p>

        <h2>2. Servicio</h2>
        <p>
          Incluye los módulos vigentes: ingreso de equipos, órdenes y estados, fotos de evidencia, avisos por
          WhatsApp, notas de venta, clientes, inventario, caja, reportes y exportación, configuración de marca
          y portal público de consulta. Podemos mejorar o cambiar funciones. Si un cambio reduce de forma
          sustancial lo contratado, avisaremos con 30 días de anticipación y podrás cancelar sin penalidad.
        </p>

        <h2>3. Planes, precio y renovación automática</h2>
        <ul>
          <li>
            El precio, los límites de usuarios y sucursales y el nivel de soporte son los del plan acordado
            con el Cliente al contratar.
          </li>
          <li>
            <strong>La suscripción es mensual y se renueva automáticamente</strong> cada mes por el mismo
            plan y precio, hasta que la canceles.
          </li>
          <li>
            No hay costos de alta, permanencia ni cargos ocultos. Cualquier servicio extra, como una
            instalación dedicada, se cotiza por escrito y solo se cobra si lo aceptás.
          </li>
          <li>
            Los límites de usuarios y sucursales de cada plan se controlan por contrato, de buena fe. Si el
            uso supera el plan, te avisaremos y te ofreceremos el plan adecuado. Si en 15 días no se
            regulariza, podremos suspender el acceso.
          </li>
          <li>
            Si cambiamos precios o condiciones, avisaremos con al menos 30 días de anticipación. Los cambios
            no son retroactivos y podés cancelar antes de que entren en vigor.
          </li>
        </ul>

        <h2>4. Cancelación</h2>
        <p>
          Cancelar es tan fácil como contratar: basta un mensaje por el mismo canal (WhatsApp o correo) o la
          solicitud desde la aplicación. Detalles y reembolsos en{' '}
          <Link to="/legal/reembolsos">Cancelación y reembolsos</Link>.
        </p>

        <h2>5. Datos del Cliente</h2>
        <ul>
          <li>Los datos que el Cliente ingresa son del Cliente. El Proveedor actúa como encargado del tratamiento.</li>
          <li>
            El Cliente puede exportar sus datos en cualquier momento desde <em>Configuración → Exportar
            datos</em>. Las fotos de evidencia se entregan aparte, si las solicita.
          </li>
          <li>
            El Cliente es responsable de tener base legal para tratar los datos de sus propios clientes e
            informarles. El tratamiento se describe en la <Link to="/legal/privacidad">Política de privacidad</Link>.
          </li>
          <li>
            No usamos los datos del Cliente para entrenar inteligencia artificial ni para fines distintos del
            servicio.
          </li>
        </ul>

        <h2>6. Disponibilidad</h2>
        <p>
          FixFlow funciona sobre infraestructura de terceros (Vercel y Supabase). Hacemos esfuerzos razonables
          para mantenerlo disponible, pero <strong>no garantizamos un porcentaje de disponibilidad (SLA)</strong>{' '}
          ni otorgamos créditos por interrupciones, salvo acuerdo escrito con un cliente concreto. Avisaremos con
          anticipación de los mantenimientos programados siempre que sea posible.
        </p>

        <h2>7. Soporte</h2>
        <p>
          Por WhatsApp o correo, en días hábiles, para dudas de uso, errores y ajustes de configuración. No
          incluye desarrollos a medida, salvo que se acuerden por escrito.
        </p>

        <h2>8. Uso aceptable</h2>
        <p>
          No está permitido intentar acceder a datos de otros talleres, vulnerar la seguridad, hacer
          ingeniería inversa, revender el acceso sin autorización, cargar contenido ilícito o que infrinja
          derechos de terceros, ni usar el servicio para enviar mensajes no solicitados.
        </p>

        <h2>9. Propiedad intelectual</h2>
        <p>
          El Cliente recibe una licencia de uso no exclusiva e intransferible mientras dure el contrato. No
          adquiere derechos sobre el software. Los reclamos de derechos de autor se gestionan según{' '}
          <Link to="/legal/derechos-de-autor">este procedimiento</Link>.
        </p>

        <h2>10. Responsabilidad</h2>
        <ul>
          <li>
            El servicio se presta “tal cual”, sin garantía de ausencia total de errores. Corregimos los errores
            reportados en un plazo razonable.
          </li>
          <li>
            No respondemos por lucro cesante ni daños indirectos, ni por pérdidas causadas por un uso indebido
            del propio Cliente o por fuerza mayor.
          </li>
          <li>
            La responsabilidad total del Proveedor se limita a lo pagado por el Cliente en los últimos 3 meses,
            salvo dolo o culpa grave, o cuando la ley no permita limitarla.
          </li>
        </ul>

        <h2>11. Suspensión y terminación</h2>
        <p>
          Podemos suspender una cuenta por falta de pago, uso indebido o incumplimiento de estos términos,
          avisando antes, salvo que exista un riesgo de seguridad inmediato. Tras la baja, rige lo indicado
          en <Link to="/legal/reembolsos">Cancelación y reembolsos</Link>.
        </p>

        <h2>12. Ley y jurisdicción</h2>
        <p>
          Se aplican las leyes del {LEGAL_INFO.pais}. Ante una controversia, las partes intentarán primero un
          acuerdo directo o una mediación. Si no hay acuerdo, serán competentes los jueces del domicilio del
          Proveedor: <Dato v={LEGAL_INFO.direccion} />.
        </p>

        <h2>13. Contacto</h2>
        <p>
          <Dato v={LEGAL_INFO.emailContacto} mail />
          {LEGAL_INFO.whatsappSoporte && <> · WhatsApp +{LEGAL_INFO.whatsappSoporte}</>}
        </p>
      </>
    ),
  },

  // ────────────────────────────────────────────────────────
  cookies: {
    title: 'Política de cookies',
    description: 'Qué guarda FixFlow en tu navegador y cómo cambiar tus preferencias.',
    updated: fecha(LEGAL_VERSIONS.cookies),
    body: (
      <>
        <p>
          FixFlow no usa cookies publicitarias ni de terceros para rastrearte. Guarda en tu navegador
          (almacenamiento local) solo lo siguiente:
        </p>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr><th scope="col">Nombre</th><th scope="col">Para qué</th><th scope="col">Tipo</th><th scope="col">Duración</th></tr>
            </thead>
            <tbody>
              <tr><td><code>sb-…-auth-token</code></td><td>Mantener tu sesión iniciada (Supabase)</td><td>Técnica, necesaria</td><td>Hasta cerrar sesión</td></tr>
              <tr><td><code>ff_theme</code></td><td>Recordar modo claro u oscuro</td><td>Preferencia</td><td>Hasta borrarla</td></tr>
              <tr><td><code>sidebar_collapsed</code></td><td>Recordar si el menú está contraído</td><td>Preferencia</td><td>Hasta borrarla</td></tr>
              <tr><td><code>ff_consent</code></td><td>Recordar tu decisión sobre analítica</td><td>Técnica, necesaria</td><td>Hasta que cambie esta política</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Analítica</h2>
        <p>
          Si la aceptás, cargamos Vercel Analytics, que mide visitas <strong>sin cookies</strong> y sin crear
          un perfil tuyo. <strong>No se carga nada hasta que aceptes</strong>, y si rechazás no se envía
          ningún dato.
        </p>

        <h2>Fuentes tipográficas</h2>
        <p>
          La tipografía se sirve desde nuestro propio dominio, así que tu navegador no se conecta a Google ni
          a otros servicios para descargarla.
        </p>

        <h2>Cambiar tu decisión</h2>
        <p>
          Usá “Preferencias de cookies” al pie de cualquier página. También podés borrar el almacenamiento del
          sitio desde la configuración de tu navegador.
        </p>
      </>
    ),
  },

  // ────────────────────────────────────────────────────────
  reembolsos: {
    title: 'Cancelación y reembolsos',
    description: 'Cómo cancelar FixFlow, qué pasa con tus datos y cuándo hay reembolso.',
    updated: fecha(LEGAL_VERSIONS.terminos),
    body: (
      <>
        <h2>Renovación automática</h2>
        <p>
          La suscripción es <strong>mensual y se renueva automáticamente</strong> por el mismo plan y precio,
          hasta que la canceles. No hay permanencia mínima.
        </p>

        <h2>Cómo cancelar</h2>
        <p>Por el mismo canal por el que contrataste, sin llamadas de retención ni formularios largos:</p>
        <ul>
          <li>Correo a <Dato v={LEGAL_INFO.emailContacto} mail />, o</li>
          <li>WhatsApp {LEGAL_INFO.whatsappSoporte ? `+${LEGAL_INFO.whatsappSoporte}` : <Dato v="" />}, o</li>
          <li>Desde la app: <em>Configuración → Privacidad y datos → Solicitar eliminación de la cuenta</em>.</li>
        </ul>
        <p>
          La cancelación rige al final del período ya pagado: hasta entonces seguís usando FixFlow con
          normalidad. No se renueva ni se cobra nada después.
        </p>

        <h2>Reembolsos</h2>
        <ul>
          <li>El mes en curso ya pagado no se reembolsa, porque el servicio sigue disponible hasta su fin.</li>
          <li>
            Si se te cobró por error, por duplicado o después de cancelar, te devolvemos el importe completo.
          </li>
          <li>
            Si el servicio estuvo inutilizable por causa nuestra durante una parte relevante del período,
            escribinos y lo evaluamos de buena fe.
          </li>
          <li>Esto no limita los derechos que la ley te reconozca.</li>
        </ul>

        <h2>Tus datos después de cancelar</h2>
        <p>
          Antes de la baja podés descargar todo desde <em>Configuración → Exportar datos</em>. Durante{' '}
          {RETENCION.cuentaTrasBaja} después de la baja podés pedir una exportación asistida o reactivar la cuenta.
          Pasado ese plazo, los datos se eliminan de forma definitiva. Recordá que conservar los registros
          contables es tu obligación tributaria.
        </p>
      </>
    ),
  },

  // ────────────────────────────────────────────────────────
  proveedores: {
    title: 'Proveedores que procesan datos',
    description: 'Lista de subencargados del tratamiento de FixFlow y su ubicación.',
    updated: fecha(LEGAL_VERSIONS.privacidad),
    body: (
      <>
        <p>
          Estos son los terceros que procesan datos para que FixFlow funcione. Si agregamos o cambiamos un
          proveedor, actualizaremos esta lista antes de empezar a usarlo.
        </p>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr><th scope="col">Proveedor</th><th scope="col">Función</th><th scope="col">Datos</th><th scope="col">Ubicación</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>Supabase, Inc.</td>
                <td>Base de datos, autenticación, almacenamiento de fotos y logos, y envío de correos de acceso</td>
                <td>Todos los datos del servicio</td>
                <td>Estados Unidos (AWS us-west-2, Oregón)</td>
              </tr>
              <tr>
                <td>Vercel, Inc.</td>
                <td>Alojamiento y entrega de la aplicación web</td>
                <td>Dirección IP y datos técnicos de la conexión</td>
                <td>Estados Unidos y red global de distribución</td>
              </tr>
              <tr>
                <td>Vercel, Inc. (Web Analytics)</td>
                <td>Medición anónima de visitas, <strong>solo con tu consentimiento</strong></td>
                <td>Página, país, dispositivo y navegador, sin cookies</td>
                <td>Estados Unidos</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h2>WhatsApp</h2>
        <p>
          Los avisos por WhatsApp los envía el propio taller desde su teléfono: FixFlow solo arma el mensaje y
          abre WhatsApp en ese dispositivo. Los servidores de FixFlow no envían datos a WhatsApp ni a Meta.
        </p>
      </>
    ),
  },

  // ────────────────────────────────────────────────────────
  'derechos-de-autor': {
    title: 'Reclamos de derechos de autor',
    description: 'Cómo reportar contenido que infringe derechos de autor en FixFlow.',
    updated: fecha(LEGAL_VERSIONS.terminos),
    body: (
      <>
        <p>
          Si creés que contenido alojado en FixFlow, por ejemplo un logo o una imagen cargada por un taller,
          infringe tus derechos de autor o de marca, escribinos a{' '}
          <Dato v={contacto(LEGAL_INFO.emailDerechosAutor)} mail /> con:
        </p>
        <ol>
          <li>Tus datos de contacto y, si actuás en nombre de otra persona, la acreditación de esa representación.</li>
          <li>La obra o marca protegida que se estaría infringiendo.</li>
          <li>Dónde está el contenido (dirección, taller o captura de pantalla).</li>
          <li>Una declaración de buena fe de que el uso no está autorizado.</li>
          <li>Una declaración de que la información es exacta.</li>
        </ol>
        <h2>Qué hacemos</h2>
        <p>
          Confirmamos la recepción, revisamos el reclamo y, si procede, retiramos o bloqueamos el contenido y
          avisamos al taller que lo cargó. El taller puede responder con una contranotificación si cree que el
          retiro fue un error. Si se reiteran las infracciones, podemos suspender la cuenta.
        </p>
      </>
    ),
  },

  // ────────────────────────────────────────────────────────
  licencias: {
    title: 'Licencias y créditos',
    description: 'Software de código abierto, tipografías e imágenes usadas por FixFlow.',
    updated: fecha(LEGAL_VERSIONS.terminos),
    body: (
      <>
        <p>
          FixFlow se construye con software de código abierto. Agradecemos a sus autores. Este es un resumen
          de los componentes principales:
        </p>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr><th scope="col">Componente</th><th scope="col">Uso</th><th scope="col">Licencia</th></tr>
            </thead>
            <tbody>
              <tr><td>React, React DOM</td><td>Interfaz</td><td>MIT</td></tr>
              <tr><td>React Router</td><td>Navegación</td><td>MIT</td></tr>
              <tr><td>Supabase JS</td><td>Conexión con la base de datos</td><td>MIT</td></tr>
              <tr><td>Tailwind CSS</td><td>Estilos</td><td>MIT</td></tr>
              <tr><td>Lucide</td><td>Iconos</td><td>ISC</td></tr>
              <tr><td>Recharts</td><td>Gráficos</td><td>MIT</td></tr>
              <tr><td>ExcelJS</td><td>Exportación a Excel</td><td>MIT</td></tr>
              <tr><td>date-fns</td><td>Fechas</td><td>MIT</td></tr>
              <tr><td>qrcode.react</td><td>Códigos QR</td><td>ISC</td></tr>
              <tr><td>Vercel Analytics</td><td>Analítica con consentimiento</td><td>MIT</td></tr>
              <tr><td>Inter (Rasmus Andersson), vía Fontsource</td><td>Tipografía</td><td>SIL Open Font License 1.1</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          El texto completo de la licencia de cada paquete, incluidas las dependencias indirectas, está en{' '}
          <a href="/licencias-terceros.txt">licencias-terceros.txt</a>.
        </p>
        <h2>Imágenes</h2>
        <p>
          El logo de FixFlow es propiedad de su titular. FixFlow no usa fotos de stock ni logos de clientes con
          fines promocionales. Los logos y fotos que ve cada taller son los que ese taller cargó.
        </p>
      </>
    ),
  },
};
