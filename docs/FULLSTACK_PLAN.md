# hasib.live — Full-Stack Build Plan

## 1. Executive summary

This project transforms the existing static Jekyll portfolio into a full-stack
application built with **Next.js (App Router, React Server Components), Prisma,
and PostgreSQL**, run locally with **Docker Compose**. The public site keeps the
cybersecurity portfolio and blog identity, while an authenticated admin area adds
CRUD for posts and projects and stores contact messages in the database.

The original Jekyll sources are preserved under `legacy-jekyll/` for reference.
Generated Jekyll output and caches were removed because they are superseded by
the Next.js build.

## 2. Current-state audit

| Area | Existing state | Consequence |
| --- | --- | --- |
| Rendering | Jekyll 4 with the `minima` theme | Static HTML only; no server-side writes |
| Content | Markdown posts/pages in `_posts`, `index.md`, `about.md` | Content is tied to the static build |
| Data | No database, no ORM, no persistent application data | Contact form and content editing cannot be stored safely |
| Dependencies | Ruby/Jekyll toolchain (not installed on the build host) | Host builds require Ruby; Docker image used instead |
| Assets | `Resource/` certificates, profile PDF, profile photo | Duplicated in `_site`; needs a single public asset location |
| Auth | None | No way to protect administration |
| Delivery | GitHub repository, no CI/deploy workflow | Local containerized run is the source of truth |

Known content issue: the welcome post contains a mojibake sequence (`â€™`) in its
metadata/description. It is corrected when the post is seeded into the new app.

## 3. Target architecture

```mermaid
flowchart TB
  subgraph Client["Browser"]
    UI["Next.js App Router UI"]
  end

  subgraph Server["Next.js Node process (container)"]
    SC["Server Components / Route Handlers"]
    SA["Server Actions"]
    AUTH["Session verification (JWT cookie)"]
  end

  subgraph Data["Persistence"]
    PRISMA["Prisma ORM"]
    DB[("PostgreSQL")]
  end

  subgraph Assets["Static assets"]
    PUBLIC["public/resources (images, PDF)"]
  end

  UI --> SC
  UI --> SA
  SA --> AUTH
  SC --> PRISMA
  SA --> PRISMA
  PRISMA --> DB
  UI -->|GET /resources/*| PUBLIC
```

Request flow:

1. A public page is rendered on the server by a Next.js Server Component.
2. The component reads data through Prisma; dynamic rendering keeps content current.
3. A mutation (login, create post, submit contact) goes through a Server Action.
4. The action validates input with Zod, performs authorization where needed, writes
   via Prisma, revalidates affected routes, and redirects or returns form state.
5. Prisma maps TypeScript models to PostgreSQL tables and columns.

## 4. Dependency graph and rationale

### Runtime dependencies

| Package | Role | Connection in the app |
| --- | --- | --- |
| `next` | App Router, React Server Components, Server Actions | Hosts every route and action |
| `react`, `react-dom` | UI model | Rendered by Next |
| `@prisma/client` | Type-safe database client | Generated client used by `src/lib/prisma.ts` |
| `prisma` | CLI, migrations, seed generation | Build/runtime schema tooling |
| `bcryptjs` | Password hashing | Admin credential verification |
| `jose` | JWT sign/verify | Signed `session` httpOnly cookie |
| `zod` | Schema validation | All form payloads |
| `marked` | Markdown to HTML | Post content rendering |

### Development dependencies

| Package | Role |
| --- | --- |
| `typescript` | Type checking |
| `@types/node`, `@types/react`, `@types/react-dom` | Type definitions |
| `tsx` | Runs the TypeScript seed script directly |

### Build-time relationships

- `npm install` resolves the dependency graph and creates `package-lock.json`.
- `prisma generate` reads `prisma/schema.prisma` and emits the typed client into
  `node_modules/.prisma` / `node_modules/@prisma/client`.
- `next build` type-checks, compiles Server Components/Actions, and emits `.next`.
- The Docker build repeats generate/build and then runs migrations and seed at
  container start, so the database schema is always in sync with the image.

## 5. Data model and relationships

