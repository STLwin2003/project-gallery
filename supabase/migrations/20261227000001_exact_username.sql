-- ProjectHub Migration 5: Store exact user-supplied username without modifying or generating it

-- Relax username check so spaces / Unicode / full display names are allowed verbatim
alter table public.profiles
  drop constraint if exists profiles_username_check;

alter table public.profiles
  add constraint profiles_username_check
  check (char_length(trim(username)) between 1 and 80);

-- Replace handle_new_user() to store the user's exact input name (trimmed only)
-- Does NOT strip characters, lowercase, truncate, or append random suffixes.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
begin
  v_username := trim(coalesce(new.raw_user_meta_data->>'username', ''));

  if v_username = '' then
    raise exception 'A username is required to create an account.';
  end if;

  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    v_username,
    nullif(trim(coalesce(new.raw_user_meta_data->>'avatar_url', '')), '')
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;
