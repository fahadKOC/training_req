-- Already applied to the Supabase project. Kept here as a record.
alter table public.profiles add column blocked boolean not null default false;
comment on column public.profiles.blocked is 'true means an admin stopped this person from entering. The role is kept for when they are allowed back.';
