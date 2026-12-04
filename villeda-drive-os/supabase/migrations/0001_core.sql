-- VILLEDA Drive OS · esquema núcleo (Fase 2). PostgreSQL 15+ / Supabase. Multi-tenant con RLS.
-- Dinero: bigint en centavos MXN. Nada de floats.
create extension if not exists btree_gist;
create extension if not exists pgcrypto;

create table tenants (id uuid primary key default gen_random_uuid(), name text not null, timezone text not null default 'America/Mazatlan', currency text not null default 'MXN', settings jsonb not null default '{}', created_at timestamptz not null default now());
create table branches (id uuid primary key default gen_random_uuid(), tenant_id uuid not null references tenants on delete restrict, name text not null, timezone text not null default 'America/Mazatlan', op_hours jsonb not null default '{}', holidays date[] not null default '{}');

create type app_role as enum ('superadmin_tecnico','propietario','socio','director','gerente','administrador','contador','recepcion','ventas','instructor','flotilla','alumno','tutor');
create table memberships (user_id uuid not null references auth.users on delete cascade, tenant_id uuid not null references tenants on delete cascade, role app_role not null, branch_id uuid references branches, primary key (user_id, tenant_id, role));

-- Helpers RLS (SECURITY DEFINER, search_path fijo)
create function auth_tenants() returns setof uuid language sql stable security definer set search_path = public as $$ select tenant_id from memberships where user_id = auth.uid() $$;
create function has_role(t uuid, r app_role[]) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from memberships where user_id = auth.uid() and tenant_id = t and role = any(r)) $$;

create table instructors (id uuid primary key default gen_random_uuid(), tenant_id uuid not null references tenants, branch_id uuid not null references branches, user_id uuid references auth.users, name text not null, transmissions text[] not null, weekly jsonb not null default '{}', license_expires date);
create table vehicles (id uuid primary key default gen_random_uuid(), tenant_id uuid not null references tenants, branch_id uuid not null references branches, label text not null, transmission text not null check (transmission in ('automatico','estandar')), status text not null default 'disponible' check (status in ('disponible','en_clase','reservado','mantenimiento','fuera_de_servicio','no_disponible')), critical_fault boolean not null default false, insurance_expires date, circulation_card_expires date, km integer not null default 0);
create table services (id uuid primary key default gen_random_uuid(), tenant_id uuid not null references tenants, name text not null, price_cents bigint not null check (price_cents >= 0), classes int not null, duration_min int not null, deposit_bps int not null default 0 check (deposit_bps between 0 and 10000), active boolean not null default true);
create table students (id uuid primary key default gen_random_uuid(), tenant_id uuid not null references tenants, user_id uuid references auth.users, full_name text not null, phone text, email text, guardian_id uuid references students, created_at timestamptz not null default now());

create table bookings (
  id uuid primary key default gen_random_uuid(), tenant_id uuid not null references tenants, branch_id uuid not null references branches,
  student_id uuid not null references students, service_id uuid not null references services,
  instructor_id uuid not null references instructors, vehicle_id uuid not null references vehicles,
  during tstzrange not null, status text not null default 'pendiente' check (status in ('pendiente','confirmada','completada','cancelada','no_asistio')),
  created_at timestamptz not null default now(),
  -- ANTI DOBLE RESERVA, garantizado por la BD aunque dos clientes reserven simultáneamente:
  constraint no_overlap_instructor exclude using gist (instructor_id with =, during with &&) where (status in ('pendiente','confirmada')),
  constraint no_overlap_vehicle    exclude using gist (vehicle_id with =,    during with &&) where (status in ('pendiente','confirmada'))
);

-- Cartera de créditos: movimientos inmutables + clave única de idempotencia (una clase no se descuenta dos veces)
create table credit_moves (id bigserial primary key, tenant_id uuid not null references tenants, student_id uuid not null references students, delta int not null, kind text not null check (kind in ('compra','consumo','reembolso','ajuste')), ref text not null, created_by uuid, created_at timestamptz not null default now(), unique (student_id, kind, ref));

-- Contabilidad de partida doble
create table accounts (tenant_id uuid not null references tenants, code text not null, name text not null, type text not null check (type in ('activo','pasivo','capital','ingreso','gasto')), primary key (tenant_id, code));
create table journal_entries (id uuid primary key default gen_random_uuid(), tenant_id uuid not null references tenants, entry_date date not null, memo text, idem_key text, reverses uuid references journal_entries, created_by uuid, created_at timestamptz not null default now(), unique (tenant_id, idem_key));
create table journal_lines (id bigserial primary key, entry_id uuid not null references journal_entries on delete restrict, tenant_id uuid not null, account_code text not null, debit bigint not null default 0 check (debit >= 0), credit bigint not null default 0 check (credit >= 0), check ((debit = 0) <> (credit = 0)), foreign key (tenant_id, account_code) references accounts);
-- La póliza debe cuadrar al confirmar la transacción
create function assert_balanced() returns trigger language plpgsql as $$ begin
  if (select coalesce(sum(debit),0) - coalesce(sum(credit),0) from journal_lines where entry_id = new.entry_id) <> 0 then raise exception 'Póliza descuadrada %', new.entry_id; end if; return null; end $$;
create constraint trigger journal_balanced after insert on journal_lines deferrable initially deferred for each row execute function assert_balanced();
-- Inmutabilidad: sin UPDATE/DELETE en pólizas confirmadas (se cancelan con contramovimiento)
create function forbid_mutation() returns trigger language plpgsql as $$ begin raise exception 'Registro inmutable: use contramovimiento'; end $$;
create trigger je_immutable before update or delete on journal_entries for each row execute function forbid_mutation();
create trigger jl_immutable before update or delete on journal_lines for each row execute function forbid_mutation();
create trigger cm_immutable before update or delete on credit_moves for each row execute function forbid_mutation();

-- Pagos: confirmados SOLO por webhook autenticado; event_id único = idempotencia
create table payments (id uuid primary key default gen_random_uuid(), tenant_id uuid not null references tenants, student_id uuid references students, provider text not null, provider_event_id text not null, amount_cents bigint not null check (amount_cents > 0), status text not null, raw jsonb, created_at timestamptz not null default now(), unique (provider, provider_event_id));

create table audit_log (id bigserial primary key, tenant_id uuid, actor uuid, action text not null, entity text, entity_id text, diff jsonb, at timestamptz not null default now());

-- RLS: aislamiento por tenant (patrón; replicar en cada tabla con tenant_id)
do $$ declare t text; begin
  foreach t in array array['instructors','vehicles','services','students','bookings','credit_moves','accounts','journal_entries','journal_lines','payments','audit_log','branches'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy tenant_isolation on %I for select using (tenant_id in (select auth_tenants()))', t);
  end loop; end $$;
-- Escrituras: solo vía funciones del servidor / políticas por rol (a completar en Fase 2). Instructores ven solo sus bookings; alumnos solo los suyos.
create policy student_own on bookings for select using (student_id in (select id from students where user_id = auth.uid()));
create policy instructor_own on bookings for select using (instructor_id in (select id from instructors where user_id = auth.uid()));
create policy finance_only on journal_entries for select using (has_role(tenant_id, array['propietario','socio','director','gerente','administrador','contador']::app_role[]));
