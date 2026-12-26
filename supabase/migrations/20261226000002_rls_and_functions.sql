-- ProjectHub Phase 2 Migration 2: Row Level Security (RLS) & Atomic Like/Notification RPCs

-- 1. Security helper: check whether the current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 2. Enable RLS on all application tables
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.likes enable row level security;
alter table public.notifications enable row level security;

-- 3. profiles policies
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 4. user_roles policies (no client insert/update/delete allowed -> prevents privilege escalation)
drop policy if exists "Users can read own roles" on public.user_roles;
create policy "Users can read own roles"
  on public.user_roles for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- 5. categories policies
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories for delete
  to authenticated
  using (public.is_admin());

-- 6. projects policies
drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "Admins can insert projects" on public.projects;
create policy "Admins can insert projects"
  on public.projects for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update projects" on public.projects;
create policy "Admins can update projects"
  on public.projects for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete projects" on public.projects;
create policy "Admins can delete projects"
  on public.projects for delete
  to authenticated
  using (public.is_admin());

-- 7. project_images policies
drop policy if exists "Public can read images of published projects" on public.project_images;
create policy "Public can read images of published projects"
  on public.project_images for select
  to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.projects p
      where p.id = project_images.project_id
        and p.status = 'published'
    )
  );

drop policy if exists "Admins can insert project images" on public.project_images;
create policy "Admins can insert project images"
  on public.project_images for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update project images" on public.project_images;
create policy "Admins can update project images"
  on public.project_images for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete project images" on public.project_images;
create policy "Admins can delete project images"
  on public.project_images for delete
  to authenticated
  using (public.is_admin());

-- 8. likes policies
-- Note: Public like counts are served via get_project_like_counts() RPC so individual user_ids
-- remain private to non-admin visitors.
drop policy if exists "Users can read own likes" on public.likes;
create policy "Users can read own likes"
  on public.likes for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users can delete own likes" on public.likes;
create policy "Users can delete own likes"
  on public.likes for delete
  to authenticated
  using (auth.uid() = user_id);

-- Direct client INSERT into likes is intentionally omitted so likes must flow through
-- atomic public.like_project(p_project_id), guaranteeing notification consistency.

-- 9. notifications policies (no direct client insert allowed -> prevents forged notifications)
drop policy if exists "Admins can read their notifications" on public.notifications;
create policy "Admins can read their notifications"
  on public.notifications for select
  to authenticated
  using (auth.uid() = recipient_id and public.is_admin());

drop policy if exists "Admins can update their notifications" on public.notifications;
create policy "Admins can update their notifications"
  on public.notifications for update
  to authenticated
  using (auth.uid() = recipient_id and public.is_admin())
  with check (auth.uid() = recipient_id and public.is_admin());

drop policy if exists "Admins can delete their notifications" on public.notifications;
create policy "Admins can delete their notifications"
  on public.notifications for delete
  to authenticated
  using (auth.uid() = recipient_id and public.is_admin());

-- 10. Public aggregate like counts RPC (does not expose who liked what)
create or replace function public.get_project_like_counts(p_project_ids uuid[] default null)
returns table (project_id uuid, like_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select l.project_id, count(*)::bigint as like_count
  from public.likes l
  join public.projects p on p.id = l.project_id
  where p.status = 'published'
    and (p_project_ids is null or l.project_id = any(p_project_ids))
  group by l.project_id;
$$;

revoke all on function public.get_project_like_counts(uuid[]) from public;
grant execute on function public.get_project_like_counts(uuid[]) to anon, authenticated;

-- 11. Atomic like_project RPC (inserts like + creates admin notification in one transaction)
create or replace function public.like_project(p_project_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_project_title text;
  v_actor_name text;
  v_inserted_id uuid;
  v_like_count bigint;
begin
  if v_user_id is null then
    raise exception 'Authentication required to like a project.'
      using errcode = '28000';
  end if;

  -- Verify project exists and is published
  select title into v_project_title
  from public.projects
  where id = p_project_id
    and status = 'published';

  if v_project_title is null then
    raise exception 'Project not found or not published.'
      using errcode = 'P0002';
  end if;

  -- Insert like atomically; conflict means user already liked this project
  insert into public.likes (user_id, project_id)
  values (v_user_id, p_project_id)
  on conflict (user_id, project_id) do nothing
  returning id into v_inserted_id;

  -- Create notification ONLY when a brand-new like was inserted
  if v_inserted_id is not null then
    select coalesce(nullif(trim(username), ''), 'Someone')
      into v_actor_name
    from public.profiles
    where id = v_user_id;

    insert into public.notifications (recipient_id, actor_id, project_id, type, message)
    select
      ur.user_id,
      v_user_id,
      p_project_id,
      'project_like',
      format('%s liked your project %s.', coalesce(v_actor_name, 'Someone'), v_project_title)
    from public.user_roles ur
    where ur.role = 'admin';
  end if;

  select count(*)::bigint into v_like_count
  from public.likes
  where project_id = p_project_id;

  return jsonb_build_object(
    'liked', true,
    'created', v_inserted_id is not null,
    'like_count', v_like_count
  );
end;
$$;

revoke all on function public.like_project(uuid) from public;
grant execute on function public.like_project(uuid) to authenticated;

-- 12. unlike_project RPC (removes like, never generates a notification)
create or replace function public.unlike_project(p_project_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_deleted_count integer;
  v_like_count bigint;
begin
  if v_user_id is null then
    raise exception 'Authentication required to unlike a project.'
      using errcode = '28000';
  end if;

  delete from public.likes
  where user_id = v_user_id
    and project_id = p_project_id;

  get diagnostics v_deleted_count = row_count;

  select count(*)::bigint into v_like_count
  from public.likes
  where project_id = p_project_id;

  return jsonb_build_object(
    'liked', false,
    'removed', v_deleted_count > 0,
    'like_count', v_like_count
  );
end;
$$;

revoke all on function public.unlike_project(uuid) from public;
grant execute on function public.unlike_project(uuid) to authenticated;
