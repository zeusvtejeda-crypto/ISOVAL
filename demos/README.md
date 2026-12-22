# Demos para prospectos (VILLEDA Inc.)

12 propuestas de sitio, una identidad por negocio. **Ninguna es oficial**: llevan aviso visible y `noindex`. No publicar una versión indexable sin autorización del negocio.

| Comando | Qué hace |
|---|---|
| `node build.mjs [slug]` | Genera `sites/<slug>/` |
| `node serve.mjs` | Vista previa: `http://localhost:4173/<slug>/` |
| `node check.mjs` | SEO, menú, validación y mensaje (`--og` regenera `og.jpg`) |
| `node shot.mjs <carpeta> all 320,390,1440` | Capturas, desbordes y consola |
| `CLOUDFLARE_API_TOKEN=… node deploy.mjs` | Publica los demos en `villeda-demos.<cuenta>.workers.dev/<slug>/`, siempre `noindex` |
| `PUBLISH=<slug> SITE_URL=https://dominio node build.mjs` | Versión indexable, ya sin aviso |

- `data.mjs`: datos de cada negocio. `src/<slug>.mjs`: diseño. `base.mjs`: accesibilidad, formulario y horario en vivo.
- El canonical `<slug>.villeda.com.mx` es una propuesta; esos subdominios no existen todavía.
- Los formularios preparan un SMS en el teléfono del cliente. No guardan ni envían datos a ningún servidor.

## Confirmar con cada negocio
- Horario, teléfono y dirección (Google Maps, 2026-12-22), y si el número recibe SMS o WhatsApp.
- Los datos de `terceros` en `data.mjs` (directorios y prensa): años de operación, servicios y platillos.
- Listas de ejemplo: síntomas de Moreno's, estilos de rin de Andy's, panes de San Antonio y servicios de las dos barberías.
- Logo y fotos reales. Las ilustraciones son originales y no muestran sus instalaciones ni productos.
- **Polas Mariscos**: hay directorios que listan polasmariscos.com. Presentarlo como rediseño.
