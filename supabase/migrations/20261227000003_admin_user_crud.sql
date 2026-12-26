-- ProjectHub Migration 7: Secure Admin User CRUD RPCs (Read, Update, Delete)
-- All functions strictly require public.is_admin() and never expose credentials to non-admins.

create or replace function public.admin_list_users()
returns table (
  id uuid,
  email text,
  username text,
  avatar_url text,
  bio text,
  role public.user_role,
  like_count bigint,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator privileges required.'
      using errcode = '42501';
  end if;

  return query
  select
    u.id,
    u.email::text,
    coalesce(p.username, split_part(u.email::text, '@', 1)) as username,
    p.avatar_url,
    p.bio,
    coalesce(
      (
        select ur.role
        from public.user_roles ur
        where ur.user_id = u.id
        order by case when ur.role = 'admin' then 0 else 1 end
        limit 1
      ),
      'user'::public.user_role
    ) as role,
    (
      select count(*)::bigint
      from public.likes l
      where l.user_id = u.id
    ) as like_count,
    coalesce(p.created_at, u.created_at) as created_at
  from auth.users u
  left join public.profiles p on p.id = u.id
  order by coalesce(p.created_at, u.created_at) desc;
end;
$$;

revoke all on function public.admin_list_users() from public;
grant execute on function public.admin_list_users() to authenticated;

create or replace function public.admin_update_user(
  p_user_id uuid,
  p_username text,
  p_bio text default null,
  p_avatar_url text default null,
  p_role public.user_role default 'user'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_username text := trim(coalesce(p_username, ''));
begin
  if not public.is_admin() then
    raise exception 'Administrator privileges required.'
      using errcode = '42501';
  end if;

  if char_length(v_clean_username) < 1 or char_length(v_clean_username) > 80 then
    raise exception 'Username must be between 1 and 80 characters.'
      using errcode = '22023';
  end if;

  -- Prevent an administrator from accidentally removing their own admin role
  if p_user_id = auth.uid() and p_role <> 'admin'::public.user_role then
    raise exception 'You cannot remove your own administrator role.'
      using errcode = '42501';
  end if;

  update public.profiles
  set
    username = v_clean_username,
    bio = nullif(trim(coalesce(p_bio, '')), ''),
    avatar_url = nullif(trim(coalesce(p_avatar_url, '')), '')
  where id = p_user_id;

  if p_role = 'admin'::public.user_role then
    insert into public.user_roles (user_id, role)
    values (p_user_id, 'admin'::public.user_role)
    on conflict (user_id, role) do nothing;
  else
    delete from public.user_roles
    where user_id = p_user_id
      and role = 'admin'::public.user_role;

    insert into public.user_roles (user_id, role)
    values (p_user_id, 'user'::public.user_role)
    on conflict (user_id, role) do nothing;
  end if;
end;
$$;

revoke all on function public.admin_update_user(uuid, text, text, text, public.user_role) from public;
grant execute on function public.admin_update_user(uuid, text, text, text, public.user_role) to authenticated;

create or replace function public.admin_delete_user(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator privileges required.'
      using errcode = '42501';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'You cannot delete your own administrator account.'
      using errcode = '42501';
  end if;

  delete from auth.users
  where id = p_user_id;
end;
$$;

revoke all on function public.admin_delete_user(uuid) from public;
grant execute on function public.admin_delete_user(uuid) to authenticated;
