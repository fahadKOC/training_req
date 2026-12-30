-- Already applied to the Supabase project. Kept here as a record.
-- Private, and with no storage rules on purpose: only the app server can read or change the files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', false, 1048576, array['image/jpeg']);

alter table public.profiles add column photo text;
comment on column public.profiles.photo is 'Path of the photo in the private profile-photos bucket. Empty means no photo.';
