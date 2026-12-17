-- Chạy 1 lần trong Supabase SQL Editor (Free Tier)
create table if not exists public.studio_state (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

-- Tạo Storage Bucket công khai cho ảnh thiết kế (Meta Graph API cần URL HTTPS public)
insert into storage.buckets (id, name, public)
values ('veloce-assets', 'veloce-assets', true)
on conflict (id) do nothing;

create policy "Public read veloce-assets"
on storage.objects for select
using (bucket_id = 'veloce-assets');

create policy "Service write veloce-assets"
on storage.objects for insert
with check (bucket_id = 'veloce-assets');
