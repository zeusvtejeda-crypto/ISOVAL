# Panel /admin
- Login con contraseña (ADMIN_PASSWORD ≥10 car.) y cookie firmada HMAC (ADMIN_SECRET ≥16), httpOnly, 8 h. Todas las acciones de escritura validan sesión en el servidor.
- Persistencia: proyecto Supabase `dfit-house` (zxfsnxnunqefzeslxcxy), tabla `app_data` (RLS activa, sin políticas). El sitio habla con la Edge Function `menu-store` usando STORE_URL + STORE_TOKEN (solo servidor; en Supabase solo se guarda el hash sha256 del token). Sin esas variables en producción, el guardado falla a propósito.
- Estado 2026-12-22: lectura verificada (edge function responde 200 desde el sitio en Vercel); la escritura desde /admin en producción aún no se ha probado con el navegador.
- Funciones: editar nombre/descripción/precios/variantes/complementos, visible, agotado, nuevo producto, orden de categorías, WhatsApp/teléfono/horarios/dirección.
- **Pendiente:** carga de fotografías (requiere Supabase Storage), borrar productos (se desactivan), usuarios múltiples. No usar localStorage como base.
