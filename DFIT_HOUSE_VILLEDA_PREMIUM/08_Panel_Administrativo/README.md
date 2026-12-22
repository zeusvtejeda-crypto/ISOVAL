# Panel /admin
- Login con contraseña (ADMIN_PASSWORD ≥10 car.) y cookie firmada HMAC (ADMIN_SECRET ≥16), httpOnly, 8 h. Todas las acciones de escritura validan sesión en el servidor.
- Persistencia: tabla `app_data` en Supabase (`dfit-house/supabase/schema.sql`), acceso solo con SUPABASE_SERVICE_KEY en servidor (RLS activa, sin políticas). Sin esas variables en producción, el guardado falla a propósito.
- Funciones: editar nombre/descripción/precios/variantes/complementos, visible, agotado, nuevo producto, orden de categorías, WhatsApp/teléfono/horarios/dirección.
- **Pendiente:** carga de fotografías (requiere Supabase Storage), borrar productos (se desactivan), usuarios múltiples. No usar localStorage como base.
