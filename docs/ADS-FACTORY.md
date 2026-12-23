# VILLEDA Ads Factory

Módulo de Business OS para investigar, crear, autorizar y medir campañas de Meta Ads. **No publica ni gasta**: no contiene llamadas de escritura a Meta.

## Uso
1. **Clientes**: marca los datos confirmados y captura precios vigentes.
2. **Competencia**: abre la Biblioteca de anuncios y registra lo que ves.
3. **Campañas**: fecha, presupuesto y conceptos. **Creativos**: descarga PNG, guiones y prompts.
4. **Aprobaciones**: autoriza cada concepto y el presupuesto. Cualquier cambio regresa la campaña a borrador.
5. Carga los anuncios en Meta **en pausa**, con la referencia en el nombre (`ISO-C1A`).
6. **Resultados**: importa el CSV. **Prospectos**: registra la `Ref:` que llega en el mensaje de WhatsApp.

## Arquitectura
| Archivo | Función |
|---|---|
| `business-os/ads/brands.js` | Fichas de marca. Es público |
| `business-os/ads/engine.js` | Reglas, piezas, importación, KPI y veredictos |
| `business-os/ads/ui.js` | Interfaz |
| `business-os/ads/cli.mjs` | Las mismas reglas en terminal, para los skills |
| `business-os/api/meta.js` | Métricas de Meta, solo lectura |
| `business-os/api/ads-ai.js` | Conceptos con Gemini, siempre como borrador |
| `.claude/skills/ads-*` | Los 4 skills |

Los datos se guardan en el dispositivo y, con cuenta autorizada, en `vos_data` (rubro `ads`) con el control de versiones existente.

## Estado
| Integración | Estado |
|---|---|
| Panel, creativos, aprobaciones, CSV, PDF, CRM, CLI | Funciona, probado en local |
| Acceso, sincronización, IA y Meta en producción | Código listo; falta configurar y probar con cuentas reales |
| Publicar anuncios, n8n, ChatGPT | No incluido |

## Configuración en Vercel
| Variable | Valor |
|---|---|
| `ADS_OWNER_EMAILS` | Correos autorizados, separados por coma. **Crea primero la cuenta** en Business OS y después agrega el correo: el registro no verifica la propiedad del correo |
| `META_ACCESS_TOKEN` | Token de usuario del sistema con permiso `ads_read` únicamente |
| `META_AD_ACCOUNTS` | `{"isoval":"act_123","cacao":"act_456"}` |
| `META_API_VERSION` | Opcional; predeterminada `v24.0` |

## Cómo decide
Compara conversaciones por peso gastado de cada concepto contra el resto (90% de confianza). Exige 1,000 impresiones por concepto y 10 conversaciones en total; si no, responde "Faltan datos".

## Agregar un cliente
Panel → Clientes → Nuevo cliente. Para usarlo también en los skills, agrega su ficha en `brands.js`.
