# Admin Control Panel — Attractive Redesign Plan

## Goal
Transform the existing functional admin area into a modern, visually polished control panel with consistent layout, better information density, and engaging micro-interactions, while preserving all current CRUD/auth behavior.

## Current State
- Routes: `/admin/login`, `/admin`, `/admin/posts*`, `/admin/projects*`, `/admin/messages`, plus analytics/audit/categories/comments/media/newsletter/profile/roles/settings/users/notifications/security/sessions.
- Components: `src/components/admin-shell.tsx`, `admin-flow-diagram.tsx`, `admin-traffic-chart.tsx`.
- UI primitives: `src/components/ui/*` (button, card, dialog, input, label, toast, toaster, badge).
- Styling: Tailwind 4 + shadcn (base-nova), globals.css tokens.

## Design Direction
- Dark-first admin shell with collapsible sidebar, top command bar, breadcrumb trail.
- Card-based KPI tiles with trend sparklines, gradient accents.
- Data tables with sticky headers, row hover, bulk actions, pagination.
- Right-side slide-over panels for quick edit instead of full page navigations.
- Consistent form layout: sectioned cards, inline validation, autosave drafts.
- Empty states with illustrations and primary CTA.
- Toast feedback on every mutation; confirmation dialogs (replace window.confirm).

## Phases

### Phase 1 — Shell & Navigation (P0)
- Redesign `admin-shell.tsx`: collapsible sidebar with grouped nav (Content, Engagement, System, Security), active state, icons (lucide), collapse toggle persisted in localStorage.
- Top bar: search (⌘K command palette), notifications bell, theme toggle, user menu.
- Breadcrumbs derived from route segments.
- Mobile: sidebar becomes drawer, top bar stays.

### Phase 2 — Dashboard Widgets (P0)
- KPI cards: posts (published/draft), projects (featured), messages (unread), subscribers, 2FA status.
- Traffic chart wired to real PageView/Visit data with date range selector.
- Recent activity feed from audit log with actor + action + time.
- Quick actions grid: New post, New project, View inbox, Settings.

### Phase 3 — Data Tables (P1)
- Reusable `DataTable` component: sortable columns, filters, pagination, row selection, bulk delete.
- Apply to posts, projects, users, messages, comments, categories, newsletter.
- Inline status badges (published/draft, featured), tag chips.
- Row actions dropdown (edit, view, delete) with confirmation dialog.

### Phase 4 — Forms & Editors (P1)
- Sectioned form cards with sticky save bar.
- Rich text editor polish: toolbar, code block copy, image insert.
- Autosave draft to localStorage with restore prompt.
- Image upload: drag-drop zone, preview, progress.

### Phase 5 — Feedback & States (P2)
- Toast on all CRUD (success/error) via toaster wiring.
- Styled confirmation dialogs replacing window.confirm.
- Skeleton loaders for tables/cards.
- Empty states with illustration + CTA.
- Error boundaries with retry.

### Phase 6 — Polish & Accessibility (P2)
- Smooth transitions (view transitions API), staggered card entrances.
- Keyboard shortcuts: `/` search, `n` new, `?` help, `g` navigation.
- ARIA labels, focus rings, color contrast ≥ 4.5:1.
- Print-friendly layouts.

## Files to Touch
- `src/components/admin-shell.tsx` (rewrite)
- `src/components/ui/*` (extend: data-table, command-palette, kpi-card, empty-state, skeleton)
- `app/admin/(dashboard)/layout.tsx`, `page.tsx`
- `app/admin/(dashboard)/*/page.tsx` (adopt DataTable + new forms)
- `app/globals.css` (animations, tokens)
- `src/components/admin-traffic-chart.tsx` (real data)

## Acceptance
- All existing admin routes still functional; no regression in auth/CRUD.
- Lighthouse accessibility ≥ 90 on admin pages.
- Mobile usable (sidebar drawer, responsive tables).
- Toast feedback on every mutation.
- No `window.confirm` remaining.

## Out of Scope
- Supabase Auth migration, realtime, storage (optional later).
- New backend features beyond existing schema.
