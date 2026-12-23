# VILLEDA Business OS 2.0 · demo

Sistema administrativo demo (agenda, ventas, clientes, gastos y reportes) para mostrarlo a prospectos. Interfaz "VILLEDA Liquid UI".

- **Sin dependencias ni build:** `index.html` + `config.js` (rubros). Se puede abrir directo o servir como estático.
- **Datos:** en `localStorage` (`vos:<rubro>:db`, esquema v1). Con cuenta, además en Postgres (Neon) y sincronizados entre dispositivos.
- **Rubros:** barbería, pilates, clínica dental, taller, restaurante, gimnasio y tienda. Para un cliente, copia un preset en `config.js`.

## Qué incluye
- Barra lateral de cristal que se puede contraer (en iPad queda como barra compacta) y dock inferior con hoja "Más" en iPhone.
- Centro de operaciones tipo Bento con filtro de periodo (Hoy, 7 días, 30 días, Mes) y comparativos.
- Widgets que se pueden reordenar (arrastrando o con flechas), ocultar y cambiar de tamaño. El diseño se guarda en `vos:layout`.
- Gráficas SVG propias con tooltip, sparklines, meta con proyección, flujo neto y alertas calculadas con reglas.
- Tablas con búsqueda, orden, paginación y encabezado fijo.
- Command Center (⌘K / Ctrl+K): navegación, acciones, búsqueda de clientes, vender un concepto, folios, tema y rubro.
- Temas oscuro, claro y automático, con `prefers-reduced-motion` respetado.
- PWA: `manifest.webmanifest`, `sw.js` (red primero; caché solo como respaldo) e iconos.
- **Cuenta en la nube** (Ajustes): registro e inicio de sesión con correo y contraseña (scrypt), cookie de sesión httpOnly firmada, datos por usuario y rubro con control de versión (`rev`) para no pisar cambios de otro dispositivo, eliminar cuenta.
- **VILLEDA AI**: chat con Google Gemini (`gemini-flash-latest`, configurable con `GEMINI_MODEL`; respuesta en streaming). El navegador manda un resumen de los datos (totales, conceptos, gastos, agenda, clientes frecuentes y alertas), nunca la clave. Límite diario: 10 consultas sin cuenta, 100 con cuenta.

## Ads Factory (módulo interno)
Investigación, campañas, creativos, aprobaciones, resultados y prospectos por cliente. En la versión publicada solo lo ve una cuenta incluida en `ADS_OWNER_EMAILS`; en local está abierto. Guía: `../docs/ADS-FACTORY.md`. Pruebas: `npm test`.

## Backend (Vercel Functions, carpeta `api/`)
| Endpoint | Qué hace |
|---|---|
| `GET/POST api/session` | Estado de servicios, registro, login, logout, eliminar cuenta |
| `GET/PUT api/data` | Leer y guardar los datos de un rubro (409 si hay una versión más nueva) |
| `GET api/meta` | Métricas de Meta Ads, solo lectura (cuentas autorizadas) |
| `POST api/ads-ai` | Conceptos publicitarios con Gemini (cuentas autorizadas) |
| `POST api/ai` | Pregunta a Gemini, respuesta por SSE |

Tablas (se crean solas): `vos_users`, `vos_data`, `vos_limits`.

Variables de entorno en Vercel: `DATABASE_URL` (la pone la integración de Neon), `SESSION_SECRET` (aleatoria), `GEMINI_API_KEY` y opcional `GEMINI_API_KEY2` de respaldo y `GEMINI_MODEL`.

## No incluye
Varios usuarios por negocio con roles, recuperación de contraseña por correo, 2FA, cuentas por cobrar o pagar, inventario ni contabilidad.

## Deploy
- **Vercel** (completo): sube esta carpeta; Vercel instala `package.json` y publica `api/`.
- **GitHub Pages** (solo frontend): funciona en modo local; la cuenta y la IA quedan desactivadas y se indica en pantalla.
