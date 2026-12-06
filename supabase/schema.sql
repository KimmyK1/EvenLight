-- EvenLight database setup. Run once in the Supabase SQL Editor.

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  seq bigint generated always as identity,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  env text not null,
  group_number smallint check (group_number between 1 and 4),
  completed boolean not null default false,
  answers jsonb not null default '{}'::jsonb
);

-- No policies: the browser can never read or write. Only the server (secret key) can.
alter table public.sessions enable row level security;

-- Newer Supabase projects don't grant API access automatically.
grant select, insert, update on public.sessions to service_role;
grant usage, select on all sequences in schema public to service_role;

notify pgrst, 'reload schema';