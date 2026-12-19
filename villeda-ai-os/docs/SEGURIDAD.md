# Seguridad
- Tokens (`VAIOS_TOKEN` cliente, `VAIOS_WORKER_TOKEN` worker) ≥24 caracteres, distintos; el gateway no arranca sin ellos. Comparación en tiempo constante, límite 120 req/min/IP.
- El token del iPhone solo vive en `localStorage` del dispositivo. No está en el repo, ni en los atajos compartidos.
- Sin contraseñas bancarias ni SMS, sin pagos ni transferencias: el sistema solo **registra** a partir de archivos/capturas que tú envías.
- Pide autorización: gastar dinero, publicar, enviar comunicaciones, contratar, eliminar, tocar producción, movimientos ambiguos.
- Prospección: solo datos públicos con `fuente_url` obligatoria (tabla `prospecto`); trato de usted; nada se envía sin tu aprobación.
- Reserva Agave: sin publicidad de alcohol a menores ni claims no permitidos; publicar = aprobación manual.
- Bitácora: tabla `audit` (SQLite) y `bitacora` (Postgres).
- La PWA lleva `noindex` y el gateway `X-Robots-Tag` (no aplica SEO público a este panel privado, conforme a CLAUDE.md §5: paneles bloqueados).
