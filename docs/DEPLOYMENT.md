# Deployment Guide

ProjectHub is a static single-page application (SPA) built with Vite and connected to Supabase.

## 1. Prerequisites

- Supabase project with all 3 migrations applied from `supabase/migrations/` (in order).
- Owner account registered and promoted to `'admin'` in `public.user_roles`.
- Optional: enable Realtime push for notifications:
  ```sql
  alter publication supabase_realtime add table public.notifications;
  ```

## 2. Environment Variables

Configure these variables in your hosting provider (never add `service_role` keys):

```env
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-publishable-key>
```

## 3. Hosting Options

### Vercel
- [`vercel.json`](../vercel.json) is already configured to rewrite all client-side routes to `/index.html`.
- Framework Preset: **Vite**
- Build Command: `npm run build`
- Output Directory: `dist`

### Netlify / Cloudflare Pages
- [`public/_redirects`](../public/_redirects) is copied to `dist/_redirects` during build (`/* /index.html 200`).
- Build Command: `npm run build`
- Output Directory: `dist`

## 4. Supabase Auth Redirect URLs

After deploying, open **Supabase Dashboard → Authentication → URL Configuration** and add:
- **Site URL:** `https://your-production-domain.com`
- **Redirect URLs:**
  - `https://your-production-domain.com/**`
  - `http://localhost:5173/**` (for local development)

## 5. Post-Deployment Verification Checklist

- **Guest:** Browse `/`, `/projects`, `/projects/:slug`; verify search, category filter, sorting, and login prompt when clicking Like; confirm `/admin` redirects to `/login`.
- **Registered User:** Register, verify email (if enabled), log in, edit `/profile`, like/unlike a project, confirm `/my-likes`, confirm `/admin` shows Access Denied.
- **Administrator:** Access `/admin`, create a draft project with cover image and screenshots, verify guests cannot see drafts, publish it, confirm public visibility, verify liking as a test user creates a persistent notification in `/admin/notifications`, mark as read, verify `/admin/analytics`, and test deleting a test project cleans up Storage objects.
