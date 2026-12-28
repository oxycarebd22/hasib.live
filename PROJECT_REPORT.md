# hasib.live — Full Project Report

## Overview
Next.js 16 (App Router) full-stack portfolio/blog with Prisma/PostgreSQL, JWT-cookie admin auth, Markdown rendering, Docker Compose.

## Stack
Next.js 16, React 19, TypeScript, Prisma 6, PostgreSQL 16, Tailwind 4 + shadcn/ui, Supabase helpers, bcryptjs, jose, zod, marked.

## Data Model
Admin → Post (author), Admin → Project (owner), ContactMessage (append-only).

## Routes
Public: /, /about, /blog, /blog/[slug], /projects, /contact.
Admin: /admin/login, /admin, /admin/posts*, /admin/projects*, /admin/messages.

## Step-by-step Flow
1. Browser requests route → Next.js server component renders.
2. Server component reads via Prisma → PostgreSQL.
3. Mutations via Server Actions → Zod validation → auth check → Prisma write → revalidatePath.
4. Contact form persists ContactMessage → admin inbox.
5. Docker Compose: db healthcheck → app migrate deploy + seed → next start :3000.

## Connections
Next.js ↔ Prisma ↔ PostgreSQL; Supabase client/server helpers ↔ Supabase project; Docker app ↔ db.

## Readiness
~80% complete. Public + admin + auth + CRUD + Docker done; tests/CI and Supabase Auth/storage optional.

## Flowchart
```mermaid
flowchart LR
  Browser --> Next[Next.js :3000]
  Next --> Prisma --> PG[(PostgreSQL)]
  Next --> SB[Supabase helpers]
  Admin --> Next
```
