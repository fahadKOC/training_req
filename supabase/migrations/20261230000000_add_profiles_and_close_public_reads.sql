-- Already applied to the Supabase project. Kept here as a record.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (btrim(name) <> '' and char_length(name) <= 100),
  note text check (char_length(note) <= 1000),
  created_at timestamptz not null default now()
);
comment on table public.profiles is 'One row per user. Email and password stay in auth.users.';

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles to service_role;

create policy "Users can read their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy "Public can read the sample contracts" on public.contracts;
drop policy "Public can read the sample payments" on public.payments;
drop policy "Public can read the sample upload" on public.uploads;
