-- ProjectHub Phase 2 Migration 1: Core Schema, Constraints, Indexes, and Triggers

-- Enable UUID generation
create extension if not exists pgcrypto;

-- 1. Enums
do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('admin', 'user');
  end if;

  if not exists (select 1 from pg_type where typname = 'project_status') then
    create type public.project_status as enum ('draft', 'published', 'archived');
  end if;
end $$;

-- 2. Helper function to auto-update updated_at columns
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 3. Tables

-- profiles: extends auth.users with public-facing profile fields
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(trim(username)) between 2 and 50),
  avatar_url text,
  bio text check (bio is null or char_length(bio) <= 500),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- user_roles: strictly separated from profiles so users cannot self-assign admin
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.user_role not null default 'user',
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, role)
);

-- categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(trim(name)) between 1 and 80),
  slug text not null unique check (char_length(trim(slug)) between 1 and 100),
  description text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 160),
  slug text not null unique check (char_length(trim(slug)) between 1 and 180),
  short_description text not null check (char_length(trim(short_description)) between 1 and 320),
  description text not null,
  objectives text,
  category_id uuid references public.categories(id) on delete restrict,
  cover_image text,
  technologies text[] not null default '{}',
  github_url text,
  demo_url text,
  status public.project_status not null default 'draft',
  is_featured boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  published_at timestamptz
);

create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- project_images
create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  image_url text not null,
  storage_path text not null,
  alt_text text,
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

-- likes
create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, project_id)
);

-- notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  project_id uuid not null references public.projects(id) on delete cascade,
  type text not null default 'project_like' check (type in ('project_like')),
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

-- 4. Indexes for common query patterns
create index if not exists idx_user_roles_user_id on public.user_roles (user_id);
create index if not exists idx_projects_status on public.projects (status);
create index if not exists idx_projects_category_id on public.projects (category_id);
create index if not exists idx_projects_slug on public.projects (slug);
create index if not exists idx_projects_featured_published on public.projects (is_featured, published_at desc)
  where status = 'published';
create index if not exists idx_project_images_project_order on public.project_images (project_id, display_order);
create index if not exists idx_likes_project_id on public.likes (project_id);
create index if not exists idx_likes_user_id on public.likes (user_id);
create index if not exists idx_notifications_recipient_created on public.notifications (recipient_id, created_at desc);
create index if not exists idx_notifications_unread on public.notifications (recipient_id)
  where is_read = false;

-- 5. Automatically create a profile + default 'user' role on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  candidate_username text;
begin
  base_username := coalesce(
    nullif(trim(new.raw_user_meta_data->>'username'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'user'
  );

  -- Sanitize and keep within length bounds
  base_username := left(regexp_replace(base_username, '[^a-zA-Z0-9._-]', '', 'g'), 36);
  if char_length(base_username) < 2 then
    base_username := 'user';
  end if;

  candidate_username := base_username;
  if exists (select 1 from public.profiles where username = candidate_username) then
    candidate_username := base_username || '_' || left(replace(new.id::text, '-', ''), 6);
  end if;

  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    candidate_username,
    nullif(trim(coalesce(new.raw_user_meta_data->>'avatar_url', '')), '')
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
