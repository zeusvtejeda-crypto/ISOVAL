-- Aplicado en el proyecto Supabase dfit-house. La edge function menu-store (supabase/menu-store.ts) accede con la service key interna; el token del sitio se guarda como hash sha256 en store_auth.
create table if not exists public.app_data (id int primary key, data jsonb not null, updated_at timestamptz not null default now());
alter table public.app_data enable row level security;
create table if not exists public.store_auth (id int primary key, hash text not null);
alter table public.store_auth enable row level security;
-- insert into public.store_auth (id, hash) values (1, '<sha256 del STORE_TOKEN>') on conflict (id) do update set hash = excluded.hash;
