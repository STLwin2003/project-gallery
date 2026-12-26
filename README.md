# ProjectHub

A personal project portfolio and gallery web application built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Supabase**.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, React Router v7, Tailwind CSS v4, Lucide React
- **Backend / Database:** Supabase (PostgreSQL, Auth, Storage, Row Level Security, Realtime)
- **Tooling:** ESLint, Prettier

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Once you create a free Supabase project at https://supabase.com/dashboard, fill in:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
```

> **Security:** Never place your Supabase `service_role` key in `.env` or any `VITE_` variable.

Note: In Phase 1, the app runs gracefully in offline mode if these variables are not yet configured.

### 3. Run the development server

```bash
npm run dev
```

### 4. Available scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview production build locally |
| `npm run typecheck` | Run TypeScript type checks (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm run format` | Format source files with Prettier |
| `npm run format:check` | Check formatting with Prettier |

## Documentation

- [Implementation Status](./IMPLEMENTATION_STATUS.md)
- [Project Specification](./docs/PROJECT_SPECIFICATION.md)
- [Database Schema](./docs/DATABASE_SCHEMA.md)
- [Security & RLS](./docs/SECURITY.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
