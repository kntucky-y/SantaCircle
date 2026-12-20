-- Participants can share an optional gender identity with the person who draws them.
alter table public.participants
  add column gender text
  check (gender is null or gender in ('woman', 'man', 'non_binary', 'prefer_not_to_say'));
