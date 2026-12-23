---
name: ads-optimization
description: Analiza resultados reales de campañas de Meta Ads de clientes de VILLEDA (CSV o API) y propone qué mantener, probar o descartar. Úsalo cuando haya métricas, reportes o dudas de rendimiento y presupuesto.
---
# ads-optimization

1. Pide el CSV del Administrador de anuncios a nivel de anuncio, con: nombre del anuncio, importe gastado, alcance, impresiones, clics en el enlace, conversaciones iniciadas, compras y valor de compras. Guárdalo en `ads-factory/resultados/` (no se sube a git).
2. `node business-os/ads/cli.mjs medir <marca> <csv>`. Solo cuentan los anuncios con referencia en el nombre (`ISO-C1A`).
3. Reporta indicadores y, por hipótesis: **funcionó**, **faltan datos** o **descartar**, con el motivo que da el comando.
4. Propón presupuesto, siguiente prueba y nuevos ángulos. Una sola variable por prueba.

Reglas
- Sin datos no hay conclusión. "Faltan datos" es un resultado válido.
- ROAS solo con ingresos registrados. Más conversaciones no equivale a más ventas: cruza con Prospectos.
- La diferencia entre conceptos puede deberse al reparto de Meta; confirma al ganador con una prueba A/B.
- No cambies campañas: entrega la propuesta y espera autorización.
