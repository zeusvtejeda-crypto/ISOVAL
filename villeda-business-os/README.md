# VILLEDA Business OS

PWA estática multi-rubro (HTML + JS, sin build). Código recuperado del último deploy de producción en Vercel (`villeda-business-os`, deployment `dpl_GY2FJ1xwSXBV1HK5BBCsvdQPNS9D`).

- `index.html` — app completa (UI "Liquid", lógica, datos en `localStorage`).
- `config.js` — presets por rubro (datos de demostración).
- `sw.js`, `manifest.webmanifest`, íconos — PWA.

Estado de datos: la app guarda todo en `localStorage`. El proyecto de Vercel ya tiene una base Neon conectada (`DATABASE_URL`, `POSTGRES_*`), pero la app aún no la usa.

Deploy: `vercel deploy --prod` desde esta carpeta (proyecto `villeda-business-os`).
