-- Streaming Services table
create table if not exists public.streaming_services (
  id text primary key,
  name text not null,
  icon text not null,
  color text not null,
  active boolean not null default true
);

-- Accounts table
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  service_id text not null references public.streaming_services(id) on delete cascade,
  credential text not null,
  created_at timestamptz not null default now()
);

-- Access keys table
create table if not exists public.access_keys (
  id text primary key,
  key text not null unique,
  type text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  uses_left integer not null,
  max_uses integer not null,
  active boolean not null default true
);

-- Generation history table
create table if not exists public.generations (
  id text primary key,
  service_name text not null,
  account text not null,
  generated_at timestamptz not null default now(),
  key_used text not null
);

-- Enable RLS on all tables
alter table public.streaming_services enable row level security;
alter table public.accounts enable row level security;
alter table public.access_keys enable row level security;
alter table public.generations enable row level security;
