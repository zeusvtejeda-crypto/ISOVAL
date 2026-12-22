# SEO y rendimiento (medido, no estimado)
Lighthouse móvil sobre build de producción en localhost (2026-12-22): Rendimiento 96 · Accesibilidad 96 · Buenas prácticas 100 · SEO 69 · LCP 0.8 s · CLS 0.
- **SEO 69 es esperado:** el sitio está con `noindex` (NEXT_PUBLIC_SITE_LIVE=false) hasta que el cliente apruebe. Volver a medir con SITE_LIVE=true y en el dominio real.
- INP no se midió (requiere prueba de campo). Medición en localhost ≠ medición en Vercel: repetir con PageSpeed tras publicar.
- `npm run seo` (title 20–70, description 70–170, un H1, canonical, lang, OG, alt) pasa en las 5 páginas indexables.
- JSON-LD: Restaurant (nombre, url, logo, menú, Instagram, localidad Tepic/Nayarit) y Menu/MenuItem/Offer con precios por aprobar. Sin reseñas, ratings, coordenadas ni rango de precios. **No validado** en validator.schema.org / Rich Results Test (no accesibles desde este entorno): validar al publicar.
- Search Console, GA4, eventos (menu_view, add_to_cart…): NO implementados; requieren autorización y IDs del propietario.
