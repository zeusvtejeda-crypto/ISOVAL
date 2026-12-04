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
| WhatsApp oficial, IA, CFDI/PAC, marketing, inventario, LMS, GPS, Calendar, multisucursal UI, reportes PDF/Excel, PWA offline | ⛔ Fase 3 |
| Textos legales | ⛔ borradores por redactar con abogado |
