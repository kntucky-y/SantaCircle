-- Hosts can choose which participant name appears on the shared circle page.
alter table public.events add column use_codenames boolean not null default false;
alter table public.participants add column codename text not null default 'Friend';

-- Existing participants need unique, useful initial codenames.
with numbered as (
  select id, row_number() over (partition by event_id order by joined_at, id) as n
  from public.participants
)
update public.participants p
set codename = 'Friend ' || numbered.n
from numbered
where p.id = numbered.id;

create unique index participants_event_codename_key on public.participants (event_id, lower(btrim(codename)));
grant update (use_codenames) on public.events to authenticated;

-- Replace the join function with its codename-aware signature.
drop function public.join_event(text, text, text, text, text);
create function public.join_event(p_code text, p_name text, p_codename text, p_pin text, p_avatar text, p_token_hash text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_event public.events;
  v_participant_id uuid;
begin
  if p_pin !~ '^[0-9]{6}$' then raise exception 'invalid_pin'; end if;
  select * into v_event from public.events where join_code = p_code for no key update;
  if not found then raise exception 'event_not_found';
  elsif v_event.status <> 'open' then raise exception 'event_closed';
  elsif (select count(*) from public.participants where event_id = v_event.id) >= 100 then raise exception 'event_full';
  end if;

  begin
    insert into public.participants (event_id, name, codename, pin_hash, avatar)
    values (v_event.id, btrim(p_name), btrim(p_codename), extensions.crypt(p_pin, extensions.gen_salt('bf', 10)), p_avatar)
    returning id into v_participant_id;
  exception when unique_violation then
    if exists (select 1 from public.participants where event_id = v_event.id and name_key = lower(btrim(p_name))) then
      raise exception 'name_taken';
    end if;
    raise exception 'codename_taken';
  end;

  insert into public.participant_sessions (token_hash, participant_id) values (p_token_hash, v_participant_id);
  return v_participant_id;
end;
$$;
revoke all on function public.join_event(text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.join_event(text, text, text, text, text, text) to service_role;

-- Update names only for the participant represented by their current, unexpired session.
-- The event row lock serializes this with save_draw; the open check prevents late edits.
create function public.update_participant_names(p_token_hash text, p_name text, p_codename text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_event_id uuid;
begin
  select p.event_id into v_event_id
  from public.participant_sessions s
  join public.participants p on p.id = s.participant_id
  where s.token_hash = p_token_hash and s.expires_at > now();
  if not found then raise exception 'participant_session_missing'; end if;

  perform 1 from public.events where id = v_event_id and status = 'open' for share;
  if not found then raise exception 'event_closed'; end if;

  begin
    update public.participants p
    set name = btrim(p_name), codename = btrim(p_codename)
    from public.participant_sessions s
    where s.token_hash = p_token_hash and s.expires_at > now() and s.participant_id = p.id;
  exception when unique_violation then
    if exists (
      select 1 from public.participant_sessions s join public.participants p on p.id = s.participant_id
      where s.token_hash = p_token_hash and exists (
        select 1 from public.participants other
        where other.event_id = p.event_id and other.id <> p.id and other.name_key = lower(btrim(p_name))
      )
    ) then raise exception 'name_taken';
    else raise exception 'codename_taken'; end if;
  end;
end;
$$;
revoke all on function public.update_participant_names(text, text, text) from public, anon, authenticated;
grant execute on function public.update_participant_names(text, text, text) to service_role;

-- Budget is an optional range. Existing single budgets become the minimum.
alter table public.events add column budget_min numeric(10, 2), add column budget_max numeric(10, 2);
update public.events set budget_min = budget_amount, budget_max = budget_amount where budget_amount is not null;
alter table public.events add constraint events_budget_min_check check (budget_min is null or budget_min > 0),
  add constraint events_budget_max_check check (budget_max is null or budget_max > 0),
  add constraint events_budget_range_check check (budget_max is null or (budget_min is not null and budget_max >= budget_min));
grant insert (budget_min, budget_max) on public.events to authenticated;
grant update (budget_min, budget_max) on public.events to authenticated;
grant insert (use_codenames) on public.events to authenticated;
