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
   - Entrega el plan por etapas para migrar Business OS a ese stack conservando todas las
     funciones, cálculos y presets de config.js.
```
