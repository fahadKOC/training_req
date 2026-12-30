-- Already applied to the Supabase project. Kept here as a record.
alter table public.profiles drop constraint profiles_note_check;
alter table public.profiles rename column note to role;
-- Admin, ADMIN and admin all count as admin. Everyone else starts as a normal user.
update public.profiles set role = case when lower(btrim(role)) = 'admin' then 'admin' else 'user' end;
alter table public.profiles
  alter column role set default 'user',
  alter column role set not null,
  add constraint profiles_role_check check (role in ('admin', 'user'));
comment on column public.profiles.role is 'admin or user. Users cannot change it: only the app server can, for an admin.';
