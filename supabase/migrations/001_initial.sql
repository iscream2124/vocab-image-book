-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Words table
create table if not exists public.words (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  word text not null,
  image_url text,
  image_storage_path text,
  status text default 'pending' check (status in ('pending', 'generating', 'done', 'error')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS
alter table public.words enable row level security;

create policy "Users can read own words"
  on public.words for select
  using (auth.uid() = user_id);

create policy "Users can insert own words"
  on public.words for insert
  with check (auth.uid() = user_id);

create policy "Users can update own words"
  on public.words for update
  using (auth.uid() = user_id);

create policy "Users can delete own words"
  on public.words for delete
  using (auth.uid() = user_id);

-- Storage bucket for generated images
insert into storage.buckets (id, name, public)
values ('word-images', 'word-images', true)
on conflict do nothing;

create policy "Anyone can view word images"
  on storage.objects for select
  using (bucket_id = 'word-images');

create policy "Authenticated users can upload word images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'word-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete own word images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'word-images' and (storage.foldername(name))[1] = auth.uid()::text);
