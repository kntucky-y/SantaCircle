create schema private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

alter table public.events enable row level security;
alter table public.participants enable row level security;
alter table public.exclusions enable row level security;
alter table public.assignments enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.participant_sessions enable row level security;
alter table public.rate_limits enable row level security;

-- Start from nothing. Supabase can grant new tables to the API roles by default.
revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;

-- Organizers get column-level grants. The status, join code, owner and PIN columns are missing on
-- purpose: they change only through functions or not at all.
grant select, delete on public.events to authenticated;
grant insert (name, note, exchange_date, budget_amount, currency) on public.events to authenticated;
grant update (name, note, exchange_date, budget_amount, currency) on public.events to authenticated;
grant select (id, event_id, name, joined_at, pin_reset_at), delete on public.participants to authenticated;
grant select, insert, delete on public.exclusions to authenticated;

-- assignments, wishlist_items, participant_sessions and rate_limits have no grants and no policies.
-- Only the server can read them.

create function private.owns_event(p_event_id uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.events
    where id = p_event_id and owner_id = (select auth.uid())
  );
$$;

revoke all on function private.owns_event(uuid) from public;
grant execute on function private.owns_event(uuid) to authenticated;

create policy "Organizers manage their own events" on public.events
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Organizers see people in their events" on public.participants
  for select to authenticated using (private.owns_event(event_id));

create policy "Organizers remove people from their events" on public.participants
  for delete to authenticated using (private.owns_event(event_id));

create policy "Organizers manage rules in their events" on public.exclusions
  for all to authenticated
  using (private.owns_event(event_id))
  with check (private.owns_event(event_id));

-- People and rules are fixed once names are drawn. The share lock makes a late join wait for a draw
-- that is being saved, then fail, instead of slipping in beside it.
create function private.require_open_event() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_event_id uuid := case when tg_op = 'DELETE' then old.event_id else new.event_id end;
  v_status public.event_status;
begin
  select status into v_status from public.events where id = v_event_id for share;

  -- No row means the event itself is being deleted, so its people may go with it.
  if found and v_status <> 'open' then
    raise exception 'event_closed';
  end if;

  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger participants_require_open_event
  before insert or delete or update of event_id, name on public.participants
  for each row execute function private.require_open_event();

create trigger exclusions_require_open_event
  before insert or update or delete on public.exclusions
  for each row execute function private.require_open_event();
