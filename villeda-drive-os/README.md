# VILLEDA Drive OS
Sistema operativo empresarial para escuelas de manejo. Proyecto independiente. Fase 1: demo comercial navegable.

```bash
npm install
npm run dev        # http://localhost:3000  (/demo = selector de perfiles y recorrido guiado)
npm test           # 30 pruebas: reservas simultáneas, contabilidad, créditos, zona horaria
npm run build
```
Despliegue: Vercel (root directory `villeda-drive-os`). Variables en `.env.example`. En producción: `NEXT_PUBLIC_DEMO_MODE=false`.
Arquitectura, estado real vs simulado y seguridad: `docs/ARQUITECTURA.md`. Esquema: `supabase/migrations/0001_core.sql`.

Todos los datos, precios, pagos, mensajes y métricas son **ficticios/simulados** y están rotulados. Technology powered by VILLEDA Inc.
