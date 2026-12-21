-- Keep join order while open, then give each drawn circle a stable random seat order.
alter table public.participants
  add column draw_position integer check (draw_position is null or draw_position > 0);

create unique index participants_event_draw_position_key
  on public.participants (event_id, draw_position)
  where draw_position is not null;

-- Give already-drawn circles a shuffled order without changing their assignments.
with shuffled as (
  select p.id, row_number() over (partition by p.event_id order by random()) as position
  from public.participants p
  join public.events e on e.id = p.event_id
  where e.status = 'drawn'
)
update public.participants p
set draw_position = shuffled.position
from shuffled
where p.id = shuffled.id;

create or replace function public.save_draw(p_event_id uuid, p_owner_id uuid, p_pairs jsonb)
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

  with shuffled as (
    select id, row_number() over (order by random()) as position
    from public.participants
    where event_id = p_event_id
  )
  update public.participants p
  set draw_avatar = (
        select choice.avatar
        from unnest(array['santa', 'elf', 'reindeer', 'mrs-claus', 'snowman', 'parol', 'gingerbread', 'penguin', 'goddess']) as choice(avatar)
        where choice.avatar <> p.avatar
        order by random()
        limit 1
      ),
      draw_position = shuffled.position
  from shuffled
  where p.id = shuffled.id;

  update public.events
  set status = 'drawn', drawn_at = now(), draw_count = draw_count + 1
  where id = p_event_id;
end;
$$;

create or replace function public.undo_draw(p_event_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.events set status = 'open', drawn_at = null
  where id = p_event_id and owner_id = (select auth.uid()) and status = 'drawn';
  if not found then raise exception 'event_not_found'; end if;

  delete from public.assignments where event_id = p_event_id;
  update public.participants set draw_avatar = null, draw_position = null where event_id = p_event_id;
end;
$$;

create or replace function public.cancel_event(p_event_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.events set status = 'cancelled'
  where id = p_event_id and owner_id = (select auth.uid()) and status <> 'cancelled';
  if not found then raise exception 'event_not_found'; end if;

  delete from public.assignments where event_id = p_event_id;
  update public.participants set draw_avatar = null, draw_position = null where event_id = p_event_id;
end;
$$;

create or replace function public.event_people(p_event_id uuid)
returns table (id uuid, name text, avatar text, joined_at timestamptz, has_pin boolean, has_wishlist boolean)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.name, case when e.status = 'drawn' then coalesce(p.draw_avatar, p.avatar) else p.avatar end,
    p.joined_at, p.pin_hash is not null,
    exists (select 1 from public.wishlist_items w where w.participant_id = p.id)
  from public.participants p
  join public.events e on e.id = p.event_id
  where p.event_id = p_event_id and e.owner_id = (select auth.uid())
  order by case when e.status = 'drawn' then p.draw_position end, p.joined_at, p.id;
$$;
