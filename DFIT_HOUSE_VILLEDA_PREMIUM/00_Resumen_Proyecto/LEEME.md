# D Fit House × VILLEDA — estado al 2026-12-22
**Hecho:** sitio (inicio, menú con búsqueda/filtros/variantes/complementos, carrito persistente, pedido por WhatsApp, nosotros, ubicación, privacidad, 404, favicon, sitemap, robots, JSON-LD) · panel /admin · menú impreso (PDF digital, PDF con sangrado 3 mm, PNG, versión WhatsApp, editable) · QR (PNG/SVG/PDF) · tarjeta de mesa 10×15, cartel A4, sticker 7×7, pantalla 1920×1080, cartel nuevo menú, tarjeta digital · 10 posts, 5 historias, carrusel (5), 4 portadas destacadas, portada Facebook, bios y textos · mini manual de identidad.
**Todo lo visual está en BORRADOR:** precios sin aprobar, sin fotografías reales, logo = recorte de captura de Instagram, QR apunta a una URL aún no publicada.
**Pendiente del cliente:** precios aprobados, WhatsApp autorizado, dirección y horarios, menú de bebidas, fotografías reales, logo original vectorial, promociones aprobadas, historia del negocio, responsable legal del aviso de privacidad, imprenta (medidas/sangrado/perfil de color).
**Pendiente de VILLEDA:** proyecto Supabase + variables, repo independiente `dfit-house-villeda`, Vercel y DNS (sin tocar otros subdominios), Search Console/GA4, regenerar QR definitivo con la URL activa y probarlo, validar JSON-LD, Lighthouse en producción, motion/drawer lateral, carga de fotos en el panel.
**No existe aún:** URL pública, repositorio independiente, ZIP final aprobado por el cliente.
Regenerar gráficos: `cd _src && npm i && node build.mjs`.

## Actualización 2026-12-22
- Logo original (PNG alta resolución) recibido del cliente: `01_Identidad_Visual/Logo_original_recibido_del_cliente.png`. Falta vectorial.
- Menú impreso con foto en portada y página de Frappés (Pro/Fresa $55, Oreo $65 "desde"; Fresa tenía un cartel con $60 → confirmar; Vainilla promo verano sin precio → pendiente). Precios siguen por aprobar.
- QR final: `05_Codigos_QR/QR_menu.*` → https://dfithouse.villeda.com.mx/menu?utm_source=qr… (decodificado OK). Solo abre cuando el CNAME `dfithouse` esté en el DNS; no imprimir antes de aprobar precios.
