create extension if not exists pgcrypto with schema extensions;

create type public.event_status as enum ('open', 'drawn', 'cancelled');

create table public.events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  note text check (char_length(note) between 1 and 500),
  exchange_date date,
  budget_amount numeric(10, 2) check (budget_amount > 0),
  currency text not null default 'PHP' check (currency ~ '^[A-Z]{3}$'),
  -- 80 random bits in hex, so chat apps never cut the link at a trailing symbol.
  join_code text not null unique default encode(extensions.gen_random_bytes(10), 'hex'),
  status public.event_status not null default 'open',
  draw_count integer not null default 0,
  drawn_at timestamptz,
  created_at timestamptz not null default now()
);

create index events_owner_id_idx on public.events (owner_id);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  name_key text not null generated always as (lower(btrim(name))) stored,
  -- Null after an organizer resets it: the next PIN entered for this name becomes the new one.
  pin_hash text,
  failed_pins integer not null default 0,
  locked_until timestamptz,
  pin_reset_at timestamptz,
  joined_at timestamptz not null default now(),
  unique (event_id, name_key),
  -- Target for the composite foreign keys below, which keep every pair inside one event.
  unique (event_id, id)
);

create table public.exclusions (
  event_id uuid not null references public.events (id) on delete cascade,
  a_id uuid not null,
  b_id uuid not null,
  primary key (event_id, a_id, b_id),
  -- One fixed order per pair, so the same rule can't be stored twice.
  check (a_id < b_id),
  foreign key (event_id, a_id) references public.participants (event_id, id) on delete cascade,
  foreign key (event_id, b_id) references public.participants (event_id, id) on delete cascade
);

create index exclusions_b_idx on public.exclusions (event_id, b_id);

create table public.assignments (
  event_id uuid not null references public.events (id) on delete cascade,
  giver_id uuid not null,
  recipient_id uuid not null,
  primary key (event_id, giver_id),
  unique (event_id, recipient_id),
  check (giver_id <> recipient_id),
  foreign key (event_id, giver_id) references public.participants (event_id, id) on delete cascade,
  foreign key (event_id, recipient_id) references public.participants (event_id, id) on delete cascade
);

create table public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.participants (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  note text check (char_length(note) between 1 and 300),
  url text check (char_length(url) <= 2000 and url ~ '^https?://'),
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index wishlist_items_participant_idx on public.wishlist_items (participant_id, position);

create table public.participant_sessions (
  token_hash text primary key,
  participant_id uuid not null references public.participants (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '60 days',
  created_at timestamptz not null default now()
);

create index participant_sessions_participant_idx on public.participant_sessions (participant_id);

create table public.rate_limits (
  key text primary key,
  hits integer not null default 1,
  window_start timestamptz not null default now()
);
