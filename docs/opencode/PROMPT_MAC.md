# Prompt para OpenCode en la Mac (pegar tal cual)

```
Respuestas a lo que pediste:

1) REPO: VILLEDA Business OS NO es un repo aparte. Es la carpeta business-os/ del repo
   https://github.com/zeusvtejeda-crypto/ISOVAL
   Rama con la configuración lista: claude/amazing-keller-4lk5yn
   (Business OS hoy es HTML + JS sin build y guarda datos en localStorage.
   En Vercel es el proyecto villeda-business-os.)

2) AUTORIZACIÓN: sí, autorizo:
   - claude update (para llegar a ≥ 2.1.248) y verificar con claude --version / claude auth status
   - clonar el repo en ~/Projects/ISOVAL y cambiar a la rama de arriba
   - crear ramas nuevas de trabajo (nunca trabajar en main)
   NO autorizo: push a main, despliegues a producción, borrar datos ni activar servicios de pago.

3) CONFIGURACIÓN DE AGENTES: YA EXISTE en el repo, no la crees de cero:
   - AGENTS.md (mapa del repo y reglas)
   - opencode.json (permisos: sin leer .env, sin push a main, sin rm -rf, sin vercel --prod)
   - .opencode/agents/: arquitecto, disenador, desarrollador, seguridad, qa, marketing
   - .opencode/commands/: /auditoria, /anuncio, /nuevo-cliente, /revisar, /pendientes
   Está en formato V1 a propósito (V2 lo lee; la GitHub Action usa V1).
   Verifica que cargue en tu V2.4.4 con `opencode agent list`. Si V2 marca algo, propón el ajuste mínimo.

Pasos, en orden:
  git clone https://github.com/zeusvtejeda-crypto/ISOVAL.git ~/Projects/ISOVAL
  cd ~/Projects/ISOVAL && git switch claude/amazing-keller-4lk5yn
  claude update && claude --version && claude auth status
  opencode agent list
Después yo hago /connect (Claude Agent + OpenAI "Sign in with ChatGPT"); tú verificas con
  opencode auth list && opencode models
y me propones qué modelo usar en cada agente (solo modelos conectados).

4) SIGUIENTE TAREA (modo Plan, sin editar):
   - Lee docs/opencode/PROMPT_MAESTRO.md y síguelo.
   - Corre /auditoria business-os.
   - Business OS 2.0 debe dejar localStorage y usar base de datos REAL (Postgres en Neon o Supabase).
     Stack estándar de VILLEDA para apps: pnpm workspaces, TypeScript estricto, Vite + React +
     TanStack Router/Query, Tailwind + shadcn/ui, PWA, Hono (API), Drizzle (migraciones),
     Zod compartido, Better Auth (organizaciones, roles, 2FA), i18n es/en, Vitest + Playwright.
     La app de referencia con ese stack es el repo villeda-bodega (lo está preparando Claude).
   - OJO: la versión publicada en villeda-business-os.vercel.app (tema oscuro, barra inferior) NO está en
     el repo ISOVAL (la del repo es anterior). Busca en esta Mac la carpeta de donde se desplegó
     (p. ej. ~/Documents/VILLEDA) o descárgala con `vercel pull`/`vercel ls`, y súbela a una rama del repo
     ISOVAL (business-os/) antes de cambiar nada.
   - PRIORIDAD 1 (diseño mobile first): bloquear el movimiento lateral en TODAS las vistas.
     html,body{max-width:100%;overflow-x:clip;overscroll-behavior-x:none}; min-width:0 en hijos de grid/flex;
     tablas anchas dentro de su propio contenedor con overflow-x:auto. Verifica con Playwright en 320/375/393px
     que scrollWidth === clientWidth, y pruébalo en un iPhone real (Safari).
   - Entrega el plan por etapas para migrar Business OS a ese stack conservando todas las
     funciones, cálculos y presets de config.js.
```
