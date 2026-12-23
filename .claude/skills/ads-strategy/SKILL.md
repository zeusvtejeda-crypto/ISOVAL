---
name: ads-strategy
description: Convierte la ficha de marca y la investigación en una matriz de hipótesis y un brief de campaña de Meta Ads para clientes de VILLEDA. Úsalo al pedir estrategia, públicos, ángulos o brief publicitario.
---
# ads-strategy

1. `node business-os/ads/cli.mjs ficha <marca>` y, si existe, `ads-factory/investigacion/<marca>.md`.
2. Arma 5 conceptos que no repitan `angulosUsados`. Cada uno cruza público, problema, objeción, beneficio y una prueba tomada de `hechos`.
3. Escribe la hipótesis: "Si a [público] le mostramos [beneficio] con [prueba], habrá más conversaciones por peso que con los demás conceptos".
4. Propón objetivo, zona, edad, presupuesto diario y días. Explica que el presupuesto es punto de partida, no proyección.
5. Lista los `pend` que bloquean cada concepto.

Reglas
- Solo hechos y precios `vigente`. Lo que falte se pregunta; no se inventa.
- Prueba 2 o 3 conceptos a la vez si el presupuesto diario es bajo.
- Alcohol: solo adultos, y confirmar permisos. Salud: sin antes y después ni promesas.
- Siguiente paso: `ads-creative`.
