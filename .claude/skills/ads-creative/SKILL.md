---
name: ads-creative
description: Produce textos, titulares, estáticos, carruseles, guiones de reels y prompts de una campaña de Meta Ads de VILLEDA, y la deja lista para importar y aprobar en Business OS. Úsalo al pedir anuncios, copys o creativos.
---
# ads-creative

1. Parte del brief de `ads-strategy`. Escribe `ads-factory/campanas/<marca>-<tema>.json`:

```json
{ "brand": "cacao", "nombre": "CAC San Valentín", "conceptos": [
  { "id": "C1", "seg": "", "prob": "", "obj": "", "ben": "", "prueba": "", "h": "máx. 40", "d": "máx. 30",
    "t": ["texto A", "texto B", "texto C"], "cta": "Enviar mensaje", "foto": "cacao-1.webp" } ] }
```
   `foto` es opcional y debe existir en `business-os/ads/img/`. `req` (opcional) nombra un `pend` que bloquea el concepto.
2. `node business-os/ads/cli.mjs revisar <json>` hasta quedar sin bloqueos evitables. Un dato pendiente no se rodea cambiando palabras: se reporta.
3. `node business-os/ads/cli.mjs piezas <json>` genera anuncios, 5 estáticos, 2 carruseles, 3 guiones, prompts de imagen y de Google Flow, y la estructura de Meta.
4. Entrega el JSON: se importa en Ads Factory → Campañas → Importar, y ahí se aprueba.

Reglas
- Escribe como hablaría el dueño: concreto, corto, sin superlativos ni relleno. Los 3 textos usan ganchos distintos.
- Fotos y logotipos reales. La foto debe mostrar justo el producto y precio que se anuncia. No generes testimonios, personas, obras ni resultados.
- No publiques, no actives y no gastes. Eso lo autoriza el propietario.
