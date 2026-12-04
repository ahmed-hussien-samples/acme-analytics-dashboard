# Acme Analytics (sample project)

A sample SaaS admin dashboard for a fictional product, by Ahmed Hussien (Cairo). All data is fictional demo data. No real company or client is involved.

- `web/`: React 19 + Vite + TypeScript + Tailwind + shadcn/ui-style components, TanStack Query and Table, Recharts, light/dark. Deployed on GitHub Pages.
- `api/`: Hono on Cloudflare Workers with Neon Postgres.

Real features on the API: invite members, change roles, suspend and reactivate users (the last active admin is protected), mark orders paid or failed and refund paid orders, edit role permissions, and an activity feed that records those actions.

Each browser gets its own private demo workspace, seeded on first visit.

Live: https://ahmed-hussien-samples.github.io/acme-analytics-dashboard/

Run: `cd web && npm i && npm run dev`. API secrets: DATABASE_URL, ADMIN_KEY.
