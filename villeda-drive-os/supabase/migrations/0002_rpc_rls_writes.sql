-- Fase 2 · operaciones atómicas en BD + políticas de escritura. Revisar y probar en un proyecto Supabase real antes de producción.

-- Reserva atómica: la BD (EXCLUDE) es la autoridad anti-duplicados. Reintenta/propaga conflicto como error 23P01.
create or replace function book_slot(p_tenant uuid, p_branch uuid, p_student uuid, p_service uuid, p_instructor uuid, p_vehicle uuid, p_start timestamptz, p_minutes int)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_veh vehicles%rowtype; begin
  if not has_role(p_tenant, array['propietario','socio','director','gerente','administrador','recepcion','alumno','tutor']::app_role[]) then raise exception 'forbidden' using errcode='42501'; end if;
  select * into v_veh from vehicles where id = p_vehicle and tenant_id = p_tenant for share;
  if v_veh.critical_fault or v_veh.status in ('mantenimiento','fuera_de_servicio') or v_veh.insurance_expires < p_start::date or v_veh.circulation_card_expires < p_start::date then raise exception 'vehiculo_no_disponible' using errcode='P0001'; end if;
  insert into bookings (tenant_id, branch_id, student_id, service_id, instructor_id, vehicle_id, during, status)
  values (p_tenant, p_branch, p_student, p_service, p_instructor, p_vehicle, tstzrange(p_start, p_start + make_interval(mins => p_minutes)), 'pendiente') returning id into v_id;
  insert into audit_log (tenant_id, actor, action, entity, entity_id) values (p_tenant, auth.uid(), 'book_slot', 'bookings', v_id::text);
  return v_id; end $$;

-- Aplicación idempotente de pago verificado por webhook (solo service_role)
create or replace function apply_payment(p_tenant uuid, p_provider text, p_event text, p_student uuid, p_amount bigint, p_credits int, p_raw jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_entry uuid; begin
  insert into payments (tenant_id, student_id, provider, provider_event_id, amount_cents, status, raw) values (p_tenant, p_student, p_provider, p_event, p_amount, 'aprobado', p_raw) on conflict (provider, provider_event_id) do nothing;
  if not found then return false; end if;
  insert into journal_entries (tenant_id, entry_date, memo, idem_key) values (p_tenant, current_date, 'Cobro de cliente', p_provider||':'||p_event) returning id into v_entry;
  insert into journal_lines (entry_id, tenant_id, account_code, debit, credit) values (v_entry, p_tenant, '1200', p_amount, 0), (v_entry, p_tenant, '2100', 0, p_amount);
  if p_credits > 0 then insert into credit_moves (tenant_id, student_id, delta, kind, ref) values (p_tenant, p_student, p_credits, 'compra', p_provider||':'||p_event) on conflict do nothing; end if;
  return true; end $$;
revoke all on function apply_payment from public, anon, authenticated; grant execute on function apply_payment to service_role;
grant execute on function book_slot to authenticated;

-- Consumo de crédito idempotente al completar clase (reconoce ingreso)
create or replace function complete_booking(p_booking uuid, p_class_value bigint) returns void language plpgsql security definer set search_path = public as $$
declare b bookings%rowtype; v_entry uuid; begin
  select * into b from bookings where id = p_booking for update;
  if not found or b.status = 'completada' then return; end if;
  if not has_role(b.tenant_id, array['propietario','socio','director','gerente','administrador','instructor']::app_role[]) then raise exception 'forbidden' using errcode='42501'; end if;
  update bookings set status = 'completada' where id = p_booking;
  insert into credit_moves (tenant_id, student_id, delta, kind, ref, created_by) values (b.tenant_id, b.student_id, -1, 'consumo', p_booking::text, auth.uid()) on conflict do nothing;
  insert into journal_entries (tenant_id, entry_date, memo, idem_key) values (b.tenant_id, current_date, 'Reconocimiento por clase prestada', 'rec:'||p_booking) on conflict do nothing returning id into v_entry;
  if v_entry is not null then insert into journal_lines (entry_id, tenant_id, account_code, debit, credit) values (v_entry, b.tenant_id, '2100', p_class_value, 0), (v_entry, b.tenant_id, '4100', 0, p_class_value); end if;
end $$;
grant execute on function complete_booking to authenticated;

-- Escritura directa denegada por defecto en tablas financieras (solo vía RPC). Sin políticas INSERT/UPDATE = denegado con RLS.
-- Auditoría de cambios de permisos
create or replace function audit_membership() returns trigger language plpgsql security definer set search_path = public as $$ begin
  insert into audit_log (tenant_id, actor, action, entity, entity_id, diff) values (coalesce(new.tenant_id, old.tenant_id), auth.uid(), tg_op, 'memberships', coalesce(new.user_id, old.user_id)::text, to_jsonb(coalesce(new, old))); return null; end $$;
create trigger memberships_audit after insert or update or delete on memberships for each row execute function audit_membership();
