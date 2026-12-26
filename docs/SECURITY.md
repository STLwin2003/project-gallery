# Security & Row Level Security (RLS)

## Key Principles

1. **Public keys only on client:** Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (publishable key) are used in React. The `service_role` key must never be committed or exposed in frontend code.
2. **Database-enforced authorization:** React route guards are UX only. All 7 application tables have RLS enabled in `20261226000002_rls_and_functions.sql`.
3. **No self-assigned admin roles:** Clients have `SELECT`-only access to their own `user_roles` rows; no `INSERT`/`UPDATE`/`DELETE` policies exist on `user_roles`.
4. **No forged notifications:** Clients have no `INSERT` policy on `notifications`. Notifications are created exclusively inside the `SECURITY DEFINER` function `public.like_project(p_project_id)` when a new like row is actually inserted.
5. **Private voter identities:** Direct `SELECT` on `public.likes` is scoped to the row owner and admins. Public like totals are exposed only through `public.get_project_like_counts()`.
6. **Atomic like + notification:** `public.like_project` wraps both operations in one transaction and uses `ON CONFLICT (user_id, project_id) DO NOTHING`, preventing duplicate notifications under repeated or concurrent clicks.
7. **Protected Storage:** The `project-images` bucket enforces a 5 MB size cap, allows image MIME types only, permits public reads, and restricts writes/deletes to `public.is_admin()`.

## Environment Hygiene

- `.env` and `.env.*` (except `.env.example`) are excluded in `.gitignore`.
