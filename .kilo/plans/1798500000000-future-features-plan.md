# hasib.live — Future Feature Roadmap & Enhancement Plan

## Overview
This document outlines additional features and improvements for the hasib.live Next.js project, focused on full platform responsiveness and expanded admin control panel capabilities.

---

## 1. Full Responsive Design (All Platforms)

### Current State
- Basic mobile media queries exist in `globals.css` (max-width: 980px and 720px)
- Grid columns collapse to 1 column on small screens
- Admin shell stacks vertically on mobile

### Recommended Additions

#### A. Mobile-First Navigation
- **Hamburger menu** for public site header on mobile
- **Off-canvas sidebar** for admin panel (slide-in from left)
- **Bottom tab bar** option for mobile public navigation (Home, Blog, Projects, Contact, Admin)
- **Touch-friendly targets** (≥44px tap targets per WCAG)

#### B. Responsive Admin Layout
- **Collapsible admin sidebar** with toggle button on tablet/mobile
- **Responsive data tables** — horizontal scroll on small screens, or convert tables to card lists
- **Modal forms** instead of separate new/edit pages on mobile
- **Stacked stat cards** instead of 4-column grid on phones

#### C. Breakpoint Strategy
Add these breakpoints to Tailwind config / CSS:
| Breakpoint | Min Width | Target Device |
|------------|-----------|---------------|
| `xs` | 480px | Small phones |
| `sm` | 640px | Large phones |
| `md` | 768px | Tablets |
| `lg` | 1024px | Small laptops |
| `xl` | 1280px | Desktops |
| `2xl` | 1536px | Large monitors |

#### D. Implementation Files to Create/Modify
- `src/components/ui/dialog.tsx` — modal dialog (mobile-friendly forms)
- `src/components/ui/drawer.tsx` — slide-in drawer for mobile sidebar
- `src/components/admin-mobile-nav.tsx` — mobile-specific admin navigation
- Update `globals.css` — add mobile-first media queries
- `app/layout.tsx` — add viewport meta tag if missing

---

## 2. Admin Control Panel Enhancements

### A. Analytics & Monitoring Dashboard

#### New Models Needed (`prisma/schema.prisma`)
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
  duration  Int      @default(0)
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

model Notification {
  id        String   @id @default(cuid())
  title     String
  body      String
  read      Boolean  @default(false)
  userId    String?
  createdAt DateTime @default(now())
}
```

#### New Admin Routes
- `/admin/analytics` — Traffic charts, top pages, referrer breakdown, visitor trends
- `/admin/audit` — Action log (who created/updated/deleted what and when)
- `/admin/notifications` — System notifications for admin

#### New Components
- `src/components/admin-analytics-chart.tsx` — SVG line/bar charts
- `src/components/admin-audit-table.tsx` — Audit log table with filters
- `src/components/admin-notifications.tsx` — Notification center with bell icon

### B. Content Management Features

#### 1. Rich Text Editor
- Replace markdown textarea with a WYSIWYG editor (TipTap, Lexical, or Slate)
- Support images, embeds, tables, code blocks
- Live preview toggle

#### 2. Media Library
- `public/uploads/` directory for image/file uploads
- Image upload with drag-and-drop
- Image optimization via `next/image`
- Alt text and caption fields
- Delete/replace existing media

#### 3. Scheduled Publishing
- `publishAt` datetime field on Post model
- `status` enum (draft, scheduled, published, archived)
- Cron-like check for scheduled posts to auto-publish

#### 4. Categories & Tags Management
- Dedicated `/admin/categories` page
- Tag cloud visualization
- Post-to-category many-to-many relation

#### 5. Comments System
- `Comment` model (postId, author, content, approved, createdAt)
- Moderation queue (`/admin/comments`)
- Approve/reject/delete comments
- Email notification on new comment

### C. User & Role Management

#### New Model
```prisma
model Role {
  id        String   @id @default(cuid())
  name      String   @unique // super_admin, editor, author, viewer
  permissions Json   @default("[]")
  createdAt DateTime @default(now())
}

