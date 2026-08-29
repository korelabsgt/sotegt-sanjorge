create table if not exists public.sis_mensajes (
  id uuid primary key default gen_random_uuid(),
  titulo text,
  mensaje text not null,
  publico_objetivo text not null default 'Todos',
  usuarios_especificos uuid[] not null default '{}',
  ruta text not null default '/',
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_sis_mensajes_activo_created
  on public.sis_mensajes (activo, created_at desc);

create index if not exists idx_sis_mensajes_publico
  on public.sis_mensajes (publico_objetivo);

alter table public.sis_mensajes enable row level security;

drop policy if exists "mensajes_select_authenticated" on public.sis_mensajes;
create policy "mensajes_select_authenticated"
  on public.sis_mensajes
  for select
  to authenticated
  using (activo = true);

drop policy if exists "mensajes_insert_authenticated" on public.sis_mensajes;
create policy "mensajes_insert_authenticated"
  on public.sis_mensajes
  for insert
  to authenticated
  with check (true);

create table if not exists public.sis_mensajes_lecturas (
  id uuid primary key default gen_random_uuid(),
  mensaje_id uuid not null references public.sis_mensajes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  leido_en timestamptz not null default now(),
  unique (mensaje_id, user_id)
);

create index if not exists idx_mensajes_lecturas_user
  on public.sis_mensajes_lecturas (user_id);

create index if not exists idx_mensajes_lecturas_mensaje
  on public.sis_mensajes_lecturas (mensaje_id);

alter table public.sis_mensajes_lecturas enable row level security;

drop policy if exists "lecturas_select_own" on public.sis_mensajes_lecturas;
create policy "lecturas_select_own"
  on public.sis_mensajes_lecturas
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "lecturas_insert_own" on public.sis_mensajes_lecturas;
create policy "lecturas_insert_own"
  on public.sis_mensajes_lecturas
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "lecturas_select_all_authenticated" on public.sis_mensajes_lecturas;
create policy "lecturas_select_all_authenticated"
  on public.sis_mensajes_lecturas
  for select
  to authenticated
  using (true);

alter table public.sis_mensajes add column if not exists titulo text;
alter table public.sis_mensajes add column if not exists ruta text not null default '/';
alter table public.sis_mensajes add column if not exists usuarios_especificos uuid[] not null default '{}';
alter table public.sis_mensajes add column if not exists activo boolean not null default true;

create table if not exists public.sis_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_push_subs_user_id
  on public.sis_push_subscriptions (user_id);

alter table public.sis_push_subscriptions enable row level security;

drop policy if exists "push_all_own" on public.sis_push_subscriptions;
create policy "push_all_own"
  on public.sis_push_subscriptions
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
