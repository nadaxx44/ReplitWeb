# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — CORS, cookie-parser, JSON/urlencoded parsing, routes at `/api`, auto-seeds admin on startup
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health`; `src/routes/auth.ts` exposes register/login/logout/me; `src/routes/records.ts` exposes CRUD for assessment results, quiz results, bookings, survey responses (all protected with `requireAuth`)
- Auth: Custom JWT auth (httpOnly cookies). `requireAuth` in `src/middlewares/requireAuth.ts`; `requireAdmin` checks `role === 'admin'`. JWT utilities in `src/lib/jwt.ts`. Admin seeding in `src/lib/seed-admin.ts` (reads `ADMIN_EMAIL` + `ADMIN_PASSWORD` env vars).
- Required env vars: `JWT_SECRET` (auto-generated), `ADMIN_EMAIL`, `ADMIN_PASSWORD` (for first-time admin creation)
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- Tables: `users` (id serial, email, password_hash, first_name, last_name, role), `assessment_results`, `quiz_results`, `bookings`, `survey_responses` (all with `user_id` text column)
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `artifacts/be-aware` (`@workspace/be-aware`)

Bilingual (Arabic/English) cybersecurity awareness website for **BeAware Cybersecurity** ("كن نبيه") with self-hosted JWT auth, PostgreSQL record storage, and a full service suite.

**Tech**: React + Vite, Framer Motion, Radix UI, Tailwind CSS, shadcn/ui, react-hook-form + zod, wouter router. No third-party auth platform.

**Auth**: Clerk (`@clerk/react` v6 + `@clerk/express` v2). Admin role: `user.publicMetadata.role === "admin"`. Home (`/`) and Cyber Knowledge Hub (`/knowledge-hub`) are publicly accessible. All other service pages require login. The Navbar shows `user.fullName` + sign-out when authenticated, or a Sign In button when not.

**Protected routes**: `/exam`, `/question-bank`, `/book-a-session`, `/survey`, `/roadmap`

**Record saving**: Each protected service saves its results to the PostgreSQL DB via the API server:
- Assessment Hub results → `assessment_results` table
- Quiz/Exam results → `quiz_results` table
- Bookings → `bookings` table
- Survey responses → `survey_responses` table

**Key files**:
- `src/App.tsx` — AuthProvider, QueryClientProvider, route setup, protected route wrapping
- `src/lib/auth-context.tsx` — AuthProvider, useAuth, useUser hooks (custom JWT-based)
- `src/components/protected-route.tsx` — auth guard component (redirects to /sign-in)
- `src/pages/sign-in.tsx` / `sign-up.tsx` — custom auth forms with BeAware branding
- `src/lib/api.ts` — API client utility (saves records to `/api/records/*`)
- `src/lib/i18n.tsx` — all bilingual content (EN + AR), language context with RTL/LTR toggle
- `src/components/home-sections.tsx` — all homepage section components
- `src/pages/home.tsx` — homepage layout
- `src/pages/exam.tsx` — Interactive Quiz page (saves quiz results)
- `src/pages/question-bank.tsx` — Assessment Hub (saves assessment results)
- `src/pages/book-a-session.tsx` — booking flow (saves bookings)
- `src/pages/survey.tsx` — maturity survey (saves survey responses)
- `src/pages/knowledge-hub.tsx` — Knowledge Hub (public, API-driven Content Library with search, type chips, topic/framework/audience dropdowns; 38 seeded items)
- `src/pages/framework-awareness.tsx` — Cybersecurity Framework Awareness course catalog (NCA/SDAIA/ISO/SAMA, level filter, course detail modal, 11 courses total, fully bilingual)
- `src/components/layout.tsx` — site layout with auth-aware Navbar and Footer
- `public/images/` — cybersecurity images

**Design**: Dark navy hero (#061520), primary #0F4C81, secondary #2E86C1, light content bg #F4F8FB. Roboto Condensed + Cairo/Tajawal fonts.

**Services (7)**: Cybersecurity Consulting (→/consulting), vCISO (→/vciso), Penetration Testing (→/vapt), Awareness & Training, Assessments & Surveys, **Cyber Knowledge Hub** (→/knowledge-hub), Cybersecurity Roadmap (→/roadmap), Framework Awareness (→/frameworks).

**Admin panel** (`/admin`, admin-only): 13 tabs — Dashboard (metrics + audit log + beneficiary stats), Hub (Cyber Knowledge Hub articles/guides), Videos (homepage awareness videos), Courses, Surveys (maturity survey), Stats (cyber statistics), Analytics, Submissions (bookings inbox + contact messages), Roadmap (DB-driven cybersecurity tracks), **Approvals** (content approval workflow with diff view + version history), **Users** (RBAC user management + SoD role assignment + audit log), Settings (hero text/CTAs/section visibility). All tabs backed by API routes + DB tables.

**RBAC / SoD Model**: Roles: `user` | `reviewer` | `approver` | `auditor` | `admin`. Stored in `user_roles` table (keyed by Clerk userId). `admin` role also synced to Clerk `publicMetadata.role`. All role changes recorded in `role_audit_log`. Enforced at API level: only admin can assign roles, cannot self-assign, Approvers/Auditors blocked from modifications. `/api/roles/my-role` exposes current user's SoD role for frontend enforcement.

**Content Approval Workflow**: `content_submissions` table stores proposed changes (create/edit/delete) for hub, course, and roadmap content. `content_versions` table stores snapshots of content after each admin save. API routes: `GET /api/approvals` (list by status/type), `POST /api/approvals/submit` (submit for review), `POST /api/approvals/:id/approve`, `POST /api/approvals/:id/reject`, `GET /api/versions/:type/:id` (history), `POST /api/versions/:type/:id/revert/:versionId`. Hub and LMS PUT routes auto-snapshot versions before saving. Admin Approvals tab shows pending queue with animated badge, per-item diff view (old vs new highlighted), approve/reject with note, version history tab, and revert to prior version.

**Account Deletion Workflow**: Secure, reversible account deletion with 30-day grace period. DB tables: `account_deletion_requests` (id, userId, email, status, otpHash, otpExpiry, otpAttempts, resendCount, gracePeriodEndsAt, requestedAt, cancelledAt, completedAt, ipAddress) + `deletion_audit_log` (userId, event, metadata). API routes at `/api/account-deletion/`: GET `/status`, POST `/request`, POST `/verify-otp`, POST `/resend-otp`, POST `/cancel`. OTP: 6-digit, SHA-256 hashed, 10-min expiry, max 5 wrong attempts, max 3 resends/hour. After OTP verified: status→`grace_period`, 30-day countdown starts, `gracePeriodEndsAt` set. On `/status` check: if grace period expired → auto-delete Clerk account + mark `completed`. Cancel at any time during grace period → status→`cancelled`, account restored. Email notifications: OTP email, grace period started, account restored, permanently deleted. In-app notifications for all events. Frontend: Profile → Account Settings → "Delete Account" button → 3-step modal (warning→OTP→success). Grace period banner in Layout (fixed top red bar with "Restore Account" button, visible on all pages during grace period). Status notice in Account Settings card when in grace period. Audit log captures: deletion_requested, otp_verified, otp_failed, otp_resent, deletion_cancelled, deletion_completed.

Key files:
- `lib/db/src/schema/account-deletion.ts` — deletion request + audit log tables
- `artifacts/api-server/src/routes/account-deletion.ts` — all 5 endpoints + email templates
- `artifacts/be-aware/src/components/delete-account-modal.tsx` — 3-step modal component
- `artifacts/be-aware/src/components/layout.tsx` — DeletionBanner component

**Notification System**: Full cross-platform notification system. `notifications` table stores all user notifications (id, userId, type, title, titleAr, message, messageAr, link, isRead, createdAt). API routes at `/api/notifications`: GET (list, max 60, newest first), GET `/unread-count`, PATCH `/:id/read`, PATCH `/read-all`. `createNotification()` helper in `notifications.ts` is imported by all route files to fire notifications on key events. Notification triggers: LMS course assigned, quiz passed, quiz failed/attempted, course completed (video auto-complete), booking created, assessment completed, content submission approved/rejected. Categories: `learning` (blue), `booking` (violet), `account` (slate), `content` (teal), `system` (amber). Navbar shows live Bell icon with red unread badge (polls every 60s). Profile page has full Notifications Center: scrollable list with type icon, unread highlight (blue dot), timestamp, link, per-item "Mark read" button, "Mark all read" button. Notifications stat card added to profile stats row. Fully bilingual (EN/AR) titles and messages.

Key files:
- `lib/db/src/schema/notifications.ts` — notifications table schema
- `artifacts/api-server/src/routes/notifications.ts` — API routes + createNotification() helper
- `artifacts/be-aware/src/components/layout.tsx` — Bell icon with unread badge in Navbar
- `artifacts/be-aware/src/pages/profile.tsx` — Notifications Center section + stats card

**Payment System (Stripe)**: Stripe integration via Replit connector (`conn_stripe_01KP8RWSZWM0YGC0H6EK3RWT6B`). DB tables: `payments` (id, userId, type, referenceId, parentCourseId, stripeSessionId, stripePaymentIntentId, amount, currency, status, couponCode, discountAmount, metadata) + `payment_audit_log` (paymentId, stripeEventId, event, metadata). Pricing columns added to both `lms_courses` (`isPaid`, `price`, `currency`) and `courses` (`isPaid`, `price`, `currency`). Stripe client helper at `artifacts/api-server/src/stripe-client.ts` (never caches — fresh credentials per request). API routes at `/api/payments/`: GET `/publishable-key`, GET `/status/:type/:referenceId`, POST `/create-session`, POST `/webhook` (raw body middleware before express.json() for Stripe signature verification). On webhook `checkout.session.completed`: if type=`session` → auto-creates `course_booking` + sends confirmation email + in-app notification; if type=`lms_course` → creates `lms_user_progress` record (access granted) + sends confirmation email + in-app notification. LMS course page (`/lms/:id`): if course.isPaid → checks payment status before rendering; unpaid signed-in users see payment wall with CreditCard-style gate and direct Stripe redirect; unsigned-in users see premium course teaser + sign-in prompt. Framework Awareness enrollment modal: if course.isPaid → form submit redirects to Stripe instead of direct booking (booking created by webhook on success). Both admin panels (Courses tab + LMS tab) have Pricing section: isPaid toggle + price (smallest currency unit) + currency selector. Price badges (green pills) shown on course cards. Success page at `/payment/success` with 5s auto-redirect to /lms; cancel page at `/payment/cancel`. In-app notifications + Resend emails sent on payment completion.

Key files:
- `lib/db/src/schema/payments.ts` — payments + payment_audit_log tables
- `artifacts/api-server/src/stripe-client.ts` — Replit connector Stripe client helper
- `artifacts/api-server/src/routes/payments.ts` — all payment API routes + webhook handler
- `artifacts/be-aware/src/pages/payment-success.tsx` — success + cancel page
- `artifacts/be-aware/src/pages/lms-course.tsx` — payment gate for LMS courses
- `artifacts/be-aware/src/pages/framework-awareness.tsx` — payment step in enrollment modal

**Routes**: `/` home, `/consulting`, `/vciso`, `/vapt`, `/frameworks` (public); `/knowledge-hub` (public); `/exam`, `/question-bank`, `/book-a-session`, `/survey`, `/roadmap` (protected); `/admin` (admin-only); `/sign-in`, `/sign-up`; `/payment/success`, `/payment/cancel` (payment result pages).

**About section**: Full company profile — Vision, Mission, Target Audience, Approach, Core Values (3 cards).

**Removed from main page**: QuizSection and AwarenessVideo (live on /exam and future /videos pages).

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.
