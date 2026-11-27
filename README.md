# Sagardotegia Astigarraga — Mockup Angular 22 + Tailwind CSS

Maqueta funcional (solo frontend) de la web pública y el panel de administración de una sidrería
familiar de Astigarraga. Está construida con **Angular 22** (componentes standalone, signals,
zoneless) y **Tailwind CSS v4**, sin backend: todos los datos son simulados en memoria.

> Palabra clave trabajada en títulos, metadatos y datos estructurados: **sagardotegia Astigarraga**.

## Cómo ejecutar

```bash
cd sagardotegi
npm install
npm start
```

Abre `http://localhost:4200`. Para compilar producción: `npm run build`.

## Accesos demo

| Rol | Email | Contraseña |
| --- | --- | --- |
| Cliente | `bezeroa@demo.eus` | `demo1234` |
| Administración | `admin@sagardotegi.eus` | `admin1234` |

En la pantalla de login hay además dos botones de acceso rápido («Bezero demo gisa sartu» /
«Administratzaile gisa sartu»). El panel `/admin` está protegido por un guard: solo entra el rol
administrador; el resto se redirige al login.

## Qué incluye

### Web pública

- **Hasiera**: hero editorial (sin carrusel), quiénes somos, cómo reservar en 3 pasos, menús
  destacados, tienda, espacios para eventos, opinión y CTA final.
- **Erreserbak**: flujo de 3 pasos (día/personas/hora → menú → datos), comprobación de
  disponibilidad por franja con aforo simulado, cálculo del adelanto (10 €/persona), resumen en
  vivo, login obligatorio y confirmación con código de reserva.
- **Menuak eta prezioak**: menú de grupo, premium, infantil y vegetariano, con platos, precios,
  público objetivo y notas de alérgenos.
- **Sagardo denda**: catálogo con stock, filtros, carrito y checkout con envío, pago simulado,
  etiqueta de envío y número de seguimiento.
- **Ekitaldiak eta espazioak**: espacios con aforo y precio, galería estática (sin carrusel),
  condiciones y formulario de solicitud.
- **Gure historia**: relato, cronología 1928–2015, fotos antiguas y cita.
- **Kontaktua**: teléfono, dirección, mapa OpenStreetMap, WhatsApp, Instagram y formulario.
- **Login / registro**: pestañas, validación, cuentas demo y aviso de acceso restringido.

### Administración (`/admin`)

- **Panel**: KPIs (pendientes, confirmadas, personas del fin de semana, adelantos), reservas
  pendientes con aceptar/denegar rápido, servicios del día con ocupación, stock bajo,
  notificaciones y gráfico semanal.
- **Reservas**: búsqueda y filtros por estado; tabla con datos de contacto; detalle con teléfono y
  email clicables; aceptar, denegar (con motivo) y cambiar fecha/hora/personas.
- **Productos**: alta, edición, borrado, ajuste rápido de stock y alertas de stock bajo/agotado.
- **Menús**: alta, edición (nombre/descripción EU-ES, precio, mínimo de personas, platos) y borrado.
- **Eventos**: alta, edición y borrado de espacios con aforo, precio e imagen.
- **Notificaciones**: avisos generados automáticamente al crear una reserva, filtro de no leídas y
  «marcar todas como leídas».

### Transversal

- **Bilingüe EU/ES** con euskera por defecto y persistencia de idioma. El diccionario está aislado
  en `src/app/core/i18n.service.ts`; añadir un idioma es añadir un mapa de claves.
- **Responsive** de 360 px a escritorio, con navegación móvil y tablas adaptadas a tarjetas.
- **Accesibilidad**: enlace «saltar al contenido», foco visible, etiquetas asociadas, `aria-label`
  en iconos, contraste alto y soporte de `prefers-reduced-motion`.
- **SEO**: `<title>` por ruta, meta description, Open Graph, `lang` dinámico y JSON-LD
  `Restaurant` con dirección, horario y coordenadas.

## Estructura

```
src/app/
├── core/           modelos, datos simulados, servicios (store, auth, cart, i18n, toasts), guard
├── shared/         iconos SVG, modal y host de notificaciones
├── public/         layout público y páginas (home, reservas, menús, tienda, carrito, checkout…)
├── admin/          layout con sidebar y páginas de gestión
├── app.routes.ts   rutas públicas + /admin protegida
└── styles.css      tema Tailwind (colores, tipografía, botones, tarjetas, campos)
```

## Datos y estado

- Todo el estado vive en signals dentro de `StoreService`, `AuthService` y `CartService`.
- La sesión y el idioma se guardan en `localStorage`; el resto se reinicia al recargar (es una
  maqueta, no hay persistencia real).
- La disponibilidad se genera de forma determinista a partir de fecha + hora, de modo que la demo
  muestra franjas libres y franjas completas sin backend.
- Al confirmar una reserva se crea automáticamente una notificación y se incrementa el contador
  del panel.

## Seguridad y producción

Este proyecto es una **maqueta visual/funcional**. No hay pagos reales, autenticación real ni base
de datos. Para llevarlo a producción haría falta, como mínimo: API y base de datos con cifrado,
autenticación con sesiones/tokens y roles en servidor, validación y control de acceso en backend,
pasarela de pago (p. ej. Stripe/Redsys) con depósito y política de cancelación, protección
CSRF/XSS, rate limiting, registro de consentimientos y cumplimiento RGPD/LOPDGDD, además de
política de cookies y aviso legal.

## Créditos

- Fotografías: Wikimedia Commons con licencias CC BY / CC BY-SA / dominio público. Detalle en
  [`CREDITS.md`](./CREDITS.md).
- Ilustraciones de producto: SVG propios generados para esta maqueta.
- Tipografías: Fraunces e Inter (Google Fonts), con alternativas del sistema si no hay red.
