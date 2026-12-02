# Reserva Agave · Licorería digital premium 3D

Catálogo cinematográfico de tequilas con visor 3D (una sola escena WebGL), catálogo de tarjetas, consulta por WhatsApp y confirmación de mayoría de edad.

**Stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Three.js · React Three Fiber 9 · Drei 10 · Framer Motion · Lucide.

## Ejecutar en local

```bash
cd licoreria-premium
npm install
npm run dev        # http://localhost:3000
```

Producción local: `npm run build && npm start`.

Forzar modo de render (pruebas): `?render=high`, `?render=low`, `?render=2d`.

## Desplegar en Vercel

1. Vercel → **Add New → Project** → importar el repo `ISOVAL`.
2. **Root Directory:** `licoreria-premium` (Framework: Next.js se detecta solo).
3. **Environment Variables:** `NEXT_PUBLIC_WHATSAPP_NUMBER` = número con código de país, solo dígitos (México: `52` + 10 dígitos, p. ej. `523111234567`).
4. **Deploy.** Cada cambio del número requiere redeploy (la variable se incrusta al compilar).

CLI alternativo:

```bash
cd licoreria-premium && npx vercel --prod
```

## Editar el catálogo

Todo vive en **`src/config/products.ts`**:

| Campo | Uso |
|---|---|
| `name` | Nombre visible |
| `price` | Número en MXN, o `null` → "Consultar precio" |
| `presentation` | Ej. `"750 ml"`; `null` lo oculta (no inventar) |
| `availability` | `disponible` · `agotado` · `proximamente` · `consultar` |
| `stock` | Interno; `0` fuerza "Agotado". Nunca se muestra el número |
| `image` | Foto oficial en `/public/products/...` |
| `model3d` | Modelo `.glb/.gltf` en `/public/models/...` |
| `modelScale` | Ajuste fino de escala del GLB (opcional) |
| `ambience` | `key`, `rim`, `bg`: color de luz/halo/fondo de la interfaz |
| `visible` | `false` lo oculta del sitio |
| `contactNumber` | WhatsApp específico del producto (opcional) |

**Agregar una botella:** copia un objeto del arreglo, cambia `id` (único) y campos. El carrusel, las tarjetas y los mensajes de WhatsApp se generan solos.

⚠️ Este archivo llega al navegador: no agregues costos, márgenes ni notas internas.

Marca y datos generales (nombre del negocio, saludo de WhatsApp, días que se recuerda la verificación de edad): `src/config/site.ts`.

## Sustituir fotografías

1. Usa fotos oficiales del producto (autorizadas por la marca o distribuidor), idealmente **PNG/WebP con fondo transparente**, botella vertical centrada, ~1200 px de alto.
2. Guarda en `public/products/don-julio-70.webp`.
3. En `products.ts`: `image: "/products/don-julio-70.webp"`.

Next.js las optimiza (AVIF/WebP, tamaños responsivos) automáticamente. Se usan en tarjetas, detalle y en el modo 2D (dispositivos sin WebGL).

## Sustituir modelos 3D

Mientras `model3d` sea `null`, el visor muestra un **render referencial genérico** (vidrio sin logotipos) con la leyenda "Render referencial, no representa el envase oficial". Al definir un modelo, la leyenda cambia a "Modelo 3D" y se muestran todos los ángulos reales.

1. Consigue un `.glb` fiel a la botella (escaneo/fotogrametría o modelado sobre fotos oficiales). Recomendado: < 3 MB, texturas ≤ 2048 px, comprimido:
   ```bash
   npx @gltf-transform/cli optimize entrada.glb salida.glb --texture-compress webp
   ```
2. Orientación: eje Y hacia arriba, etiqueta frontal mirando a +Z. La escala se normaliza sola (altura de escena); el origen no importa.
3. Guarda en `public/models/don-julio-70.glb` y define `model3d: "/models/don-julio-70.glb"`.
4. Si el archivo falla al cargar, se usa el render referencial automáticamente (ver consola).

> Draco: si tu GLB usa compresión Draco, `useGLTF` de Drei la decodifica con el decodificador alojado por Drei (requiere red). Para evitarlo, usa `optimize` sin Draco o meshopt.

## Arquitectura

```
src/
  app/                 layout (fuentes, metadatos), page, globals.css (tokens, liquid glass)
  config/              products.ts (catálogo) · site.ts (marca, WhatsApp)
  lib/                 format (MXN), whatsapp (enlaces wa.me), useDeviceTier (high/low/2D)
  components/
    Experience.tsx     estado raíz: producto activo, rotación, modal, edad, ambientación CSS
    Hero.tsx           titular, ficha, controles (pausa, zoom, navegación, swipe móvil)
    Stage.tsx          capa de gestos (arrastrar = girar, pellizcar = zoom) + fallback 2D
    three/Scene.tsx    UNA escena WebGL: carrusel 3D, pedestal, luces por producto, partículas
    three/Bottle.tsx   GLB oficial o render referencial (con fallback ante errores)
    Catalog.tsx        tarjetas con aparición al scroll y profundidad 3D
    ProductModal.tsx   detalle + WhatsApp + "ver en el visor"
    AgeGate.tsx        +18 (se recuerda 30 días en el navegador)
    Chrome.tsx         header, WhatsApp flotante, consumo responsable, footer
```

## Rendimiento y accesibilidad

- Una sola escena WebGL para todas las botellas; se pausa fuera de pantalla o con la pestaña oculta.
- El 3D se monta solo tras confirmar la edad; carga diferida (`next/dynamic`).
- Detección de gama baja (núcleos, memoria, ahorro de datos) → menos partículas, sin sombras de contacto, menor DPR; `PerformanceMonitor` baja la resolución si caen los FPS.
- Sin WebGL → fotografía con flotación sutil (sin simular 360°).
- `prefers-reduced-motion`: sin autorrotación, flotación ni parallax; transiciones instantáneas.
- Botón para pausar la rotación; navegación con teclado (← →), foco visible, etiquetas ARIA.

## Pendientes antes de publicar

- [ ] Número de WhatsApp definitivo (`NEXT_PUBLIC_WHATSAPP_NUMBER`).
- [ ] Fotos oficiales y/o modelos GLB por producto.
- [ ] Confirmar presentación (ml) y disponibilidad real de cada botella.
- [ ] Precio de Maestro Dobel y variante exacta.
- [ ] Nombre comercial definitivo (`site.ts`).
