-- One more character to pick: a Christmas goddess.
alter table public.participants
  drop constraint participants_avatar_check,
  add constraint participants_avatar_check
  check (avatar in ('santa', 'elf', 'reindeer', 'mrs-claus', 'snowman', 'parol', 'gingerbread', 'penguin', 'goddess'));
