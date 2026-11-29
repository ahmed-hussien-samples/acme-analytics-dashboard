# Acme Analytics - SaaS Admin Dashboard (Sample Project)

A sample admin dashboard for a fictional SaaS product ("Acme Analytics"), built to
demonstrate a modern React stack. **This is a portfolio sample project: all data is
mocked locally and no real backend, company or client is involved.**

## Stack

- React 19 + Vite + TypeScript
- Tailwind CSS with shadcn/ui-style components (Radix UI primitives)
- TanStack Query (data fetching with loading states) and TanStack Table
  (sorting, filtering, pagination)
- Recharts (area, bar and donut charts)
- Light and dark mode with a single solid primary color

## Features

- **Dashboard** - KPI cards, revenue vs. expenses area chart, signups bar chart,
  plan distribution donut, recent activity feed
- **Users** - data table with global search, role filter, sortable columns and
  pagination
- **Orders** - transactions table with status tabs, sortable amount/date and
  pagination
- **Roles & Permissions** - role cards with member counts and a permissions matrix
- **Settings** - profile form, appearance switcher (light/dark/system) and
  notification preferences

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check and build for production
npm run preview  # preview the production build
```

## Deployment

The production build in `dist/` is a static site and can be hosted free of charge
on Vercel, Netlify, Cloudflare Pages or GitHub Pages.

## Notes

- All data lives in `src/lib/mock-data.ts` and is served through a latency-simulated
  mock API (`src/lib/api.ts`) so TanStack Query behaves like it would against a
  real backend. Swap those functions for real API calls to go live.
