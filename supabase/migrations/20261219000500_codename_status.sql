-- Track whether a participant supplied or confirmed their codename.
alter table public.participants
  add column codename_set boolean not null default true;

-- The first codename migration filled legacy participants with these generated placeholders.
update public.participants
set codename_set = false
where codename ~ '^Friend [0-9]+$';

create function private.mark_codename_set() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.codename_set := true;
  return new;
end;
$$;

create trigger participants_mark_codename_set
  before update of codename on public.participants
  for each row execute function private.mark_codename_set();

-- Hosts need the status, but participant codenames remain private unless circle settings enable them.
drop function public.event_people(uuid);
create function public.event_people(p_event_id uuid)
returns table (id uuid, name text, avatar text, joined_at timestamptz, has_pin boolean, has_wishlist boolean, has_codename boolean)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.name,
    case when e.status = 'drawn' then coalesce(p.draw_avatar, p.avatar) else p.avatar end,
    p.joined_at, p.pin_hash is not null,
    exists (select 1 from public.wishlist_items w where w.participant_id = p.id),
    p.codename_set
  from public.participants p
  join public.events e on e.id = p.event_id
  where p.event_id = p_event_id and e.owner_id = (select auth.uid())
  order by case when e.status = 'drawn' then p.draw_position end, p.joined_at, p.id;
$$;
revoke all on function public.event_people(uuid) from public, anon, authenticated;
grant execute on function public.event_people(uuid) to authenticated;
