# Verificación de SQL (pendiente de ejecutar)
Las migraciones 0001/0002 **no se han ejecutado** contra PostgreSQL en esta sesión. Antes de producción:
1. `supabase db reset` en un proyecto de pruebas.
2. Dos sesiones concurrentes llamando `book_slot` con el mismo instructor/horario → una debe fallar con 23P01.
3. `apply_payment` dos veces con el mismo `event` → segunda devuelve `false`.
4. Usuario de tenant A consultando datos de tenant B → 0 filas (RLS).
5. `update`/`delete` sobre `journal_entries` → excepción de inmutabilidad.
6. `has_role` por cada rol de `docs/ARQUITECTURA.md` (matriz).
