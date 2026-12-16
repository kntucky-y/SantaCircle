-- Functions the server calls for participants, who have no account ------------------------------

create function public.join_event(p_code text, p_name text, p_pin text, p_token_hash text)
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

  insert into public.participants (event_id, name, pin_hash)
  values (v_event.id, btrim(p_name), extensions.crypt(p_pin, extensions.gen_salt('bf', 10)))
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

-- Returns a word instead of raising, because raising would roll back the failed-try counter.
create function public.sign_in_participant(
  p_code text, p_participant_id uuid, p_pin text, p_token_hash text
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_person public.participants;
begin
  if p_pin !~ '^[0-9]{6}$' then
    return 'wrong';
  end if;

  select p.* into v_person
  from public.participants p
  join public.events e on e.id = p.event_id
  where p.id = p_participant_id and e.join_code = p_code
  for update of p;

  if not found then
    return 'wrong';
  elsif v_person.locked_until > now() then
    return 'locked';
  end if;

  if v_person.pin_hash is null then
    update public.participants
    set pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf', 10))
    where id = v_person.id;
  elsif extensions.crypt(p_pin, v_person.pin_hash) <> v_person.pin_hash then
    if v_person.failed_pins + 1 >= 5 then
      update public.participants
      set failed_pins = 0, locked_until = now() + interval '15 minutes'
      where id = v_person.id;
      return 'locked';
    end if;

    update public.participants set failed_pins = failed_pins + 1 where id = v_person.id;
    return 'wrong';
  end if;

  update public.participants set failed_pins = 0, locked_until = null where id = v_person.id;
  delete from public.participant_sessions where expires_at < now();
  insert into public.participant_sessions (token_hash, participant_id)
  values (p_token_hash, v_person.id);

  return 'ok';
end;
$$;

create function public.hit_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_cutoff timestamptz := now() - make_interval(secs => p_window_seconds);
  v_hits integer;
begin
  delete from public.rate_limits where window_start < now() - interval '1 day';

  insert into public.rate_limits as r (key) values (p_key)
  on conflict (key) do update set
    hits = case when r.window_start < v_cutoff then 1 else r.hits + 1 end,
    window_start = case when r.window_start < v_cutoff then now() else r.window_start end
  returning r.hits into v_hits;

  return v_hits <= p_max;
end;
$$;

-- Saves a whole draw or nothing. Server only: an organizer who could call this directly could save
-- pairs they chose themselves.
create function public.save_draw(p_event_id uuid, p_owner_id uuid, p_pairs jsonb)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_status public.event_status;
  v_people integer;
  v_pairs integer;
begin
  select status into v_status from public.events
  where id = p_event_id and owner_id = p_owner_id
  for update;

  if not found then
    raise exception 'event_not_found';
  elsif v_status <> 'open' then
    raise exception 'event_closed';
  end if;

  -- The table's keys already refuse self-matches, repeats and people from another event.
  insert into public.assignments (event_id, giver_id, recipient_id)
  select p_event_id, pair.giver_id, pair.recipient_id
  from jsonb_to_recordset(p_pairs) as pair (giver_id uuid, recipient_id uuid);
  get diagnostics v_pairs = row_count;

  select count(*) into v_people from public.participants where event_id = p_event_id;

  if v_people < 3 then
    raise exception 'too_few_people';
  elsif v_pairs <> v_people then
    raise exception 'people_changed';
  end if;

  if exists (
    select 1 from public.assignments a
    join public.exclusions x on x.event_id = a.event_id
      and x.a_id = least(a.giver_id, a.recipient_id)
      and x.b_id = greatest(a.giver_id, a.recipient_id)
    where a.event_id = p_event_id
  ) then
    raise exception 'people_changed';
  end if;

  update public.events
  set status = 'drawn', drawn_at = now(), draw_count = draw_count + 1
  where id = p_event_id;
end;
$$;

-- Functions organizers call with their own session ----------------------------------------------

create function public.event_people(p_event_id uuid)
returns table (id uuid, name text, joined_at timestamptz, has_pin boolean, has_wishlist boolean)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.name, p.joined_at, p.pin_hash is not null,
    exists (select 1 from public.wishlist_items w where w.participant_id = p.id)
  from public.participants p
  join public.events e on e.id = p.event_id
  where p.event_id = p_event_id and e.owner_id = (select auth.uid())
  order by p.joined_at, p.id;
$$;

create function public.reset_pin(p_participant_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.participants p
  set pin_hash = null, failed_pins = 0, locked_until = null, pin_reset_at = now()
  from public.events e
  where p.id = p_participant_id and e.id = p.event_id and e.owner_id = (select auth.uid());

  if not found then
    raise exception 'event_not_found';
  end if;

  delete from public.participant_sessions where participant_id = p_participant_id;
end;
$$;

-- Throws the matches away and unlocks the list, so the organizer can fix it and draw again.
create function public.undo_draw(p_event_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.events set status = 'open', drawn_at = null
  where id = p_event_id and owner_id = (select auth.uid()) and status = 'drawn';

  if not found then
    raise exception 'event_not_found';
  end if;

  delete from public.assignments where event_id = p_event_id;
end;
$$;

create function public.cancel_event(p_event_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.events set status = 'cancelled'
  where id = p_event_id and owner_id = (select auth.uid()) and status <> 'cancelled';

  if not found then
    raise exception 'event_not_found';
  end if;

  delete from public.assignments where event_id = p_event_id;
end;
$$;

-- Functions are callable by everyone unless told otherwise.
revoke all on all functions in schema public from public, anon, authenticated;

grant execute on function
  public.join_event(text, text, text, text),
  public.sign_in_participant(text, uuid, text, text),
  public.hit_rate_limit(text, integer, integer),
  public.save_draw(uuid, uuid, jsonb)
to service_role;

grant execute on function
  public.event_people(uuid),
  public.reset_pin(uuid),
  public.undo_draw(uuid),
  public.cancel_event(uuid)
to authenticated;
