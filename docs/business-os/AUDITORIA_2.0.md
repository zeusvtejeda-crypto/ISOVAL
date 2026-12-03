# Business OS 2.0 — Auditoría y plan (2026-12-03)

Fuente: `business-os/` (copia fiel de lo publicado en Vercel `villeda-business-os`, tomada del despliegue).

## 1. Arquitectura real
| Pieza | Estado |
|---|---|
| Código | 1 archivo `index.html` (1,239 líneas, ~146 KB: CSS + JS en línea), sin framework ni build |
| Config | `config.js`: 7 presets (barbería, pilates, clínica, taller, restaurante, gimnasio, tienda). Datos de demostración |
| Datos | `localStorage`: `vos:rubro`, `vos:nav`, `vos:theme`, `vos:<rubro>:db` (`{v,demo,folio,cfg,cat,clientes,citas,ventas,gastos}`) |
| Backend / auth | **No existe**. Sin usuarios, sin servidor, sin API |
| PWA | `sw.js` red primero para la app, caché como respaldo; manifest es-MX |
| Hosts externos | Google Fonts y `wa.me` (enlaces). Ninguna llave de API en el frontend ✓ |
| Despliegue | Vercel por CLI (no conectado a git) |

## 2. Módulos
| Vista | Qué hace |
|---|---|
| Inicio | Métricas, gráficas (SVG propio), widgets reordenables, alertas |
| Agenda | Citas por día y staff, cobrar cita |
| Vender | Punto de venta, ticket, folio |
| Clientes | Tabla, ficha, inactivos 30 días |
| Gastos | Captura por categoría |
| Reportes | Periodo, comparativo, exportar CSV |
| Ajustes | Negocio, catálogo, respaldo JSON, ejemplo / en blanco |
| Global | Cmd+K (Command Center), alertas, tema claro/oscuro, cambio de rubro |
| VILLEDA AI | **Sin conectar** (lo declara). Solo resumen calculado con reglas. Correcto, no simula IA |

## 3. Cinco cambios de mayor impacto
| # | Cambio | Impacto | Riesgo |
|---|---|---|---|
| 1 | **Protección de datos** (hecho, ver §5) | Evita pérdida silenciosa | Bajo |
| 2 | **Base de datos real + usuarios**: migrar a stack `villeda-bodega` (Postgres Neon/Supabase, Better Auth, roles, multiempresa) | Pasa de demo a producto vendible | Alto: requiere tu aprobación y credenciales |
| 3 | **CRM**: embudo de prospectos (etapas, origen, seguimiento, valor), plantillas WhatsApp con envío **manual** | Ventas | Medio |
| 4 | **Panel ejecutivo**: margen por servicio, ticket promedio, retención, flujo de caja, meta vs real | Decisiones | Bajo-medio |
| 5 | **VILLEDA AI real**: función serverless con llave en servidor, solo lectura + propuestas que tú apruebas | Productividad | Medio: costo de API |

SEO, Creative Studio y Agent Command Center van después (prioridad: diseño, CRM, comercial).

## 4. Modificaciones por archivo
| Archivo | Cambio |
|---|---|
| `business-os/index.html` | §5 hecho. Siguiente: vista `prospectos` (CRM) dentro del mismo patrón `render()`/`TABS`; widgets ejecutivos en `ctxInicio` |
| `business-os/config.js` | Etapas de embudo y plantillas de mensaje por rubro |
| `business-os/sw.js` | Subir versión de caché en cada entrega (hoy `vos-v2.0.1`) |
| `scripts/qa-*.cjs` | Una prueba por funcionalidad nueva |
| Nuevo repo / `apps/` | Business OS 2.0 en el stack estándar (etapa 2), conservando cálculos y presets |
| `api/ai.js` (Vercel) | Endpoint de IA con llave en variable de entorno (etapa 5) |

## 5. Primer cambio implementado: protección de datos
Antes había 2 rutas de pérdida sin aviso:
- Datos guardados ilegibles → se reemplazaban por datos de ejemplo.
- Restaurar / Recargar ejemplo / Empezar en blanco → reemplazaban sin copia. La validación del respaldo solo revisaba `ventas` y `cfg`.

Ahora:
- Datos ilegibles se guardan en `vos:<rubro>:db:recuperado:<fecha>` y se avisa.
- Antes de restaurar, recargar ejemplo o empezar en blanco se guarda `vos:<rubro>:db:previo`.
- Botón **Recuperar copia anterior** en Ajustes → Respaldo (intercambia actual ↔ copia).
- El respaldo debe traer `cfg` y las listas `ventas`, `clientes`, `citas`, `gastos`, `cat`.

Pruebas: `node scripts/qa-respaldo.cjs business-os` (11/11) y `node scripts/qa-sin-scroll-lateral.cjs business-os` (7 vistas × 4 anchos, OK).

## 6. Repos open source evaluados (solo lectura de su página; nada instalado ni ejecutado)
| Repo | Qué es | Licencia | Uso recomendado |
|---|---|---|---|
| AgriciDaniel/claude-seo | Plugin Claude Code de auditoría SEO | MIT | Herramienta interna para auditar sitios de clientes; resultados se guardan como reporte. No embeber |
| tt-a1i/archify | Diagramas/explicadores HTML desde código | Apache-2.0 | Documentar arquitectura (`docs/`). Instalador usa `npx` de dominio externo: revisar antes |
| nexu-io/open-design | Estudio de diseño IA local (Next.js, Electron) | Apache-2.0 | Prototipos en la Mac. Llaves propias. Instalador `curl \| sh`: revisar antes |
| coollabsio/coolify | PaaS autoalojado (alternativa a Vercel) | Apache-2.0 | Solo evaluar para la API (etapa 2) en un VPS. **No reemplaza Vercel** sin tu aprobación |
| paperclipai/paperclip | Orquestador de equipos de agentes IA | MIT | Fase posterior. Telemetría activa por defecto, `npx @latest` sin versión fija |

Ninguno se integra como componente React. Todos requieren revisar su script de instalación antes de correrlo.

## 7. Decisiones que requieren autorización
1. Publicar en Vercel producción (fix de desplazamiento lateral + protección de datos).
2. Etapa 2: base de datos real. Elegir Neon o Supabase y crear repo/proyecto.
3. Llave de IA (Anthropic/OpenAI) y tope de gasto mensual para VILLEDA AI.
4. Qué rubro piloto usa el CRM primero (con datos reales del cliente).
5. Instalar alguna herramienta de §6 en la Mac.
