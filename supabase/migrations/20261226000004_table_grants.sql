-- ProjectHub Migration 4: Explicit least-privilege table grants for anon & authenticated
-- Note: Row Level Security (RLS) policies still enforce row-level authorization on every table.

grant usage on schema public to anon, authenticated;

-- Publicly readable portfolio tables (writes restricted by RLS to is_admin())
grant select on table public.categories to anon, authenticated;
grant insert, update, delete on table public.categories to authenticated;

grant select on table public.projects to anon, authenticated;
grant insert, update, delete on table public.projects to authenticated;

grant select on table public.project_images to anon, authenticated;
grant insert, update, delete on table public.project_images to authenticated;

-- User profile table (no anon access; no client insert/delete)
grant select, update on table public.profiles to authenticated;

-- User roles table (read-only for clients; prevents self-assigned admin privileges)
grant select on table public.user_roles to authenticated;

-- Likes table (direct INSERT intentionally withheld; must use atomic public.like_project RPC)
grant select, delete on table public.likes to authenticated;

-- Notifications table (direct INSERT intentionally withheld; created only by public.like_project RPC)
grant select, update, delete on table public.notifications to authenticated;