model Admin {
  // existing fields...
  roleId    String?
  role      Role     @relation(fields: [roleId], references: [id])
  lastLogin DateTime?
  isActive  Boolean  @default(true)
}
```

#### New Admin Routes
- `/admin/users` — List admins, edit roles, activate/deactivate
- `/admin/roles` — Define custom permission sets
- `/admin/profile` — User profile settings (avatar, bio, password change)

### D. Site Settings & Configuration

#### New Model
```prisma
model SiteSetting {
  id        String   @id @default(cuid())
  key       String   @unique // siteTitle, siteDescription, contactEmail, etc.
  value     String
  updatedAt DateTime @updatedAt
}
```

#### `/admin/settings` Page
- Site title, tagline, description
- Contact email and social media links
- SEO meta tags (default OG image, Twitter card)
- Maintenance mode toggle
- Comment moderation settings
- RSS feed toggle

### E. Security Features

1. **Two-Factor Authentication (2FA)** — TOTP via authenticator app
2. **Login attempt tracking** — Lockout after N failed attempts
3. **Session management** — View active sessions, revoke individual sessions
4. **Password strength meter** — Real-time validation on change
5. **IP allowlist/blocklist** — Restrict admin access by IP range
6. **Audit log export** — Download logs as CSV/JSON

### F. Bulk Actions

#### Admin Table Enhancements
- Select multiple posts/projects (checkbox column)
- Bulk publish/unpublish
- Bulk delete
- Bulk tag assignment
- Bulk featured toggle

---

## 3. Public-Facing Feature Additions

### A. Newsletter Subscription
- `NewsletterSubscriber` model (email, subscribedAt, confirmed)
- `/newsletter/subscribe` page with email verification
- Admin view of subscriber list
- Export subscribers to CSV

### B. Author Pages
- `/author/[slug]` — Author bio, avatar, list of their posts
- Author rating/reputation system

### C. Related Content
- "Related posts" section based on shared tags
- "Previous/Next" post navigation

### D. Dark/Light Theme (Already Implemented)
- Persist preference via localStorage
- System preference detection

### E. Search Enhancements
- Search within post content (not just title/excerpt)
- Filter by category, tag, date range
- Search result highlighting
- "No results" suggestions

### F. Performance & PWA
- Service worker for offline reading
- App install prompt
- Image lazy loading with blur placeholder
- Critical CSS inlining
- Bundle analysis

---

## 4. Implementation Priority Matrix

### Phase 1 — Quick Wins (1-2 weeks)
| Feature | Effort | Impact |
|---------|--------|--------|
| Mobile hamburger menu | Low | High |
| Collapsible admin sidebar | Low | High |
| `/admin/analytics` page | Medium | High |
| `/admin/audit` page | Medium | Medium |
| Dark mode toggle (already done) | — | — |
| Toast notifications (already done) | — | — |

### Phase 2 — Content Management (2-4 weeks)
| Feature | Effort | Impact |
|---------|--------|--------|
| Rich text editor | High | High |
| Media library | Medium | High |
| Scheduled publishing | Medium | High |
| Categories management | Low | Medium |
| Comments system | High | High |

### Phase 3 — User & Security (3-6 weeks)
| Feature | Effort | Impact |
|---------|--------|--------|
| Roles & permissions | High | High |
| User profile page | Medium | Medium |
| 2FA | High | High |
| Session management | Medium | Medium |
| Site settings page | Medium | Medium |

### Phase 4 — Advanced (1-2 months)
| Feature | Effort | Impact |
|---------|--------|--------|
| Newsletter system | Medium | Medium |
| Author pages | Low | Medium |
| Related content | Low | Low |
| PWA / Service worker | Medium | Low |
| Advanced search | Medium | Medium |

---

## 5. Files to Create (Admin Panel)

### New Routes
```
app/admin/analytics/page.tsx
app/admin/audit/page.tsx
app/admin/users/page.tsx
app/admin/roles/page.tsx
app/admin/settings/page.tsx
app/admin/comments/page.tsx
app/admin/notifications/page.tsx
```

### New Components
```
src/components/admin-sidebar-collapsible.tsx
src/components/admin-mobile-drawer.tsx
src/components/admin-analytics-chart.tsx
src/components/admin-audit-table.tsx
src/components/admin-user-table.tsx
src/components/admin-settings-form.tsx
src/components/admin-bulk-actions.tsx
src/components/rich-text-editor.tsx
src/components/media-uploader.tsx
src/components/notification-bell.tsx
```

### New Lib Files
```
src/lib/analytics.ts — page view tracking middleware
src/lib/audit.ts — audit log helper
src/lib/notification.ts — notification sender
src/lib/roles.ts — role-based access control
```

---

## 6. Success Metrics

- [ ] Admin panel fully usable on mobile (375px width)
- [ ] All admin tables responsive (scroll or card view)
- [ ] Analytics page shows charts without external libraries
- [ ] Audit log captures all CRUD operations
- [ ] Role-based access restricts unauthorized views
- [ ] Dark mode persists across sessions
- [ ] Build passes `npm run build` with zero errors
- [ ] Docker build succeeds and containers are healthy

---

## 7. Suggested Implementation Order

1. **Responsive admin shell** — collapsible sidebar + mobile drawer
2. **Analytics models** — `PageView`, `Visit` + middleware tracking
3. **Analytics page** — charts + stats cards
4. **Audit log** — `AuditLog` model + listing page
5. **Settings page** — `SiteSetting` model + configuration UI
6. **Rich text editor** — replace markdown textarea
7. **Media library** — upload + image management
8. **Roles & permissions** — role-based admin access
9. **Comments system** — moderation queue
10. **Newsletter** — subscriber management

This plan is implementation-ready. Each item can be broken into individual tasks for the code agent to execute file-by-file.
