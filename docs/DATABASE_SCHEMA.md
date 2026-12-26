# Database Schema (Phase 2 Migrations)

Versioned SQL migrations live in `supabase/migrations/`:

1. [`20261226000001_initial_schema.sql`](../supabase/migrations/20261226000001_initial_schema.sql)
   - Enums: `user_role` (`admin`, `user`), `project_status` (`draft`, `published`, `archived`)
   - Tables: `profiles`, `user_roles`, `categories`, `projects`, `project_images`, `likes`, `notifications`
   - Constraints: `UNIQUE(user_id, project_id)` on `likes`, `UNIQUE(user_id, role)` on `user_roles`, `on delete restrict` on `projects.category_id` (prevents deleting categories still in use)
   - Indexes on `user_roles`, `projects` (status, category, slug, featured+published), `project_images`, `likes`, and `notifications` (recipient+created, unread partial index)
   - Triggers: `set_updated_at()` on `profiles`, `categories`, `projects`, and `handle_new_user()` on `auth.users`

2. [`20261226000002_rls_and_functions.sql`](../supabase/migrations/20261226000002_rls_and_functions.sql)
   - `public.is_admin()` helper (`SECURITY DEFINER`, `search_path = public`)
   - Row Level Security enabled and scoped on all 7 tables
   - `public.get_project_like_counts(p_project_ids)` — public aggregate counts without exposing user IDs
   - `public.like_project(p_project_id)` — atomic transactional insert + admin notification (`ON CONFLICT DO NOTHING` prevents duplicates)
   - `public.unlike_project(p_project_id)` — removes like without generating a notification

3. [`20261226000003_storage_and_seed.sql`](../supabase/migrations/20261226000003_storage_and_seed.sql)
   - Public `project-images` bucket (5 MB limit, JPEG/PNG/WebP/GIF only)
   - Storage RLS policies: public read, admin-only upload/update/delete
   - Starter categories (`Web Apps`, `Mobile Apps`, `AI & ML`, `Academic`, `Developer Tools`)

## Applying Migrations in Supabase Dashboard

Run the 3 SQL files **in order** in **Supabase Dashboard → SQL Editor**.

## Promoting the Owner Account to Administrator

After registering your account in the app (or creating it in **Supabase Dashboard → Authentication → Users**), run this once in the SQL Editor (replace with your email):

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'::public.user_role
from auth.users
where email = 'YOUR_ADMIN_EMAIL@example.com'
on conflict (user_id, role) do nothing;
```
