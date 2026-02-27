-- WordFlow Database Schema Setup
-- 1. Go to your Supabase Project -> SQL Editor
-- 2. Create a "New Query"
-- 3. Paste this entire script and click "Run"

-- Create a table for user profiles
create table if not exists user_profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS) for user_profiles
alter table user_profiles enable row level security;

-- Drop existing policies if they exist to avoid errors
drop policy if exists "Users can view their own profile." on user_profiles;
drop policy if exists "Users can update their own profile." on user_profiles;

create policy "Users can view their own profile."
  on user_profiles for select
  using ( auth.uid() = id );

create policy "Users can update their own profile."
  on user_profiles for update
  using ( auth.uid() = id );

-- Create a table for subscriptions
create table if not exists subscriptions (
  user_id uuid references user_profiles(id) on delete cascade not null primary key,
  plan text not null default 'free' check (plan in ('free', 'pro', 'business')),
  status text not null default 'active',
  current_period_end timestamp with time zone default (now() + interval '1 month'),
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table subscriptions enable row level security;

drop policy if exists "Users can view their own subscription." on subscriptions;

create policy "Users can view their own subscription."
  on subscriptions for select
  using ( auth.uid() = user_id );

-- Create a table for word usage tracking
create table if not exists usage_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references user_profiles(id) on delete cascade not null,
  word_count integer not null check (word_count >= 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table usage_logs enable row level security;

drop policy if exists "Users can view their own usage logs." on usage_logs;

create policy "Users can view their own usage logs."
  on usage_logs for select
  using ( auth.uid() = user_id );

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.user_profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;

  insert into public.subscriptions (user_id, plan)
  values (new.id, 'free')
  on conflict (user_id) do nothing;

  return new;
end;
$$ language plpgsql security definer;

-- Trigger to call handle_new_user on signup
-- Drop trigger if exists first
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
