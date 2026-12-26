# ProjectHub Specification

## Overview

ProjectHub is a public-facing personal project portfolio and gallery platform built with React, TypeScript, Vite, Tailwind CSS, and Supabase.

## User Roles

- **Guest:** Browse published projects, search, filter, sort, view project details and like counts.
- **Registered User:** All guest capabilities plus liking/unliking projects, viewing `/my-likes`, and managing their own profile.
- **Administrator (Owner):** Full CRUD on projects and categories, image uploads, publish/unpublish/feature controls, dashboard statistics, analytics, and persistent like notifications.

## Route Map

### Public & User Routes
- `/` — Homepage
- `/projects` — Project gallery
- `/projects/:slug` — Project details
- `/about` — About page
- `/login` — Login
- `/register` — Registration
- `/forgot-password` — Password recovery
- `/profile` — User profile (protected in Phase 4)
- `/my-likes` — Liked projects (protected in Phase 4/5)

### Administrator Routes
- `/admin` — Dashboard
- `/admin/projects` — Manage projects
- `/admin/projects/new` — Create project
- `/admin/projects/:id/edit` — Edit project
- `/admin/categories` — Manage categories
- `/admin/notifications` — Notifications
- `/admin/analytics` — Statistics & analytics
