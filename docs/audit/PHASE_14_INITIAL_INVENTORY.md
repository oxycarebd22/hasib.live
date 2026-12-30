# Phase 14 — Admin Module Initial Inventory

Documentation of the current admin module surface: routes, server actions, API route handlers, authorization library, Prisma models, and observed gaps.

No secrets or credentials are included in this document.

## Auth flow

- `src/lib/auth.ts`
  - `requireAdmin()` — verifies an active session (`isActive`) and that the user is an admin. Does NOT enforce role-based permissions. Any active admin can reach every dashboard route.
  - `requirePermission(permission)` — checks the user's role permissions including the `*` (super_admin) wildcard.
- `src/lib/session.ts`
  - `createSession`, `getSession`, `destroySession`, `revokeSession`, `revokeAllSessionsExcept` — JWT HS256 + DB-backed sessions.
- `src/lib/roles.ts`
  - `Permission` type, `DEFAULT_ROLES` (`super_admin` with `*`, `editor`, `author`, `viewer`), `ensureDefaultRoles`, `hasPermission`.
- `src/lib/settings.ts`
  - `getSetting`, `setSetting`, `getAllSettings`, `isMaintenanceMode`.

Server actions:
- `app/actions/auth.ts` — `loginAction`, `logoutAction`

Public login: `app/admin/login/page.tsx` (redirects to dashboard if a session already exists).

Protected admin routes wrap with `requireAdmin()`:
- `app/admin/(dashboard)/layout.tsx` — wraps all `(dashboard)` routes.
- `app/admin/sessions/page.tsx`, `app/admin/security/page.tsx`, `app/admin/notifications/page.tsx` — outside the `(dashboard)` group, each applies its own `requireAdmin()`.

## Route inventory

Public:
- `app/admin/login/page.tsx` — Admin login.

`(dashboard)` group (wrapped by `requireAdmin()` via layout):
- `app/admin/(dashboard)/page.tsx` — Dashboard overview: KPI cards, traffic chart, recent activity, recent posts, recent messages, quick actions.
- `app/admin/(dashboard)/posts/page.tsx` — Posts list: DataTable with Edit/Publish-Unpublish/Delete per row, client pagination.
- `app/admin/(dashboard)/posts/new/page.tsx` — New post (PostForm).
- `app/admin/(dashboard)/posts/[id]/edit/page.tsx` — Edit post (PostForm prefilled).
- `app/admin/(dashboard)/projects/page.tsx` — Projects list: table with Edit/Delete per row.
- `app/admin/(dashboard)/projects/new/page.tsx` — New project (ProjectForm).
- `app/admin/(dashboard)/projects/[id]/edit/page.tsx` — Edit project.
- `app/admin/(dashboard)/media/page.tsx` — Media Library: client upload to `/api/upload`, session-state list only, Copy URL.
- `app/admin/(dashboard)/comments/page.tsx` — Comments list: author/post/content/status/date columns. NO approve/reject/delete UI.
- `app/admin/(dashboard)/categories/page.tsx` — Categories list: read-only, no CRUD UI.
- `app/admin/(dashboard)/users/page.tsx` — Users list: read-only table + available roles info. NO create/update/activate/deactivate/role-assign UI.
- `app/admin/(dashboard)/roles/page.tsx` — Roles list: read-only, default roles info.
- `app/admin/(dashboard)/settings/page.tsx` — Settings: SettingsForm + current values display. Displays all settings including `adminAllowedIPs`.
- `app/admin/(dashboard)/profile/page.tsx` — Profile: account details + permissions.
- `app/admin/(dashboard)/analytics/page.tsx` — Traffic analytics: page views, visits, top pages.
- `app/admin/(dashboard)/audit/page.tsx` — Audit Log: list + CSV export.
- `app/admin/(dashboard)/newsletter/page.tsx` — Newsletter subscribers: list only.
- `app/admin/(dashboard)/messages/page.tsx` — Contact messages: list only.

Outside `(dashboard)` group, own `requireAdmin()`:
- `app/admin/sessions/page.tsx` — Active Sessions: revoke single / revoke all others.
- `app/admin/security/page.tsx` — 2FA enable/disable.
- `app/admin/notifications/page.tsx` — Notifications: mark read / delete.

## Action/API inventory

Server actions:
- `app/actions/auth.ts` — `loginAction`, `logoutAction`
- `app/actions/posts.ts` — `createPostAction`, `updatePostAction`, `deletePostAction`, `bulkDeletePostsAction`, `togglePostAction`
- `app/actions/projects.ts` — `createProjectAction`, `updateProjectAction`, `deleteProjectAction`
- `app/admin/(dashboard)/comments/actions.ts` — `approveComment`, `rejectComment`, `deleteComment`
- `app/admin/(dashboard)/settings/actions.ts` — `updateSettingsAction`
- `app/admin/notifications/actions.ts` — `markNotificationReadAction`, `markAllNotificationsReadAction`, `deleteNotificationAction`
- `app/admin/security/actions.ts` — `enable2FAAction`, `disable2FAAction`
- `app/admin/sessions/actions.ts` — `revokeSessionAction`, `revokeAllOtherSessionsAction`

API route handlers:
- `app/api/upload/route.ts` — POST, authenticated, origin-validated.
- `app/api/settings/route.ts` — GET, public allowlist.
- `app/api/newsletter/route.ts` — POST, public.
- `app/api/notifications/route.ts` — GET/PATCH/DELETE, authenticated.
- `app/api/audit/export/route.ts` — GET, authenticated CSV export.

## Component inventory

- Dashboard: KPI cards, traffic chart, recent activity, recent posts, recent messages, quick actions.
- Posts: DataTable (client pagination), Edit/Publish-Unpublish/Delete row actions, PostForm (new + edit).
- Projects: list table, Edit/Delete row actions, ProjectForm (new + edit).
- Media: upload client to `/api/upload`, session-state list, Copy URL.
- Comments: list table (author/post/content/status/date).
- Categories: read-only list.
- Users: read-only table, available roles info.
- Roles: read-only list, default roles info.
- Settings: SettingsForm, current values display.
- Profile: account details + permissions.
- Analytics: page views, visits, top pages.
- Audit Log: list + CSV export.
- Newsletter: subscriber list.
- Messages: contact message list.
- Sessions: revoke single / all others.
- Security: 2FA enable/disable.
- Notifications: mark read / delete.

## Observed gaps (documented, not fixed here)

- `requireAdmin()` does NOT enforce role permissions → any active admin can reach settings/users/roles/audit/comments/media regardless of role (authorization gap).
- Categories, Users, Roles pages are read-only (no create/edit/delete UI).
- Comments page lacks approve/reject/delete UI although server actions exist but are unwired.
- Media page has no server-side file list/delete (client-only session state).
- Posts page uses client-side pagination via DataTable; no server search/filter; status pill only shows Published/Draft (doesn't distinguish scheduled/archived).
- Bulk delete action exists but DataTable selection (`onRowSelect`) is not wired.
- Settings page displays all settings including `adminAllowedIPs` in the UI (admin-only page, but API filters public allowlist).
