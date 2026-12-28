# hasib.live — A-to-Z Upgrade Plan

## Executive Summary

Fix critical text-color/contrast bugs, upgrade the admin dashboard with flow diagrams and traffic monitoring, add dark mode, RSS feed, search, toast notifications, and design-system improvements across all internal views.

---

## 1. Current State Audit (A-Z)

### Routes
- **Public:** `/`, `/about`, `/blog`, `/blog/[slug]`, `/projects`, `/contact`
- **Admin:** `/admin/login`, `/admin`, `/admin/posts*`, `/admin/projects*`, `/admin/messages`
- **Missing:** `/rss.xml`, `/search`, `/admin/analytics`, `/admin/settings`

### Components (`src/components/`)
- `admin-shell.tsx` — sidebar layout, no user menu
- `contact-form.tsx` — contact form, Zod validation
- `delete-button.tsx` — delete confirmation button
- `login-form.tsx` — admin login form
- `post-card.tsx`, `project-card.tsx` — listing cards
- `post-form.tsx`, `project-form.tsx` — create/edit forms
- `site-header.tsx`, `site-footer.tsx` — public chrome
- `ui/button.tsx` — only shadcn primitive ported

### Lib (`src/lib/`)
- `auth.ts` — requireAdmin middleware
- `session.ts` — JWT cookie session
- `password.ts` — bcrypt hashing
- `prisma.ts` — Prisma client singleton
- `validation.ts` — Zod schemas
- `slug.ts` — slugify helper
- `markdown.ts` — marked renderer
- `form-state.ts` — form error state
- `client.ts`, `server.ts`, `middleware.ts` — Supabase helpers (unused)

### Data Model (`prisma/schema.prisma`)
- `Admin`, `Post`, `Project`, `ContactMessage`
- **Missing:** `PageView`, `Visit`, `Event`, `AuditLog` for analytics/monitoring

### CSS (`app/globals.css`)
- **CRITICAL:** Two `:root` blocks with conflicting values + `@theme inline` overrides
- `--muted` and `--muted-foreground` have low contrast against dark backgrounds
- No dark-mode toggle, no theme persistence
- Hard-coded gradients and colors scattered throughout

---

## 2. Critical Bug: Text Color / Contrast

### Root Cause
`globals.css` defines CSS custom properties in three conflicting layers:
1. Top `:root` block (line 7) — light text vars on dark bg
2. `@theme inline` block (line 1089) — Tailwind token mapping with different values
3. Bottom `:root` block (line 1178) — overrides again with hex values

Result: `--muted` / `--muted-foreground` / body text can match the background color, making normal text invisible until selected (highlight forces a different color).

### Fix
- Consolidate all CSS variables into ONE coherent dark-first theme
- Ensure WCAG AA contrast (4.5:1) for all text
- Remove duplicate `:root` blocks
- Map Tailwind tokens consistently via `@theme inline`
- Add explicit `color: var(--foreground)` fallbacks on all text elements

---

## 3. Admin Dashboard Upgrade

### Flow Diagram Component
- SVG-based Mermaid-style flow showing: Browser → Next.js → Prisma → PostgreSQL → Admin Actions
- Interactive nodes with hover states
- Color-coded by layer (public vs admin vs data)

### Traffic / Monitoring Views
- `PageView` model: path, referrer, userAgent, ip, createdAt
- `Visit` model: sessionId, pageViews, duration, bounce, createdAt
- Dashboard widgets: total views today, unique visitors, top pages, top referrers, recent activity feed
- Simple SVG bar chart (no external deps) for views over last 7 days
- Real-time-ish polling (30s) for live counter

### Additional Admin Views
- `/admin/analytics` — traffic charts, top content, referrer breakdown
- `/admin/settings` — theme toggle, email config, site metadata
- `/admin/audit` — action log (who created/updated/deleted what and when)

---

## 4. New Data Models for Monitoring

```prisma
model PageView {
  id        String   @id @default(cuid())
  path      String
  referrer  String?
  userAgent String?
  ip        String?
  createdAt DateTime @default(now())
}

model Visit {
  id        String   @id @default(cuid())
  sessionId String   @unique
  pageViews Int      @default(1)
  duration  Int      @default(0) // seconds
  bounced   Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model AuditLog {
  id        String   @id @default(cuid())
  action    String   // CREATE, UPDATE, DELETE, LOGIN, LOGOUT
  entity    String   // Post, Project, ContactMessage, Admin
  entityId  String?
  actorId   String?
  metadata  Json?
  createdAt DateTime @default(now())
}
```

---

## 5. Feature Roadmap (Implementation Order)

### Phase 1 — Critical Fixes (this session)
1. Fix `globals.css` text color/contrast (single coherent theme)
2. Add flow diagram to admin dashboard
3. Add traffic stats section to admin dashboard
4. Add dark mode toggle + localStorage persistence

### Phase 2 — Content & Discovery
5. Add `/rss.xml` route
6. Add `/search` page
7. Add Open Graph / JSON-LD SEO tags

### Phase 3 — Admin UX
8. Add toast notification system
9. Add confirmation dialogs for destructive actions
10. Add loading skeletons for async content
11. Add `/admin/analytics` page with charts
12. Add `/admin/settings` page

### Phase 4 — Data & Reliability
12. Add `PageView`, `Visit`, `AuditLog` models + migration
13. Add middleware page-view tracking
14. Add CI/CD GitHub Actions workflow
15. Add test suite (vitest + playwright)

---

## 6. Files to Modify / Create

### Modify
- `app/globals.css` — consolidate theme, fix contrast
- `app/admin/(dashboard)/page.tsx` — add flow diagram + traffic stats
- `app/layout.tsx` — add theme provider / dark mode class
- `src/components/admin-shell.tsx` — add user menu + theme toggle
- `prisma/schema.prisma` — add monitoring models
- `tsconfig.json` — already has path aliases, keep

### Create
- `src/components/ui/dialog.tsx`
- `src/components/ui/toast.tsx`
- `src/components/ui/toaster.tsx`
- `src/components/admin-flow-diagram.tsx`
- `src/components/admin-traffic-chart.tsx`
- `src/components/theme-toggle.tsx`
- `app/rss/route.ts`
- `app/search/page.tsx`
- `app/admin/analytics/page.tsx`
- `app/admin/settings/page.tsx`
- `app/middleware.ts` — page view tracking
- `.github/workflows/ci.yml`

---

## 7. Success Criteria

- [ ] All text readable without selection (WCAG AA 4.5:1 contrast)
- [ ] Admin dashboard shows flow diagram + traffic metrics
- [ ] Dark mode toggle persists preference
- [ ] `/rss.xml` returns valid RSS
- [ ] `/search` page functional
- [ ] Docker build passes `npm run build` with zero errors
- [ ] Both containers healthy after deploy
