# Progreso · actualizado 2026-12-19

## Capacidades reales (verificadas en esta sesión)
| Herramienta | Estado |
|---|---|
| GitHub (repo ISOVAL), Vercel, Cloudflare, Supabase | Conectadas (herramientas MCP/API presentes) |
| Gmail, Google Calendar, Drive, Docs | Conectadas |
| Canva, Notion, Pletor, VBIZ, Supermetrics, Composio | Conectadas (sin probar acciones; envíos/publicaciones requieren tu OK) |
| Este contenedor | Node 22, Docker, FFmpeg, psql. **Sin** n8n, OpenCode ni modelos locales instalados |
| iMac / iPhone | **Sin acceso**: no hay máquina conectada; instalación = pasos de `docs/ARQUITECTURA.md` |
| ChatGPT, Gemini, Google Flow, Telegram, WhatsApp Business, Apple (Siri, Atajos, Recordatorios, iCloud) | **No verificado / sin integración**; Flow y Apple requieren acción manual tuya |

## Hecho
- [x] Gateway (`gateway/`): auth, cola persistente, aclaración/aprobación, bitácora, worker — **3/3 pruebas pasan**
- [x] PWA (`pwa/`): nav inferior, botón central (texto/voz/cámara), cola offline, aprobaciones, módulos listados. Sintaxis verificada; **no probada en iPhone real**
- [x] Esquema Postgres por empresa (`db/schema.sql`), con deduplicación y transferencias propias ≠ ingreso; **no ejecutado** (sin probar en Postgres)
- [x] `infra/docker-compose.yml` (todo en 127.0.0.1), workflow n8n con las 12 automatizaciones (`workflows/`, inactivo, no importado)
- [x] Receta de Atajos/Siri (`shortcuts/`)

## Pendiente (requiere ti)
1. En el iMac: seguir `docs/ARQUITECTURA.md` (Docker, Tailscale, tokens con `openssl rand -hex 32`).
2. Instalar OpenCode en el iMac y definir `OPENCODE_WORKDIR`.
3. Crear los atajos en el iPhone (receta lista).
4. Fases siguientes (no construidas): OCR de tickets/XML, motor de reportes, prospección real, generación de imágenes/video (Canva/Pletor con tu presupuesto), respaldos programados, passkeys/Face ID (WebAuthn), módulos de la PWA más allá de Inicio/Aprobar/Empresas.
5. Dime la prioridad (recomiendo: finanzas Cacao en Caja → OCR de tickets).
