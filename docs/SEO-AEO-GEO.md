# Auditoría SEO · AEO · GEO (inicial)

Alcance real de esta pasada: **Cacao en Caja** (`brownies/`) implementado y probado. El resto solo se auditó con comprobaciones superficiales (`grep`), sin Search Console ni crawl: son indicios, no diagnóstico completo.

## Hallazgos (evidencia: lectura de archivos del repo)
| Sitio | Indicio | Prioridad |
|---|---|---|
| Cacao en Caja | Ya tenía metadatos, canonical, JSON-LD (Bakery/Product) y sitemap. Faltaba robots por rastreador, FAQ/AEO, llms.txt, prueba automática | Hecho |
| `/index.html` (ISOVAL) | Sin JSON-LD ni canonical detectados | Alta |
| `bases-box-tepic` | Sin JSON-LD ni canonical detectados | Alta |
| `beautyskin` | Canonical apunta a `beautyskin-tepic.vercel.app` (confirmar dominio definitivo) | Media |
| `new-gomez` | JSON-LD y canonical presentes; robots bloquea `/api/` | OK (revisar) |
| Cacao en Caja | Falta Instagram/email/dirección/horario en `site.contact` → sin `sameAs` ni NAP completo | Alta (datos del propietario) |
| Todos | Sin Search Console / Bing / GA4 / GBP verificados (sin acceso) | Alta |

## Implementado (Cacao en Caja)
- `robots.ts`: búsqueda de IA permitida; entrenamiento bloqueado por defecto.
- Sección FAQ visible en HTML + `FAQPage` JSON-LD (5 preguntas, solo datos reales; la caja de 12 a $499, el resto "se confirma por WhatsApp").
- `/llms.txt` (experimental).
- `npm run seo`: verifica title, description, canonical, H1 único, OG/Twitter, alt, JSON-LD válido y tipos, FAQ visible, robots/sitemap/llms.
- Resultado: `tsc` OK, build OK, `✓ SEO OK (7 nodos JSON-LD)`. Schema Validator / Rich Results Test **no ejecutados** (requieren web).

## Pendiente (propietario)
1. Verificar en Search Console y Bing Webmaster; enviar sitemap; IndexNow opcional.
2. Crear/optimizar Google Business Profile y Bing Places de cada negocio con dirección real.
3. Pasar a `site.contact`: Instagram, email, dirección y horarios reales de Cacao en Caja.
4. Decidir si se permite entrenamiento de IA (hoy bloqueado).
5. Medir Core Web Vitals en PageSpeed (no medido).
6. Aplicar el estándar a los demás sitios (siguiente fase; necesito dominio, dirección, servicios y precios reales de cada uno).

## 90 días — Cacao en Caja (consultas: "brownies artesanales Tepic")
- **Mes 1:** verificación GSC/Bing, GBP con fotos reales, NAP consistente, Instagram enlazado.
- **Mes 2:** 2–3 guías reales (cómo elegir caja para regalo, regalos empresariales en Tepic, qué incluye cada presentación) con fotos propias; pedir reseñas reales a clientes reales.
- **Mes 3:** directorios locales legítimos, colaboraciones reales, revisar consultas en GSC y ajustar FAQ con preguntas reales de clientes.

## Seguimiento mensual por marca
Registrar por proyecto (marcando **real** / **estimado** / **revisión manual**): páginas indexadas, impresiones, clics, CTR, posición media, errores de rastreo (GSC); tráfico de buscadores y referido por IA (GA4: fuentes chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com); menciones en IA (manual: consultar las preguntas objetivo y anotar fecha, plataforma y si cita); Core Web Vitals (PageSpeed); errores de datos estructurados (Search Console).

## ISOVAL / LAB A+A (`/index.html`) — segunda pasada
- Hecho: title/description reales, robots meta, Open Graph/Twitter, JSON-LD (HomeAndConstructionBusiness + 3 Service + FAQPage con las 5 preguntas visibles) y `robots.txt` (búsqueda IA permitida, entrenamiento bloqueado). Alt descriptivo en la foto principal. Corregido desborde horizontal en móvil (`html{overflow-x:clip}`).
- Fluidez: reveals con curva `fluid` más larga, parallax con inercia en el portafolio e inclinación mínima por velocidad de scroll (solo `transform`; desactivado con `prefers-reduced-motion`).
- **No agregado a propósito** (falta dato verificado): canonical, `og:url`, `og:image` absoluta, sitemap y `url` en JSON-LD → necesito el dominio definitivo. Tampoco hay dirección, horarios ni redes oficiales.
- **A revisar por el propietario** (afirmaciones sin fuente en la página; no se tocaron ni se pasaron a datos estructurados): "98 % clientes satisfechos", "+200 proyectos", "+18 % plusvalía anual en Riviera Nayarit", "Valuadores certificados SHF", rangos de costo por m².
- `imgs/*.png` está en `.gitignore`, pero la página usa `imgs/logo.png`: en un despliegue limpio el logo no cargaría.

## Dónde vive cada cosa (hallazgo Cloudflare + Vercel)
- Cloudflare gestiona DNS de: basestipobox.com, boutiqueconstilo.com.mx, cacaoencaja.com, danzafolkloricatepic.edu.mx (pendiente), isoval.com.mx, larisbakehouse.com, reservaagave.com, tubarberia.mx. El token disponible no puede leer registros DNS ni reglas WAF: **no se verificó** que no haya bloqueos a rastreadores.
- reservaagave.com, cacaoencaja.com y basestipobox.com responden desde **Vercel**; isoval.com.mx responde desde Cloudflare.
- Reserva Agave = proyecto Vercel `licoreria-premium` → repo `ISOVAL`, Root Directory `licoreria-premium`, código en la rama `claude/reserva-agave-comercial` (no existe en `main`). Cacao en Caja = proyecto `brownies-luxury` (Root `brownies`). LAB A+A = `labaa-aa` (labaa.xyz). Su último deploy de Reserva Agave falló en la rama de trabajo porque esa carpeta no existía ahí.
- Repos con VILLEDA: `Villeda-finanzas-` (público: revisar que no exponga datos), `villeda-bodega`. Proyectos Vercel `villeda-business-os`, `villeda-drive-os`, `villeda-hospitality`, `villeda-recepcionista-voz` (apps internas: deben ir `noindex`/protegidas).

## Reserva Agave (`licoreria-premium/`)
- Ya tenía: metadatos, canonical, OG, JSON-LD (Organization, WebSite, LiquorStore, Product/Offer), sitemap, contenido editorial indexable y verificación de edad que no oculta el HTML.
- Añadido: robots por rastreador (entrenamiento bloqueado), FAQ visible + `FAQPage` (6 preguntas, solo datos ya publicados), `/llms.txt`, `npm run seo`. Build y SEO OK (14 nodos JSON-LD); móvil/desktop sin desborde ni errores de consola.
- Pendiente: Instagram/dirección/horarios reales para `sameAs` y NAP; confirmar cobertura de entrega (hoy "según tu ubicación").
- Aviso: el sitio nombra marcas de terceros (1800, Don Julio, Herradura…); el precio publicado debe cumplir la regla de margen del propietario (revisar `products.ts`).
