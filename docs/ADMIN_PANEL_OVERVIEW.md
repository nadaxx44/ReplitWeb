# Admin Panel Overview

The admin panel is a single React page (`artifacts/be-aware/src/pages/admin.tsx`) that hosts ~25 section components. It is **client-side gated** by checking `publicMetadata.role === "admin"` from Clerk's `useUser()` hook; non-admins see `<NotFound />`. Every API call the panel makes is independently gated by the `requireAdmin` middleware on the server, so the client check is a UX convenience, not a security boundary.

## URL

`/admin` — direct route in `App.tsx`, protected via Clerk.

## Section components

All sections live in `artifacts/be-aware/src/components/admin-*.tsx`. The admin page renders them as tabs (or grouped panels). Each section is self-contained and uses React Query to talk to its own admin endpoints.

| Section file | Purpose | Key endpoints |
|---|---|---|
| `admin-stats-section.tsx` | Top-line dashboard metrics | `GET /api/stats/...` |
| `admin-services-section.tsx` | Marketing service CMS (8 service cards on the homepage) | `/api/services` (CRUD + visibility + reorder) |
| `admin-bookable-services-section.tsx` | Inventory of services bookable via the wizard | `/api/bookable-services` |
| `admin-booking-management-section.tsx` | Admin view of all bookings | `/api/admin/bookings` |
| `admin-bookings-section.tsx` | Booking list (legacy / per-service) | `/api/sessions`, `/api/admin/bookings` |
| `admin-availability-section.tsx` | Configure booking availability windows | `/api/availability` |
| `admin-sessions-section.tsx` | Manual session management | `/api/sessions` |
| `admin-content-section.tsx` | Framework Awareness courses + lessons CMS | `/api/content/admin/...` |
| `admin-lms-section.tsx` | LMS course CRUD, quiz authoring, assignments, learners | `/api/lms/admin/...` |
| `admin-hub-section.tsx` | Knowledge Hub + Library Hub item CMS (unified) | `/api/hub/...` |
| `admin-roadmap-section.tsx` | Cybersecurity roadmap tracks | `/api/roadmap` |
| `admin-newsletter-section.tsx` | Subscribers list, segment, campaigns | `/api/newsletter/...`, `/api/newsletter/campaigns/...` |
| `admin-payments-section.tsx` | Payment audit log + refunds | `/api/payments/admin/...` |
| `admin-coupons-section.tsx` | Coupon CRUD + usage tracking | `/api/coupons/admin/...` |
| `admin-users-section.tsx` | User list, role assignments | `/api/roles/...` |
| `admin-organizations-section.tsx` | LMS orgs, members, invites | `/api/org/admin/...` |
| `admin-settings-section.tsx` | Site-wide settings (hero copy, contact info, feature flags) | `/api/settings`, `/api/settings/:key` |
| `admin-footer-section.tsx` | Footer link CMS | `/api/footer-links` |
| `admin-legal-section.tsx` | Privacy / Terms markdown editor (writes to `site_settings`) | `/api/settings/:key` |
| `admin-approvals-section.tsx` | Content approval queue | `/api/approvals` |
| `admin-submissions-section.tsx` | Contact form + survey submissions | `/api/submissions`, `/api/contact/admin` |
| `admin-assessments-section.tsx` | Assessment results browser | `/api/records` |
| `admin-notifications-section.tsx` | Outgoing notifications log | `/api/notifications/admin` |

## Common admin workflows

### Publish a service card
1. Open **Services** section → "+ New service" or edit existing.
2. Fill bilingual fields (English + Arabic), category, icon, points.
3. Toggle `isVisible` to publish.
4. Optionally link to a bookable service via the **Booking** sub-tab.

### Create an LMS course + assign to learners
1. **LMS** section → "+ New course" → set title, video URL, passing score, completion mode (`video_only` / `video_quiz`).
2. Add quiz questions under the course's "Questions" tab.
3. Publish the course.
4. **Organizations** → invite learners (or import) → assign the course via "Assignments" with optional deadline.
5. Learners see the course in `/my-learning` → Assigned Training.

### Curate Knowledge / Library Hub
1. **Hub** section → choose `Knowledge` or `Library` tab.
2. "+ New item" → bilingual title/description, content type (article / video / pdf / guide / checklist / awareness post / link / excel), framework chips (NCA ECC, SAMA CSF, ISO 27001, PDPL — multi-select), category, audience.
3. Upload files via the Upload modal (POST `/api/upload`).
4. Toggle `lmsEnabled` on a hub item to auto-create / sync an LMS course version of it.

### Send a newsletter campaign
1. **Newsletter** section → "Campaigns" tab → "+ New campaign".
2. Compose subject, preheader, and HTML body (campaign HTML is wrapped automatically with header + footer + unsubscribe link).
3. Send → server batches sends in groups of `BATCH_SIZE = 50` with a 600 ms delay between batches.
4. Subscribers can unsubscribe via tokenized link in every email.

### Edit hero copy / feature flags
1. **Settings** section → grouped rows by category (Hero, Contact, Ask Nabeh, …).
2. Text rows save inline; toggle rows flip `published` / `hidden`.
3. Changes are visible on the public site immediately on next render (React Query refetch).

### Manage refunds
1. **Payments** section → find the payment in the audit log.
2. Click "Refund" → confirms and calls `POST /api/payments/admin/:id/refund`.
3. Stripe processes the refund; webhook updates the local payment record.

## Security notes for admin work

- All admin write endpoints require **CSRF origin check** when `ADMIN_ALLOWED_ORIGINS` is set (POST/PUT/PATCH/DELETE only).
- Optional **MFA enforcement** via `ADMIN_REQUIRE_MFA=true`.
- Optional **email allowlist** via `ADMIN_ALLOWLIST=email1,email2`.
- Every admin action that changes a role is logged to `role_audit_log`.
- Refunds and other sensitive payment actions are logged to `payment_audit_log`.

See [SECURITY_NOTES.md](./SECURITY_NOTES.md) for the full security posture.