```mermaid
erDiagram
  ADMIN ||--o{ POST : "authors"
  ADMIN ||--o{ PROJECT : "owns"
  ADMIN {
    string id PK
    string email UK
    string passwordHash
    datetime createdAt
  }
  POST {
    string id PK
    string slug UK
    string title
    string excerpt
    string content
    string coverImage
    boolean published
    string[] tags
    datetime createdAt
    datetime updatedAt
    string authorId FK
  }
  PROJECT {
    string id PK
    string slug UK
    string title
    string summary
    string description
    string image
    string[] tags
    string link
    boolean featured
    datetime createdAt
    datetime updatedAt
    string ownerId FK
  }
  CONTACT_MESSAGE {
    string id PK
    string name
    string email
    string message
    datetime createdAt
  }
```

Design notes:

- `Post.slug` and `Project.slug` are unique public identifiers.
- `Post.tags` and `Project.tags` are PostgreSQL text arrays for simple filtering;
  a join table would be introduced only when tag metadata/queries grow.
- `ContactMessage` is append-only from the public form and reviewed by admins.
- Deleting an admin cascades their authored posts/projects; this is acceptable for
  a single-operator deployment and is enforced by Prisma referential actions.
- All IDs are Cuid strings; timestamps are managed by the database/Prisma.

## 6. Routes and behavior

### Public

| Route | Behavior |
| --- | --- |
| `/` | Hero, statistics, latest posts, featured projects, contact CTA |
| `/about` | Biography, specialties, profile/PDF download, certificate gallery |
| `/blog` | Published posts, newest first |
| `/blog/[slug]` | Full Markdown-rendered post; 404 when missing/draft |
| `/projects` | All projects, with tags and optional links |
| `/contact` | Validated form that writes a `ContactMessage` |

### Admin (`/admin`, authenticated by JWT cookie)

| Route | Behavior |
| --- | --- |
| `/admin/login` | Email/password login; failure returns a form state error |
| `/admin` | Counts, recent posts/messages, quick actions |
| `/admin/posts` | List all posts, create action, edit/delete actions |
| `/admin/posts/new` | Create post form |
| `/admin/posts/[id]/edit` | Edit post form |
| `/admin/projects` | List all projects, create/edit/delete |
| `/admin/projects/new` | Create project form |
| `/admin/projects/[id]/edit` | Edit project form |
| `/admin/messages` | Read contact messages |

All mutations revalidate `/`, `/blog`, `/blog/[slug]`, `/projects`, and admin lists
so public and admin views stay consistent.

## 7. Build and verification phases

1. **Plan and migrate content** — audit repo, preserve Jekyll source, move assets
   to `public/resources`, capture posts/projects in seed data.
2. **Scaffold** — Next.js App Router, TypeScript, Prisma, environment templates.
3. **Persist** — schema, initial migration, seed script for admin/content.
4. **Authenticate** — password hashing, signed cookie sessions, admin guards.
5. **Publish** — public pages, Markdown rendering, contact persistence.
6. **Administer** — dashboard and full CRUD for posts/projects plus message inbox.
7. **Containerize** — multi-stage Dockerfile, Compose app/PostgreSQL, healthcheck.
8. **Verify** — install, generate, build, start stack, exercise pages, login, CRUD,
   contact submission, and production start command.

## 8. Environment variables

| Variable | Purpose | Default in Compose |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string | Internal `db` hostname |
| `ADMIN_EMAIL` | Seeded/login admin email | `admin@hasib.live` |
| `ADMIN_PASSWORD` | Admin password (change in production) | `change-me-now` |
| `SESSION_SECRET` | JWT signing secret | Dev-only fallback |

## 9. Operational notes

- Run: `docker compose up --build` → http://localhost:3000
- Admin: http://localhost:3000/admin/login using the seeded credentials.
- The app container runs `prisma migrate deploy` and `prisma db seed` on start;
  the seed is idempotent.
- Production deployment must set a strong `SESSION_SECRET`, a unique
  `ADMIN_PASSWORD`, and a managed PostgreSQL `DATABASE_URL`.
- Local non-Docker development: start PostgreSQL, create `.env`, then
  `npm run db:migrate && npm run db:seed && npm run dev`.

## 10. Acceptance criteria

- Public pages render with migrated content and asset references.
- Unauthenticated admin access redirects to login.
- Admin can create, edit, publish/unpublish, and delete posts and projects.
- Contact submissions persist and appear in the admin inbox.
- `docker compose up --build` completes migrations/seed and serves the site.
- Production build and start commands succeed without missing modules or schema.