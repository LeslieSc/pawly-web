# Pawly Web

Frontend de PawlyApp para Programación para Internet I, construido con React y Vite. Es un repositorio independiente: Android y el backend GraphQL se desarrollan por separado.

## Ejecutar localmente

Requiere Node.js 22.12 o posterior.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Abrir http://localhost:5173. En Windows se puede copiar el archivo desde el explorador.

- `VITE_PREVIEW=true`: avance público con catálogo de razas y búsqueda; no requiere backend.
- `VITE_PREVIEW=false` y `VITE_API_URL=http://localhost:4000/`: aplicación conectada a la API local. Primero iniciar los servicios en el repositorio separado [BDpawlyapp](https://github.com/Beca1804/BDpawlyapp).
- `VITE_PREVIEW=false` y `VITE_API_URL=https://bdpawlyapp.onrender.com/`: aplicación conectada a la API de producción. Reinicia Vite tras cambiar `.env.local` y usa tu cuenta de Pawly. Los formularios de registro y guardado escribirán en producción.

## Qué funciona en el avance público

Inicio adaptable a móvil y escritorio, paleta de Pawly, catálogo de 18 razas con descripción, tamaño, energía y origen, búsqueda por nombre y estados de carga, error y lista vacía. El catálogo se exportó de los registros actualizados en MongoDB; `public/data/razas.json` contiene exclusivamente información pública de razas. No se necesita mantener encendida la computadora para consultarlo.

## Qué funciona conectado al backend local

Con un backend que incluya las operaciones GraphQL de cuenta, la web admite registro con verificación de correo, inicio y cierre de sesión, edición de perfil, cambio de correo y cambio y recuperación de contraseña. El portal recibe el menú de Neo4j y permite consultar y crear mascotas, registrar y consultar actividad, y leer historial médico, vacunas y citas. Usuarios se muestra según los permisos administrativos. El token permanece en memoria, por lo que recargar requiere iniciar sesión otra vez.

En modo conectado, el catálogo web y el formulario de alta de mascotas consultan `listarRazas`. La pantalla Explorar de Android usa su propio catálogo incluido en la aplicación, mientras que su selector para registrar mascotas también consulta `listarRazas`.

## Qué sigue en construcción

GPS y pasos automáticos, carga de fotografías, gestión de otras sesiones, formularios de vacunas y citas, notificaciones y comunidad. En modo avance, el sitio muestra el catálogo estático. Los botones Entrar, Crear cuenta y Empezar juntos muestran un aviso de servicio.

## Placa QR de Android

La ruta `/p/<publicId>` de Pawly Web muestra la ficha dentro de React. Consulta `publicDogId` en el backend configurado en `VITE_API_URL`. La consulta funciona sin cuenta y solo devuelve el nombre, la foto autorizada, el estado de extravío y los enlaces de contacto autorizados. Devuelve `null` si se desactiva la publicación o la placa no existe.

Render reescribe `/p/*` a `index.html` y conserva la URL pública `https://pawly-web.onrender.com/p/<publicId>`. Los QR existentes siguen funcionando en el origen que llevan impreso. Para activar los enlaces nuevos:

1. Despliega el backend y verifica que su API GraphQL responda a `publicDogId` sin sesión.
2. Despliega Pawly Web y abre `/p/<publicId>` con una placa publicada. Comprueba los canales de contacto autorizados, el aviso de extravío y la retirada de datos al despublicar.
3. Tras comprobar la ruta web, configura `PAWLY_PUBLIC_URL=https://pawly-web.onrender.com` en el **backend** de Render. Android usa `urlPublica` de Dog ID para los QR que genera. Conserva la ruta HTML del backend para las placas ya impresas.

## Pruebas y compilación

```sh
npm test
npm run build
npm run preview
```

`dist/` contiene el sitio compilado. Para compilar exactamente el avance público, configurar `VITE_PREVIEW=true` y dejar `VITE_API_URL` vacío antes del build. Se usan rutas con hash para recargar secciones sin errores de rutas.

## Render

`render.yaml` prepara un Static Site con `npm ci && npm run build`, directorio de publicación `dist`, `VITE_PREVIEW=false` y `VITE_API_URL=https://bdpawlyapp.onrender.com/`. El despliegue automático está desactivado. El sitio publicado sigue mostrando el avance hasta que se despliegue esta configuración: https://pawly-web.onrender.com

Repositorio: https://github.com/LeslieSc/pawly-web

Las variables se leen con `import.meta.env.VITE_...`. Son públicas: nunca colocar contraseñas ni secretos del backend en ellas. `.env.local`, `node_modules/` y `dist/` están excluidos de Git. Se incluyen `.env.example` y `package-lock.json`.

## Organización

`src/main.jsx` monta React y el tema. `App.jsx` coordina la sesión, los permisos de navegación y las rutas del sitio. `layouts.jsx` y `components/` reúnen la navegación y los controles compartidos. `pages/` separa la portada, los formularios, el portal, los cuidados y el panel administrativo. `api.js` conecta GraphQL, `accountService.js` define las operaciones de cuenta y `catalog.js` lee el catálogo público. `PublicDogId.jsx` conserva la ruta de las placas independiente de la sesión.

Paleta: `#B82799`, `#27B8B3`, `#B89F27`, `#633659` y `#283838`.
