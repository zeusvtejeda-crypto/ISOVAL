# VILLEDA Drive OS — Arquitectura y estado

## Qué es real hoy (Fase 1)
| Componente | Estado |
|---|---|
| Motor de reservaciones (`src/lib/booking.ts`) | **Real**, función pura probada: horario sucursal/instructor, festivos, ausencias, buffer, transmisión, mantenimiento, falla crítica, documentos vencidos, bloqueos, saldo, anticipación, alternativas |
| Contabilidad partida doble (`ledger.ts`) | **Real**, centavos enteros, idempotente, contramovimientos, anticipo = pasivo |
| Cartera de créditos (`credits.ts`) | **Real**, idempotente, sin saldo negativo |
| Zona horaria America/Mazatlan | **Real** (probado) |
| Esquema PostgreSQL + RLS (`supabase/migrations/0001_core.sql`) | **Escrito, sin ejecutar** contra una BD (Fase 2) |
| UI: web pública, reservar, panel, portales alumno/instructor, demo | **Funcional con datos ficticios** en memoria del navegador |
| Pagos, WhatsApp, IA, CFDI, GPS, Calendar, Auth/MFA | **No implementados / simulados** y rotulados como tales |

## Decisiones de seguridad
- Anti doble reserva: en BD con `EXCLUDE USING gist` (instructor y vehículo); el motor TS solo valida y propone alternativas.
- Pagos: confirmación solo por webhook autenticado + `unique(provider, provider_event_id)`; jamás por la UI.
- Libros inmutables (triggers); correcciones por contramovimiento; pólizas deben cuadrar (constraint trigger).
- RLS por tenant en todas las tablas; permisos validados en servidor/BD (el frontend solo oculta).
- Selector de perfiles solo con `NEXT_PUBLIC_DEMO_MODE` ≠ `false`. Sin contraseñas maestras ni puertas traseras.
- Cabeceras de seguridad y CSP en `next.config.ts` (endurecer con nonces en Fase 2).
- `robots`/`noindex` en paneles **no** sustituyen autenticación.

## Matriz de permisos (resumen)
Propietario/Socio/Director: todo su tenant · Gerente/Admin: operación sin permisos · Contador: finanzas lectura/exportación · Recepción: alumnos, agenda, caja · Ventas: CRM · Instructor: su agenda · Flotilla: vehículos · Alumno/Tutor: lo propio · Superadmin técnico: infraestructura, sin datos personales sin autorización registrada.

## Pendiente (roadmap)
Fase 2: BD conectada, Auth+MFA+passkeys, reservas transaccionales vía RPC, pagos reales, caja/cobranza persistentes, expedientes con storage privado y URL firmadas, evaluaciones, backups.
Fase 3: WhatsApp oficial, IA, CFDI (PAC, verificar SAT), marketing, inventario, LMS, multisucursal UI, constancias con QR.
Textos legales: borradores; verificar requisitos locales en Tepic con profesional antes de habilitar.
