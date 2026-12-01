# VILLEDA OS

Panel (PWA) para operar VILLEDA, ISOVAL y tu día. Node ≥ 22.13, **sin dependencias** (SQLite integrado `node:sqlite`).

## Arrancar
```bash
cd villeda
VILLEDA_OWNER_EMAIL=tu@correo VILLEDA_OWNER_PASSWORD='clave-larga' npm start   # http://localhost:3100/app
node server/cli.js demo        # datos FICTICIOS (solo base vacía)
node server/cli.js usuario colab@x.mx 'clave-larga' colaborador isoval [finanzas]
node server/cli.js usuario ext@x.mx 'clave-larga' limitado ''; node server/cli.js acceso ext@x.mx <client_id>
```
Datos en `data/villeda.db` (+ `data/uploads`). Hospédalo en un servidor Node con disco persistente (Mac, Fly, Railway, VPS) con HTTPS; **no** en funciones serverless (SQLite necesita disco).

## Rutas
`/app` Mi día · `/app/ventas` · `/app/isoval` · `/app/agenda` · `/app/finanzas` · `/app/asistentes/{ventas,contenido,web,campanas,finanzas,personal}` · `/app/ajustes` · `/app/exp…`, `/app/propuesta/:id`, `/app/proyecto/:id`, `/app/cliente/:id`.

## Pruebas
`npm test` (API: recorridos A–D + asistentes) · `npm run test:ui` (Playwright, iPhone emulado; `SHOTS_DIR=dir` guarda capturas) · `npm run bench`.

## IA e integraciones
Reutiliza `AI_PROVIDER`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY` de `whatsapp-assistant`. Sin clave: modo local. Calendario Apple: suscripción `.ics` (solo lectura). WhatsApp: copiar / abrir chat; el envío por API y CalDAV **no** están conectados (se indica en Ajustes).

## Reglas
Zona horaria `America/Mazatlan` (citas en UTC + tz). Envío, publicación y aceptación = acción explícita. Permisos y alcance por empresa/cliente se validan en el servidor.
