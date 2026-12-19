# VILLEDA AI OS
Centro de mando móvil (PWA) + gateway privado + cola + n8n + Postgres en tu iMac. Ver `docs/ARQUITECTURA.md`, `shortcuts/SHORTCUTS.md`, `PROGRESS.md`.
Probar local: `cd gateway && VAIOS_TOKEN=$(openssl rand -hex 16) VAIOS_WORKER_TOKEN=$(openssl rand -hex 16) node server.mjs` y abrir http://127.0.0.1:8787. Tests: `npm test`.
