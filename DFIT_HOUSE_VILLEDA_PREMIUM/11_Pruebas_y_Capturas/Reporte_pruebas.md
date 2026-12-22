# Pruebas ejecutadas (2026-12-22)
| Prueba | Resultado |
|---|---|
| `tsc --noEmit` / `next build` | pasa |
| `npm run seo` (5 páginas) | pasa |
| Flujo menú → variante → carrito → pedido (Playwright, 390 y 1440 px) | pasa; abre WhatsApp con mensaje armado (envío real no probado: wa.me bloqueado en el entorno) |
| Scroll horizontal 320/375/390/430/768/1024/1440/1920 × 6 rutas | ninguno (responsive.txt) |
| Panel /admin: login incorrecto/correcto, editar precio, marcar agotado, reflejo en /menu, acceso sin sesión | pasa en modo desarrollo (almacén local) |
| Panel con Supabase real | **NO probado** (sin proyecto/credenciales) |
| Lighthouse móvil | ver 09_SEO_y_Rendimiento |
| Lectura de QR con varios dispositivos | **NO probada**; QR en BORRADOR hasta que la URL esté activa |
| Teclado/lector de pantalla, foco en modales | revisión de código parcial; sin auditoría manual completa |
