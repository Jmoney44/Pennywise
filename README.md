# Pennywise

A responsive personal finance app built with Next.js, TypeScript, Tailwind CSS, and Supabase. Users can create an account, keep private finance data, allocate income using a fixed 40% Business / 30% Upkeep / 20% Investment / 10% Savings plan, record income, and track expenses.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Copy `.env.example` to `.env.local` and set your Supabase project URL and publishable key. The legacy anon key environment name is also supported.
2. In the Supabase SQL Editor, run [`supabase/migrations/20261201103000_create_finance_data.sql`](./supabase/migrations/20261201103000_create_finance_data.sql). The table uses row-level security so authenticated users can only read or change their own finance data.
3. In Supabase Authentication settings, enable email/password sign-up. Set the Site URL to your deployed site and add `http://localhost:3000/auth/callback` and your deployed `/auth/callback` URL to the redirect URL allow list.

The app uses Supabase Auth for sign-up, login, and logout. Finance data is saved in a per-user JSONB row protected by row-level security. Never put a Supabase service-role key in the browser or in `NEXT_PUBLIC_*` environment variables.

## Project structure

```text
src/
  app/                 App Router pages, shared layout, and global styles
  components/
    dashboard/         Reusable dashboard cards and empty states
    layout/            Responsive app shell and navigation items
  lib/                 Currency formatting, summary calculations, Supabase client
  types/               Shared finance data types
```

When an account is first used on a browser that has older Pennywise local data, the app offers to import that data into the signed-in user's workspace or start fresh. Dashboard figures use the signed-in user's saved accounts, income, expenses, and goals.

## Available scripts

- `npm run dev` — local development server
- `npm run build` — production build
- `npm run lint` — ESLint
