# Rediseño de Pawly Web

El rediseño amplía la ficha pública de Dog ID con una nueva portada y un portal de cuenta. La integración web se realiza en [pawly-web #1](https://github.com/LeslieSc/pawly-web/pull/1). La publicación de la ficha depende del backend de [BDpawlyapp #9](https://github.com/Beca1804/BDpawlyapp/pull/9).

## Referencias revisadas

- Android `origin/main` en `084bf79`: `Color.kt`, `Theme.kt`, `Type.kt`, `LoginScreenView.kt`, `HomePersonalinformationView.kt`, `AppNavigation.kt`, `ProfileOption.kt`, `ProfileSwitch.kt` y `PawLoader.kt`.
- Android `origin/feat/create-user-part` en `84f8fb1`: `RegisterScreenView.kt`, con confirmación de contraseña y controles de visibilidad.
- BDpawlyapp `origin/master` en `436f9f5` y `feature/web-production` en `e6a3505`: esquema, resolvers y reglas RBAC. No se encontró `Contrato_GraphQL_Android.md` en los repositorios y referencias disponibles. El esquema de GraphQL se utilizó para comprobar el contrato.

## Estructura del frontend

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| `src/main.jsx`, `src/App.jsx`, `src/layouts.jsx` | Montaje, rutas públicas, navegación privada y panel administrativo. La rama `/p/` de React es pública e independiente de la sesión. |
| `src/components/SiteChrome.jsx`, `Sidebar.jsx` | Logo, barra superior, pie y navegación de cuenta. El sidebar ordena las opciones devueltas por `miMenu`. |
| `src/components/Theme.jsx`, `ProfileControls.jsx`, `Icon.jsx` | Tema claro, oscuro o del sistema, filas de perfil, interruptores, iconos e indicador de carga con huellita. Solo se guarda la preferencia de apariencia. |
| `src/pages/Home.jsx`, `Auth.jsx`, `Info.jsx` | Portada, inicio de sesión, registro con verificación de correo, recuperación de contraseña y páginas de información. |
| `src/pages/Account.jsx`, `DogIdAccount.jsx`, `Admin.jsx` | Resumen de cuenta, consulta y edición de perfil, seguridad, preferencias, placas, consentimiento y bandeja de alertas, y pantalla de usuarios autorizados. |
| `src/pages/Breeds.jsx`, `Pets.jsx`, `Care.jsx` | Catálogo, mascotas, registro, actividad, historial, vacunas y citas. Sustituyen al antiguo `views.jsx` y conservan sus contratos. |
| `src/accountService.js`, `src/api.js`, `src/ui.jsx` | Operaciones de cuenta, validación, mensajes de error, transporte GraphQL, formularios y consultas. |
| `src/PublicDogId.jsx`, `src/style.css`, `index.html` | Ficha pública, variables CSS, estilos adaptables y color inicial del navegador. La portada reutiliza el logo, la fotografía original y una captura real de Android en `public/assets/android-inicio.webp`. |
| `tests/account.test.js`, `tests/react.test.js` | Permisos, sesión, confirmación de contraseña, portada y campos autorizados de la ficha. |

## Datos, permisos y privacidad

- El inicio de sesión usa `login` y el alta usa `iniciarRegistro` y `verificarCorreo`. `miMenu` se consulta con la sesión recién abierta. El cierre llama a `logout` y limpia el token en memoria cuando el backend confirma la revocación. Las contraseñas y el token quedan fuera del almacenamiento persistente del sitio.
- El portal usa `me`, `listarPerros`, `misDogIds` y `misAlertasExtravios`. El consentimiento se guarda mediante `configurarAlertasExtravios`. El panel administrativo se abre solo con la opción correspondiente de Neo4j. Los resolvers siguen aplicando las autorizaciones del servidor.
- La ficha pública solicita únicamente nombre, foto permitida, estado de extravío y enlaces autorizados de llamada y WhatsApp. Cuando el backend devuelve `null`, la página retira la tarjeta. También revalida al volver a la pestaña. La ficha conserva el enlace a la portada.
- Las funciones de GPS, sensores, biometría, permisos del dispositivo y generación de la placa se siguen usando desde Android. Android, el servicio de Render y `PAWLY_PUBLIC_URL` no se modificaron.

## Validación

- `npm test` aprobó 16 pruebas y `npm run build` completó la compilación. La suite cubre el catálogo, las fechas, errores de GraphQL, el token de sesión, validaciones de registro, navegación RBAC y la proyección de la ficha pública.
- Chrome en 1440, 820 y 390 px, con temas claro y oscuro. Se probó la página principal, la barra móvil, el registro con confirmación inválida, la visibilidad de contraseña y la ruta pública con enlace inválido. Una consulta GraphQL de lectura confirmó la comunicación desde el navegador con Render.
- Una prueba de navegador aislada verificó la UI de tutor y administrador, mascotas, consentimiento, cierre de sesión y contactos QR. Las respuestas de prueba se usaron solo en esa ejecución y no se enviaron mutaciones de prueba a Render.
- Las imágenes para revisión se guardan en [`capturas-presentacion/`](capturas-presentacion/). Incluyen capturas del navegador y del APK real de Android.

## Pendientes y dependencias

- La edición de perfil, la verificación y el cambio de correo, y la recuperación y el cambio de contraseña requieren las operaciones GraphQL de cuenta. Queda por validar esos flujos con el backend desplegado. También quedan pendientes la gestión de otras sesiones y el texto oficial de términos.
- Queda por validar en producción con una cuenta real el menú de Neo4j, el cierre de sesión y la coincidencia de mascotas con Android. Hace falta una placa publicada para comprobar la ficha en Render y capturar el caso real de extravío.
- Al aprobar el lanzamiento, primero se despliega `publicDogId` en BDpawlyapp. Luego se publica y verifica `/p/{publicId}` en Pawly Web. Tras esas comprobaciones se podrá cambiar `PAWLY_PUBLIC_URL`; la ruta HTML antigua del backend conserva los QR ya impresos.
