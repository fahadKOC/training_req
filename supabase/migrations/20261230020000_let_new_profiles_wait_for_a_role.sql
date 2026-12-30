-- Already applied to the Supabase project. Kept here as a record.
-- No role means the person is waiting for an admin and cannot enter.
alter table public.profiles
  alter column role drop default,
  alter column role drop not null;
comment on column public.profiles.role is 'admin or user. Empty means waiting for an admin. Users cannot change it: only the app server can, for an admin.';
