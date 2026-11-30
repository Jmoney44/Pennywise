# Pennywise

A responsive personal finance dashboard starter built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

Copy `.env.local.example` to `.env.local` and add your Supabase project URL and publishable anon key. The browser client is available from `src/lib/supabase/client.ts`; it reports a clear configuration error if called before the variables are set. No Supabase project or financial data is connected in this initial frontend phase.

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

Dashboard figures are derived by `calculateFinancialSummary` from a typed snapshot. The initial snapshot is intentionally empty, so the interface does not present sample financial records.

## Available scripts

- `npm run dev` — local development server
- `npm run build` — production build
- `npm run lint` — ESLint
