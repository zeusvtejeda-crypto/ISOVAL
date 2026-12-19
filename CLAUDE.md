# Estándar VILLEDA Inc. — SEO + AEO + GEO (obligatorio en todo sitio)

Aplica a cada sitio de este repo. No garantiza posiciones ni menciones de IA; solo maximiza posibilidades con prácticas legítimas. No declares indexación, verificación o integración sin evidencia.

## Reglas
1. **Contenido comercial en HTML** (SSR/SSG), nunca solo en imágenes, canvas o animaciones.
2. Por página: `title` único (20–70), `description` (70–170), canonical absoluto, un solo H1, `lang`, Open Graph + Twitter Card, `alt` en toda imagen.
3. **JSON-LD** válido y coherente con el contenido visible: Organization, WebSite, LocalBusiness (subtipo correcto), Product/Offer solo con precio real, FAQPage solo si las preguntas están visibles. Sin reseñas, ratings ni datos inventados.
4. **AEO**: preguntas reales de clientes (qué ofrece, cuánto cuesta, dónde, cómo pedir), respuesta directa en 1–2 frases. Solo datos verificados; si no se conoce, "se confirma por WhatsApp".
5. **robots.txt**: permitir rastreadores de búsqueda (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User). Entrenamiento (GPTBot, ClaudeBot, Google-Extended, CCBot, anthropic-ai, Applebot-Extended) **bloqueado por defecto**; cambiarlo es decisión del propietario. Bloquear siempre paneles, CRM, APIs y datos de clientes. Revisar que Cloudflare/Vercel no bloqueen rastreadores legítimos; nunca desactivar la seguridad globalmente.
6. `sitemap.xml` + `robots.txt`; `llms.txt` es **experimental**, solo datos públicos.
7. **SEO local**: NAP consistente, ciudad/cobertura reales. Sin páginas masivas de ciudades ni sucursales inventadas.
8. No tocar identidad visual, animaciones, funcionalidad comercial ni URLs posicionadas sin justificación.
9. Antes de desplegar: `npm run build && npm run seo` (ver `brownies/scripts/seo-check.mjs`, reutilizable copiándolo). Falla = no se despliega.
10. Medir LCP ≤ 2.5 s, CLS < 0.1, INP ≤ 200 ms con PageSpeed/Lighthouse; no afirmar metas sin medición.

## Pasos externos (propietario; Claude no los da por hechos)
Search Console (var. `NEXT_PUBLIC_GSC_VERIFICATION`), Bing Webmaster Tools, GA4, Google Business Profile, Bing Places, IndexNow.

Auditoría y plan: `docs/SEO-AEO-GEO.md`.
