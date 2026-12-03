---
description: "Auditoría completa de un proyecto (arquitectura, diseño, seguridad, rendimiento). Uso /auditoria business-os"
agent: arquitecto
---
Audita la carpeta `$ARGUMENTS` de este repo.

1. Lee AGENTS.md y `$ARGUMENTS/README.md`.
2. Lanza en paralelo: subagente `seguridad` (hallazgos por severidad) y subagente `qa` (errores y regresiones).
3. Entrega un reporte breve: estado actual, top 10 mejoras ordenadas por impacto/esfuerzo, riesgos, y plan por etapas.
4. Guarda el reporte en `docs/auditorias/$ARGUMENTS.md` y agrega las tareas a `docs/TASKS.md`.

No edites código del proyecto.
