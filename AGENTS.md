# VILLEDA Development Center — memoria del repositorio

OpenCode (y cualquier agente de IA) lee este archivo al iniciar. Mantenlo corto y actualizado.

## Qué es este repo
Monorepo de sitios y sistemas para clientes de VILLEDA Inc. (Tepic, Nayarit). HTML/CSS/JS sin framework ni build, salvo `whatsapp-assistant/` (Node 18+).

| Carpeta | Proyecto | Publicado en |
|---|---|---|
| `index.html`, `imgs/` | LAB A+A — Appraiser & Architect (sitio principal) | GitHub Pages |
| `business-os/` | VILLEDA Business OS (demo multi-rubro, datos en `localStorage`) | Vercel `villeda-business-os` |
| `beautyskin/` | BeautySkin: web + CRM PWA + posts | Vercel `beautyskin-tepic` (excluido de Pages) |
| `new-gomez/` | Barbería NEW GOMEZ: web, panel, `functions/api` | Cloudflare Pages Functions |
| `bases-box-tepic/` | Bases Box Tepic: web y entregables | GitHub Pages |
| `whatsapp-assistant/` | Bot WhatsApp multi-negocio (Meta Cloud API + IA) | Vercel `asistente-whatsapp` |

Cada carpeta tiene (o debe tener) su `README.md`: léelo antes de tocarla.

## Reglas obligatorias
1. **Rama propia** para cada cambio. Nunca trabajar ni hacer push directo a `main`.
2. **No borrar datos** ni reemplazar datos reales por ficticios. Datos de ejemplo se marcan como tales.
3. **Sin credenciales en el repo**: `.env`, tokens, PIN reales, llaves de API → nunca. Usar `.env.example`.
4. **No desplegar a producción** ni lanzar campañas de pago sin aprobación explícita del dueño.
5. **No inventar resultados**: si no corriste una prueba, dilo.
6. Cambios mínimos: no reescribir archivos completos si basta un ajuste.
7. Cada cliente aislado en su carpeta; nada de datos de un cliente en otro.
8. Español (México) en textos para clientes. Precios en MXN.

## Convenciones
- **Mobile first, sin movimiento lateral**: se diseña primero para celular. La página NUNCA se desplaza ni "baila" hacia los lados:
  `html,body{max-width:100%;overflow-x:clip;overscroll-behavior-x:none}`, hijos de grid/flex con `min-width:0`, imágenes/tablas con `max-width:100%`, tablas anchas dentro de un contenedor con `overflow-x:auto` propio.
  Verificar a 320, 375, 390 y 430 px que `document.documentElement.scrollWidth === clientWidth` (Business OS: `node scripts/qa-sin-scroll-lateral.cjs business-os`).
- Config editable por cliente en un solo archivo (`data.js` / `config.js`).
- Imágenes: `.webp` + fallback `.jpg`; `imgs/*.png` está en `.gitignore`.
- Nueva carpeta que no debe salir en GitHub Pages → agregarla a `exclude` en `_config.yml`.

## Verificación mínima antes de entregar
- `node --check archivo.js` en JS modificado.
- `cd whatsapp-assistant && npm install && npm run chat` si tocaste el bot.
- Abrir el HTML con Playwright/navegador y revisar consola sin errores.
- Business OS: `node scripts/qa-respaldo.cjs business-os` y `node scripts/qa-sin-scroll-lateral.cjs business-os`.

## Agentes y comandos (OpenCode)
- Agentes: `.opencode/agents/` → arquitecto, disenador, desarrollador, seguridad, qa, marketing.
- Comandos: `.opencode/commands/` → `/auditoria`, `/anuncio`, `/nuevo-cliente`, `/revisar`, `/pendientes`.
- Prompt maestro y guía: `docs/opencode/`.
- Pendientes vivos: `docs/TASKS.md`.
