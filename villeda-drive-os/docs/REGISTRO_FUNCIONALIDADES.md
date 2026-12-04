# Registro de funcionalidades
Leyenda: ✅ implementado y probado · 🟡 implementado sin probar contra servicio real · 🎭 demo/simulado · ⛔ pendiente

| Área | Estado |
|---|---|
| Motor de reservaciones, créditos, partida doble, zona horaria | ✅ (pruebas unitarias) |
| Matriz RBAC (13 roles) | ✅ lógica probada · 🟡 aplicación en rutas reales pendiente de BD |
| Verificación de webhooks Stripe / Mercado Pago, idempotencia de pagos | ✅ lógica probada · 🟡 sin cuenta de proveedor real |
| URLs firmadas con vencimiento, códigos de constancia, rate limit | ✅ lógica probada |
| Evaluaciones de conducción (14 competencias) | ✅ lógica · 🎭 UI sin persistencia |
| API `/api/reservas` (valida, limita, 409 con alternativas) | ✅ en demo (memoria) |
| Puerta de acceso `proxy.ts` (Supabase Auth, falla cerrado) | 🟡 sin proyecto Supabase conectado |
| SQL: esquema, RLS, RPC atómicas, inmutabilidad | 🟡 escrito, no ejecutado (ver `PRUEBAS_SQL.md`) |
| Web pública, panel, portales, CRM, flotilla, caja, finanzas | 🎭 datos ficticios |
| Pagos reales, MFA/passkeys, backups, CMS | ⛔ requiere cuentas/credenciales y trabajo de integración |
| Reportes CSV (alumnos, clases, pólizas, rentabilidad) con filtro por permiso | ✅ · PDF vía imprimir del navegador |
| Prenómina (fijo/hora/clase/comisión/mixto), cobranza por antigüedad, inventario con póliza, métricas de marketing | ✅ lógica probada · 🎭 datos ficticios |
| Mensajería: plantillas, consentimiento, ventana 24 h, cola, adaptador WhatsApp Cloud API | ✅ reglas probadas · 🟡 envío real sin probar (sin credenciales) |
| Facturación: validación de solicitud (RFC, CP, claves) | ✅ formato · ⛔ timbrado CFDI requiere PAC |
| Asistente ejecutivo con permisos (sin LLM) | ✅ · ⛔ asistente conversacional con IA requiere clave API |
| Aula virtual: examen de práctica | 🎭 banco genérico, por validar con reglamento local |
| Constancias con QR y verificación firmada | ✅ firma/QR · 🎭 sin registro en BD (vigencia/revocación Fase 2) |
| PWA: service worker solo de activos estáticos públicos | ✅ · ⛔ agenda sin conexión y sincronización no implementadas |
| Integraciones Meta/Google Ads, Calendar, Maps, GPS, Search Console | ⛔ requieren cuentas y OAuth |
| Multisucursal en UI, CMS editable, MFA/passkeys, backups automáticos, pagos reales | ⛔ requieren BD y credenciales |
| Textos legales | ⛔ borradores por redactar con abogado |
