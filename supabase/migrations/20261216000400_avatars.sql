-- Everyone picks a character for their seat in the circle.
alter table public.participants
  add column avatar text not null default 'santa'
  check (avatar in ('santa', 'elf', 'reindeer', 'mrs-claus', 'snowman', 'parol', 'gingerbread', 'penguin'));

grant select (avatar) on public.participants to authenticated;

drop function public.join_event(text, text, text, text);

create function public.join_event(p_code text, p_name text, p_pin text, p_avatar text, p_token_hash text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_event public.events;
  v_participant_id uuid;
begin
  if p_pin !~ '^[0-9]{6}$' then
    raise exception 'invalid_pin';
  end if;

  select * into v_event from public.events where join_code = p_code for no key update;

  if not found then
    raise exception 'event_not_found';
  elsif v_event.status <> 'open' then
    raise exception 'event_closed';
  elsif (select count(*) from public.participants where event_id = v_event.id) >= 100 then
    raise exception 'event_full';
  end if;

  insert into public.participants (event_id, name, pin_hash, avatar)
  values (v_event.id, btrim(p_name), extensions.crypt(p_pin, extensions.gen_salt('bf', 10)), p_avatar)
  on conflict (event_id, name_key) do nothing
  returning id into v_participant_id;

  if v_participant_id is null then
    raise exception 'name_taken';
  end if;

  insert into public.participant_sessions (token_hash, participant_id)
  values (p_token_hash, v_participant_id);

  return v_participant_id;
end;
$$;

drop function public.event_people(uuid);

create function public.event_people(p_event_id uuid)
returns table (id uuid, name text, avatar text, joined_at timestamptz, has_pin boolean, has_wishlist boolean)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.name, p.avatar, p.joined_at, p.pin_hash is not null,
    exists (select 1 from public.wishlist_items w where w.participant_id = p.id)
  from public.participants p
  join public.events e on e.id = p.event_id
  where p.event_id = p_event_id and e.owner_id = (select auth.uid())
  order by p.joined_at, p.id;
$$;

revoke all on function public.join_event(text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.event_people(uuid) from public, anon, authenticated;
grant execute on function public.join_event(text, text, text, text, text) to service_role;
grant execute on function public.event_people(uuid) to authenticated;
