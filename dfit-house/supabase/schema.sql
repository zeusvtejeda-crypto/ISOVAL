-- Ejecutar una vez en el SQL Editor del proyecto Supabase de VILLEDA. Solo accesible con la service key (sin políticas = nadie más).
create table if not exists app_data (id int primary key, data jsonb not null, updated_at timestamptz not null default now());
alter table app_data enable row level security;
