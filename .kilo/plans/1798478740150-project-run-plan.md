# Project Run Plan — hasib.live

## Goal
Run the full-stack portfolio app locally (Docker Compose) and verify public + admin interfaces.

## Steps
1. Ensure Docker Desktop/Engine running.
2. Copy `.env.example` to `.env` and set `ADMIN_PASSWORD`, `SESSION_SECRET`, `DATABASE_URL`/`DIRECT_URL` (or use bundled Postgres defaults).
3. Run `docker compose up --build`.
4. Wait for app healthcheck; open http://localhost:3000.
5. Verify public pages: `/`, `/about`, `/blog`, `/projects`, `/contact`.
6. Login at `/admin/login` with seeded admin (default `admin@hasib.live` / `change-me-now`).
7. Verify admin dashboard, posts/projects CRUD, messages inbox.
8. Submit a contact form and confirm it appears in `/admin/messages`.
9. Run `npm run build` (optional, local Node) to type-check.

## Interfaces
- Public: home, about, blog list/detail, projects, contact form.
- Admin: login, dashboard counts, posts/projects list+create+edit+delete, messages inbox.

## Risks
- Missing env vars cause Supabase client init failures (non-fatal for core app).
- DB migration/seed runs on container start; ensure healthcheck passes.
- Change default admin password before any shared use.

## Validation
- `docker compose up --build` completes; healthcheck green.
- All public routes render; admin CRUD persists; contact message stored.
