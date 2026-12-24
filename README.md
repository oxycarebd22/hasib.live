# hasib.live

Full-stack portfolio and blog for a cybersecurity researcher. The public site
shows research posts, projects, credentials, and a contact form. An authenticated
admin area provides CRUD for posts and projects and an inbox for contact messages.

## Stack

- Next.js 16 (App Router, React Server Components, Server Actions)
- TypeScript
- Prisma ORM with PostgreSQL
- Tailwind CSS 4 + shadcn/ui (base-nova)
- Supabase: JS/SSR/server packages, PostgreSQL pooler connection strings, MCP server, and agent skills
- Docker & Docker Compose

The original Jekyll/Minima sources are preserved in `legacy-jekyll/` for reference.

## Quick start (local PostgreSQL)

```bash
docker compose up --build
```

Open http://localhost:3000.

- Admin: http://localhost:3000/admin/login
- Default seeded admin: `admin@hasib.live` / `change-me-now`
- Change `ADMIN_PASSWORD` and `SESSION_SECRET` before any shared or production use.

By default Compose uses the bundled PostgreSQL service. Set `DATABASE_URL` and
`DIRECT_URL` in the shell or a `.env` file to point at Supabase instead.

## Supabase PostgreSQL

Prisma uses two connection strings:

| Variable | Pooler mode | Port | Use |
| --- | --- | --- | --- |
| `DATABASE_URL` | Transaction | 6543 (`?pgbouncer=true`) | Application runtime |
| `DIRECT_URL` | Session | 5432 | Prisma migrations and seeding |

The Supabase pooler user includes the project reference, for example:

```
postgresql://postgres.cikofsuljfqkemiisysx:[YOUR-PASSWORD]@aws-1-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

URL-encode special characters in the database password.

Set these in `.env.local` (Next.js) and `.env` (Prisma CLI/seed). Replace:

- `[YOUR-PASSWORD]` with the database password.
- `sb_secret_REPLACE_WITH_REAL_SECRET` with the Supabase secret key from the dashboard.
- `change-me-now` with a strong admin password.
- `replace-with-a-long-random-string` with a long random `SESSION_SECRET`.

Optional Supabase CLI setup:

```bash
supabase login
supabase init
supabase link --project-ref cikofsuljfqkemiisysx
```

The VS Code Supabase MCP server is configured in `.vscode/mcp.json`. Agent skills
are installed under `.agents/skills/` (`supabase`, `supabase-postgres-best-practices`,
`supabase-server`).

## Supabase Auth and SSR

Installed:

- `@supabase/supabase-js`
- `@supabase/ssr`
- `@supabase/server`

Helpers live in `src/lib/client.ts`, `src/lib/server.ts`, and `src/lib/middleware.ts`.

The application currently uses its own admin email/password login with a signed
JWT cookie. The Supabase SSR helpers are available for adding Supabase Auth,
realtime, or storage later. The library's generated middleware redirects to
`/auth/login`; it is not enabled as `src/middleware.ts`, so public routes remain
accessible under the current auth model.

## Scripts

```bash
npm run dev          # local development server
npm run build        # prisma generate + production build
npm run start        # start the production server
npm run db:migrate   # create/apply development migrations
npm run db:deploy    # apply committed migrations
npm run db:seed      # seed admin, posts, and projects
npm run db:studio    # open Prisma Studio
```

## Project structure

- `src/app` — App Router pages, route groups, and Server Actions
- `src/components` — UI and forms
- `src/lib` — Prisma client, auth/session, validation, Markdown, and Supabase helpers
- `prisma` — schema, seed, and migrations
- `public/resources` — profile, PDF, and certificate assets
- `legacy-jekyll` — original static site content

## Environment variables

See `.env.example`. Key values: `DATABASE_URL`, `DIRECT_URL`, Supabase URL/keys,
`SUPABASE_JWKS_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET`.

Do not commit `.env` or `.env.local`. The Supabase secret key is server-only and
must never be exposed to the browser.

## Production notes

- Set a strong `SESSION_SECRET`, a unique `ADMIN_PASSWORD`, and a managed
  `SUPABASE_SECRET_KEY` if you add server-side Supabase operations.
- Use `DIRECT_URL` for migrations and the transaction pooler for the app.
- Back up the Supabase database and keep Prisma migrations versioned.
- Build and run with Docker Compose, or deploy the Next.js standalone output to a
  Node/serverless host with a PostgreSQL connection string.