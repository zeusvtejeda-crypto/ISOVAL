# VILLEDA Business OS 2.0 · demo

Sistema administrativo demo (agenda, ventas, clientes, gastos y reportes) para mostrarlo a prospectos. Interfaz "VILLEDA Liquid UI".

- **Sin dependencias ni build:** `index.html` + `config.js` (rubros). Se puede abrir directo o servir como estático.
- **Datos:** solo en `localStorage` de este dispositivo (`vos:<rubro>:db`, esquema v1, compatible con v1). Son datos de ejemplo, no de un negocio real.
- **Rubros:** barbería, pilates, clínica dental, taller, restaurante, gimnasio y tienda. Para un cliente, copia un preset en `config.js`.

## Qué incluye
- Barra lateral de cristal que se puede contraer (en iPad queda como barra compacta) y dock inferior con hoja "Más" en iPhone.
- Centro de operaciones tipo Bento con filtro de periodo (Hoy, 7 días, 30 días, Mes) y comparativos.
- Widgets que se pueden reordenar (arrastrando o con flechas), ocultar y cambiar de tamaño. El diseño se guarda en `vos:layout`.
- Gráficas SVG propias con tooltip, sparklines, meta con proyección, flujo neto y alertas calculadas con reglas.
- Tablas con búsqueda, orden, paginación y encabezado fijo.
- Command Center (⌘K / Ctrl+K): navegación, acciones, búsqueda de clientes, vender un concepto, folios, tema y rubro.
- Temas oscuro, claro y automático, con `prefers-reduced-motion` respetado.
- PWA: `manifest.webmanifest`, `sw.js` (red primero; caché solo como respaldo) e iconos.
- Panel VILLEDA AI: **no está conectado a ninguna IA**. Muestra un resumen calculado con reglas y el plan de integración (endpoint en servidor, con la clave fuera del navegador).

## No incluye (versión contratada)
Base de datos en la nube, usuarios y contraseñas, respaldo automático, IA real, cuentas por cobrar o pagar, inventario ni contabilidad.

## Deploy
Es un sitio estático: sube la carpeta tal cual (GitHub Pages en `/business-os/` o Vercel). El service worker solo se registra en HTTPS.
