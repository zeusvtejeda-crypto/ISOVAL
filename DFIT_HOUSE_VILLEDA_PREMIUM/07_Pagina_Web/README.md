# Sitio (Next.js 16 + TypeScript) — carpeta `dfit-house/` del repo ISOVAL
Instalar: `cd dfit-house && npm i` · Dev: `npm run dev` · Producción: `npm run build && npm start` · Pruebas: `npm run lint`, `npm run seo` (con servidor activo).
Variables: ver `.env.example` (sin secretos). Despliegue: proyecto Vercel con raíz `dfit-house`, dominio `dfithouse.villeda.com.mx` (DNS NO modificado; verificar proveedor y registros antes).
Actualizar precios: panel /admin (o `lib/menu.ts` como datos iniciales). Fotos: pendientes; reemplazar el hero cuando existan fotografías reales.
Salida a producción SOLO tras aprobación del cliente: NEXT_PUBLIC_SITE_LIVE=true, WhatsApp real, precios aprobados, logo vectorial original.
