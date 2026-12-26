-- ProjectHub Migration 6: Prevent administrator accounts from liking their own projects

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

  if public.is_admin() then
    raise exception 'Administrators cannot like their own projects.'
      using errcode = '42501';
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
