insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('client-documents', 'client-documents', false, 10485760,
        array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update
set public = excluded.public, file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create table public.mhc_staff (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.mhc_submissions (
  submission_id uuid primary key default gen_random_uuid(),
  upload_token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  submitted_at timestamptz,
  full_name text not null,
  phone text not null,
  email text not null,
  service text not null,
  country text,
  message text,
  extra_fields jsonb not null default '{}',
  files jsonb not null default '[]',
  file_count integer not null check (file_count between 0 and 10),
  status text not null default 'new' check (status in ('new', 'in_progress', 'done')),
  notification_sent_at timestamptz
);

create index mhc_submitted_cases on public.mhc_submissions (submitted_at desc)
  where submitted_at is not null;

create table public.mhc_upload_rates (
  fingerprint text not null,
  minute_bucket timestamptz not null,
  attempts integer not null,
  primary key (fingerprint, minute_bucket)
);

alter table public.mhc_staff enable row level security;
alter table public.mhc_submissions enable row level security;
alter table public.mhc_upload_rates enable row level security;

revoke all on public.mhc_staff, public.mhc_submissions, public.mhc_upload_rates from public, anon, authenticated;
grant all on public.mhc_staff, public.mhc_submissions, public.mhc_upload_rates to service_role;
grant select (submission_id, submitted_at, full_name, phone, email, service, country,
              message, extra_fields, files, file_count, status)
  on public.mhc_submissions to authenticated;
grant update (status) on public.mhc_submissions to authenticated;

create function public.mhc_is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.mhc_staff where user_id = (select auth.uid()));
$$;

revoke all on function public.mhc_is_staff() from public, anon;
grant execute on function public.mhc_is_staff() to authenticated;

create policy "MH staff can read submitted cases" on public.mhc_submissions
for select to authenticated
using (submitted_at is not null and (select public.mhc_is_staff()));

create policy "MH staff can change submitted case status" on public.mhc_submissions
for update to authenticated
using (submitted_at is not null and (select public.mhc_is_staff()))
with check (submitted_at is not null and (select public.mhc_is_staff()));

create policy "MH staff can read submitted files" on storage.objects
for select to authenticated
using (
  bucket_id = 'client-documents'
  and (storage.foldername(name))[1] = 'mhc'
  and (select public.mhc_is_staff())
  and exists (
    select 1 from public.mhc_submissions as s
    where s.submission_id::text = (storage.foldername(name))[2]
      and s.submitted_at is not null
  )
);

create function public.mhc_take_upload_slot(request_fingerprint text)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  slot timestamptz := date_trunc('minute', now());
  count_after integer;
begin
  delete from public.mhc_upload_rates where minute_bucket < slot - interval '1 day';
  insert into public.mhc_upload_rates (fingerprint, minute_bucket, attempts)
  values (request_fingerprint, slot, 1)
  on conflict (fingerprint, minute_bucket) do update
    set attempts = public.mhc_upload_rates.attempts + 1
    where public.mhc_upload_rates.attempts < 5
  returning attempts into count_after;
  return count_after is not null;
end;
$$;

revoke all on function public.mhc_take_upload_slot(text) from public, anon, authenticated;
grant execute on function public.mhc_take_upload_slot(text) to service_role;
