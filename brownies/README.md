# Brownies Luxury Experience — Next.js

Next.js (App Router) · TypeScript · Tailwind v4 · GSAP + ScrollTrigger · Motion · Lenis · Lucide.

## Arrancar
```bash
cd brownies && npm install
cp .env.example .env.local   # pon NEXT_PUBLIC_WHATSAPP=52XXXXXXXXXX y NEXT_PUBLIC_SITE_URL
npm run dev                  # http://localhost:3000
npm run build
```

## Editar (todo en `src/config/site.ts`)
- Nombre de marca, contacto, productos, **precios** (`price: null` = "Precio por confirmar").
- Fotos reales: copia a `public/fotos/` y pon la ruta (`image: "/fotos/caja-6.jpg"`, `images.hero`, etc.). Sin foto se muestra un espacio preparado; no se generan imágenes falsas. `showSlotHints: false` oculta las rutas sugeridas.

## Vercel
Importa el repo, **Root Directory = `brownies`**, define las 2 variables de entorno. Sin más configuración.

## Notas
- Preloader: progreso real (fuentes + load + imágenes configuradas), botón "Omitir", se salta en visitas repetidas de la sesión y con `prefers-reduced-motion`.
- Scroll pinned/horizontal solo con movimiento permitido; en móvil la escena 3 se apila.
- React Three Fiber no se incluye: no hay modelos 3D reales.

Despliegue: Vercel, Root Directory `brownies`, variable `NEXT_PUBLIC_WHATSAPP`.
